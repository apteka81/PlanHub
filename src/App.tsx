import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  db,
  initializeDatabase,
  loadPluginConfigs,
  savePluginConfig,
  updateSetting,
} from './db/database';
import { getDefaultSettings } from './db/seedData';
import { ActiveView, DayDockPlugin, Event, Note, ObsidianVault, UserSettings } from './types';
import { getTranslations } from './i18n/translations';
import { pluginManager } from './core/pluginSystem';
import {
  builtInPlugins,
  CUSTOM_LAYERS_PLUGIN_ID,
  EVENT_BUFFERS_PLUGIN_ID,
  OVERNIGHT_TEMPLATES_PLUGIN_ID,
  parseDurationPresets,
  PUBLIC_HOLIDAYS_PLUGIN_ID,
  SCHEDULE_IMPORTER_PLUGIN_ID,
} from './core/plugins';
import {
  discoverObsidianVaultsNative,
  needsAndroidAllFilesAccess,
  requestAndroidAllFilesAccess,
} from './services/tauriBridge';
import {
  importObsidianVaultCopy,
  syncWithLocalFolder,
  syncWithWebDAV,
} from './services/syncService';

import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { CalendarView } from './components/calendar/CalendarView';
import { NotesView } from './components/notes/NotesView';
import { SettingsView } from './components/settings/SettingsView';
import { EventModal } from './components/modals/EventModal';
import { ScheduleImporterModal } from './components/modals/ScheduleImporterModal';
import { CalendarMigrationModal } from './components/modals/CalendarMigrationModal';

const VALID_VIEWS: ActiveView[] = ['day', 'week', 'month', 'list', 'notes', 'settings'];

