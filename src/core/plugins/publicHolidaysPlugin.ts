import { DayDockPlugin } from '../../types';

export const PUBLIC_HOLIDAYS_PLUGIN_ID = 'public-holidays';

export const publicHolidaysPlugin: DayDockPlugin = {
  id: PUBLIC_HOLIDAYS_PLUGIN_ID,
  name: 'Public Holidays Layer',
  nameRu: 'Слой государственных праздников',
  description:
    'Automatically detects your region and renders offline national & public holidays as a toggleable calendar layer.',
  descriptionRu:
    'Автоматически определяет вашу страну и отображает государственные праздники в офлайне отдельным отключаемым слоем.',
  version: '1.0.0',
  author: 'DayDock Core',
  enabled: true,
  settings: {
    showInAllViews: true,
  },
  settingsSchema: [
    {
      key: 'showInAllViews',
      label: 'Display holiday badges in Day, Week, Month & Agenda views',
      labelRu: 'Показывать праздники в режимах День, Неделя, Месяц и Список',
      type: 'boolean',
      default: true,
    },
  ],
};
