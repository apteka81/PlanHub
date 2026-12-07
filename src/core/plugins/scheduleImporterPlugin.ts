import { DayDockPlugin } from '../../types';

export const SCHEDULE_IMPORTER_PLUGIN_ID = 'schedule-importer';

export const scheduleImporterPlugin: DayDockPlugin = {
  id: SCHEDULE_IMPORTER_PLUGIN_ID,
  name: 'Smart Schedule Importer',
  nameRu: 'Умный импорт расписания',
  description:
    'Parse tables, CSV files, or schedule screenshots using your own filter keyword and duration template.',
  descriptionRu:
    'Универсальный импорт расписания из таблиц, CSV или скриншотов по вашему ключевому слову и шаблону события.',
  version: '1.0.0',
  author: 'DayDock Core',
  enabled: true,
  settings: {
    defaultKeyword: '',
    defaultTemplateHours: 8,
    defaultStartTime: '09:00',
  },
  settingsSchema: [
    {
      key: 'defaultKeyword',
      label: 'Default filter keyword / name',
      labelRu: 'Ключевое слово / фильтр по умолчанию',
      type: 'text',
      default: '',
    },
    {
      key: 'defaultTemplateHours',
      label: 'Default imported event duration (hours)',
      labelRu: 'Длительность импортируемых событий (часов)',
      type: 'number',
      default: 8,
    },
    {
      key: 'defaultStartTime',
      label: 'Default imported start time (HH:MM)',
      labelRu: 'Время начала по умолчанию (ЧЧ:ММ)',
      type: 'text',
      default: '09:00',
    },
  ],
};
