import Dexie, { type EntityTable } from 'dexie';
import { Event, Language, Note, UserSettings } from '../types';
import { detectSystemLocaleAsync } from '../utils/localeDetection';
import {
  getDefaultLayers,
  getDefaultSettings,
  getSeedEvents,
  getSeedNotes,
} from './seedData';

export interface StoredPluginConfig {
  id: string;
  enabled: boolean;
  settings: Record<string, any>;
}

class DayDockDatabase extends Dexie {
  events!: EntityTable<Event, 'id'>;
  notes!: EntityTable<Note, 'id'>;
  settings!: EntityTable<{ key: string; value: any }, 'key'>;
  pluginConfigs!: EntityTable<StoredPluginConfig, 'id'>;

  constructor() {
    super('DayDockLocalDB');
    this.version(1).stores({
      events: 'id, startTime, endTime, type, noteId, scheduledDate',
      notes: 'id, title, path, scheduledDate, updatedAt, *tags',
      settings: 'key',
      pluginConfigs: 'id, enabled',
    });
  }
}

export const db = new DayDockDatabase();

export async function initializeDatabase(): Promise<UserSettings> {
  const existingSettings = await db.settings.toArray();
  const settingsMap = new Map(existingSettings.map((item) => [item.key, item.value]));

  const detected = await detectSystemLocaleAsync();

  const initialLang: Language =
    settingsMap.get('language') === 'en' || settingsMap.get('language') === 'ru'
      ? settingsMap.get('language')
      : detected.language;

  const initialCountry: string =
    typeof settingsMap.get('countryCode') === 'string' && settingsMap.get('countryCode').length === 2
      ? settingsMap.get('countryCode')
      : detected.countryCode;

  const defaults = getDefaultSettings(initialLang, initialCountry);

  // Fill any missing default settings (also migrates seamlessly from earlier versions)
  for (const [key, value] of Object.entries(defaults)) {
    if (!settingsMap.has(key)) {
      await db.settings.put({ key, value });
      settingsMap.set(key, value);
    }
  }

  // Ensure layers array is always populated
  const savedLayers = settingsMap.get('layers');
  if (!Array.isArray(savedLayers) || savedLayers.length === 0) {
    const defaultLayers = getDefaultLayers(initialLang);
    await db.settings.put({ key: 'layers', value: defaultLayers });
    settingsMap.set('layers', defaultLayers);
  }

  // Seed Onboarding Sandbox once on first launch (only when DB is empty and never initialized)
  const hasInitialized = settingsMap.get('__sandboxInitialized') === true;
  if (!hasInitialized) {
    const eventsCount = await db.events.count();
    const notesCount = await db.notes.count();

    if (eventsCount === 0 && notesCount === 0) {
      await db.events.bulkPut(getSeedEvents(initialLang));
      await db.notes.bulkPut(getSeedNotes(initialLang));
    }
    await db.settings.put({ key: '__sandboxInitialized', value: true });
  }

  return getSettings();
}

export async function getSettings(): Promise<UserSettings> {
  const all = await db.settings.toArray();
  const settingsObj = getDefaultSettings();

  all.forEach((item) => {
    if (!item.key.startsWith('__')) {
      (settingsObj as any)[item.key] = item.value;
    }
  });

  if (!Array.isArray(settingsObj.layers) || settingsObj.layers.length === 0) {
    settingsObj.layers = getDefaultLayers(settingsObj.language);
  }

  return settingsObj;
}

export async function updateSetting<K extends keyof UserSettings>(
  key: K,
  value: UserSettings[K]
) {
  await db.settings.put({ key: key as string, value });
}

export async function loadPluginConfigs(): Promise<Map<string, StoredPluginConfig>> {
  const all = await db.pluginConfigs.toArray();
  return new Map(all.map((cfg) => [cfg.id, cfg]));
}

export async function savePluginConfig(config: StoredPluginConfig): Promise<void> {
  await db.pluginConfigs.put(config);
}

export async function clearDemoData(): Promise<{ removedEvents: number; removedNotes: number }> {
  const allEvents = await db.events.toArray();
  const allNotes = await db.notes.toArray();

  const demoEventIds = allEvents
    .filter((e) => e.isDemo || e.id.startsWith('demo-event-') || e.id.startsWith('event-'))
    .filter((e) => e.isDemo || ['event-shift-1', 'event-routine-1', 'event-sprint-1', 'event-family-1'].includes(e.id))
    .map((e) => e.id);

  const demoNoteIds = allNotes
    .filter((n) => n.isDemo || ['note-daily-today', 'note-arch-plan', 'note-shift-doc'].includes(n.id))
    .map((n) => n.id);

  await db.transaction('rw', [db.events, db.notes], async () => {
    if (demoEventIds.length > 0) await db.events.bulkDelete(demoEventIds);
    if (demoNoteIds.length > 0) await db.notes.bulkDelete(demoNoteIds);
  });

  await db.settings.put({ key: '__sandboxInitialized', value: true });

  return { removedEvents: demoEventIds.length, removedNotes: demoNoteIds.length };
}

export async function restoreDemoData(lang: Language): Promise<void> {
  await db.transaction('rw', [db.events, db.notes], async () => {
    await db.events.bulkPut(getSeedEvents(lang));
    await db.notes.bulkPut(getSeedNotes(lang));
  });
}

export async function exportDatabaseBackup(): Promise<string> {
  const events = await db.events.toArray();
  const notes = await db.notes.toArray();
  const settings = await db.settings.toArray();
  const pluginConfigs = await db.pluginConfigs.toArray();

  const backupData = {
    app: 'DayDock',
    version: 2,
    exportedAt: new Date().toISOString(),
    events,
    notes,
    settings,
    pluginConfigs,
  };

  return JSON.stringify(backupData, null, 2);
}

export async function importDatabaseBackup(jsonString: string): Promise<boolean> {
  try {
    const parsed = JSON.parse(jsonString);
    if (!Array.isArray(parsed.events) || !Array.isArray(parsed.notes)) return false;

    await db.transaction('rw', [db.events, db.notes, db.settings, db.pluginConfigs], async () => {
      await db.events.clear();
      await db.notes.clear();
      await db.settings.clear();
      await db.pluginConfigs.clear();

      if (parsed.events.length > 0) await db.events.bulkPut(parsed.events);
      if (parsed.notes.length > 0) await db.notes.bulkPut(parsed.notes);
      if (Array.isArray(parsed.settings) && parsed.settings.length > 0) {
        await db.settings.bulkPut(parsed.settings);
      }
      if (Array.isArray(parsed.pluginConfigs) && parsed.pluginConfigs.length > 0) {
        await db.pluginConfigs.bulkPut(parsed.pluginConfigs);
      }
      await db.settings.put({ key: '__sandboxInitialized', value: true });
    });

    return true;
  } catch (e) {
    console.error('Backup import error:', e);
    return false;
  }
}
