import React, { useState } from 'react';
import { Event, EventType, TravelTime } from '../../types';
import { X, Clock, Navigation, Users, Trash2 } from 'lucide-react';

interface EventModalProps {
  initialStartTimeISO?: string;
  existingEvent?: Event;
  familyMembers: string[];
  onClose: () => void;
  onSave: (event: Event) => void;
  onDelete?: (id: string) => void;
}

export const EventModal: React.FC<EventModalProps> = ({
  initialStartTimeISO,
  existingEvent,
  familyMembers,
  onClose,
  onSave,
  onDelete
}) => {
  const defaultStart = initialStartTimeISO ? new Date(initialStartTimeISO) : new Date();
  const defaultEnd = new Date(defaultStart.getTime() + 60 * 60 * 1000);

  const [title, setTitle] = useState(existingEvent?.title || '');
  const [description, setDescription] = useState(existingEvent?.description || '');
  const [type, setType] = useState<EventType>(existingEvent?.type || 'standard');
  const [startDateStr, setStartDateStr] = useState(
    existingEvent
      ? new Date(existingEvent.startTime).toISOString().slice(0, 16)
      : defaultStart.toISOString().slice(0, 16)
  );
  const [endDateStr, setEndDateStr] = useState(
    existingEvent
      ? new Date(existingEvent.endTime).toISOString().slice(0, 16)
      : defaultEnd.toISOString().slice(0, 16)
  );

  // Travel Time
  const [hasTravelTime, setHasTravelTime] = useState(Boolean(existingEvent?.travelTime));
  const [travelBefore, setTravelBefore] = useState(existingEvent?.travelTime?.beforeMinutes || 60);
  const [travelAfter, setTravelAfter] = useState(existingEvent?.travelTime?.afterMinutes || 45);

  // Participants
  const [participants, setParticipants] = useState<string[]>(existingEvent?.participants || ['Я']);

  const handleToggleParticipant = (member: string) => {
    if (participants.includes(member)) {
      setParticipants(participants.filter(m => m !== member));
    } else {
      setParticipants([...participants, member]);
    }
  };

  const handleSet24hShift = () => {
    setType('shift');
    const start = new Date(startDateStr);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000); // +24h
    setEndDateStr(end.toISOString().slice(0, 16));
    setHasTravelTime(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let travel: TravelTime | undefined = undefined;
    if (hasTravelTime) {
      travel = {
        beforeMinutes: Number(travelBefore),
        afterMinutes: Number(travelAfter)
      };
    }

    const savedEvent: Event = {
      id: existingEvent?.id || `event-${Date.now()}`,
      title,
      description,
      startTime: new Date(startDateStr).toISOString(),
      endTime: new Date(endDateStr).toISOString(),
      type,
      travelTime: travel,
      participants,
      visibility: participants.length > 1 ? 'shared' : 'private',
      color: type === 'shift' ? '#3b82f6' : type === 'routine' ? '#10b981' : '#6366f1',
      createdAt: existingEvent?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(savedEvent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-zinc-100">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <h2 className="text-base font-bold text-white">
            {existingEvent ? 'Редактировать событие' : 'Создать событие'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-zinc-300">Название события</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="например: Суточная смена или Встреча..."
              className="w-full mt-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Type Selector */}
          <div>
            <label className="text-xs font-semibold text-zinc-300">Тип события</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              <button
                type="button"
                onClick={() => setType('standard')}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                  type === 'standard' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                Обычное
              </button>

              <button
                type="button"
                onClick={handleSet24hShift}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                  type === 'shift' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                Суточная смена 🌙
              </button>

              <button
                type="button"
                onClick={() => setType('routine')}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                  type === 'routine' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                Рутина / Спорт
              </button>
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-zinc-300">Начало</label>
              <input
                type="datetime-local"
                value={startDateStr}
                onChange={e => setStartDateStr(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300">Конец</label>
              <input
                type="datetime-local"
                value={endDateStr}
                onChange={e => setEndDateStr(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Travel Time Section */}
          <div className="p-3 bg-zinc-950 border border-zinc-800/80 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-indigo-400" />
                <span>Время на дорогу (Travel Time Buffer)</span>
              </label>

              <input
                type="checkbox"
                checked={hasTravelTime}
                onChange={e => setHasTravelTime(e.target.checked)}
                className="accent-indigo-500"
              />
            </div>

            {hasTravelTime && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[11px] text-zinc-400">Дорога ТУДА (мин)</span>
                  <input
                    type="number"
                    value={travelBefore}
                    onChange={e => setTravelBefore(Number(e.target.value))}
                    className="w-full mt-1 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-mono text-white"
                  />
                </div>

                <div>
                  <span className="text-[11px] text-zinc-400">Дорога ОБРАТНО (мин)</span>
                  <input
                    type="number"
                    value={travelAfter}
                    onChange={e => setTravelAfter(Number(e.target.value))}
                    className="w-full mt-1 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-mono text-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Participants */}
          <div>
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              <span>Участники (Семейный доступ)</span>
            </label>
            <div className="flex flex-wrap gap-2 mt-1.5">
              {familyMembers.map(member => {
                const isSelected = participants.includes(member);
                return (
                  <button
                    type="button"
                    key={member}
                    onClick={() => handleToggleParticipant(member)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      isSelected ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                    }`}
                  >
                    {member}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-zinc-300">Описание / Заметки</label>
            <textarea
              rows={2}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Дополнительные детали..."
              className="w-full mt-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
            {existingEvent && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(existingEvent.id);
                  onClose();
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Удалить</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 text-xs font-medium text-zinc-400 hover:text-white rounded-lg"
              >
                Отмена
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-md shadow-indigo-600/20 transition-all"
              >
                Сохранить
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
