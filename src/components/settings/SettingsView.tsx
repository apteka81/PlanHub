import React, { useState } from 'react';
import { CalendarLayer, DayDockPlugin, ObsidianVault, SyncConfig, UserSettings } from '../../types';
import { getTranslations } from '../../i18n/translations';
import { POPULAR_COUNTRIES } from '../../services/holidaysService';
import { pickDirectoryDialog } from '../../services/tauriBridge';
import {
  importMarkdownFilesFromBrowser,
  importObsidianVaultCopy,
  syncWithLocalFolder,
  syncWithWebDAV,
} from '../../services/syncService';
import {
  clearDemoData,
  exportDatabaseBackup,
  importDatabaseBackup,
  restoreDemoData,
} from '../../db/database';
import {
  Sliders,
  Puzzle,
  Download,
  Upload,
  Check,
  Palette,
  Moon,
  Sun,
  Layers,
  Plus,
  Trash2,
  Database,
  Sparkles,
  Users,
  FolderSync,
  RefreshCw,
  HardDrive,
  Cloud,
  DownloadCloud,
  FolderOpen,
  Flag,
} from 'lucide-react';

interface SettingsViewProps {
  settings: UserSettings;
  plugins: DayDockPlugin[];
  demoItemCount: number;
  enableLayers: boolean;
  discoveredVaults: ObsidianVault[];
  needsFilesAccess?: boolean;
  onRequestFilesAccess?: () => void;
  onRescanObsidian: () => Promise<void>;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onTogglePlugin: (pluginId: string, enabled: boolean) => void;
  onUpdatePluginSetting: (pluginId: string, key: string, value: any) => void;
  onOpenMigrationModal: () => void;
  onReloadData: () => void;
}

