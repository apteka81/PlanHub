import React from 'react';
import { Calendar, FileText, Sliders, Plus, Upload } from 'lucide-react';
import { UserSettings } from '../../types';
import { getTranslations } from '../../i18n/translations';

interface BottomNavProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onOpenEventModal: () => void;
  onOpenImporterModal: () => void;
  showImporterAction: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  settings,
  onUpdateSettings,
  onOpenEventModal,
  onOpenImporterModal,
  showImporterAction,
}) => {
  const t = getTranslations(settings.language);
  const isCalendarView =
    settings.activeView !== 'notes' && settings.activeView !== 'settings';

  return (
    <nav
      className="sm:hidden fixed bottom-0 left-0 right-0 z-40 surface-bg/95 backdrop-blur-xl border-t border-theme px-2 py-1.5"
      aria-label="Mobile navigation"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          type="button"
          onClick={() => onUpdateSettings({ activeView: 'day' })}
          className={`flex flex-col items-center gap-0.5 p-2 rounded-xl text-[11px] font-medium transition-colors ${
            isCalendarView ? 'text-indigo-500' : 'text-muted hover:text-primary'
          }`}
          title={t.nav.calendar}
        >
          <Calendar className="w-5 h-5" />
          <span>{t.nav.calendar}</span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateSettings({ activeView: 'notes' })}
          className={`flex flex-col items-center gap-0.5 p-2 rounded-xl text-[11px] font-medium transition-colors ${
            settings.activeView === 'notes' ? 'text-indigo-500' : 'text-muted hover:text-primary'
          }`}
          title={t.nav.notes}
        >
          <FileText className="w-5 h-5" />
          <span>{t.nav.notes}</span>
        </button>

        {/* Center Primary Action */}
        <button
          type="button"
          onClick={onOpenEventModal}
          className="w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 -translate-y-2 active:scale-95 transition-transform"
          title={t.eventModal.createTitle}
          aria-label={t.eventModal.createTitle}
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        {showImporterAction && (
          <button
            type="button"
            onClick={onOpenImporterModal}
            className="flex flex-col items-center gap-0.5 p-2 rounded-xl text-[11px] font-medium text-emerald-500 hover:text-emerald-400 transition-colors"
            title={t.importer.title}
          >
            <Upload className="w-5 h-5" />
            <span>{t.nav.importSchedule}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onUpdateSettings({ activeView: 'settings' })}
          className={`flex flex-col items-center gap-0.5 p-2 rounded-xl text-[11px] font-medium transition-colors ${
            settings.activeView === 'settings' ? 'text-indigo-500' : 'text-muted hover:text-primary'
          }`}
          title={t.nav.modules}
        >
          <Sliders className="w-5 h-5" />
          <span>{t.nav.modules}</span>
        </button>
      </div>
    </nav>
  );
};
