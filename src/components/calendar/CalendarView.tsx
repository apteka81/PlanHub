import React, { useState } from 'react';
import { Event, UserSettings, Note } from '../../types';
import { Clock, Navigation, Users, Eye, EyeOff, FileText, ChevronRight } from 'lucide-react';

interface CalendarViewProps {
  events: Event[];
  notes: Note[];
  settings: UserSettings;
  selectedDate: Date;
  onSelectEvent: (event: Event) => void;
  onSlotClick: (startTimeISO: string) => void;
  onOpenNote: (noteId: string) => void;
  onToggleRoutines: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  notes,
  settings,
  selectedDate,
  onSelectEvent,
  onSlotClick,
  onOpenNote,
  onToggleRoutines
}) => {
  const [selectedParticipantFilter, setSelectedParticipantFilter] = useState<string>('all');

  // Filter events for selectedDate
  const startOfDay = new Date(selectedDate);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(selectedDate);
  endOfDay.setHours(23, 59, 59, 999);

  const dailyNote = notes.find(n => {
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    return n.scheduledDate === `${year}-${month}-${day}`;
  });

  const filteredEvents = events.filter(e => {
    // Routine filter
    if (e.type === 'routine' && !settings.showRoutines) return false;

    // Participant filter
    if (selectedParticipantFilter !== 'all') {
      if (!e.participants || !e.participants.includes(selectedParticipantFilter)) {
        return false;
      }
    }

    const eventStart = new Date(e.startTime);
    const eventEnd = new Date(e.endTime);

    // Event overlaps with today if start <= endOfDay and end >= startOfDay
    return eventStart <= endOfDay && eventEnd >= startOfDay;
  });

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const hourHeight = settings.hourScale || 64; // px per hour

  // Current time position
  const now = new Date();
  const isToday = now.toDateString() === selectedDate.toDateString();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const currentTimeTop = (currentMinutes / 60) * hourHeight;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950 text-zinc-100">

      {/* Sub-header Bar: Filters & Quick Daily Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-zinc-800 bg-zinc-900/60 backdrop-blur-sm text-xs">

        {/* Left: Routine layer toggle & Participant Filter */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleRoutines}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-colors ${
              settings.showRoutines
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-zinc-800/50 text-zinc-500 border-zinc-800'
            }`}
            title="Переключить видимость рутин (спорт, сон, еда)"
          >
            {settings.showRoutines ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Рутины</span>
          </button>

          {/* Family Participant Filter */}
          <div className="flex items-center gap-1 bg-zinc-950/80 p-0.5 rounded-lg border border-zinc-800">
            <button
              onClick={() => setSelectedParticipantFilter('all')}
              className={`px-2 py-0.5 rounded-md text-[11px] transition-colors ${
                selectedParticipantFilter === 'all' ? 'bg-indigo-600 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Все
            </button>
            {settings.familyMembers.map(member => (
              <button
                key={member}
                onClick={() => setSelectedParticipantFilter(member)}
                className={`px-2 py-0.5 rounded-md text-[11px] transition-colors ${
                  selectedParticipantFilter === member ? 'bg-indigo-600 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {member}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Daily Note Link */}
        <div>
          {dailyNote ? (
            <button
              onClick={() => onOpenNote(dailyNote.id)}
              className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Заметка дня: <strong className="text-white">{dailyNote.title}</strong></span>
              <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          ) : (
            <span className="text-zinc-500 text-[11px]">Нет заметки на этот день</span>
          )}
        </div>

      </div>

      {/* Main Hourly Timeline Grid */}
      <div className="flex-1 overflow-y-auto relative select-none">
        <div className="relative w-full max-w-7xl mx-auto" style={{ height: `${24 * hourHeight}px` }}>

          {/* Current Time Red Indicator Line */}
          {isToday && (
            <div
              className="absolute left-0 right-0 z-30 flex items-center pointer-events-none"
              style={{ top: `${currentTimeTop}px` }}
            >
              <div className="w-3 h-3 rounded-full bg-red-500 -ml-1.5 shadow-md shadow-red-500/50" />
              <div className="flex-1 border-t-2 border-red-500 shadow-sm" />
              <span className="text-[10px] font-mono text-red-400 bg-red-500/20 px-1.5 py-0.5 rounded ml-2 border border-red-500/30">
                {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )}

          {/* Hour Grid Lines */}
          {hours.map(hour => {
            const top = hour * hourHeight;
            const hourLabel = `${String(hour).padStart(2, '0')}:00`;

            return (
              <div
                key={hour}
                className="absolute left-0 right-0 border-t border-zinc-900 flex items-start group"
                style={{ top: `${top}px`, height: `${hourHeight}px` }}
                onClick={() => {
                  const clickedTime = new Date(selectedDate);
                  clickedTime.setHours(hour, 0, 0, 0);
                  onSlotClick(clickedTime.toISOString());
                }}
              >
                {/* Time Label */}
                <div className="w-14 sm:w-16 pr-3 text-right text-[11px] font-mono text-zinc-500 -translate-y-2 select-none group-hover:text-zinc-300">
                  {hourLabel}
                </div>

                {/* Slot hover indicator */}
                <div className="flex-1 h-full hover:bg-indigo-500/5 transition-colors cursor-pointer" />
              </div>
            );
          })}

          {/* Events Layer */}
          <div className="absolute top-0 bottom-0 left-14 sm:left-16 right-4 pointer-events-none">
            {filteredEvents.map(event => {
              const eventStart = new Date(event.startTime);
              const eventEnd = new Date(event.endTime);

              // Calculate start hour & duration relative to selectedDate
              let startMinutes = eventStart.getHours() * 60 + eventStart.getMinutes();
              if (eventStart < startOfDay) {
                startMinutes = 0; // Started on a previous day
              }

              let durationMinutes = (eventEnd.getTime() - Math.max(eventStart.getTime(), startOfDay.getTime())) / (1000 * 60);
              if (eventEnd > endOfDay) {
                durationMinutes = (endOfDay.getTime() - Math.max(eventStart.getTime(), startOfDay.getTime())) / (1000 * 60);
              }

              const top = (startMinutes / 60) * hourHeight;
              const height = Math.max((durationMinutes / 60) * hourHeight, 36);

              const isShift = event.type === 'shift';
              const isRoutine = event.type === 'routine';
              const crossesMidnight = eventStart.getDate() !== eventEnd.getDate() || durationMinutes >= 20 * 60;

              // Travel Time Calculations
              const travelBeforeMins = event.travelTime?.beforeMinutes || 0;
              const travelBeforeTop = top - (travelBeforeMins / 60) * hourHeight;
              const travelBeforeHeight = (travelBeforeMins / 60) * hourHeight;

              const travelAfterMins = event.travelTime?.afterMinutes || 0;
              const travelAfterTop = top + height;
              const travelAfterHeight = (travelAfterMins / 60) * hourHeight;

              return (
                <React.Fragment key={event.id}>

                  {/* Travel Time Before (Hatched zone) */}
                  {travelBeforeMins > 0 && travelBeforeTop >= 0 && (
                    <div
                      className="absolute left-1 right-1 rounded-lg border border-indigo-500/30 hatched-bg backdrop-blur-xs flex items-center px-2 py-0.5 text-[10px] text-indigo-300 font-mono pointer-events-auto"
                      style={{
                        top: `${travelBeforeTop}px`,
                        height: `${travelBeforeHeight}px`
                      }}
                      title={`Дорога туда: ${travelBeforeMins} минут`}
                    >
                      <Navigation className="w-3 h-3 mr-1 text-indigo-400 shrink-0" />
                      <span>Дорога туда ({travelBeforeMins} м)</span>
                    </div>
                  )}

                  {/* Main Event Box */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectEvent(event);
                    }}
                    className={`absolute left-1 right-1 rounded-xl p-2.5 border transition-all pointer-events-auto cursor-pointer shadow-lg hover:ring-2 hover:ring-indigo-500/50 ${
                      isShift
                        ? 'bg-gradient-to-r from-blue-950/90 to-indigo-950/90 border-blue-500/40 text-blue-100'
                        : isRoutine
                        ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-100'
                        : 'bg-zinc-900/90 border-zinc-700/80 text-zinc-100'
                    }`}
                    style={{
                      top: `${top}px`,
                      height: `${height}px`,
                      borderLeftWidth: '4px',
                      borderLeftColor: event.color || (isShift ? '#3b82f6' : isRoutine ? '#10b981' : '#6366f1')
                    }}
                  >
                    <div className="flex flex-col h-full justify-between">
                      <div>
                        {/* Header: Title & Tags */}
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-semibold text-xs sm:text-sm tracking-tight truncate">
                            {event.title}
                          </span>

                          {/* Midnight crossing badge */}
                          {crossesMidnight && (
                            <span className="shrink-0 text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-1.5 py-0.5 rounded font-mono">
                              24h 🌙
                            </span>
                          )}
                        </div>

                        {/* Description */}
                        {event.description && (
                          <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                            {event.description}
                          </p>
                        )}
                      </div>

                      {/* Footer: Time & Participants */}
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono mt-1">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-zinc-400" />
                          <span>
                            {eventStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {eventEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        {/* Participants */}
                        {event.participants && event.participants.length > 0 && (
                          <div className="flex items-center gap-1 text-[10px]">
                            <Users className="w-3 h-3 text-indigo-400" />
                            <span className="text-indigo-300">{event.participants.join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Travel Time After (Hatched zone) */}
                  {travelAfterMins > 0 && (
                    <div
                      className="absolute left-1 right-1 rounded-lg border border-indigo-500/30 hatched-bg backdrop-blur-xs flex items-center px-2 py-0.5 text-[10px] text-indigo-300 font-mono pointer-events-auto"
                      style={{
                        top: `${travelAfterTop}px`,
                        height: `${travelAfterHeight}px`
                      }}
                      title={`Дорога обратно: ${travelAfterMins} минут`}
                    >
                      <Navigation className="w-3 h-3 mr-1 text-indigo-400 shrink-0 rotate-180" />
                      <span>Дорога обратно ({travelAfterMins} м)</span>
                    </div>
                  )}

                </React.Fragment>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
};