const LAYER_COLORS = ['#6366f1', '#10b981', '#ec4899', '#3b82f6', '#f59e0b', '#8b5cf6', '#14b8a6'];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  plugins,
  demoItemCount,
  enableLayers,
  discoveredVaults,
  needsFilesAccess,
  onRequestFilesAccess,
  onRescanObsidian,
  onUpdateSettings,
  onTogglePlugin,
  onUpdatePluginSetting,
  onOpenMigrationModal,
  onReloadData,
}) => {
  const t = getTranslations(settings.language);
  const isRu = settings.language === 'ru';

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [syncStatusMessage, setSyncStatusMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [newLayerName, setNewLayerName] = useState('');
  const [newLayerColor, setNewLayerColor] = useState(LAYER_COLORS[3]);
  const [newLayerShared, setNewLayerShared] = useState(false);

  const syncConfig = settings.syncConfig || { mode: 'none' };

  const updateSyncConfig = (patch: Partial<SyncConfig>) => {
    onUpdateSettings({
      syncConfig: {
        ...syncConfig,
        ...patch,
      },
    });
  };

  const handleBrowseFolder = async () => {
    const selected = await pickDirectoryDialog(t.sync.folderPathLabel);
    if (selected) {
      updateSyncConfig({ mode: 'folder', folderPath: selected });
    }
  };

  const handleConnectVault = async (vault: ObsidianVault) => {
    updateSyncConfig({
      mode: 'folder',
      folderPath: vault.path,
      connectedVaultName: vault.name,
    });
    setIsSyncing(true);
    const res = await syncWithLocalFolder(vault.path);
    setSyncStatusMessage(res.message);
    if (res.success) {
      updateSyncConfig({
        mode: 'folder',
        folderPath: vault.path,
        connectedVaultName: vault.name,
        lastSyncedAt: new Date().toISOString(),
      });
    }
    setIsSyncing(false);
  };

  const handleImportVaultCopy = async (vault: ObsidianVault) => {
    setIsSyncing(true);
    const res = await importObsidianVaultCopy(vault.path);
    setSyncStatusMessage(res.message);
    setIsSyncing(false);
  };

  const handleRunSyncNow = async () => {
    setIsSyncing(true);
    setSyncStatusMessage(null);
    let res;
    if (syncConfig.mode === 'folder' && syncConfig.folderPath) {
      res = await syncWithLocalFolder(syncConfig.folderPath);
    } else if (syncConfig.mode === 'webdav') {
      res = await syncWithWebDAV(syncConfig);
    } else {
      setIsSyncing(false);
      return;
    }
    setSyncStatusMessage(res.message);
    if (res.success) {
      updateSyncConfig({ lastSyncedAt: new Date().toISOString() });
    }
    setIsSyncing(false);
  };

  const handleBrowserMdImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsSyncing(true);
    const res = await importMarkdownFilesFromBrowser(files);
    setSyncStatusMessage(res.message);
    setIsSyncing(false);
  };

  const handleAddLayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLayerName.trim()) return;
    const nextLayer: CalendarLayer = {
      id: `layer-${Date.now()}`,
      name: newLayerName.trim(),
      color: newLayerColor,
      isShared: newLayerShared,
    };
    onUpdateSettings({ layers: [...settings.layers, nextLayer] });
    setNewLayerName('');
    setNewLayerShared(false);
  };

  const handleRemoveLayer = (id: string) => {
    if (settings.layers.length <= 1) return;
    onUpdateSettings({ layers: settings.layers.filter((l) => l.id !== id) });
  };

  const handleExportBackup = async () => {
    const jsonStr = await exportDatabaseBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DayDock-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const content = String(evt.target?.result || '');
      const success = await importDatabaseBackup(content);
      if (success) {
        setStatusMessage(t.settings.backupSuccess);
        onReloadData();
      } else {
        setStatusMessage(t.settings.backupError);
      }
    };
    reader.readAsText(file);
  };

  const handleClearDemo = async () => {
    await clearDemoData();
    setStatusMessage(t.settings.demoClearedStatus);
  };

  const handleRestoreDemo = async () => {
    await restoreDemoData(settings.language);
    setStatusMessage(t.settings.demoRestoredStatus);
  };

  return (
    <div className="flex-1 overflow-y-auto app-bg text-primary pb-24">
      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-theme pb-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-primary">{t.settings.title}</h1>
            <p className="text-xs text-secondary">{t.settings.subtitle}</p>
          </div>
        </div>

        {/* Section 1: Modular Ecosystem (Plugins) */}
        <section className="surface-bg border border-theme rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 font-semibold text-sm text-primary">
              <Puzzle className="w-4 h-4 text-emerald-500" />
              <span>{t.settings.modulesTitle}</span>
            </div>
            <p className="text-xs text-secondary">{t.settings.modulesSubtitle}</p>
          </div>

          <div className="space-y-3">
            {plugins.map((plugin) => {
              const displayName = isRu && plugin.nameRu ? plugin.nameRu : plugin.name;
              const displayDesc =
                isRu && plugin.descriptionRu ? plugin.descriptionRu : plugin.description;

              return (
                <div
                  key={plugin.id}
                  className="p-4 rounded-xl app-bg border border-theme space-y-3 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="font-semibold text-sm text-primary">{displayName}</h3>
                        <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                          v{plugin.version}
                        </span>
                      </div>
                      <p className="text-xs text-secondary mt-1 leading-relaxed">{displayDesc}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={plugin.enabled}
                      onClick={() => onTogglePlugin(plugin.id, !plugin.enabled)}
                      className={`shrink-0 w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                        plugin.enabled ? 'bg-indigo-600' : 'elevated-bg border border-theme'
                      }`}
                      title={displayName}
                    >
                      <span
                        className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                          plugin.enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {plugin.enabled && plugin.settingsSchema && plugin.settingsSchema.length > 0 && (
                    <div className="pt-3 border-t border-theme-subtle space-y-2.5">
                      <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">
                        {t.settings.moduleSettingsLabel}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {plugin.settingsSchema.map((schema) => {
                          const label = isRu && schema.labelRu ? schema.labelRu : schema.label;
                          const val = plugin.settings[schema.key] ?? schema.default;

                          return (
                            <div key={schema.key} className="space-y-1">
                              {schema.type === 'boolean' ? (
                                <label className="flex items-center gap-2 text-xs text-secondary cursor-pointer pt-1">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(val)}
                                    onChange={(e) =>
                                      onUpdatePluginSetting(plugin.id, schema.key, e.target.checked)
                                    }
                                    className="accent-indigo-500 rounded"
                                  />
                                  <span>{label}</span>
                                </label>
                              ) : (
                                <>
                                  <label className="text-xs text-secondary block">{label}</label>
                                  <input
                                    type={schema.type === 'number' ? 'number' : 'text'}
                                    value={val}
                                    onChange={(e) =>
                                      onUpdatePluginSetting(
                                        plugin.id,
                                        schema.key,
                                        schema.type === 'number'
                                          ? Number(e.target.value)
                                          : e.target.value
                                      )
                                    }
                                    className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs text-primary focus:outline-none focus:border-indigo-500"
                                  />
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 2: Obsidian Vault Auto-Discovery, NAS Folder & WebDAV Sync */}
        <section className="surface-bg border border-theme rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 font-semibold text-sm text-primary">
              <FolderSync className="w-4 h-4 text-indigo-400" />
              <span>{t.sync.title}</span>
            </div>
            <p className="text-xs text-secondary">{t.sync.subtitle}</p>
          </div>

          {/* Obsidian Auto-Discovery Block */}
          <div className="p-3.5 rounded-xl app-bg border border-theme space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-primary">{t.sync.obsidianTitle}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRescanObsidian()}
                  className="flex items-center gap-1 px-2.5 py-1 elevated-bg border border-theme rounded-lg text-[11px] font-medium text-secondary hover:text-primary transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{t.sync.scanObsidianBtn}</span>
                </button>
                <label className="flex items-center gap-1 px-2.5 py-1 elevated-bg border border-theme rounded-lg text-[11px] font-medium text-secondary hover:text-primary cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  <span>{t.sync.importMdFilesBtn}</span>
                  <input
                    type="file"
                    accept=".md,text/markdown"
                    multiple
                    onChange={handleBrowserMdImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {needsFilesAccess && onRequestFilesAccess && (
              <div className="p-3 rounded-lg surface-bg border border-amber-500/30 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-secondary leading-relaxed max-w-md">
                  {t.sync.filesAccessHint}
                </p>
                <button
                  type="button"
                  onClick={onRequestFilesAccess}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[11px] font-medium shrink-0 transition-colors"
                >
                  {t.sync.grantFilesAccessBtn}
                </button>
              </div>
            )}

            {discoveredVaults.length > 0 ? (
              <div className="space-y-2">
                {discoveredVaults.map((vault) => (
                  <div
                    key={vault.path}
                    className="p-3 rounded-lg surface-bg border border-indigo-500/25 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-primary">
                        {t.sync.obsidianFoundPrefix} {vault.name} ({vault.noteCount}{' '}
                        {t.sync.notesCountSuffix})
                      </div>
                      <div className="text-[10px] font-mono text-muted truncate">{vault.path}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleConnectVault(vault)}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-medium"
                      >
                        {t.sync.connectTwoWayBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleImportVaultCopy(vault)}
                        className="px-2.5 py-1 elevated-bg border border-theme text-primary rounded-lg text-[11px] font-medium"
                      >
                        {t.sync.importCopyBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-muted">{t.sync.noVaultsFound}</p>
            )}
          </div>

          {/* Sync Mode Selector: Off / Local & NAS Folder / WebDAV */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['none', t.sync.modeOff, Database],
                ['folder', t.sync.modeFolder, HardDrive],
                ['webdav', t.sync.modeWebdav, Cloud],
              ] as const
            ).map(([mode, label, Icon]) => (
              <button
                type="button"
                key={mode}
                onClick={() => updateSyncConfig({ mode })}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-medium transition-all ${
                  syncConfig.mode === mode
                    ? 'bg-indigo-500/12 border-indigo-500 text-primary'
                    : 'app-bg border-theme text-secondary hover:text-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {/* Mode 1: Folder / Mounted NAS Share */}
          {syncConfig.mode === 'folder' && (
            <div className="p-3.5 rounded-xl app-bg border border-theme space-y-2.5">
              <label className="text-xs font-medium text-secondary block">
                {t.sync.folderPathLabel}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={syncConfig.folderPath || ''}
                  onChange={(e) => updateSyncConfig({ folderPath: e.target.value })}
                  placeholder={t.sync.folderPathPlaceholder}
                  className="flex-1 px-3 py-1.5 surface-bg border border-theme rounded-lg text-xs font-mono text-primary placeholder:text-muted focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleBrowseFolder}
                  className="flex items-center gap-1 px-3 py-1.5 elevated-bg border border-theme rounded-lg text-xs font-medium text-primary hover:bg-indigo-500/10 shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{t.sync.pickFolderBtn}</span>
                </button>
              </div>
              <p className="text-[11px] text-muted">{t.sync.folderHint}</p>
            </div>
          )}

          {/* Mode 2: WebDAV NAS Client */}
          {syncConfig.mode === 'webdav' && (
            <div className="p-3.5 rounded-xl app-bg border border-theme space-y-3">
              <div>
                <label className="text-xs font-medium text-secondary block mb-1">
                  {t.sync.webdavUrlLabel}
                </label>
                <input
                  type="url"
                  value={syncConfig.webdavUrl || ''}
                  onChange={(e) => updateSyncConfig({ webdavUrl: e.target.value })}
                  placeholder={t.sync.webdavUrlPlaceholder}
                  className="w-full px-3 py-1.5 surface-bg border border-theme rounded-lg text-xs font-mono text-primary placeholder:text-muted focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-secondary block mb-1">
                    {t.sync.webdavUserLabel}
                  </label>
                  <input
                    type="text"
                    value={syncConfig.webdavUsername || ''}
                    onChange={(e) => updateSyncConfig({ webdavUsername: e.target.value })}
                    className="w-full px-3 py-1.5 surface-bg border border-theme rounded-lg text-xs text-primary focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-secondary block mb-1">
                    {t.sync.webdavPassLabel}
                  </label>
                  <input
                    type="password"
                    value={syncConfig.webdavPassword || ''}
                    onChange={(e) => updateSyncConfig({ webdavPassword: e.target.value })}
                    className="w-full px-3 py-1.5 surface-bg border border-theme rounded-lg text-xs text-primary focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-muted">{t.sync.webdavHint}</p>
            </div>
          )}

          {syncConfig.mode !== 'none' && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={isSyncing}
                onClick={handleRunSyncNow}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-medium shadow-xs transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? t.sync.syncing : t.sync.syncNowBtn}</span>
              </button>

              {syncConfig.lastSyncedAt && (
                <span className="text-[11px] font-mono text-muted">
                  {t.sync.lastSyncedLabel}{' '}
                  {new Date(syncConfig.lastSyncedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>
          )}

          <p className="text-[11px] text-muted">{t.sync.conflictNote}</p>

          {syncStatusMessage && (
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 text-xs">
              {syncStatusMessage}
            </div>
          )}
        </section>

        {/* Section 3: Import from Other Calendars */}
        <section className="surface-bg border border-theme rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 max-w-xl">
            <div className="flex items-center gap-2 font-semibold text-sm text-primary">
              <DownloadCloud className="w-4 h-4 text-indigo-400" />
              <span>{t.settings.migrationCardTitle}</span>
            </div>
            <p className="text-xs text-secondary">{t.settings.migrationCardSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={onOpenMigrationModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-xs transition-colors shrink-0"
          >
            <DownloadCloud className="w-4 h-4" />
            <span>{t.settings.openMigrationBtn}</span>
          </button>
        </section>

        {/* Section 4: Custom Contexts & Layers */}
        {enableLayers && (
          <section className="surface-bg border border-theme rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-semibold text-sm text-primary">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>{t.settings.layersTitle}</span>
              </div>
              <p className="text-xs text-secondary">{t.settings.layersSubtitle}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {settings.layers.map((layer) => (
                <div
                  key={layer.id}
                  className="flex items-center gap-2 px-3 py-1.5 app-bg border border-theme rounded-xl text-xs"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span className="font-medium text-primary">{layer.name}</span>
                  {layer.isShared && <Users className="w-3 h-3 text-pink-400" />}
                  {settings.layers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLayer(layer.id)}
                      className="text-muted hover:text-red-500 transition-colors ml-0.5"
                      title={t.settings.removeLayerTooltip}
                      aria-label={t.settings.removeLayerTooltip}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddLayer}
              className="flex flex-wrap items-center gap-2 pt-2 border-t border-theme-subtle"
            >
              <input
                type="text"
                value={newLayerName}
                onChange={(e) => setNewLayerName(e.target.value)}
                placeholder={t.settings.newLayerPlaceholder}
                className="flex-1 min-w-[180px] px-3 py-1.5 app-bg border border-theme rounded-lg text-xs text-primary placeholder:text-muted focus:outline-none focus:border-indigo-500"
              />

              <div className="flex items-center gap-1.5">
                {LAYER_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setNewLayerColor(c)}
                    className={`w-5 h-5 rounded-full transition-transform ${
                      newLayerColor === c ? 'scale-125 ring-2 ring-indigo-500 ring-offset-1' : ''
                    }`}
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>

              <label className="flex items-center gap-1.5 text-xs text-secondary cursor-pointer px-1">
                <input
                  type="checkbox"
                  checked={newLayerShared}
                  onChange={(e) => setNewLayerShared(e.target.checked)}
                  className="accent-pink-500 rounded"
                />
                <span>{t.settings.sharedLayerLabel}</span>
              </label>

              <button
                type="submit"
                className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.settings.addLayerBtn}</span>
              </button>
            </form>
          </section>
        )}

        {/* Section 5: Appearance, Language & Region (Public Holidays) */}
        <section className="surface-bg border border-theme rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-sm text-primary">
            <Palette className="w-4 h-4 text-indigo-400" />
            <span>{t.settings.appearanceTitle}</span>
          </div>

          {/* Language Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-secondary">{t.settings.languageLabel}</span>
            <div className="flex items-center gap-1 elevated-bg p-1 rounded-xl border border-theme">
              <button
                type="button"
                onClick={() => onUpdateSettings({ language: 'en' })}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  settings.language === 'en'
                    ? 'bg-indigo-600 text-white'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ language: 'ru' })}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  settings.language === 'ru'
                    ? 'bg-indigo-600 text-white'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                Русский
              </button>
            </div>
          </div>

          {/* Country & Offline Public Holidays */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-xs font-medium text-secondary flex items-center gap-1.5 mb-1">
                <Flag className="w-3.5 h-3.5 text-amber-500" />
                <span>{t.settings.countryLabel}</span>
              </label>
              <select
                value={settings.countryCode}
                onChange={(e) => onUpdateSettings({ countryCode: e.target.value })}
                className="w-full px-3 py-2 app-bg border border-theme rounded-xl text-xs text-primary focus:outline-none focus:border-indigo-500"
              >
                {POPULAR_COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {isRu ? country.nameRu : country.nameEn} ({country.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <label className="w-full flex items-center justify-between gap-2 px-3 py-2 app-bg border border-theme rounded-xl text-xs text-primary cursor-pointer">
                <span>{t.settings.holidaysToggleLabel}</span>
                <input
                  type="checkbox"
                  checked={settings.showHolidays}
                  onChange={(e) => onUpdateSettings({ showHolidays: e.target.checked })}
                  className="accent-amber-500 rounded"
                />
              </label>
            </div>
          </div>

          {/* Theme Selector */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-secondary block">{t.settings.themeLabel}</span>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                  settings.theme === 'light'
                    ? 'bg-indigo-500/12 border-indigo-500 text-primary'
                    : 'app-bg border-theme text-secondary hover:text-primary'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-medium">{t.settings.themeLight}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                  settings.theme === 'dark'
                    ? 'bg-indigo-500/12 border-indigo-500 text-primary'
                    : 'app-bg border-theme text-secondary hover:text-primary'
                }`}
              >
                <Moon className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-medium">{t.settings.themeDark}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'amoled' })}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                  settings.theme === 'amoled'
                    ? 'bg-indigo-500/12 border-indigo-500 text-primary'
                    : 'app-bg border-theme text-secondary hover:text-primary'
                }`}
              >
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black text-indigo-400 border border-indigo-500/40">
                  OLED
                </span>
                <span className="text-xs font-medium">{t.settings.themeAmoled}</span>
              </button>
            </div>
          </div>

          {/* Hour Scale */}
          <div className="pt-1">
            <label className="text-xs font-medium text-secondary flex items-center justify-between mb-1.5">
              <span>{t.settings.hourScaleLabel}</span>
              <span className="font-mono text-indigo-400">{settings.hourScale}px</span>
            </label>
            <input
              type="range"
              min="44"
              max="96"
              step="4"
              value={settings.hourScale}
              onChange={(e) => onUpdateSettings({ hourScale: Number(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>
        </section>

        {/* Section 6: Local-First Backup & Onboarding Sandbox */}
        <section className="surface-bg border border-theme rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold text-sm text-primary">
              <Database className="w-4 h-4 text-indigo-400" />
              <span>{t.settings.dataTitle}</span>
            </div>
            <p className="text-xs text-secondary leading-relaxed">{t.settings.dataDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.settings.exportBtn}</span>
            </button>

            <label className="flex items-center gap-1.5 px-3.5 py-2 elevated-bg hover:bg-indigo-500/10 text-primary rounded-xl text-xs font-medium cursor-pointer transition-colors border border-theme">
              <Upload className="w-4 h-4 text-indigo-400" />
              <span>{t.settings.importBtn}</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>

            {demoItemCount > 0 ? (
              <button
                type="button"
                onClick={handleClearDemo}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/25 rounded-xl text-xs font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>
                  {t.settings.clearDemoBtn} ({demoItemCount})
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRestoreDemo}
                className="flex items-center gap-1.5 px-3.5 py-2 elevated-bg hover:bg-indigo-500/10 text-secondary hover:text-primary border border-theme rounded-xl text-xs font-medium transition-colors"
              >
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>{t.settings.restoreDemoBtn}</span>
              </button>
            )}
          </div>

          {demoItemCount === 0 && !statusMessage && (
            <p className="text-[11px] text-muted">{t.settings.demoEmptyHint}</p>
          )}

          {statusMessage && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
