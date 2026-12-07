import React from 'react';
import { Calendar, FileText, Settings, Plus, Sun, Moon, Zap, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { UserSettings } from '../../types';

interface NavbarProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onOpenEventModal: () => void;
  onOpenOcrModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  onUpdateSettings,
  selectedDate,
  onDateChange,
  onOpenEventModal,
  onOpenOcrModal,
}) => {
  const toggleTheme = () => {
    const themes: ('light' | 'dark' | 'amoled')[] = ['light', 'dark', 'amoled'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    onUpdateSettings({ theme: nextTheme });
  };

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    onDateChange(d);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    onDateChange(d);
  };

  const handleToday = () => {
    onDateChange(new Date());
  };

  const formattedDate = selectedDate.toLocaleDateString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md px-4 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-7xl mx-auto">

        {/* Left: Logo & Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                DayDock
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                Local-First
              </span>
            </div>
          </div>

          {/* Date Navigator (Visible on Calendar view) */}
          {settings.activeView !== 'notes' && settings.activeView !== 'settings' && (
            <div className="flex items-center gap-1 bg-zinc-900/90 border border-zinc-800 rounded-lg p-1 ml-2">
              <button
                onClick={handlePrevDay}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-100 transition-colors"
                title="Предыдущий день"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleToday}
                className="px-2 py-0.5 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3 text-indigo-400" />
                Сегодня
              </button>
              <button
                onClick={handleNextDay}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-100 transition-colors"
                title="Следующий день"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-zinc-200 px-2 capitalize border-l border-zinc-800">
                {formattedDate}
              </span>
            </div>
          )}
        </div>

        {/* Center: Main Section View Selector */}
        <div className="flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
          <button
            onClick={() => onUpdateSettings({ activeView: 'day' })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              settings.activeView !== 'notes' && settings.activeView !== 'settings'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Календарь</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ activeView: 'notes' })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              settings.activeView === 'notes'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Заметки</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ activeView: 'settings' })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              settings.activeView === 'settings'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Плагины</span>
          </button>
        </div>

        {/* Right: Actions (OCR Parser, Add Event, Theme Toggle) */}
        <div className="flex items-center gap-2">
          {/* Calendar Sub-views toggle */}
          {settings.activeView !== 'notes' && settings.activeView !== 'settings' && (
            <div className="hidden md:flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs text-zinc-400">
              {(['day', 'week', 'month', 'list'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => onUpdateSettings({ activeView: view })}
                  className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                    settings.activeView === view
                      ? 'bg-zinc-800 text-white'
                      : 'hover:text-zinc-200'
                  }`}
                >
                  {view === 'day' ? 'День' : view === 'week' ? 'Неделя' : view === 'month' ? 'Месяц' : 'Список'}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={onOpenOcrModal}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 rounded-lg transition-colors"
            title="Парсер графика смен по скриншоту"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Парсер Смен</span>
          </button>

          <button
            onClick={onOpenEventModal}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-lg shadow-md shadow-indigo-600/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Событие</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 rounded-lg transition-colors"
            title={`Текущая тема: ${settings.theme}`}
          >
            {settings.theme === 'light' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : settings.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <div className="w-4 h-4 rounded-full border border-indigo-400 bg-black flex items-center justify-center text-[9px] font-bold text-indigo-400">
                OLED
              </div>
            )}
          </button>
        </div>

      </div>
    </header>
  );
};
