import Dexie, { type EntityTable } from 'dexie';
import { Event, Note, UserSettings } from '../types';
import { getDefaultSettings, getSeedEvents, getSeedNotes } from './seedData';

class DayDockDatabase extends Dexie {
  events!: EntityTable<Event, 'id'>;
  notes!: EntityTable<Note, 'id'>;
  settings!: EntityTable<{ key: string; value: any }, 'key'>;
  pluginConfigs!: EntityTable<{ id: string; enabled: boolean; settings: Record<string, any> }, 'id'>;

  constructor() {
    super('DayDockLocalDB');
    this.version(1).stores({
      events: 'id, startTime, endTime, type, noteId, scheduledDate',
      notes: 'id, title, path, scheduledDate, updatedAt, *tags',
      settings: 'key',
      pluginConfigs: 'id, enabled'
    });
  }
}

export const db = new DayDockDatabase();

export async function initializeDatabase() {
  const settingsCount = await db.settings.count();
  if (settingsCount === 0) {
    const defaultSet = getDefaultSettings();
    for (const [key, value] of Object.entries(defaultSet)) {
      await db.settings.put({ key, value });
    }
  }

  const eventsCount = await db.events.count();
  if (eventsCount === 0) {
    const seedEvents = getSeedEvents();
    await db.events.bulkAdd(seedEvents);
  }

  const notesCount = await db.notes.count();
  if (notesCount === 0) {
    const seedNotes = getSeedNotes();
    await db.notes.bulkAdd(seedNotes);
  }
}

export async function getSettings(): Promise<UserSettings> {
  const all = await db.settings.toArray();
  const settingsObj = getDefaultSettings();
  all.forEach((item) => {
    (settingsObj as any)[item.key] = item.value;
  });
  return settingsObj;
}

export async function updateSetting<K extends keyof UserSettings>(key: K, value: UserSettings[K]) {
  await db.settings.put({ key: key as string, value });
}

export async function exportDatabaseBackup(): Promise<string> {
  const events = await db.events.toArray();
  const notes = await db.notes.toArray();
  const settings = await db.settings.toArray();
  const pluginConfigs = await db.pluginConfigs.toArray();

  const backupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    events,
    notes,
    settings,
    pluginConfigs
  };

  return JSON.stringify(backupData, null, 2);
}

export async function importDatabaseBackup(jsonString: string): Promise<boolean> {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed.events || !parsed.notes) return false;

    await db.transaction('rw', [db.events, db.notes, db.settings, db.pluginConfigs], async () => {
      await db.events.clear();
      await db.notes.clear();
      await db.settings.clear();

      await db.events.bulkAdd(parsed.events);
      await db.notes.bulkAdd(parsed.notes);
      if (parsed.settings) {
        await db.settings.bulkPut(parsed.settings);
      }
      if (parsed.pluginConfigs) {
        await db.pluginConfigs.bulkPut(parsed.pluginConfigs);
      }
    });

    return true;
  } catch (e) {
    console.error('Backup import error:', e);
    return false;
  }
}
