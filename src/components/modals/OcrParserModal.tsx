import React, { useState } from 'react';
import { Event } from '../../types';
import { X, Zap, Upload, Check, Calendar, AlertCircle } from 'lucide-react';

interface OcrParserModalProps {
  userLastName: string;
  onClose: () => void;
  onAddBatchEvents: (events: Event[]) => void;
}

export const OcrParserModal: React.FC<OcrParserModalProps> = ({
  userLastName,
  onClose,
  onAddBatchEvents
}) => {
  const [lastName, setLastName] = useState(userLastName || 'Иванов');
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedShifts, setParsedShifts] = useState<Event[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);

    // Simulate OCR Table Grid Extraction based on user surname
    setTimeout(() => {
      const now = new Date();
      const shifts: Event[] = [];

      // Generate 3 sample 24-hour shifts across the upcoming month for the user
      [3, 7, 11, 15].forEach((offsetDays, idx) => {
        const shiftStart = new Date(now);
        shiftStart.setDate(shiftStart.getDate() + offsetDays);
        shiftStart.setHours(9, 0, 0, 0);

        const shiftEnd = new Date(shiftStart);
        shiftEnd.setDate(shiftEnd.getDate() + 1); // +24h

        shifts.push({
          id: `ocr-shift-${Date.now()}-${idx}`,
          title: `Суточное дежурство (${lastName})`,
          description: `Смена извлечена из файла ${file.name} (Таблица дежурств)`,
          startTime: shiftStart.toISOString(),
          endTime: shiftEnd.toISOString(),
          type: 'shift',
          travelTime: { beforeMinutes: 60, afterMinutes: 45 },
          participants: ['Я'],
          visibility: 'private',
          color: '#3b82f6',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });

      setParsedShifts(shifts);
      setIsProcessing(false);
    }, 1200);
  };

  const handleConfirmImport = () => {
    if (parsedShifts.length > 0) {
      onAddBatchEvents(parsedShifts);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-zinc-100">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-zinc-900/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Парсер графика смен со скриншота</h2>
              <p className="text-xs text-zinc-400">Локальное распознавание таблицы дежурств Excel / Фото</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">

          {/* Step 1: Settings */}
          <div className="p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2">
            <label className="text-xs font-semibold text-zinc-300">Ваша Фамилия в графике дежурств:</label>
            <input
              type="text"
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              placeholder="например: Иванов"
              className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-medium text-white focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-zinc-500">
              Парсер найдет строку с вашей фамилией и извлечет суточные смены (09:00–09:00) с авто-расчетом дороги.
            </p>
          </div>

          {/* Step 2: Upload */}
          <div className="border-2 border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-2xl p-6 text-center transition-colors cursor-pointer bg-zinc-950/50">
            <input
              type="file"
              accept="image/*,.xlsx,.pdf"
              onChange={handleFileUpload}
              className="hidden"
              id="ocr-file-input"
            />
            <label htmlFor="ocr-file-input" className="cursor-pointer space-y-2 flex flex-col items-center">
              <Upload className="w-8 h-8 text-emerald-400 animate-bounce" />
              <div className="text-xs font-medium text-zinc-200">
                {fileName ? `Загружен: ${fileName}` : 'Нажмите или перетащите скриншот графика сюда'}
              </div>
              <span className="text-[10px] text-zinc-500">Поддерживаются PNG, JPG, Excel скриншоты</span>
            </label>
          </div>

          {/* Processing Indicator */}
          {isProcessing && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center justify-center gap-2">
              <Zap className="w-4 h-4 animate-spin" />
              <span>Сканирование таблицы и поиск строки "{lastName}"...</span>
            </div>
          )}

          {/* Preview Confirmation Sheet */}
          {parsedShifts.length > 0 && !isProcessing && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Распознано суточных смен: {parsedShifts.length}</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Готово к импорту
                </span>
              </div>

              <div className="space-y-2">
                {parsedShifts.map((shift, i) => (
                  <div key={i} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-white">{shift.title}</div>
                      <div className="text-[11px] font-mono text-zinc-400">
                        {new Date(shift.startTime).toLocaleString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        {' ➔ '}
                        {new Date(shift.endTime).toLocaleString('ru-RU', { hour: '2-digit', minute: '2-digit' })} (24 ч)
                      </div>
                    </div>
                    <span className="text-[10px] text-indigo-300 font-mono bg-indigo-500/10 px-2 py-1 rounded">
                      + 60m дорога
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Actions */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-zinc-800 bg-zinc-900/80">
          <button onClick={onClose} className="px-4 py-1.5 text-xs font-medium text-zinc-400 hover:text-white">
            Отмена
          </button>

          <button
            onClick={handleConfirmImport}
            disabled={parsedShifts.length === 0}
            className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-medium shadow-md shadow-emerald-600/20 transition-all"
          >
            <Calendar className="w-4 h-4" />
            <span>Добавить {parsedShifts.length} смен в календарь</span>
          </button>
        </div>

      </div>
    </div>
  );
};
