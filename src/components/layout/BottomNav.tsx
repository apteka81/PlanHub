import React from 'react';
import { Calendar, FileText, Settings, Plus, Zap } from 'lucide-react';
import { UserSettings } from '../../types';

interface BottomNavProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onOpenEventModal: () => void;
  onOpenOcrModal: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  settings,
  onUpdateSettings,
  onOpenEventModal,
  onOpenOcrModal
}) => {
  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800/80 px-2 py-1.5 pb-safe">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          onClick={() => onUpdateSettings({ activeView: 'day' })}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-all ${
            settings.activeView !== 'notes' && settings.activeView !== 'settings'
              ? 'text-indigo-400'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span>Календарь</span>
        </button>

        <button
          onClick={() => onUpdateSettings({ activeView: 'notes' })}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-all ${
            settings.activeView === 'notes'
              ? 'text-indigo-400'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <FileText className="w-5 h-5" />
          <span>Заметки</span>
        </button>

        {/* Center Floating Action Button */}
        <button
          onClick={onOpenEventModal}
          className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white flex items-center justify-center shadow-lg shadow-indigo-600/40 -translate-y-2 active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <button
          onClick={onOpenOcrModal}
          className="flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-all"
        >
          <Zap className="w-5 h-5" />
          <span>Смены</span>
        </button>

        <button
          onClick={() => onUpdateSettings({ activeView: 'settings' })}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-all ${
            settings.activeView === 'settings'
              ? 'text-indigo-400'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span>Плагины</span>
        </button>
      </div>
    </nav>
  );
};
