import React, { useState } from 'react';
import {
  CalendarLayer,
  Event,
  EventBuffer,
  EventType,
  Language,
  Note,
  RecurrenceRule,
} from '../../types';
import { getTranslations } from '../../i18n/translations';
import {
  X,
  Clock,
  Timer,
  Repeat,
  FileText,
  AlignLeft,
  Trash2,
  Check,
  Sparkles,
} from 'lucide-react';

interface EventModalProps {
  language: Language;
  initialStartTimeISO?: string;
  existingEvent?: Event;
  layers: CalendarLayer[];
  notes: Note[];
  enableTemplates: boolean;
  durationPresets: number[];
  enableBuffers: boolean;
  defaultBufferBefore: number;
  defaultBufferAfter: number;
  enableLayers: boolean;
  onClose: () => void;
  onSave: (event: Event) => void;
  onDelete?: (id: string) => void;
}

const COLOR_SWATCHES = ['#6366f1', '#3b82f6', '#10b981', '#ec4899', '#f59e0b', '#8b5cf6'];

function toLocalDateTimeInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export const EventModal: React.FC<EventModalProps> = ({
  language,
  initialStartTimeISO,
  existingEvent,
  layers,
  notes,
  enableTemplates,
  durationPresets,
  enableBuffers,
  defaultBufferBefore,
  defaultBufferAfter,
  enableLayers,
  onClose,
  onSave,
  onDelete,
}) => {
  const t = getTranslations(language);

  const defaultStart = initialStartTimeISO ? new Date(initialStartTimeISO) : new Date();
  if (!initialStartTimeISO && !existingEvent) {
    defaultStart.setMinutes(0, 0, 0);
  }
  const defaultEnd = new Date(defaultStart.getTime() + 60 * 60 * 1000);

  // Core base fields (always visible, zero friction)
  const [title, setTitle] = useState(existingEvent?.title || '');
  const [startDateStr, setStartDateStr] = useState(
    toLocalDateTimeInput(existingEvent ? new Date(existingEvent.startTime) : defaultStart)
  );
  const [endDateStr, setEndDateStr] = useState(
    toLocalDateTimeInput(existingEvent ? new Date(existingEvent.endTime) : defaultEnd)
  );
  const [layerId, setLayerId] = useState<string>(
    existingEvent?.layerId || layers[0]?.id || 'layer-work'
  );
  const [color, setColor] = useState<string>(
    existingEvent?.color || layers.find((l) => l.id === existingEvent?.layerId)?.color || layers[0]?.color || '#6366f1'
  );
  const [eventType, setEventType] = useState<EventType>(existingEvent?.type || 'standard');

  // Progressive disclosure toggles — expanded only when clicked or pre-populated on edit
  const [showPresetPanel, setShowPresetPanel] = useState(existingEvent?.type === 'overnight');
  const [showBufferPanel, setShowBufferPanel] = useState(Boolean(existingEvent?.buffer));
  const [showRepeatPanel, setShowRepeatPanel] = useState(
    Boolean(existingEvent?.recurrence && existingEvent.recurrence !== 'none')
  );
  const [showNotePanel, setShowNotePanel] = useState(Boolean(existingEvent?.noteId));
  const [showDetailsPanel, setShowDetailsPanel] = useState(Boolean(existingEvent?.description));

  // Optional modular values
  const [bufferBefore, setBufferBefore] = useState(
    existingEvent?.buffer?.beforeMinutes ?? defaultBufferBefore
  );
  const [bufferAfter, setBufferAfter] = useState(
    existingEvent?.buffer?.afterMinutes ?? defaultBufferAfter
  );
  const [recurrence, setRecurrence] = useState<RecurrenceRule>(
    existingEvent?.recurrence || 'none'
  );
  const [noteId, setNoteId] = useState<string>(existingEvent?.noteId || '');
  const [description, setDescription] = useState(existingEvent?.description || '');

  const handleSelectLayer = (layer: CalendarLayer) => {
    setLayerId(layer.id);
    setColor(layer.color);
  };

  const applyDurationPreset = (hours: number) => {
    const start = new Date(startDateStr);
    if (Number.isNaN(start.getTime())) return;
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
    setEndDateStr(toLocalDateTimeInput(end));
    setEventType(hours >= 8 || start.getDate() !== end.getDate() ? 'overnight' : 'standard');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const start = new Date(startDateStr);
    let end = new Date(endDateStr);
    if (end <= start) {
      end = new Date(start.getTime() + 60 * 60 * 1000);
    }

    const crossesMidnight =
      start.getFullYear() !== end.getFullYear() ||
      start.getMonth() !== end.getMonth() ||
      start.getDate() !== end.getDate();

    const buffer: EventBuffer | undefined =
      enableBuffers && showBufferPanel && (Number(bufferBefore) > 0 || Number(bufferAfter) > 0)
        ? {
            beforeMinutes: Math.max(0, Number(bufferBefore) || 0),
            afterMinutes: Math.max(0, Number(bufferAfter) || 0),
          }
        : undefined;

    const savedEvent: Event = {
      id: existingEvent?.id || `event-${Date.now()}`,
      title: title.trim(),
      description: showDetailsPanel && description.trim() ? description.trim() : undefined,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      type: crossesMidnight ? 'overnight' : eventType,
      layerId: enableLayers ? layerId : existingEvent?.layerId || layers[0]?.id,
      buffer,
      recurrence: showRepeatPanel ? recurrence : 'none',
      noteId: showNotePanel && noteId ? noteId : undefined,
      color,
      isDemo: existingEvent?.isDemo ? false : undefined,
      createdAt: existingEvent?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(savedEvent);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md surface-bg border border-theme rounded-2xl shadow-2xl overflow-hidden text-primary"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-theme">
          <h2 className="text-sm font-semibold text-primary">
            {existingEvent ? t.eventModal.editTitle : t.eventModal.createTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-primary elevated-bg/0 hover:elevated-bg transition-colors"
            title={t.eventModal.cancelBtn}
            aria-label={t.eventModal.cancelBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Base Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* 1. Title */}
          <div>
            <label className="text-xs font-medium text-secondary block mb-1">
              {t.eventModal.titleLabel}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.eventModal.titlePlaceholder}
              className="w-full px-3.5 py-2.5 app-bg border border-theme rounded-xl text-sm text-primary placeholder:text-muted focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* 2. Date / Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-secondary block mb-1">
                {t.eventModal.startLabel}
              </label>
              <input
                type="datetime-local"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="w-full px-3 py-2 app-bg border border-theme rounded-xl text-xs font-mono text-primary focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-secondary block mb-1">
                {t.eventModal.endLabel}
              </label>
              <input
                type="datetime-local"
                value={endDateStr}
                onChange={(e) => setEndDateStr(e.target.value)}
                className="w-full px-3 py-2 app-bg border border-theme rounded-xl text-xs font-mono text-primary focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* 3. Layer / Color Selector */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-secondary block">
              {enableLayers ? t.eventModal.layerLabel : t.eventModal.colorLabel}
            </label>

            {enableLayers && layers.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {layers.map((layer) => {
                  const active = layerId === layer.id;
                  return (
                    <button
                      type="button"
                      key={layer.id}
                      onClick={() => handleSelectLayer(layer)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        active
                          ? 'border-indigo-500 bg-indigo-500/12 text-primary'
                          : 'border-theme app-bg text-secondary hover:text-primary'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: layer.color }}
                      />
                      <span>{layer.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Color Swatches */}
            <div className="flex items-center gap-2 pt-0.5">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  type="button"
                  key={swatch}
                  onClick={() => setColor(swatch)}
                  className="w-6 h-6 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                  style={{ backgroundColor: swatch }}
                  title={swatch}
                  aria-label={`Select color ${swatch}`}
                >
                  {color === swatch && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Progressive Disclosure: Compact Modular Add-on Chips */}
          <div className="pt-2 border-t border-theme space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {enableTemplates && (
                <button
                  type="button"
                  onClick={() => setShowPresetPanel((prev) => !prev)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    showPresetPanel
                      ? 'bg-blue-500/15 text-blue-400 border-blue-500/40'
                      : 'elevated-bg text-secondary border-theme hover:text-primary'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{t.eventModal.addonPreset}</span>
                </button>
              )}

              {enableBuffers && (
                <button
                  type="button"
                  onClick={() => setShowBufferPanel((prev) => !prev)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    showBufferPanel
                      ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/40'
                      : 'elevated-bg text-secondary border-theme hover:text-primary'
                  }`}
                >
                  <Timer className="w-3 h-3" />
                  <span>{t.eventModal.addonBuffer}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const next = !showRepeatPanel;
                  setShowRepeatPanel(next);
                  if (next && recurrence === 'none') setRecurrence('weekly');
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  showRepeatPanel
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                    : 'elevated-bg text-secondary border-theme hover:text-primary'
                }`}
              >
                <Repeat className="w-3 h-3" />
                <span>{t.eventModal.addonRepeat}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowNotePanel((prev) => !prev)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  showNotePanel
                    ? 'bg-purple-500/15 text-purple-400 border-purple-500/40'
                    : 'elevated-bg text-secondary border-theme hover:text-primary'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>{t.eventModal.addonNote}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDetailsPanel((prev) => !prev)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  showDetailsPanel
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                    : 'elevated-bg text-secondary border-theme hover:text-primary'
                }`}
              >
                <AlignLeft className="w-3 h-3" />
                <span>{t.eventModal.addonDetails}</span>
              </button>
            </div>

            {/* Expanded: Duration Presets */}
            {enableTemplates && showPresetPanel && (
              <div className="p-3 app-bg border border-theme rounded-xl space-y-2">
                <div className="text-[11px] text-secondary flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span>{t.eventModal.presetHint}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {durationPresets.map((hours) => (
                    <button
                      type="button"
                      key={hours}
                      onClick={() => applyDurationPreset(hours)}
                      className="px-3 py-1 rounded-lg text-xs font-mono font-medium bg-blue-500/10 text-blue-400 border border-blue-500/25 hover:bg-blue-500/20 transition-colors"
                    >
                      +{hours}
                      {t.eventModal.hoursUnit}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Expanded: Time Buffers */}
            {enableBuffers && showBufferPanel && (
              <div className="p-3 app-bg border border-theme rounded-xl grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-secondary block mb-1">
                    {t.eventModal.bufferBeforeLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={240}
                    step={5}
                    value={bufferBefore}
                    onChange={(e) => setBufferBefore(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs font-mono text-primary focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-secondary block mb-1">
                    {t.eventModal.bufferAfterLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={240}
                    step={5}
                    value={bufferAfter}
                    onChange={(e) => setBufferAfter(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs font-mono text-primary focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* Expanded: Recurrence */}
            {showRepeatPanel && (
              <div className="p-3 app-bg border border-theme rounded-xl">
                <label className="text-[11px] text-secondary block mb-1">
                  {t.eventModal.repeatLabel}
                </label>
                <select
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
                  className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs text-primary focus:outline-none focus:border-indigo-500"
                >
                  {(['none', 'daily', 'weekly', 'monthly'] as const).map((rule) => (
                    <option key={rule} value={rule}>
                      {t.calendar.repeats[rule]}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Expanded: Linked Markdown Note */}
            {showNotePanel && (
              <div className="p-3 app-bg border border-theme rounded-xl">
                <label className="text-[11px] text-secondary block mb-1">
                  {t.eventModal.linkNoteLabel}
                </label>
                <select
                  value={noteId}
                  onChange={(e) => setNoteId(e.target.value)}
                  className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs text-primary focus:outline-none focus:border-indigo-500"
                >
                  <option value="">{t.eventModal.noNoteSelected}</option>
                  {notes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.title} ({n.path})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Expanded: Details */}
            {showDetailsPanel && (
              <div className="p-3 app-bg border border-theme rounded-xl">
                <label className="text-[11px] text-secondary block mb-1">
                  {t.eventModal.detailsLabel}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.eventModal.detailsPlaceholder}
                  className="w-full px-2.5 py-1.5 surface-bg border border-theme rounded-lg text-xs text-primary placeholder:text-muted focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-theme">
            {existingEvent && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(existingEvent.id);
                  onClose();
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.eventModal.deleteBtn}</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-xs font-medium text-secondary hover:text-primary rounded-lg transition-colors"
              >
                {t.eventModal.cancelBtn}
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-sm transition-all active:scale-95"
              >
                {t.eventModal.saveBtn}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
