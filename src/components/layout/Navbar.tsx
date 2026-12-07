import React from 'react';
import {
  Calendar,
  FileText,
  Sliders,
  Plus,
  Sun,
  Moon,
  Upload,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Languages,
} from 'lucide-react';
import { UserSettings } from '../../types';
import { getDateLocale, getTranslations } from '../../i18n/translations';

interface NavbarProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onOpenEventModal: () => void;
  onOpenImporterModal: () => void;
  showImporterAction: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  onUpdateSettings,
  selectedDate,
  onDateChange,
  onOpenEventModal,
  onOpenImporterModal,
  showImporterAction,
}) => {
  const t = getTranslations(settings.language);
  const dateLocale = getDateLocale(settings.language);
  const isCalendarView =
    settings.activeView !== 'notes' && settings.activeView !== 'settings';

  const toggleTheme = () => {
    const themes: ('light' | 'dark' | 'amoled')[] = ['light', 'dark', 'amoled'];
    const nextTheme = themes[(themes.indexOf(settings.theme) + 1) % themes.length];
    onUpdateSettings({ theme: nextTheme });
  };

  const toggleLanguage = () => {
    onUpdateSettings({ language: settings.language === 'en' ? 'ru' : 'en' });
  };

  const shiftDate = (delta: number) => {
    const next = new Date(selectedDate);
    if (settings.activeView === 'week') {
      next.setDate(next.getDate() + delta * 7);
    } else if (settings.activeView === 'month') {
      next.setMonth(next.getMonth() + delta);
    } else {
      next.setDate(next.getDate() + delta);
    }
    onDateChange(next);
  };

  const formattedDate =
    settings.activeView === 'month'
      ? selectedDate.toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' })
      : selectedDate.toLocaleDateString(dateLocale, {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

  return (
    <header className="sticky top-0 z-40 w-full border-b border-theme surface-bg/90 backdrop-blur-md px-3 sm:px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2.5 max-w-7xl mx-auto">
        {/* Left: Brand & Date Navigator */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onUpdateSettings({ activeView: 'day' })}
            className="flex items-center gap-2 group focus:outline-none"
            title="DayDock"
          >
            <img
              src="./logo.svg"
              alt="DayDock"
              className="w-8 h-8 rounded-xl shadow-sm transition-transform group-hover:scale-105"
            />
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-primary">
                DayDock
              </span>
              <span className="hidden lg:inline-block text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 font-mono">
                {t.appTagline}
              </span>
            </div>
          </button>

          {isCalendarView && (
            <div className="flex items-center gap-0.5 elevated-bg border border-theme rounded-xl p-0.5 ml-1">
              <button
                type="button"
                onClick={() => shiftDate(-1)}
                className="p-1.5 hover:bg-indigo-500/10 rounded-lg text-secondary hover:text-primary transition-colors"
                title={t.nav.prevPeriod}
                aria-label={t.nav.prevPeriod}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDateChange(new Date())}
                className="px-2 py-1 text-xs font-medium text-secondary hover:text-primary hover:bg-indigo-500/10 rounded-lg transition-colors flex items-center gap-1"
                title={t.nav.today}
              >
                <RotateCcw className="w-3 h-3 text-indigo-500" />
                <span className="hidden sm:inline">{t.nav.today}</span>
              </button>
              <button
                type="button"
                onClick={() => shiftDate(1)}
                className="p-1.5 hover:bg-indigo-500/10 rounded-lg text-secondary hover:text-primary transition-colors"
                title={t.nav.nextPeriod}
                aria-label={t.nav.nextPeriod}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-primary px-2.5 capitalize border-l border-theme hidden sm:inline">
                {formattedDate}
              </span>
            </div>
          )}
        </div>

        {/* Center: Primary Navigation */}
        <nav
          className="hidden sm:flex items-center gap-1 elevated-bg p-1 rounded-xl border border-theme"
          aria-label="Primary navigation"
        >
          <button
            type="button"
            onClick={() => onUpdateSettings({ activeView: isCalendarView ? settings.activeView : 'day' })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isCalendarView
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-secondary hover:text-primary hover:bg-indigo-500/10'
            }`}
            title={t.nav.calendar}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{t.nav.calendar}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ activeView: 'notes' })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              settings.activeView === 'notes'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-secondary hover:text-primary hover:bg-indigo-500/10'
            }`}
            title={t.nav.notes}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.nav.notes}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ activeView: 'settings' })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              settings.activeView === 'settings'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-secondary hover:text-primary hover:bg-indigo-500/10'
            }`}
            title={t.nav.modules}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{t.nav.modules}</span>
          </button>
        </nav>

        {/* Right: Sub-views, Modular Import, Primary Add CTA, Language & Theme */}
        <div className="flex items-center gap-1.5">
          {isCalendarView && (
            <div className="hidden xl:flex items-center elevated-bg border border-theme rounded-lg p-0.5 text-xs">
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
                  onClick={() => onUpdateSettings({ activeView: view })}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    settings.activeView === view
                      ? 'surface-bg text-primary shadow-xs'
                      : 'text-secondary hover:text-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {showImporterAction && (
            <button
              type="button"
              onClick={onOpenImporterModal}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 hover:bg-emerald-500/20 rounded-lg transition-colors"
              title={t.importer.title}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.nav.importSchedule}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenEventModal}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-sm transition-all active:scale-95"
            title={t.eventModal.createTitle}
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.newEvent}</span>
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1 px-2 py-1.5 text-[11px] font-mono font-semibold text-secondary hover:text-primary elevated-bg hover:bg-indigo-500/10 border border-theme rounded-lg transition-colors"
            title={t.nav.switchLanguage}
            aria-label={t.nav.switchLanguage}
          >
            <Languages className="w-3.5 h-3.5 text-indigo-500" />
            <span>{settings.language.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 text-secondary hover:text-primary elevated-bg hover:bg-indigo-500/10 border border-theme rounded-lg transition-colors"
            title={`${t.nav.switchTheme} (${settings.theme})`}
            aria-label={t.nav.switchTheme}
          >
            {settings.theme === 'light' ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : settings.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <span className="text-[9px] font-mono font-bold text-indigo-400 leading-none block">
                OLED
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
