use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Component, Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
use walkdir::WalkDir;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ObsidianVault {
    pub name: String,
    pub path: String,
    pub note_count: usize,
    pub source: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MarkdownFileEntry {
    pub relative_path: String,
    pub content: String,
    pub mtime_ms: i64,
    pub sha256: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NoteRecord {
    pub id: String,
    pub title: String,
    pub content: String,
    pub path: String,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub scheduled_date: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub content_hash: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub is_demo: Option<bool>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderSyncResponse {
    pub merged_notes: Vec<NoteRecord>,
    pub merged_events: Vec<Value>,
    pub notes_pulled: usize,
    pub notes_pushed: usize,
    pub conflicts_created: usize,
    pub events_synced: usize,
}

fn sha256_hex(content: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(content.as_bytes());
    hex::encode(hasher.finalize())
}

fn system_time_to_ms(time: SystemTime) -> i64 {
    time.duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or_else(|_| Utc::now().timestamp_millis())
}

fn iso_from_ms(ms: i64) -> String {
    DateTime::<Utc>::from_timestamp_millis(ms)
        .unwrap_or_else(Utc::now)
        .to_rfc3339()
}

fn parse_iso_to_ms(iso: &str) -> i64 {
    DateTime::parse_from_rfc3339(iso)
        .map(|dt| dt.timestamp_millis())
        .unwrap_or(0)
}

fn count_markdown_files(vault_root: &Path) -> usize {
    WalkDir::new(vault_root)
        .follow_links(false)
        .into_iter()
        .filter_entry(|e| {
            let name = e.file_name().to_string_lossy();
            !name.starts_with('.') && name != "node_modules" && name != "target"
        })
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.file_type().is_file()
                && e.path()
                    .extension()
                    .and_then(|ext| ext.to_str())
                    .map(|ext| ext.eq_ignore_ascii_case("md"))
                    .unwrap_or(false)
        })
        .count()
}

fn vault_name_from_path(path: &Path) -> String {
    path.file_name()
        .and_then(|n| n.to_str())
        .filter(|n| !n.is_empty())
        .unwrap_or("Obsidian Vault")
        .to_string()
}

fn scan_directory_for_obsidian_vaults(
    base_dir: &Path,
    source: &str,
    max_depth: usize,
    seen: &mut HashSet<String>,
    out: &mut Vec<ObsidianVault>,
) {
    if !base_dir.is_dir() {
        return;
    }

    for entry in WalkDir::new(base_dir)
        .max_depth(max_depth)
        .follow_links(false)
        .into_iter()
        .filter_entry(|e| {
            if e.depth() == 0 {
                return true;
            }
            let name = e.file_name().to_string_lossy();
            name == ".obsidian"
                || (!name.starts_with('.')
                    && name != "node_modules"
                    && name != "Android"
                    && name != "target")
        })
        .filter_map(|e| e.ok())
    {
        if entry.file_type().is_dir() && entry.file_name() == ".obsidian" {
            if let Some(parent) = entry.path().parent() {
                let canonical = fs::canonicalize(parent)
                    .unwrap_or_else(|_| parent.to_path_buf())
                    .to_string_lossy()
                    .to_string();
                if seen.insert(canonical.clone()) {
                    let note_count = count_markdown_files(parent);
                    out.push(ObsidianVault {
                        name: vault_name_from_path(parent),
                        path: canonical,
                        note_count,
                        source: source.to_string(),
                    });
                }
            }
        }
    }
}

#[tauri::command]
pub fn discover_obsidian_vaults() -> Result<Vec<ObsidianVault>, String> {
    let mut results: Vec<ObsidianVault> = Vec::new();
    let mut seen: HashSet<String> = HashSet::new();

    #[cfg(not(target_os = "android"))]
    {
        if let Some(home) = dirs::home_dir() {
            // 1. Check ~/.config/obsidian/obsidian.json (standard Linux/macOS Obsidian config)
            let config_path = home.join(".config").join("obsidian").join("obsidian.json");
            if let Ok(raw) = fs::read_to_string(&config_path) {
                if let Ok(json) = serde_json::from_str::<Value>(&raw) {
                    if let Some(vaults_map) = json.get("vaults").and_then(|v| v.as_object()) {
                        for (_id, entry) in vaults_map {
                            if let Some(path_str) = entry.get("path").and_then(|p| p.as_str()) {
                                let vault_path = PathBuf::from(path_str);
                                if vault_path.is_dir() {
                                    let canonical = fs::canonicalize(&vault_path)
                                        .unwrap_or_else(|_| vault_path.clone())
                                        .to_string_lossy()
                                        .to_string();
                                    if seen.insert(canonical.clone()) {
                                        let note_count = count_markdown_files(&vault_path);
                                        results.push(ObsidianVault {
                                            name: vault_name_from_path(&vault_path),
                                            path: canonical,
                                            note_count,
                                            source: "obsidian-config".to_string(),
                                        });
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 2. Scan ~/Documents, ~/Notes, ~/Obsidian up to depth 3 for `.obsidian/`
            for folder_name in ["Documents", "Notes", "Obsidian"] {
                let candidate = home.join(folder_name);
                scan_directory_for_obsidian_vaults(
                    &candidate,
                    "folder-scan",
                    3,
                    &mut seen,
                    &mut results,
                );
            }
        }
    }

    #[cfg(target_os = "android")]
    {
        for root in [
            "/storage/emulated/0/Documents",
            "/storage/emulated/0/Obsidian",
            "/storage/emulated/0/Notes",
            "/storage/emulated/0",
        ] {
            let depth = if root == "/storage/emulated/0" { 2 } else { 3 };
            scan_directory_for_obsidian_vaults(
                Path::new(root),
                "android-storage",
                depth,
                &mut seen,
                &mut results,
            );
        }
    }

    results.sort_by(|a, b| b.note_count.cmp(&a.note_count));
    Ok(results)
}

#[tauri::command]
pub fn read_vault_markdown_files(vault_path: String) -> Result<Vec<MarkdownFileEntry>, String> {
    let root = PathBuf::from(&vault_path);
    if !root.is_dir() {
        return Err(format!("Vault directory not found: {}", vault_path));
    }

    let mut entries: Vec<MarkdownFileEntry> = Vec::new();
    for entry in WalkDir::new(&root)
        .follow_links(false)
        .into_iter()
        .filter_entry(|e| {
            if e.depth() == 0 {
                return true;
            }
            let name = e.file_name().to_string_lossy();
            !name.starts_with('.') && name != "node_modules" && name != "target"
        })
        .filter_map(|e| e.ok())
    {
        if !entry.file_type().is_file() {
            continue;
        }
        let is_md = entry
            .path()
            .extension()
            .and_then(|ext| ext.to_str())
            .map(|ext| ext.eq_ignore_ascii_case("md"))
            .unwrap_or(false);
        if !is_md {
            continue;
        }

        if let Ok(content) = fs::read_to_string(entry.path()) {
            let rel = entry
                .path()
                .strip_prefix(&root)
                .unwrap_or_else(|_| entry.path())
                .to_string_lossy()
                .replace('\\', "/");

            let mtime_ms = entry
                .metadata()
                .ok()
                .and_then(|m| m.modified().ok())
                .map(system_time_to_ms)
                .unwrap_or_else(|| Utc::now().timestamp_millis());

            let hash = sha256_hex(&content);
            entries.push(MarkdownFileEntry {
                relative_path: rel,
                content,
                mtime_ms,
                sha256: hash,
            });
        }
    }

    Ok(entries)
}

fn sanitize_relative_path(rel_path: &str) -> Option<PathBuf> {
    let cleaned = rel_path.replace('\\', "/");
    let mut result = PathBuf::new();
    for comp in Path::new(&cleaned).components() {
        match comp {
            Component::Normal(part) => result.push(part),
            Component::CurDir => {}
            Component::ParentDir | Component::RootDir | Component::Prefix(_) => return None,
        }
    }
    if result.as_os_str().is_empty() {
        None
    } else {
        Some(result)
    }
}

fn format_conflict_path(rel_path: &str) -> String {
    let date_str = Utc::now().format("%Y-%m-%d").to_string();
    if rel_path.to_lowercase().ends_with(".md") {
        let stem = &rel_path[..rel_path.len() - 3];
        format!("{}.conflict-{}.md", stem, date_str)
    } else {
        format!("{}.conflict-{}.md", rel_path, date_str)
    }
}

fn build_note_from_disk(entry: &MarkdownFileEntry) -> NoteRecord {
    let file_name = entry
        .relative_path
        .rsplit('/')
        .next()
        .unwrap_or("Untitled.md");
    let mut title = file_name
        .strip_suffix(".md")
        .or_else(|| file_name.strip_suffix(".MD"))
        .unwrap_or(file_name)
        .to_string();

    let mut scheduled_date: Option<String> = None;
    let mut tags: Vec<String> = Vec::new();

    if let Some(rest) = entry.content.strip_prefix("---\n") {
        if let Some(end_idx) = rest.find("\n---") {
            let fm = &rest[..end_idx];
            for line in fm.lines() {
                let trimmed = line.trim();
                if let Some(val) = trimmed.strip_prefix("title:") {
                    let t = val.trim().trim_matches('"').trim_matches('\'');
                    if !t.is_empty() {
                        title = t.to_string();
                    }
                } else if let Some(val) = trimmed
                    .strip_prefix("scheduledDate:")
                    .or_else(|| trimmed.strip_prefix("scheduled:"))
                {
                    let d = val.trim().trim_matches('"').trim_matches('\'');
                    if d.len() >= 10 {
                        scheduled_date = Some(d[..10].to_string());
                    }
                } else if let Some(val) = trimmed.strip_prefix("tags:") {
                    let stripped = val.trim().trim_start_matches('[').trim_end_matches(']');
                    for tag in stripped.split(',') {
                        let clean = tag.trim().trim_matches('"').trim_matches('\'').trim_start_matches('#');
                        if !clean.is_empty() && !tags.iter().any(|existing| existing == clean) {
                            tags.push(clean.to_string());
                        }
                    }
                }
            }
        }
    }

    let safe_id_part: String = entry
        .relative_path
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '_' || c == '-' {
                c
            } else {
                '_'
            }
        })
        .collect();
    let ts_iso = iso_from_ms(entry.mtime_ms);

    NoteRecord {
        id: format!("note-sync-{}", safe_id_part),
        title,
        content: entry.content.clone(),
        path: entry.relative_path.clone(),
        tags,
        scheduled_date,
        content_hash: Some(entry.sha256.clone()),
        is_demo: None,
        created_at: ts_iso.clone(),
        updated_at: ts_iso,
    }
}

fn write_relative_file(root: &Path, rel_path: &str, content: &str) -> Result<(), String> {
    let safe_rel = sanitize_relative_path(rel_path)
        .ok_or_else(|| format!("Invalid relative path: {}", rel_path))?;
    let target = root.join(safe_rel);
    if let Some(parent) = target.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create directory: {}", e))?;
    }
    fs::write(&target, content).map_err(|e| format!("Failed to write {}: {}", rel_path, e))
}

#[tauri::command]
pub fn sync_folder_workspace(
    folder_path: String,
    notes_json: String,
    events_json: String,
) -> Result<FolderSyncResponse, String> {
    let root = PathBuf::from(&folder_path);
    if !root.exists() {
        fs::create_dir_all(&root)
            .map_err(|e| format!("Cannot create sync folder {}: {}", folder_path, e))?;
    }
    if !root.is_dir() {
        return Err(format!("Sync target is not a directory: {}", folder_path));
    }

    let local_notes: Vec<NoteRecord> =
        serde_json::from_str(&notes_json).map_err(|e| format!("Invalid notes JSON: {}", e))?;
    let local_events: Vec<Value> =
        serde_json::from_str(&events_json).map_err(|e| format!("Invalid events JSON: {}", e))?;

    let disk_files = read_vault_markdown_files(folder_path.clone())?;
    let mut disk_map: HashMap<String, MarkdownFileEntry> = disk_files
        .into_iter()
        .map(|f| (f.relative_path.clone(), f))
        .collect();

    let mut merged_notes: Vec<NoteRecord> = Vec::new();
    let mut handled_paths: HashSet<String> = HashSet::new();
    let mut notes_pulled: usize = 0;
    let mut notes_pushed: usize = 0;
    let mut conflicts_created: usize = 0;

    // 1. Reconcile local notes against files on disk
    for mut note in local_notes {
        let norm_path = note.path.replace('\\', "/").trim_start_matches('/').to_string();
        if norm_path.is_empty() {
            continue;
        }
        note.path = norm_path.clone();
        handled_paths.insert(norm_path.clone());

        let current_local_hash = sha256_hex(&note.content);

        if let Some(disk_entry) = disk_map.remove(&norm_path) {
            if disk_entry.sha256 == current_local_hash {
                note.content_hash = Some(current_local_hash);
                merged_notes.push(note);
                continue;
            }

            let local_mtime = parse_iso_to_ms(&note.updated_at);
            let baseline_hash = note.content_hash.as_deref().unwrap_or("");
            let both_modified_divergently = !baseline_hash.is_empty()
                && baseline_hash != current_local_hash
                && baseline_hash != disk_entry.sha256;

            if both_modified_divergently {
                // Create non-destructive conflict copy on disk and in IndexedDB
                let conflict_path = format_conflict_path(&norm_path);
                let _ = write_relative_file(&root, &conflict_path, &note.content);

                let conflict_note = NoteRecord {
                    id: format!("note-conflict-{}", Utc::now().timestamp_millis()),
                    title: format!("{} (Conflict)", note.title),
                    content: note.content.clone(),
                    path: conflict_path,
                    tags: note.tags.clone(),
                    scheduled_date: note.scheduled_date.clone(),
                    content_hash: Some(current_local_hash),
                    is_demo: None,
                    created_at: note.created_at.clone(),
                    updated_at: Utc::now().to_rfc3339(),
                };
                merged_notes.push(conflict_note);

                // Keep disk version as primary
                note.content = disk_entry.content;
                note.content_hash = Some(disk_entry.sha256);
                note.updated_at = iso_from_ms(disk_entry.mtime_ms);
                merged_notes.push(note);
                conflicts_created += 1;
            } else if disk_entry.mtime_ms > local_mtime {
                note.content = disk_entry.content;
                note.content_hash = Some(disk_entry.sha256);
                note.updated_at = iso_from_ms(disk_entry.mtime_ms);
                merged_notes.push(note);
                notes_pulled += 1;
            } else {
                write_relative_file(&root, &norm_path, &note.content)?;
                note.content_hash = Some(current_local_hash);
                merged_notes.push(note);
                notes_pushed += 1;
            }
        } else {
            // Local note doesn't exist on disk yet -> push it
            write_relative_file(&root, &norm_path, &note.content)?;
            note.content_hash = Some(current_local_hash);
            merged_notes.push(note);
            notes_pushed += 1;
        }
    }

    // 2. Pull remaining disk Markdown files not present locally
    for (rel_path, disk_entry) in disk_map {
        if handled_paths.contains(&rel_path) {
            continue;
        }
        merged_notes.push(build_note_from_disk(&disk_entry));
        notes_pulled += 1;
    }

    // 3. Reconcile events.json (merge by `id` keeping latest `updatedAt`)
    let events_file_path = root.join("events.json");
    let mut event_map: HashMap<String, Value> = HashMap::new();

    for ev in local_events {
        if let Some(id) = ev.get("id").and_then(|v| v.as_str()) {
            event_map.insert(id.to_string(), ev);
        }
    }

    if let Ok(raw_disk_events) = fs::read_to_string(&events_file_path) {
        if let Ok(disk_events) = serde_json::from_str::<Vec<Value>>(&raw_disk_events) {
            for rem in disk_events {
                if let Some(id) = rem.get("id").and_then(|v| v.as_str()) {
                    let rem_ts = rem
                        .get("updatedAt")
                        .and_then(|v| v.as_str())
                        .map(parse_iso_to_ms)
                        .unwrap_or(0);
                    let replace = match event_map.get(id) {
                        None => true,
                        Some(existing) => {
                            let loc_ts = existing
                                .get("updatedAt")
                                .and_then(|v| v.as_str())
                                .map(parse_iso_to_ms)
                                .unwrap_or(0);
                            rem_ts > loc_ts
                        }
                    };
                    if replace {
                        event_map.insert(id.to_string(), rem);
                    }
                }
            }
        }
    }

    let merged_events: Vec<Value> = event_map.into_values().collect();
    let events_synced = merged_events.len();

    if let Ok(serialized_events) = serde_json::to_string_pretty(&merged_events) {
        let _ = fs::write(&events_file_path, serialized_events);
    }

    Ok(FolderSyncResponse {
        merged_notes,
        merged_events,
        notes_pulled,
        notes_pushed,
        conflicts_created,
        events_synced,
    })
}
