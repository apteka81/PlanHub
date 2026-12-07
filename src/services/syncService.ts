import { db } from '../db/database';
import { Event, Note, SyncConfig } from '../types';
import { fetchTextCrossPlatform, invokeTauri, isTauriRuntime } from './tauriBridge';

export interface SyncResult {
  success: boolean;
  notesPulled: number;
  notesPushed: number;
  conflictsCreated: number;
  eventsSynced: number;
  message: string;
}

interface RustMarkdownFile {
  relativePath: string;
  content: string;
  mtimeMs: number;
  sha256: string;
}

interface RustFolderSyncResponse {
  mergedNotes: Note[];
  mergedEvents: Event[];
  notesPulled: number;
  notesPushed: number;
  conflictsCreated: number;
  eventsSynced: number;
}

export async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Lightweight fallback hash
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function formatConflictPath(relativePath: string): string {
  const dateStr = new Date().toISOString().slice(0, 10);
  if (relativePath.toLowerCase().endsWith('.md')) {
    return `${relativePath.slice(0, -3)}.conflict-${dateStr}.md`;
  }
  return `${relativePath}.conflict-${dateStr}.md`;
}

function parseMarkdownToNote(relativePath: string, content: string, mtimeMs: number, hash: string): Note {
  const cleanPath = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const fileName = cleanPath.split('/').pop() || 'Untitled.md';
  const fallbackTitle = fileName.replace(/\.md$/i, '');

  let title = fallbackTitle;
  let scheduledDate: string | undefined;
  const tags = new Set<string>();

  // Parse simple YAML frontmatter if present
  const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
  if (fmMatch) {
    const fmBody = fmMatch[1];
    const titleMatch = fmBody.match(/^title:\s*["']?(.+?)["']?\s*$/m);
    if (titleMatch) title = titleMatch[1].trim();

    const schedMatch = fmBody.match(/^scheduled(?:Date)?:\s*(\d{4}-\d{2}-\d{2})/m);
    if (schedMatch) scheduledDate = schedMatch[1];

    const tagsInline = fmBody.match(/^tags:\s*\[([^\]]+)\]/m);
    if (tagsInline) {
      tagsInline[1]
        .split(',')
        .map((t) => t.trim().replace(/^['"#]+|['"]+$/g, ''))
        .filter(Boolean)
        .forEach((t) => tags.add(t));
    }
  }

  // Also capture inline #hashtags
  for (const match of content.matchAll(/(?:^|\s)#([a-zA-Z0-9_\-а-яА-ЯёЁ]+)/g)) {
    tags.add(match[1].toLowerCase());
  }

  const updatedISO = new Date(mtimeMs || Date.now()).toISOString();

  return {
    id: `note-sync-${cleanPath.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
    title,
    path: cleanPath,
    content,
    tags: Array.from(tags),
    scheduledDate,
    contentHash: hash,
    createdAt: updatedISO,
    updatedAt: updatedISO,
  };
}

/**
 * Import a copy of an Obsidian vault into IndexedDB without enabling 2-way folder writes.
 */
export async function importObsidianVaultCopy(vaultPath: string): Promise<SyncResult> {
  if (!isTauriRuntime()) {
    return {
      success: false,
      notesPulled: 0,
      notesPushed: 0,
      conflictsCreated: 0,
      eventsSynced: 0,
      message: 'Obsidian vault scanning requires the desktop or Android DayDock app.',
    };
  }

  try {
    const files = await invokeTauri<RustMarkdownFile[]>('read_vault_markdown_files', {
      vaultPath,
    });

    const notesToPut: Note[] = files.map((file) =>
      parseMarkdownToNote(file.relativePath, file.content, file.mtimeMs, file.sha256)
    );

    if (notesToPut.length > 0) {
      await db.notes.bulkPut(notesToPut);
    }

    return {
      success: true,
      notesPulled: notesToPut.length,
      notesPushed: 0,
      conflictsCreated: 0,
      eventsSynced: 0,
      message: `Imported ${notesToPut.length} Markdown notes from vault.`,
    };
  } catch (err) {
    return {
      success: false,
      notesPulled: 0,
      notesPushed: 0,
      conflictsCreated: 0,
      eventsSynced: 0,
      message: `Import failed: ${String(err)}`,
    };
  }
}

/**
 * Mode 1: Two-way sync with a local folder, Obsidian vault, or mounted NAS share (/mnt, gvfs, Android folder).
 */
export async function syncWithLocalFolder(folderPath: string): Promise<SyncResult> {
  if (!isTauriRuntime()) {
    return {
      success: false,
      notesPulled: 0,
      notesPushed: 0,
      conflictsCreated: 0,
      eventsSynced: 0,
      message: 'Folder sync is available in the DayDock Linux & Android native apps.',
    };
  }

  try {
    const localNotes = await db.notes.toArray();
    const localEvents = await db.events.toArray();

    // Ensure every local note has a current content hash before syncing
    const preparedNotes = await Promise.all(
      localNotes.map(async (note) => ({
        ...note,
        contentHash: note.contentHash || (await sha256Hex(note.content)),
      }))
    );

    const response = await invokeTauri<RustFolderSyncResponse>('sync_folder_workspace', {
      folderPath,
      notesJson: JSON.stringify(preparedNotes),
      eventsJson: JSON.stringify(localEvents),
    });

    await db.transaction('rw', [db.notes, db.events], async () => {
      if (response.mergedNotes.length > 0) {
        await db.notes.bulkPut(response.mergedNotes);
      }
      if (response.mergedEvents.length > 0) {
        await db.events.bulkPut(response.mergedEvents);
      }
    });

    return {
      success: true,
      notesPulled: response.notesPulled,
      notesPushed: response.notesPushed,
      conflictsCreated: response.conflictsCreated,
      eventsSynced: response.eventsSynced,
      message: `Synced folder (${response.notesPulled} pulled, ${response.notesPushed} pushed, ${response.conflictsCreated} conflict copies).`,
    };
  } catch (err) {
    return {
      success: false,
      notesPulled: 0,
      notesPushed: 0,
      conflictsCreated: 0,
      eventsSynced: 0,
      message: `Folder sync failed: ${String(err)}`,
    };
  }
}

function encodeBasicAuth(username: string, password: string): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Mode 2: WebDAV Client sync (Synology, Nextcloud, TrueNAS, OwnCloud) for Linux & Android without OS mounting.
 * Compares mtime + SHA-256 hashes and saves conflict copies as `note.conflict-YYYY-MM-DD.md`.
 */
export async function syncWithWebDAV(config: SyncConfig): Promise<SyncResult> {
  const baseUrl = (config.webdavUrl || '').trim().replace(/\/+$/, '');
  if (!baseUrl) {
    return {
      success: false,
      notesPulled: 0,
      notesPushed: 0,
      conflictsCreated: 0,
      eventsSynced: 0,
      message: 'WebDAV URL is required.',
    };
  }

  const headers: Record<string, string> = {};
  if (config.webdavUsername) {
    const token = encodeBasicAuth(config.webdavUsername, config.webdavPassword || '');
    headers.Authorization = `Basic ${token}`;
  }

  try {
    // 1. Ensure DayDock directory exists (ignore 405 Method Not Allowed if already exists)
    await fetchTextCrossPlatform(`${baseUrl}/`, { method: 'MKCOL', headers }).catch(() => null);

    // 2. PROPFIND to list remote .md files and events.json with lastmodified timestamps
    const propfindResp = await fetchTextCrossPlatform(`${baseUrl}/`, {
      method: 'PROPFIND',
      headers: {
        ...headers,
        Depth: 'infinity',
        'Content-Type': 'application/xml; charset=utf-8',
      },
      body: `<?xml version="1.0" encoding="utf-8" ?>
<D:propfind xmlns:D="DAV:">
  <D:prop>
    <D:getlastmodified/>
    <D:getetag/>
    <D:resourcetype/>
  </D:prop>
</D:propfind>`,
    });

    if (!propfindResp.ok && propfindResp.status !== 207) {
      throw new Error(`WebDAV PROPFIND failed (${propfindResp.status})`);
    }

    const xmlText = await propfindResp.text();
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    const responses = Array.from(doc.getElementsByTagNameNS('*', 'response'));

    const remoteFiles = new Map<string, { href: string; mtimeMs: number }>();
    const basePathname = new URL(baseUrl).pathname.replace(/\/+$/, '');

    for (const node of responses) {
      const hrefEl = node.getElementsByTagNameNS('*', 'href')[0];
      const modEl = node.getElementsByTagNameNS('*', 'getlastmodified')[0];
      if (!hrefEl?.textContent) continue;

      const rawHref = decodeURIComponent(hrefEl.textContent);
      const urlObj = rawHref.startsWith('http') ? new URL(rawHref) : new URL(rawHref, baseUrl);
      let rel = urlObj.pathname;
      if (basePathname && rel.startsWith(basePathname)) {
        rel = rel.slice(basePathname.length);
      }
      rel = rel.replace(/^\/+/, '');
      if (!rel || rel.endsWith('/')) continue;

      const mtimeMs = modEl?.textContent ? Date.parse(modEl.textContent) : Date.now();
      remoteFiles.set(rel, {
        href: `${baseUrl}/${rel.split('/').map(encodeURIComponent).join('/')}`,
        mtimeMs: Number.isNaN(mtimeMs) ? Date.now() : mtimeMs,
      });
    }

    const localNotes = await db.notes.toArray();
    const localNoteByPath = new Map(localNotes.map((n) => [n.path.replace(/^\/+/, ''), n]));

    let notesPulled = 0;
    let notesPushed = 0;
    let conflictsCreated = 0;

    // 3. Reconcile remote Markdown files against local notes
    for (const [relPath, meta] of remoteFiles.entries()) {
      if (!relPath.toLowerCase().endsWith('.md')) continue;

      const getResp = await fetchTextCrossPlatform(meta.href, { method: 'GET', headers });
      if (!getResp.ok) continue;
      const remoteContent = await getResp.text();
      const remoteHash = await sha256Hex(remoteContent);

      const localNote = localNoteByPath.get(relPath);
      if (!localNote) {
        const imported = parseMarkdownToNote(relPath, remoteContent, meta.mtimeMs, remoteHash);
        await db.notes.put(imported);
        localNoteByPath.set(relPath, imported);
        notesPulled += 1;
        continue;
      }

      const localHash = await sha256Hex(localNote.content);
      if (localHash === remoteHash) continue;

      const localMtime = Date.parse(localNote.updatedAt) || 0;
      const bothModifiedDivergently =
        Boolean(localNote.contentHash) &&
        localNote.contentHash !== localHash &&
        localNote.contentHash !== remoteHash;

      if (bothModifiedDivergently) {
        // Offline conflict detected -> save conflict copy without losing either edit
        const conflictPath = formatConflictPath(relPath);
        const conflictNote: Note = {
          ...localNote,
          id: `note-conflict-${Date.now()}`,
          title: `${localNote.title} (Conflict)`,
          path: conflictPath,
          contentHash: localHash,
          updatedAt: new Date().toISOString(),
        };
        await db.notes.put(conflictNote);

        // Push conflict copy to remote too
        await putWebdavFile(baseUrl, conflictPath, localNote.content, headers);

        // Update primary note to remote version
        await db.notes.put({
          ...localNote,
          content: remoteContent,
          contentHash: remoteHash,
          updatedAt: new Date(meta.mtimeMs).toISOString(),
        });
        conflictsCreated += 1;
      } else if (meta.mtimeMs > localMtime) {
        await db.notes.put({
          ...localNote,
          content: remoteContent,
          contentHash: remoteHash,
          updatedAt: new Date(meta.mtimeMs).toISOString(),
        });
        notesPulled += 1;
      } else {
        await putWebdavFile(baseUrl, relPath, localNote.content, headers);
        await db.notes.put({ ...localNote, contentHash: localHash });
        notesPushed += 1;
      }
    }

    // 4. Push local notes that do not yet exist remotely
    for (const [relPath, note] of localNoteByPath.entries()) {
      if (remoteFiles.has(relPath)) continue;
      const hash = await sha256Hex(note.content);
      await putWebdavFile(baseUrl, relPath, note.content, headers);
      await db.notes.put({ ...note, contentHash: hash });
      notesPushed += 1;
    }

    // 5. Sync events.json schedule backup
    let eventsSynced = 0;
    const localEvents = await db.events.toArray();
    const eventMap = new Map<string, Event>(localEvents.map((e) => [e.id, e]));

    const remoteEventsMeta = remoteFiles.get('events.json');
    if (remoteEventsMeta) {
      const evResp = await fetchTextCrossPlatform(remoteEventsMeta.href, { method: 'GET', headers });
      if (evResp.ok) {
        try {
          const remoteEvents = (await evResp.json()) as Event[];
          if (Array.isArray(remoteEvents)) {
            for (const rem of remoteEvents) {
              const loc = eventMap.get(rem.id);
              if (!loc || Date.parse(rem.updatedAt) > Date.parse(loc.updatedAt)) {
                eventMap.set(rem.id, rem);
              }
            }
          }
        } catch {
          // Ignore malformed remote events.json
        }
      }
    }

    const mergedEvents = Array.from(eventMap.values());
    if (mergedEvents.length > 0) {
      await db.events.bulkPut(mergedEvents);
    }
    await putWebdavFile(baseUrl, 'events.json', JSON.stringify(mergedEvents, null, 2), headers);
    eventsSynced = mergedEvents.length;

    return {
      success: true,
      notesPulled,
      notesPushed,
      conflictsCreated,
      eventsSynced,
      message: `WebDAV synced (${notesPulled} pulled, ${notesPushed} pushed, ${conflictsCreated} conflicts, ${eventsSynced} events).`,
    };
  } catch (err) {
    return {
      success: false,
      notesPulled: 0,
      notesPushed: 0,
      conflictsCreated: 0,
      eventsSynced: 0,
      message: `WebDAV sync error: ${String(err)}`,
    };
  }
}

async function putWebdavFile(
  baseUrl: string,
  relPath: string,
  content: string,
  headers: Record<string, string>
): Promise<void> {
  const segments = relPath.replace(/^\/+/, '').split('/');
  // Create parent directories via MKCOL if nested (e.g. Daily/2026-12-08.md)
  if (segments.length > 1) {
    let dirPath = baseUrl;
    for (let i = 0; i < segments.length - 1; i += 1) {
      dirPath += `/${encodeURIComponent(segments[i])}`;
      await fetchTextCrossPlatform(`${dirPath}/`, { method: 'MKCOL', headers }).catch(() => null);
    }
  }

  const targetUrl = `${baseUrl}/${segments.map(encodeURIComponent).join('/')}`;
  const resp = await fetchTextCrossPlatform(targetUrl, {
    method: 'PUT',
    headers: {
      ...headers,
      'Content-Type': relPath.endsWith('.json')
        ? 'application/json; charset=utf-8'
        : 'text/markdown; charset=utf-8',
    },
    body: content,
  });

  if (!resp.ok && resp.status !== 201 && resp.status !== 204) {
    throw new Error(`Failed to PUT ${relPath} (${resp.status})`);
  }
}

/**
 * Pure web fallback: import multiple local .md files chosen via file/folder input.
 */
export async function importMarkdownFilesFromBrowser(fileList: FileList): Promise<SyncResult> {
  const mdFiles = Array.from(fileList).filter((f) => f.name.toLowerCase().endsWith('.md'));
  const notesToPut: Note[] = [];

  for (const file of mdFiles) {
    const text = await file.text();
    const relPath = (file as any).webkitRelativePath || `Imported/${file.name}`;
    const hash = await sha256Hex(text);
    notesToPut.push(parseMarkdownToNote(relPath, text, file.lastModified, hash));
  }

  if (notesToPut.length > 0) {
    await db.notes.bulkPut(notesToPut);
  }

  return {
    success: true,
    notesPulled: notesToPut.length,
    notesPushed: 0,
    conflictsCreated: 0,
    eventsSynced: 0,
    message: `Imported ${notesToPut.length} Markdown notes.`,
  };
}
