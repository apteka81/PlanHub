import React, { useState } from 'react';
import { UserSettings, DayDockPlugin } from '../../types';
import { pluginManager } from '../../core/pluginSystem';
import { exportDatabaseBackup, importDatabaseBackup } from '../../db/database';
import { Settings, Zap, Download, Upload, Check, Palette, Moon, Sun, Layers, Users } from 'lucide-react';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onReloadData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onReloadData
}) => {
  const [plugins, setPlugins] = useState<DayDockPlugin[]>(pluginManager.getPlugins());
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleTogglePlugin = (pluginId: string, enabled: boolean) => {
    pluginManager.togglePlugin(pluginId, enabled);
    setPlugins([...pluginManager.getPlugins()]);
  };

  const handlePluginSettingChange = (pluginId: string, key: string, value: any) => {
    pluginManager.updatePluginSettings(pluginId, { [key]: value });
    setPlugins([...pluginManager.getPlugins()]);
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
      const content = evt.target?.result as string;
      const success = await importDatabaseBackup(content);
      if (success) {
        setImportStatus('Резервная копия успешно восстановлена!');
        onReloadData();
      } else {
        setImportStatus('Ошибка при импорте резервной копии.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-5xl mx-auto space-y-6 text-zinc-100 pb-24">

      {/* Header */}
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
        <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Настройки и Плагины</h1>
          <p className="text-xs text-zinc-400">Кастомизация приложения и управление внешними плагинами</p>
        </div>
      </div>

      {/* Section 1: Appearance & Theme */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-sm text-zinc-200">
          <Palette className="w-4 h-4 text-indigo-400" />
          <span>Внешний вид и Тема</span>
        </div>

        {/* Theme Select */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => onUpdateSettings({ theme: 'light' })}
            className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
              settings.theme === 'light' ? 'bg-indigo-600/15 border-indigo-500 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sun className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-medium">Светлая</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ theme: 'dark' })}
            className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
              settings.theme === 'dark' ? 'bg-indigo-600/15 border-indigo-500 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Moon className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-medium">Тёмная</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ theme: 'amoled' })}
            className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
              settings.theme === 'amoled' ? 'bg-indigo-600/15 border-indigo-500 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="w-5 h-5 rounded-full bg-black border border-indigo-400 flex items-center justify-center text-[9px] font-bold text-indigo-400">
              OLED
            </div>
            <span className="text-xs font-medium">AMOLED Black</span>
          </button>
        </div>

        {/* Scale Slider */}
        <div className="pt-2">
          <label className="text-xs font-medium text-zinc-300 flex items-center justify-between mb-1">
            <span>Высота часового слота в сетке:</span>
            <span className="font-mono text-indigo-400">{settings.hourScale}px</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            step="4"
            value={settings.hourScale}
            onChange={e => onUpdateSettings({ hourScale: Number(e.target.value) })}
            className="w-full accent-indigo-500 bg-zinc-800 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      {/* Section 2: Plugin Engine Manager */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-sm text-zinc-200">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Менеджер плагинов (DayDock Plugin Engine)</span>
        </div>

        <div className="space-y-4">
          {plugins.map(plugin => (
            <div
              key={plugin.id}
              className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-white">{plugin.name}</h3>
                    <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.2 rounded">
                      v{plugin.version}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{plugin.description}</p>
                </div>

                {/* Plugin Enable Switch */}
                <button
                  onClick={() => handleTogglePlugin(plugin.id, !plugin.enabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                    plugin.enabled ? 'bg-indigo-600' : 'bg-zinc-800'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      plugin.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Generated Settings Form Schema */}
              {plugin.enabled && plugin.settingsSchema && plugin.settingsSchema.length > 0 && (
                <div className="pt-3 border-t border-zinc-900 space-y-2">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Настройки плагина:
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {plugin.settingsSchema.map(schema => (
                      <div key={schema.key} className="space-y-1">
                        <label className="text-xs text-zinc-300 font-medium">{schema.label}</label>
                        {schema.type === 'boolean' ? (
                          <input
                            type="checkbox"
                            checked={plugin.settings[schema.key] ?? schema.default}
                            onChange={e => handlePluginSettingChange(plugin.id, schema.key, e.target.checked)}
                            className="ml-2 accent-indigo-500"
                          />
                        ) : (
                          <input
                            type={schema.type === 'number' ? 'number' : 'text'}
                            value={plugin.settings[schema.key] ?? schema.default}
                            onChange={e => handlePluginSettingChange(plugin.id, schema.key, schema.type === 'number' ? Number(e.target.value) : e.target.value)}
                            className="w-full px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Backup & Local-First Export */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-sm text-zinc-200">
          <Layers className="w-4 h-4 text-indigo-400" />
          <span>Локальный бэкап и Экспорт данных (Local-First)</span>
        </div>

        <p className="text-xs text-zinc-400">
          Все ваши данные (события, заметки, плагины) хранятся исключительно на вашем устройстве в локальной базе Dexie.js (IndexedDB). Вы можете экспортировать бэкап в 1 клик.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={handleExportBackup}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-md shadow-indigo-600/20 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Экспортировать бэкап (JSON)</span>
          </button>

          <label className="flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-medium cursor-pointer transition-colors border border-zinc-700">
            <Upload className="w-4 h-4" />
            <span>Восстановить из бэкапа</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>

        {importStatus && (
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{importStatus}</span>
          </div>
        )}
      </div>

    </div>
  );
};
