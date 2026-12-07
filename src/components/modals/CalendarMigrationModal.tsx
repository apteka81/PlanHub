import React, { useEffect, useState } from 'react';
import { CalendarLayer, DiscoveredCalendar, Event, Language } from '../../types';
import { getTranslations } from '../../i18n/translations';
import {
  discoverSystemCalendarsNative,
  fetchTextCrossPlatform,
  invokeTauri,
  readAndroidCalendarEvents,
  requestAndroidCalendarPermission,
} from '../../services/tauriBridge';
import { deduplicateImportedEvents, parseIcsContent } from '../../services/icsParser';
import {
  X,
  Calendar,
  Upload,
  Globe,
  RefreshCw,
  Check,
  ShieldCheck,
  Smartphone,
  Loader2,
} from 'lucide-react';

interface CalendarMigrationModalProps {
  language: Language;
  layers: CalendarLayer[];
  existingEvents: Event[];
  onClose: () => void;
  onImportEvents: (events: Event[]) => Promise<void>;
}

export const CalendarMigrationModal: React.FC<CalendarMigrationModalProps> = ({
  language,
  layers,
  existingEvents,
  onClose,
  onImportEvents,
}) => {
  const t = getTranslations(language);
  const [activeTab, setActiveTab] = useState<'device' | 'file' | 'url'>('device');
  const [targetLayerId, setTargetLayerId] = useState(layers[0]?.id || 'layer-work');

  const [calendars, setCalendars] = useState<DiscoveredCalendar[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [needsPermission, setNeedsPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [icsUrl, setIcsUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const scanDeviceCalendars = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    const result = await discoverSystemCalendarsNative();
    setNeedsPermission(Boolean(result.needsPermission));
    setCalendars((prev) => {
      const manual = prev.filter((c) => c.source === 'ics-file' || c.source === 'ics-url');
      return [...result.calendars, ...manual];
    });
    setSelectedIds(new Set(result.calendars.map((c) => c.id)));
    setIsLoading(false);
  };

  useEffect(() => {
    scanDeviceCalendars();

    const handlePermissionsUpdated = () => {
      scanDeviceCalendars();
    };
    window.addEventListener('daydock-permissions-updated', handlePermissionsUpdated);
    return () => {
      window.removeEventListener('daydock-permissions-updated', handlePermissionsUpdated);
    };
  }, []);

  const toggleCalendar = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleIcsFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMsg(null);
    const targetLayer = layers.find((l) => l.id === targetLayerId) || layers[0];
    const discovered: DiscoveredCalendar[] = [];

    for (const file of Array.from(files)) {
      const text = await file.text();
      const parsed = parseIcsContent(text, {
        sourceName: file.name.replace(/\.ics$/i, ''),
        layerId: targetLayerId,
        color: targetLayer?.color || '#6366f1',
      });
      discovered.push({
        id: `ics-file-${file.name}-${Date.now()}`,
        name: file.name.replace(/\.ics$/i, ''),
        source: 'ics-file',
        color: targetLayer?.color || '#6366f1',
        eventCount: parsed.length,
        events: parsed,
      });
    }

    setCalendars((prev) => [...prev, ...discovered]);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      discovered.forEach((c) => next.add(c.id));
      return next;
    });
  };

  const handleLoadIcsUrl = async () => {
    const trimmed = icsUrl.trim();
    if (!trimmed) return;

    setIsLoading(true);
    setErrorMsg(null);
    try {
      const resp = await fetchTextCrossPlatform(trimmed);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const text = await resp.text();
      const targetLayer = layers.find((l) => l.id === targetLayerId) || layers[0];
      const hostName = new URL(trimmed).hostname;
      const parsed = parseIcsContent(text, {
        sourceName: hostName,
        layerId: targetLayerId,
        color: targetLayer?.color || '#6366f1',
      });

      const cal: DiscoveredCalendar = {
        id: `ics-url-${Date.now()}`,
        name: hostName,
        accountName: trimmed,
        source: 'ics-url',
        color: targetLayer?.color || '#3b82f6',
        eventCount: parsed.length,
        events: parsed,
      };
      setCalendars((prev) => [...prev, cal]);
      setSelectedIds((prev) => new Set([...prev, cal.id]));
      setIcsUrl('');
    } catch {
      setErrorMsg(t.migration.fetchError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportSelected = async () => {
    const chosen = calendars.filter((c) => selectedIds.has(c.id));
    if (chosen.length === 0) return;

    setIsLoading(true);
    setErrorMsg(null);
    const targetLayer = layers.find((l) => l.id === targetLayerId) || layers[0];
    const gathered: Event[] = [];

    for (const cal of chosen) {
      if (cal.events && cal.events.length > 0) {
        gathered.push(
          ...cal.events.map((ev) => ({
            ...ev,
            layerId: targetLayerId,
            color: ev.color || targetLayer?.color || '#6366f1',
          }))
        );
      } else if (cal.source === 'android') {
        const androidEvents = await readAndroidCalendarEvents(
          cal.id,
          cal.name,
          cal.color || targetLayer?.color || '#6366f1',
          targetLayerId
        );
        gathered.push(...androidEvents);
      } else if (cal.path) {
        try {
          const rawIcs = await invokeTauri<string>('read_text_file_raw', { path: cal.path });
          const parsed = parseIcsContent(rawIcs, {
            sourceName: cal.name,
            layerId: targetLayerId,
            color: cal.color || targetLayer?.color || '#6366f1',
          });
          gathered.push(...parsed);
        } catch (err) {
          console.warn('Could not read calendar file:', cal.path, err);
        }
      }
    }

    const { uniqueToAdd, skippedCount } = deduplicateImportedEvents(existingEvents, gathered);
    if (uniqueToAdd.length > 0) {
      await onImportEvents(uniqueToAdd);
    }

    setStatusMsg(
      `${t.migration.resultImported} ${uniqueToAdd.length} · ${t.migration.resultSkipped} ${skippedCount}`
    );
    setIsLoading(false);
  };

  const visibleCalendars =
    activeTab === 'device'
      ? calendars.filter((c) => c.source !== 'ics-file' && c.source !== 'ics-url')
      : activeTab === 'file'
      ? calendars.filter((c) => c.source === 'ics-file')
      : calendars.filter((c) => c.source === 'ics-url');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl surface-bg border border-theme rounded-2xl shadow-2xl overflow-hidden text-primary"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-theme">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/25">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-primary">{t.migration.title}</h2>
              <p className="text-xs text-secondary">{t.migration.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-primary transition-colors"
            aria-label={t.migration.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Source Tabs */}
        <div className="px-5 pt-4 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('device')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'device'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'elevated-bg text-secondary border-theme hover:text-primary'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{t.migration.deviceTab}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('file')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'file'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'elevated-bg text-secondary border-theme hover:text-primary'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.migration.icsFileTab}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'url'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'elevated-bg text-secondary border-theme hover:text-primary'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t.migration.icsUrlTab}</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
          {/* Device Tab */}
          {activeTab === 'device' && (
            <div className="space-y-3">
              {needsPermission ? (
                <div className="p-4 rounded-xl app-bg border border-indigo-500/30 space-y-3 text-center">
                  <ShieldCheck className="w-7 h-7 text-indigo-400 mx-auto" />
                  <p className="text-xs text-secondary">{t.migration.permissionHint}</p>
                  <button
                    type="button"
                    onClick={() => {
                      requestAndroidCalendarPermission();
                      setTimeout(scanDeviceCalendars, 1200);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium"
                  >
                    {t.migration.grantPermissionBtn}
                  </button>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={scanDeviceCalendars}
                    className="flex items-center gap-1.5 px-3 py-1.5 elevated-bg border border-theme rounded-lg text-xs text-secondary hover:text-primary transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>{t.migration.scanBtn}</span>
                  </button>
                </div>
              )}

              {visibleCalendars.length === 0 && !needsPermission && !isLoading && (
                <div className="p-4 rounded-xl app-bg border border-theme text-xs text-secondary text-center leading-relaxed">
                  {t.migration.noDeviceCalendars}
                </div>
              )}
            </div>
          )}

          {/* ICS File Tab */}
          {activeTab === 'file' && (
            <div className="border-2 border-dashed border-theme hover:border-indigo-500/60 rounded-2xl p-5 text-center app-bg transition-colors">
              <input
                type="file"
                accept=".ics,text/calendar"
                multiple
                onChange={handleIcsFileUpload}
                className="hidden"
                id="migration-ics-input"
              />
              <label
                htmlFor="migration-ics-input"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-7 h-7 text-indigo-400" />
                <span className="text-xs font-medium text-primary">
                  {t.migration.icsUploadPrompt}
                </span>
              </label>
            </div>
          )}

          {/* ICS URL / CalDAV Tab */}
          {activeTab === 'url' && (
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={icsUrl}
                onChange={(e) => setIcsUrl(e.target.value)}
                placeholder={t.migration.icsUrlPlaceholder}
                className="flex-1 px-3 py-2 app-bg border border-theme rounded-xl text-xs text-primary placeholder:text-muted focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleLoadIcsUrl}
                disabled={isLoading || !icsUrl.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-medium shrink-0"
              >
                {t.migration.fetchUrlBtn}
              </button>
            </div>
          )}

          {/* Discovered Calendars Checklist */}
          {calendars.length > 0 && (
            <div className="space-y-2">
              {calendars.map((cal) => {
                const checked = selectedIds.has(cal.id);
                return (
                  <label
                    key={cal.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-indigo-500/10 border-indigo-500/40'
                        : 'app-bg border-theme hover:border-indigo-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCalendar(cal.id)}
                        className="accent-indigo-500 rounded"
                      />
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cal.color || '#6366f1' }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-primary truncate">
                          {cal.name}
                        </div>
                        {cal.accountName && (
                          <div className="text-[11px] text-muted truncate">{cal.accountName}</div>
                        )}
                      </div>
                    </div>

                    <span className="shrink-0 text-[11px] font-mono text-secondary elevated-bg px-2 py-0.5 rounded border border-theme">
                      {cal.eventCount} {t.migration.eventsLabel}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Target Layer Selector */}
          <div className="pt-2 border-t border-theme-subtle">
            <label className="text-xs font-medium text-secondary block mb-1.5">
              {t.migration.targetLayerLabel}
            </label>
            <select
              value={targetLayerId}
              onChange={(e) => setTargetLayerId(e.target.value)}
              className="w-full px-3 py-2 app-bg border border-theme rounded-xl text-xs text-primary focus:outline-none focus:border-indigo-500"
            >
              {layers.map((layer) => (
                <option key={layer.id} value={layer.id}>
                  {layer.name}
                </option>
              ))}
            </select>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/25 text-xs">
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-theme">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-secondary hover:text-primary"
          >
            {t.migration.cancel}
          </button>

          <button
            type="button"
            onClick={handleImportSelected}
            disabled={selectedIds.size === 0 || isLoading}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-medium shadow-sm transition-all"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Calendar className="w-4 h-4" />
            )}
            <span>
              {t.migration.importSelectedBtn} ({selectedIds.size})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
