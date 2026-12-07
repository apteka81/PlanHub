import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarLayer, Event, Note, UserSettings } from '../../types';
import { getDateLocale, getTranslations } from '../../i18n/translations';
import {
  Clock,
  Timer,
  FileText,
  ChevronRight,
  Plus,
  Moon,
  Users,
  Repeat,
  Calendar as CalendarIcon,
} from 'lucide-react';

interface CalendarViewProps {
  events: Event[];
  notes: Note[];
  settings: UserSettings;
  selectedDate: Date;
  enableLayers: boolean;
  showLayerFilterBar: boolean;
  showSharedIndicator: boolean;
  enableBuffers: boolean;
  onSelectDate: (date: Date) => void;
  onChangeView: (view: 'day' | 'week' | 'month' | 'list') => void;
  onSelectEvent: (event: Event) => void;
  onSlotClick: (startTimeISO: string) => void;
  onOpenNote: (noteId: string) => void;
  onCreateDailyNote: (dateISO: string) => void;
  onOpenNewEvent: () => void;
}

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getEventsForDay(events: Event[], dayDate: Date): Array<Event & { instanceStart: Date; instanceEnd: Date }> {
  const startOfDay = new Date(dayDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(dayDate);
  endOfDay.setHours(23, 59, 59, 999);

  const results: Array<Event & { instanceStart: Date; instanceEnd: Date }> = [];

  for (const event of events) {
    const origStart = new Date(event.startTime);
    const origEnd = new Date(event.endTime);
    const durationMs = Math.max(15 * 60 * 1000, origEnd.getTime() - origStart.getTime());

    // Direct match (including overnight continuation from previous day)
    if (origStart <= endOfDay && origEnd >= startOfDay) {
      results.push({ ...event, instanceStart: origStart, instanceEnd: origEnd });
      continue;
    }

    // Simple recurrence projection forward
    if (event.recurrence && event.recurrence !== 'none' && origStart < startOfDay) {
      const candidateStart = new Date(dayDate);
      candidateStart.setHours(origStart.getHours(), origStart.getMinutes(), 0, 0);

      let matches = false;
      if (event.recurrence === 'daily') {
        matches = true;
      } else if (event.recurrence === 'weekly') {
        matches = dayDate.getDay() === origStart.getDay();
      } else if (event.recurrence === 'monthly') {
        matches = dayDate.getDate() === origStart.getDate();
      }

      if (matches) {
        const candidateEnd = new Date(candidateStart.getTime() + durationMs);
        results.push({ ...event, instanceStart: candidateStart, instanceEnd: candidateEnd });
      }
    }
  }

  return results.sort((a, b) => a.instanceStart.getTime() - b.instanceStart.getTime());
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  notes,
  settings,
  selectedDate,
  enableLayers,
  showLayerFilterBar,
  showSharedIndicator,
  enableBuffers,
  onSelectDate,
  onChangeView,
  onSelectEvent,
  onSlotClick,
  onOpenNote,
  onCreateDailyNote,
  onOpenNewEvent,
}) => {
  const t = getTranslations(settings.language);
  const dateLocale = getDateLocale(settings.language);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('all');
  const timelineRef = useRef<HTMLDivElement>(null);

  const layerMap = useMemo(() => {
    const map = new Map<string, CalendarLayer>();
    settings.layers.forEach((l) => map.set(l.id, l));
    return map;
  }, [settings.layers]);

  const dateKey = toDateKey(selectedDate);
  const dailyNote = notes.find((n) => n.scheduledDate === dateKey);

  const layerFilteredEvents = useMemo(() => {
    if (!enableLayers || selectedLayerId === 'all') return events;
    return events.filter((e) => e.layerId === selectedLayerId);
  }, [events, enableLayers, selectedLayerId]);

  const dayEvents = useMemo(
    () => getEventsForDay(layerFilteredEvents, selectedDate),
    [layerFilteredEvents, selectedDate]
  );

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const hourHeight = settings.hourScale || 64;

  const now = new Date();
  const isToday = now.toDateString() === selectedDate.toDateString();
  const currentTimeTop = ((now.getHours() * 60 + now.getMinutes()) / 60) * hourHeight;

  const activeCalendarView =
    settings.activeView === 'week' ||
    settings.activeView === 'month' ||
    settings.activeView === 'list'
      ? settings.activeView
      : 'day';

  // Auto-scroll timeline to morning work hours (08:00) on mount
  useEffect(() => {
    if (activeCalendarView === 'day' && timelineRef.current) {
      timelineRef.current.scrollTop = Math.max(0, 8 * hourHeight);
    }
  }, [activeCalendarView, hourHeight]);

  // Helper for Week days
  const weekDays = useMemo(() => {
    const start = new Date(selectedDate);
    const dayOfWeek = start.getDay();
    const diff = settings.weekStart === 'monday' ? (dayOfWeek === 0 ? -6 : 1 - dayOfWeek) : -dayOfWeek;
    start.setDate(start.getDate() + diff);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selectedDate, settings.weekStart]);

  // Helper for Month grid (6 rows x 7 cols)
  const monthDays = useMemo(() => {
    const first = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    const firstDow = first.getDay();
    const offset = settings.weekStart === 'monday' ? (firstDow === 0 ? 6 : firstDow - 1) : firstDow;
    const gridStart = new Date(first);
    gridStart.setDate(first.getDate() - offset);

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return d;
    });
  }, [selectedDate, settings.weekStart]);

  const startOfDay = new Date(selectedDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(selectedDate);
  endOfDay.setHours(23, 59, 59, 999);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden app-bg text-primary pb-16 sm:pb-0">
      {/* Compact Sub-header: Layer Filters, Sub-view Switcher (mobile/tablet), & Daily Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-theme surface-bg/80 backdrop-blur-sm text-xs">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          {/* Layer Filters (only when Custom Layers module is enabled) */}
          {enableLayers && showLayerFilterBar && settings.layers.length > 0 && (
            <div className="flex items-center gap-1 elevated-bg p-0.5 rounded-lg border border-theme">
              <button
                type="button"
                onClick={() => setSelectedLayerId('all')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  selectedLayerId === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {t.calendar.allLayers}
              </button>
              {settings.layers.map((layer) => {
                const active = selectedLayerId === layer.id;
                return (
                  <button
                    type="button"
                    key={layer.id}
                    onClick={() => setSelectedLayerId(layer.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors shrink-0 ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: active ? '#ffffff' : layer.color }}
                    />
                    <span>{layer.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact View Switcher for screens narrower than xl */}
          <div className="flex xl:hidden items-center elevated-bg border border-theme rounded-lg p-0.5">
            {(
              [
                ['day', t.nav.day],
                ['week', t.nav.week],
                ['month', t.nav.month],
                ['list', t.nav.agenda],
              ] as const
            ).map(([view, label]) => (
              <button
                type="button"
                key={view}
                onClick={() => onChangeView(view)}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  activeCalendarView === view
                    ? 'surface-bg text-primary shadow-xs'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Daily Note Quick Link */}
        <div className="shrink-0">
          {dailyNote ? (
            <button
              type="button"
              onClick={() => onOpenNote(dailyNote.id)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/25 rounded-lg transition-colors"
              title={t.calendar.dailyNote}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[180px] sm:max-w-[240px] font-medium">
                {dailyNote.title}
              </span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onCreateDailyNote(dateKey)}
              className="flex items-center gap-1 px-2.5 py-1 elevated-bg hover:bg-indigo-500/10 text-secondary hover:text-indigo-400 border border-theme rounded-lg transition-colors"
              title={t.calendar.createDailyNote}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.calendar.createDailyNote}</span>
            </button>
          )}
        </div>
      </div>

      {/* VIEW 1: DAY TIMELINE */}
      {activeCalendarView === 'day' && (
        <div ref={timelineRef} className="flex-1 overflow-y-auto relative select-none">
          <div
            className="relative w-full max-w-6xl mx-auto"
            style={{ height: `${24 * hourHeight}px` }}
          >
            {/* Current Time Line */}
            {isToday && (
              <div
                className="absolute left-0 right-0 z-30 flex items-center pointer-events-none"
                style={{ top: `${currentTimeTop}px` }}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 ml-12 sm:ml-14 shadow-sm shadow-rose-500/50" />
                <div className="flex-1 border-t-2 border-rose-500" />
                <span className="text-[10px] font-mono text-rose-400 bg-rose-500/15 px-1.5 py-0.5 rounded mr-3 border border-rose-500/30">
                  {now.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )}

            {/* Hour Slots */}
            {hours.map((hour) => {
              const top = hour * hourHeight;
              const hourLabel = `${String(hour).padStart(2, '0')}:00`;
              return (
                <div
                  key={hour}
                  className="absolute left-0 right-0 border-t border-theme-subtle flex items-start group"
                  style={{ top: `${top}px`, height: `${hourHeight}px` }}
                  onClick={() => {
                    const clickedTime = new Date(selectedDate);
                    clickedTime.setHours(hour, 0, 0, 0);
                    onSlotClick(clickedTime.toISOString());
                  }}
                >
                  <div className="w-14 sm:w-16 pr-3 text-right text-[11px] font-mono text-muted -translate-y-2 group-hover:text-primary transition-colors">
                    {hourLabel}
                  </div>
                  <div
                    className="flex-1 h-full hover:bg-indigo-500/5 transition-colors cursor-pointer"
                    title={t.calendar.clickToAdd}
                  />
                </div>
              );
            })}

            {/* Events & Buffers */}
            <div className="absolute top-0 bottom-0 left-14 sm:left-16 right-3 sm:right-4 pointer-events-none">
              {dayEvents.map((event) => {
                const eventStart = event.instanceStart;
                const eventEnd = event.instanceEnd;

                let startMinutes = eventStart.getHours() * 60 + eventStart.getMinutes();
                if (eventStart < startOfDay) startMinutes = 0;

                const clampedStart = Math.max(eventStart.getTime(), startOfDay.getTime());
                const clampedEnd = Math.min(eventEnd.getTime(), endOfDay.getTime());
                const durationMinutes = Math.max(20, (clampedEnd - clampedStart) / (1000 * 60));

                const top = (startMinutes / 60) * hourHeight;
                const height = Math.max((durationMinutes / 60) * hourHeight, 44);

                const layer = event.layerId ? layerMap.get(event.layerId) : undefined;
                const accent = event.color || layer?.color || '#6366f1';
                const crossesMidnight =
                  eventStart.getDate() !== eventEnd.getDate() || event.type === 'overnight';

                const beforeMins = enableBuffers ? event.buffer?.beforeMinutes || 0 : 0;
                const afterMins = enableBuffers ? event.buffer?.afterMinutes || 0 : 0;

                const beforeHeight = (beforeMins / 60) * hourHeight;
                const beforeTop = top - beforeHeight;
                const afterTop = top + height;
                const afterHeight = (afterMins / 60) * hourHeight;

                const linkedNote = event.noteId ? notes.find((n) => n.id === event.noteId) : undefined;

                return (
                  <React.Fragment key={event.id}>
                    {/* Buffer Before */}
                    {beforeMins > 0 && beforeTop >= 0 && eventStart >= startOfDay && (
                      <div
                        className="absolute left-1 right-1 rounded-t-lg border border-indigo-500/25 hatched-bg flex items-center px-2.5 text-[10px] text-indigo-400 font-mono pointer-events-auto"
                        style={{ top: `${beforeTop}px`, height: `${Math.max(beforeHeight, 20)}px` }}
                        title={`${t.calendar.bufferBefore}: ${beforeMins} ${t.eventModal.minutesUnit}`}
                      >
                        <Timer className="w-3 h-3 mr-1 shrink-0" />
                        <span className="truncate">
                          {t.calendar.bufferBefore} · {beforeMins}
                          {t.eventModal.minutesUnit}
                        </span>
                      </div>
                    )}

                    {/* Event Card */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(event);
                      }}
                      className="absolute left-1 right-1 rounded-xl px-3 py-2 border border-theme surface-bg/95 hover:ring-2 hover:ring-indigo-500/40 transition-all pointer-events-auto cursor-pointer shadow-sm overflow-hidden"
                      style={{
                        top: `${top}px`,
                        height: `${height}px`,
                        borderLeftWidth: '4px',
                        borderLeftColor: accent,
                      }}
                    >
                      <div className="flex flex-col h-full justify-between gap-1">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-xs sm:text-sm tracking-tight text-primary truncate">
                              {event.title}
                            </span>

                            <div className="flex items-center gap-1 shrink-0">
                              {crossesMidnight && (
                                <span className="inline-flex items-center gap-1 text-[10px] bg-blue-500/15 text-blue-400 border border-blue-500/25 px-1.5 py-0.5 rounded font-mono">
                                  <Moon className="w-2.5 h-2.5" />
                                  <span>{t.calendar.overnightBadge}</span>
                                </span>
                              )}

                              {event.recurrence && event.recurrence !== 'none' && (
                                <span
                                  className="text-muted"
                                  title={t.calendar.repeats[event.recurrence]}
                                >
                                  <Repeat className="w-3 h-3" />
                                </span>
                              )}

                              {linkedNote && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenNote(linkedNote.id);
                                  }}
                                  className="inline-flex items-center gap-1 text-[10px] bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/25 px-1.5 py-0.5 rounded transition-colors"
                                  title={`${t.calendar.linkedNote}: ${linkedNote.title}`}
                                >
                                  <FileText className="w-2.5 h-2.5" />
                                  <span className="hidden md:inline max-w-[110px] truncate">
                                    {linkedNote.title}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>

                          {event.description && height >= 68 && (
                            <p className="text-[11px] text-secondary line-clamp-1 mt-0.5">
                              {event.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-secondary font-mono">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-muted" />
                            <span>
                              {eventStart.toLocaleTimeString(dateLocale, {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}{' '}
                              –{' '}
                              {eventEnd.toLocaleTimeString(dateLocale, {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          {enableLayers && layer && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-sans font-medium text-secondary">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: layer.color }}
                              />
                              <span>{layer.name}</span>
                              {showSharedIndicator && layer.isShared && (
                                <Users className="w-3 h-3 text-pink-400" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Buffer After */}
                    {afterMins > 0 && afterTop < 24 * hourHeight && eventEnd <= endOfDay && (
                      <div
                        className="absolute left-1 right-1 rounded-b-lg border border-indigo-500/25 hatched-bg flex items-center px-2.5 text-[10px] text-indigo-400 font-mono pointer-events-auto"
                        style={{ top: `${afterTop}px`, height: `${Math.max(afterHeight, 20)}px` }}
                        title={`${t.calendar.bufferAfter}: ${afterMins} ${t.eventModal.minutesUnit}`}
                      >
                        <Timer className="w-3 h-3 mr-1 shrink-0" />
                        <span className="truncate">
                          {t.calendar.bufferAfter} · {afterMins}
                          {t.eventModal.minutesUnit}
                        </span>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: WEEK OVERVIEW */}
      {activeCalendarView === 'week' && (
        <div className="flex-1 overflow-auto p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5 max-w-7xl mx-auto min-h-full">
            {weekDays.map((day) => {
              const items = getEventsForDay(layerFilteredEvents, day);
              const isSelected = toDateKey(day) === dateKey;
              const isCurrent = day.toDateString() === now.toDateString();

              return (
                <div
                  key={toDateKey(day)}
                  className={`flex flex-col rounded-xl border surface-bg overflow-hidden min-h-[180px] ${
                    isSelected ? 'border-indigo-500 ring-1 ring-indigo-500/30' : 'border-theme'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDate(day);
                      onChangeView('day');
                    }}
                    className={`px-3 py-2 border-b border-theme text-left flex items-center justify-between transition-colors ${
                      isCurrent ? 'bg-indigo-500/10' : 'elevated-bg/60 hover:bg-indigo-500/5'
                    }`}
                  >
                    <span className="text-xs font-medium text-secondary capitalize">
                      {day.toLocaleDateString(dateLocale, { weekday: 'short' })}
                    </span>
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isCurrent ? 'bg-indigo-600 text-white' : 'text-primary'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </button>

                  <div className="p-2 space-y-1.5 flex-1">
                    {items.map((ev) => (
                      <button
                        type="button"
                        key={ev.id}
                        onClick={() => onSelectEvent(ev)}
                        className="w-full text-left p-2 rounded-lg app-bg border border-theme hover:border-indigo-500/50 transition-colors"
                        style={{
                          borderLeftWidth: '3px',
                          borderLeftColor: ev.color || layerMap.get(ev.layerId || '')?.color || '#6366f1',
                        }}
                      >
                        <div className="text-xs font-medium text-primary truncate">{ev.title}</div>
                        <div className="text-[10px] font-mono text-muted mt-0.5">
                          {ev.instanceStart.toLocaleTimeString(dateLocale, {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: MONTH GRID */}
      {activeCalendarView === 'month' && (
        <div className="flex-1 overflow-auto p-3 sm:p-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-7 gap-1 mb-1.5">
              {weekDays.map((d) => (
                <div
                  key={d.getDay()}
                  className="text-center text-[11px] font-semibold text-muted uppercase py-1"
                >
                  {d.toLocaleDateString(dateLocale, { weekday: 'short' })}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {monthDays.map((day) => {
                const items = getEventsForDay(layerFilteredEvents, day);
                const isSameMonth = day.getMonth() === selectedDate.getMonth();
                const isCurrent = day.toDateString() === now.toDateString();
                const isSelected = toDateKey(day) === dateKey;

                return (
                  <div
                    key={toDateKey(day)}
                    onClick={() => {
                      onSelectDate(day);
                      onChangeView('day');
                    }}
                    className={`min-h-[84px] sm:min-h-[108px] p-1.5 rounded-xl border surface-bg cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-indigo-500 ring-1 ring-indigo-500/30'
                        : 'border-theme hover:border-indigo-500/40'
                    } ${!isSameMonth ? 'opacity-45' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                          isCurrent ? 'bg-indigo-600 text-white' : 'text-primary'
                        }`}
                      >
                        {day.getDate()}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {items.slice(0, 3).map((ev) => (
                        <div
                          key={ev.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectEvent(ev);
                          }}
                          className="text-[10px] px-1.5 py-0.5 rounded truncate font-medium text-white"
                          style={{
                            backgroundColor:
                              ev.color || layerMap.get(ev.layerId || '')?.color || '#6366f1',
                          }}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {items.length > 3 && (
                        <div className="text-[10px] text-muted px-1">
                          +{items.length - 3} {t.calendar.moreEvents}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: AGENDA / LIST */}
      {activeCalendarView === 'list' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-3xl mx-auto space-y-3">
            {dayEvents.length === 0 ? (
              <div className="surface-bg border border-theme rounded-2xl p-10 text-center space-y-3 mt-8">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
                  <CalendarIcon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-primary">{t.calendar.noEventsDay}</h3>
                <p className="text-xs text-secondary max-w-sm mx-auto">{t.calendar.noEventsHint}</p>
                <button
                  type="button"
                  onClick={onOpenNewEvent}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.calendar.createFirstEvent}</span>
                </button>
              </div>
            ) : (
              dayEvents.map((ev) => {
                const layer = ev.layerId ? layerMap.get(ev.layerId) : undefined;
                const accent = ev.color || layer?.color || '#6366f1';
                const linkedNote = ev.noteId ? notes.find((n) => n.id === ev.noteId) : undefined;

                return (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvent(ev)}
                    className="surface-bg border border-theme hover:border-indigo-500/50 rounded-2xl p-4 cursor-pointer transition-all shadow-xs"
                    style={{ borderLeftWidth: '4px', borderLeftColor: accent }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-primary truncate">{ev.title}</h3>
                        {ev.description && (
                          <p className="text-xs text-secondary mt-1">{ev.description}</p>
                        )}
                      </div>

                      <div className="text-xs font-mono text-secondary shrink-0">
                        {ev.instanceStart.toLocaleTimeString(dateLocale, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        –{' '}
                        {ev.instanceEnd.toLocaleTimeString(dateLocale, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      {enableLayers && layer && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-md elevated-bg border border-theme text-secondary">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: layer.color }}
                          />
                          <span>{layer.name}</span>
                        </span>
                      )}

                      {enableBuffers && ev.buffer && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          <Timer className="w-3 h-3" />
                          <span>
                            {ev.buffer.beforeMinutes}
                            {t.eventModal.minutesUnit} / {ev.buffer.afterMinutes}
                            {t.eventModal.minutesUnit}
                          </span>
                        </span>
                      )}

                      {linkedNote && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenNote(linkedNote.id);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/25"
                        >
                          <FileText className="w-3 h-3" />
                          <span>{linkedNote.title}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
