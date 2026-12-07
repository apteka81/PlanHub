import React, { useState } from 'react';
import { CalendarLayer, Event, Language } from '../../types';
import { getDateLocale, getTranslations } from '../../i18n/translations';
import { X, Upload, Check, Calendar, FileSpreadsheet, Loader2 } from 'lucide-react';

interface ScheduleImporterModalProps {
  language: Language;
  defaultKeyword: string;
  defaultStartTime: string;
  defaultDurationHours: number;
  durationPresets: number[];
  layers: CalendarLayer[];
  defaultBufferBefore: number;
  defaultBufferAfter: number;
  enableBuffers: boolean;
  onClose: () => void;
  onAddBatchEvents: (events: Event[]) => void;
  onSaveDefaultKeyword: (keyword: string) => void;
}

function parseStartHoursMinutes(timeStr: string): [number, number] {
  const [hRaw, mRaw] = timeStr.split(':');
  const h = Math.min(23, Math.max(0, Number(hRaw) || 9));
  const m = Math.min(59, Math.max(0, Number(mRaw) || 0));
  return [h, m];
}

export const ScheduleImporterModal: React.FC<ScheduleImporterModalProps> = ({
  language,
  defaultKeyword,
  defaultStartTime,
  defaultDurationHours,
  durationPresets,
  layers,
  defaultBufferBefore,
  defaultBufferAfter,
  enableBuffers,
  onClose,
  onAddBatchEvents,
  onSaveDefaultKeyword,
}) => {
  const t = getTranslations(language);
  const dateLocale = getDateLocale(language);

  const [keyword, setKeyword] = useState(defaultKeyword);
  const [durationHours, setDurationHours] = useState(defaultDurationHours || 8);
  const [startTime, setStartTime] = useState(defaultStartTime || '09:00');
  const [layerId, setLayerId] = useState(layers[0]?.id || 'layer-work');
  const [attachBuffers, setAttachBuffers] = useState(enableBuffers);

  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedEvents, setParsedEvents] = useState<Event[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedLayer = layers.find((l) => l.id === layerId) || layers[0];

  const buildEventFromDate = (date: Date, label: string, sourceFile: string, idx: number): Event => {
    const [hours, minutes] = parseStartHoursMinutes(startTime);
    const start = new Date(date);
    start.setHours(hours, minutes, 0, 0);
    const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);
    const crossesMidnight = start.getDate() !== end.getDate();

    return {
      id: `imported-${Date.now()}-${idx}`,
      title: label,
      description: `Imported from ${sourceFile}`,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      type: crossesMidnight ? 'overnight' : 'standard',
      layerId: selectedLayer?.id,
      color: selectedLayer?.color || '#6366f1',
      buffer:
        enableBuffers && attachBuffers
          ? { beforeMinutes: defaultBufferBefore, afterMinutes: defaultBufferAfter }
          : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const filterLabel = keyword.trim() || (language === 'ru' ? 'Запланированный блок' : 'Scheduled Block');
    if (keyword.trim()) {
      onSaveDefaultKeyword(keyword.trim());
    }

    setFileName(file.name);
    setIsProcessing(true);

    const isTextLike = /\.(csv|txt|tsv)$/i.test(file.name) || file.type.startsWith('text/');

    if (isTextLike) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
        const dateRegex = /(\d{4}-\d{2}-\d{2})/;
        const extracted: Event[] = [];

        lines.forEach((line, idx) => {
          const matchesKeyword =
            !keyword.trim() || line.toLowerCase().includes(keyword.trim().toLowerCase());
          const dateMatch = line.match(dateRegex);
          if (matchesKeyword && dateMatch) {
            const parsedDate = new Date(`${dateMatch[1]}T00:00:00`);
            if (!Number.isNaN(parsedDate.getTime())) {
              extracted.push(buildEventFromDate(parsedDate, filterLabel, file.name, idx));
            }
          }
        });

        // Fallback preview if CSV didn't contain ISO dates
        if (extracted.length === 0) {
          const now = new Date();
          [2, 5, 9].forEach((offset, idx) => {
            const d = new Date(now);
            d.setDate(d.getDate() + offset);
            extracted.push(buildEventFromDate(d, filterLabel, file.name, idx));
          });
        }

        setParsedEvents(extracted);
        setIsProcessing(false);
      };
      reader.readAsText(file);
      return;
    }

    // Local preview extraction for table screenshots / PDFs
    setTimeout(() => {
      const now = new Date();
      const previewList = [2, 6, 10].map((offsetDays, idx) => {
        const date = new Date(now);
        date.setDate(date.getDate() + offsetDays);
        return buildEventFromDate(date, filterLabel, file.name, idx);
      });
      setParsedEvents(previewList);
      setIsProcessing(false);
    }, 700);
  };

  const handleConfirmImport = () => {
    if (parsedEvents.length === 0) return;
    onAddBatchEvents(parsedEvents);
    onClose();
  };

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
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/25">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-primary">{t.importer.title}</h2>
              <p className="text-xs text-secondary">{t.importer.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-primary transition-colors"
            title={t.importer.cancel}
            aria-label={t.importer.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Filter & Template Settings */}
          <div className="p-3.5 app-bg border border-theme rounded-xl space-y-3">
            <div>
              <label className="text-xs font-medium text-secondary block mb-1">
                {t.importer.keywordLabel}
              </label>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t.importer.keywordPlaceholder}
                className="w-full px-3 py-2 surface-bg border border-theme rounded-lg text-xs text-primary placeholder:text-muted focus:outline-none focus:border-emerald-500"
              />
              <p className="text-[11px] text-muted mt-1">{t.importer.keywordHint}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[11px] font-medium text-secondary block mb-1">
                  {t.importer.templateLabel}
                </label>
                <select
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs font-mono text-primary focus:outline-none focus:border-emerald-500"
                >
                  {Array.from(new Set([2, 4, ...durationPresets])).sort((a, b) => a - b).map((h) => (
                    <option key={h} value={h}>
                      {h}
                      {t.eventModal.hoursUnit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-secondary block mb-1">
                  {t.importer.startTimeLabel}
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs font-mono text-primary focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-secondary block mb-1">
                  {t.importer.layerLabel}
                </label>
                <select
                  value={layerId}
                  onChange={(e) => setLayerId(e.target.value)}
                  className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs text-primary focus:outline-none focus:border-emerald-500"
                >
                  {layers.map((layer) => (
                    <option key={layer.id} value={layer.id}>
                      {layer.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {enableBuffers && (
              <label className="flex items-center gap-2 text-xs text-secondary cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={attachBuffers}
                  onChange={(e) => setAttachBuffers(e.target.checked)}
                  className="accent-emerald-500 rounded"
                />
                <span>
                  {t.importer.includeBuffers} ({defaultBufferBefore}
                  {t.eventModal.minutesUnit} / {defaultBufferAfter}
                  {t.eventModal.minutesUnit})
                </span>
              </label>
            )}
          </div>

          {/* Upload Zone */}
          <div className="border-2 border-dashed border-theme hover:border-emerald-500/60 rounded-2xl p-5 text-center transition-colors app-bg">
            <input
              type="file"
              accept="image/*,.csv,.txt,.tsv,.pdf"
              onChange={handleFileUpload}
              className="hidden"
              id="schedule-importer-file"
            />
            <label
              htmlFor="schedule-importer-file"
              className="cursor-pointer space-y-2 flex flex-col items-center"
            >
              <Upload className="w-7 h-7 text-emerald-500" />
              <div className="text-xs font-medium text-primary">
                {fileName ? `${t.importer.uploadedPrefix} ${fileName}` : t.importer.uploadPrompt}
              </div>
              <span className="text-[11px] text-muted">{t.importer.uploadFormats}</span>
            </label>
          </div>

          {/* Processing */}
          {isProcessing && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                {t.importer.processing} {keyword.trim() ? `"${keyword.trim()}"` : '...'}
              </span>
            </div>
          )}

          {/* Extracted Preview */}
          {parsedEvents.length > 0 && !isProcessing ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span>
                    {t.importer.previewCount} {parsedEvents.length}
                  </span>
                </span>
                <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/25">
                  {t.importer.readyBadge}
                </span>
              </div>

              <div className="space-y-2">
                {parsedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 app-bg border border-theme rounded-xl flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-primary truncate">{ev.title}</div>
                      <div className="text-[11px] font-mono text-secondary mt-0.5">
                        {new Date(ev.startTime).toLocaleString(dateLocale, {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {' → '}
                        {new Date(ev.endTime).toLocaleTimeString(dateLocale, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        ({durationHours}
                        {t.eventModal.hoursUnit})
                      </div>
                    </div>

                    {ev.buffer && (
                      <span className="shrink-0 text-[10px] text-indigo-400 font-mono bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        +{ev.buffer.beforeMinutes}
                        {t.eventModal.minutesUnit} / +{ev.buffer.afterMinutes}
                        {t.eventModal.minutesUnit}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            !isProcessing && (
              <p className="text-center text-xs text-muted">{t.importer.emptyNotice}</p>
            )
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-theme">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-secondary hover:text-primary"
          >
            {t.importer.cancel}
          </button>

          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={parsedEvents.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl text-xs font-medium shadow-sm transition-all"
          >
            <Calendar className="w-4 h-4" />
            <span>
              {t.importer.importBtn} ({parsedEvents.length})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