export const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(getDefaultSettings());
  const [plugins, setPlugins] = useState<DayDockPlugin[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [discoveredVaults, setDiscoveredVaults] = useState<ObsidianVault[]>([]);
  const [needsFilesAccess, setNeedsFilesAccess] = useState<boolean>(() =>
    needsAndroidAllFilesAccess()
  );

  const settingsRef = useRef<UserSettings>(settings);
  settingsRef.current = settings;
  const autoSyncTimerRef = useRef<number | null>(null);
  const isAutoSyncingRef = useRef<boolean>(false);

  // Modals
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>(undefined);
  const [slotStartTime, setSlotStartTime] = useState<string | undefined>(undefined);
  const [isImporterModalOpen, setIsImporterModalOpen] = useState(false);
  const [isMigrationModalOpen, setIsMigrationModalOpen] = useState(false);

  // Reactive IndexedDB Queries
  const events = useLiveQuery(() => db.events.toArray()) || [];
  const notes = useLiveQuery(() => db.notes.toArray()) || [];

  const scanForObsidianVaults = useCallback(async () => {
    setNeedsFilesAccess(needsAndroidAllFilesAccess());
    const vaults = await discoverObsidianVaultsNative();
    setDiscoveredVaults(vaults);
  }, []);

  const scheduleAutoSync = useCallback(() => {
    const cfg = settingsRef.current.syncConfig;
    if (!cfg || cfg.mode === 'none') return;
    if (cfg.mode === 'folder' && !cfg.folderPath) return;
    if (cfg.mode === 'webdav' && !cfg.webdavUrl) return;

    if (autoSyncTimerRef.current !== null) {
      window.clearTimeout(autoSyncTimerRef.current);
    }

    // Debounce auto-sync by 4 seconds after edits so rapid saves batch cleanly
    autoSyncTimerRef.current = window.setTimeout(async () => {
      autoSyncTimerRef.current = null;
      if (isAutoSyncingRef.current) return;

      const latestCfg = settingsRef.current.syncConfig;
      if (!latestCfg || latestCfg.mode === 'none') return;

      isAutoSyncingRef.current = true;
      try {
        const res =
          latestCfg.mode === 'folder' && latestCfg.folderPath
            ? await syncWithLocalFolder(latestCfg.folderPath)
            : latestCfg.mode === 'webdav' && latestCfg.webdavUrl
            ? await syncWithWebDAV(latestCfg)
            : null;

        if (res?.success) {
          const nextSyncConfig = {
            ...settingsRef.current.syncConfig,
            lastSyncedAt: new Date().toISOString(),
          };
          setSettings((prev) => ({ ...prev, syncConfig: nextSyncConfig }));
          await updateSetting('syncConfig', nextSyncConfig);
        }
      } catch (err) {
        console.warn('Background auto-sync failed:', err);
      } finally {
        isAutoSyncingRef.current = false;
      }
    }, 4000);
  }, []);

  useEffect(() => {
    const unsubscribe = pluginManager.subscribe(() => {
      setPlugins([...pluginManager.getPlugins()]);
    });

    async function init() {
      let loadedSettings = getDefaultSettings();
      let persistedConfigs = new Map();

      try {
        loadedSettings = await initializeDatabase();
        persistedConfigs = await loadPluginConfigs();
      } catch (err) {
        console.error('Failed to initialize IndexedDB, falling back to defaults:', err);
      }

      // Optional URL overrides (?lang=en|ru&view=day|notes|settings&theme=light|dark|amoled)
      const params = new URLSearchParams(window.location.search);
      const paramLang = params.get('lang');
      const paramView = params.get('view') as ActiveView | null;
      const paramTheme = params.get('theme');

      if (paramLang === 'en' || paramLang === 'ru') {
        loadedSettings.language = paramLang;
      }
      if (paramView && VALID_VIEWS.includes(paramView)) {
        loadedSettings.activeView = paramView;
      }
      if (paramTheme === 'light' || paramTheme === 'dark' || paramTheme === 'amoled') {
        loadedSettings.theme = paramTheme;
      }

      setSettings(loadedSettings);

      for (const plugin of builtInPlugins) {
        pluginManager.registerPlugin(plugin, persistedConfigs.get(plugin.id));
      }
      setPlugins([...pluginManager.getPlugins()]);
      setIsReady(true);

      // Background auto-discovery of Obsidian vaults on Linux / Android
      scanForObsidianVaults().catch(() => null);
    }

    init();

    const handlePermissionsUpdated = () => {
      scanForObsidianVaults().catch(() => null);
    };
    window.addEventListener('daydock-permissions-updated', handlePermissionsUpdated);

    return () => {
      unsubscribe();
      window.removeEventListener('daydock-permissions-updated', handlePermissionsUpdated);
      if (autoSyncTimerRef.current !== null) {
        window.clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, [scanForObsidianVaults]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark', 'amoled');
    if (settings.theme === 'amoled') {
      root.classList.add('dark', 'amoled');
    } else {
      root.classList.add(settings.theme);
    }
    root.lang = settings.language;
  }, [settings.theme, settings.language]);

  const handleUpdateSettings = async (newSettings: Partial<UserSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    for (const [key, val] of Object.entries(newSettings)) {
      await updateSetting(key as keyof UserSettings, val as any);
    }
  };

  const handleTogglePlugin = async (pluginId: string, enabled: boolean) => {
    pluginManager.togglePlugin(pluginId, enabled);
    const plugin = pluginManager.getPlugin(pluginId);
    if (plugin) {
      await savePluginConfig({
        id: plugin.id,
        enabled: plugin.enabled,
        settings: plugin.settings,
      });
    }
  };

  const handleUpdatePluginSetting = async (pluginId: string, key: string, value: any) => {
    pluginManager.updatePluginSettings(pluginId, { [key]: value });
    const plugin = pluginManager.getPlugin(pluginId);
    if (plugin) {
      await savePluginConfig({
        id: plugin.id,
        enabled: plugin.enabled,
        settings: plugin.settings,
      });
    }
  };

  const handleSaveEvent = async (event: Event) => {
    const processed = pluginManager.runEventCreateHooks(event);
    await db.events.put(processed);
    scheduleAutoSync();
  };

  const handleDeleteEvent = async (id: string) => {
    await db.events.delete(id);
    scheduleAutoSync();
  };

  const handleAddBatchEvents = async (batch: Event[]) => {
    for (const ev of batch) {
      const processed = pluginManager.runEventCreateHooks(ev);
      await db.events.put(processed);
    }
    scheduleAutoSync();
  };

  const handleSaveNote = async (note: Note) => {
    const processed = pluginManager.runNoteSaveHooks(note);
    await db.notes.put(processed);
    scheduleAutoSync();
  };

  const handleCreateNote = async (customTitle?: string) => {
    const t = getTranslations(settings.language);
    const title = customTitle?.trim() || t.notes.untitledNote;
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]+/gi, '-')
        .replace(/^-|-$/g, '') || 'untitled';
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title,
      path: `Notes/${slug}.md`,
      content: customTitle ? `# ${title}\n\n` : t.notes.untitledContent,
      tags: ['notes'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.notes.put(newNote);
    await handleUpdateSettings({ activeNoteId: newNote.id });
    scheduleAutoSync();
  };

  const handleCreateDailyNote = async (dateISO: string) => {
    const isRu = settings.language === 'ru';
    const title = isRu ? `Заметка дня: ${dateISO}` : `Daily Note: ${dateISO}`;
    const newNote: Note = {
      id: `note-daily-${dateISO}`,
      title,
      path: `Daily/${dateISO}.md`,
      scheduledDate: dateISO,
      tags: ['daily'],
      content: `---\ntitle: "${title}"\nscheduled: ${dateISO}\ntags: [daily]\n---\n\n# ${title}\n\n- [ ] \n`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.notes.put(newNote);
    await handleUpdateSettings({ activeView: 'notes', activeNoteId: newNote.id });
    scheduleAutoSync();
  };

  const handleDeleteNote = async (id: string) => {
    await db.notes.delete(id);
    if (settings.activeNoteId === id) {
      const remaining = notes.filter((n) => n.id !== id);
      await handleUpdateSettings({ activeNoteId: remaining[0]?.id });
    }
    scheduleAutoSync();
  };

  const handleConnectObsidianVault = async (vault: ObsidianVault) => {
    await handleUpdateSettings({
      dismissedObsidianPrompt: true,
      syncConfig: {
        ...settings.syncConfig,
        mode: 'folder',
        folderPath: vault.path,
        connectedVaultName: vault.name,
      },
    });
    const res = await syncWithLocalFolder(vault.path);
    if (res.success) {
      await handleUpdateSettings({
        syncConfig: {
          ...settings.syncConfig,
          mode: 'folder',
          folderPath: vault.path,
          connectedVaultName: vault.name,
          lastSyncedAt: new Date().toISOString(),
        },
      });
    }
  };

  const handleImportObsidianVault = async (vault: ObsidianVault) => {
    await importObsidianVaultCopy(vault.path);
    await handleUpdateSettings({ dismissedObsidianPrompt: true });
  };

  // Active module states
  const holidaysPlugin = plugins.find((p) => p.id === PUBLIC_HOLIDAYS_PLUGIN_ID);
  const templatesPlugin = plugins.find((p) => p.id === OVERNIGHT_TEMPLATES_PLUGIN_ID);
  const buffersPlugin = plugins.find((p) => p.id === EVENT_BUFFERS_PLUGIN_ID);
  const layersPlugin = plugins.find((p) => p.id === CUSTOM_LAYERS_PLUGIN_ID);
  const importerPlugin = plugins.find((p) => p.id === SCHEDULE_IMPORTER_PLUGIN_ID);

  const enableHolidaysModule = Boolean(holidaysPlugin?.enabled);
  const enableTemplates = Boolean(templatesPlugin?.enabled);
  const enableBuffers = Boolean(buffersPlugin?.enabled);
  const enableLayers = Boolean(layersPlugin?.enabled);
  const enableImporter = Boolean(importerPlugin?.enabled);

  const durationPresets = parseDurationPresets(templatesPlugin?.settings?.durationPresets);
  const defaultBufferBefore = Number(buffersPlugin?.settings?.defaultBeforeMinutes ?? 30);
  const defaultBufferAfter = Number(buffersPlugin?.settings?.defaultAfterMinutes ?? 20);

  const demoItemCount =
    events.filter((e) => e.isDemo).length + notes.filter((n) => n.isDemo).length;

  const t = getTranslations(settings.language);
  const themeClass =
    settings.theme === 'amoled' ? 'amoled dark' : settings.theme === 'dark' ? 'dark' : 'light';

  if (!isReady) {
    return (
      <div
        className={`flex items-center justify-center h-screen app-bg font-mono text-xs ${themeClass}`}
      >
        <div className="flex items-center gap-2.5 text-secondary">
          <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>{t.loading}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen w-screen overflow-hidden app-bg ${themeClass}`}>
      <Navbar
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onOpenEventModal={() => {
          setEditingEvent(undefined);
          setSlotStartTime(undefined);
          setIsEventModalOpen(true);
        }}
        onOpenImporterModal={() => setIsImporterModalOpen(true)}
        showImporterAction={enableImporter}
      />

      <main className="flex-1 flex overflow-hidden relative">
        {settings.activeView === 'notes' ? (
          <NotesView
            language={settings.language}
            theme={settings.theme}
            notes={notes}
            activeNoteId={settings.activeNoteId}
            onSelectNote={(id) => handleUpdateSettings({ activeNoteId: id })}
            onSaveNote={handleSaveNote}
            onCreateNote={handleCreateNote}
            onDeleteNote={handleDeleteNote}
          />
        ) : settings.activeView === 'settings' ? (
          <SettingsView
            settings={settings}
            plugins={plugins}
            demoItemCount={demoItemCount}
            enableLayers={enableLayers}
            discoveredVaults={discoveredVaults}
            needsFilesAccess={needsFilesAccess}
            onRequestFilesAccess={requestAndroidAllFilesAccess}
            onRescanObsidian={scanForObsidianVaults}
            onUpdateSettings={handleUpdateSettings}
            onTogglePlugin={handleTogglePlugin}
            onUpdatePluginSetting={handleUpdatePluginSetting}
            onOpenMigrationModal={() => setIsMigrationModalOpen(true)}
            onReloadData={() => window.location.reload()}
          />
        ) : (
          <CalendarView
            events={events}
            notes={notes}
            settings={settings}
            selectedDate={selectedDate}
            enableLayers={enableLayers}
            showLayerFilterBar={Boolean(layersPlugin?.settings?.showLayerFilterBar ?? true)}
            showSharedIndicator={Boolean(layersPlugin?.settings?.showSharedIndicator ?? true)}
            enableBuffers={enableBuffers}
            enableHolidaysModule={enableHolidaysModule}
            discoveredVaults={discoveredVaults}
            needsFilesAccess={needsFilesAccess}
            onRequestFilesAccess={requestAndroidAllFilesAccess}
            onSelectDate={setSelectedDate}
            onChangeView={(view) => handleUpdateSettings({ activeView: view })}
            onSelectEvent={(event) => {
              setEditingEvent(event);
              setIsEventModalOpen(true);
            }}
            onSlotClick={(startTimeISO) => {
              setEditingEvent(undefined);
              setSlotStartTime(startTimeISO);
              setIsEventModalOpen(true);
            }}
            onOpenNote={(noteId) => {
              handleUpdateSettings({ activeView: 'notes', activeNoteId: noteId });
            }}
            onCreateDailyNote={handleCreateDailyNote}
            onOpenNewEvent={() => {
              setEditingEvent(undefined);
              setSlotStartTime(undefined);
              setIsEventModalOpen(true);
            }}
            onToggleHolidays={() =>
              handleUpdateSettings({ showHolidays: !settings.showHolidays })
            }
            onOpenMigrationModal={() => setIsMigrationModalOpen(true)}
            onDismissMigrationPrompt={() =>
              handleUpdateSettings({ dismissedMigrationPrompt: true })
            }
            onConnectObsidianVault={handleConnectObsidianVault}
            onImportObsidianVault={handleImportObsidianVault}
            onDismissObsidianPrompt={() =>
              handleUpdateSettings({ dismissedObsidianPrompt: true })
            }
          />
        )}
      </main>

      <BottomNav
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenEventModal={() => {
          setEditingEvent(undefined);
          setSlotStartTime(undefined);
          setIsEventModalOpen(true);
        }}
        onOpenImporterModal={() => setIsImporterModalOpen(true)}
        showImporterAction={enableImporter}
      />

      {isEventModalOpen && (
        <EventModal
          language={settings.language}
          initialStartTimeISO={slotStartTime}
          existingEvent={editingEvent}
          layers={settings.layers}
          notes={notes}
          enableTemplates={enableTemplates}
          durationPresets={durationPresets}
          enableBuffers={enableBuffers}
          defaultBufferBefore={defaultBufferBefore}
          defaultBufferAfter={defaultBufferAfter}
          enableLayers={enableLayers}
          onClose={() => setIsEventModalOpen(false)}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
        />
      )}

      {isImporterModalOpen && enableImporter && (
        <ScheduleImporterModal
          language={settings.language}
          defaultKeyword={
            settings.defaultImportKeyword ||
            String(importerPlugin?.settings?.defaultKeyword || '')
          }
          defaultStartTime={String(importerPlugin?.settings?.defaultStartTime || '09:00')}
          defaultDurationHours={Number(importerPlugin?.settings?.defaultTemplateHours || 8)}
          durationPresets={durationPresets}
          layers={settings.layers}
          defaultBufferBefore={defaultBufferBefore}
          defaultBufferAfter={defaultBufferAfter}
          enableBuffers={enableBuffers}
          onClose={() => setIsImporterModalOpen(false)}
          onAddBatchEvents={handleAddBatchEvents}
          onSaveDefaultKeyword={(kw) => handleUpdateSettings({ defaultImportKeyword: kw })}
        />
      )}

      {isMigrationModalOpen && (
        <CalendarMigrationModal
          language={settings.language}
          layers={settings.layers}
          existingEvents={events}
          onClose={() => setIsMigrationModalOpen(false)}
          onImportEvents={handleAddBatchEvents}
        />
      )}
    </div>
  );
};
