import { DayDockPlugin } from '../../types';
import { pluginManager } from '../pluginSystem';

export const OVERNIGHT_TEMPLATES_PLUGIN_ID = 'overnight-templates';

export function parseDurationPresets(raw: unknown): number[] {
  if (typeof raw !== 'string') return [8, 12, 24];
  const parsed = raw
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((num) => Number.isFinite(num) && num > 0 && num <= 72);
  return parsed.length > 0 ? parsed : [8, 12, 24];
}

export const overnightTemplatesPlugin: DayDockPlugin = {
  id: OVERNIGHT_TEMPLATES_PLUGIN_ID,
  name: 'Overnight & Shift Templates',
  nameRu: 'Сквозные блоки и шаблоны длительности',
  description:
    'Support multi-day or midnight-crossing blocks with customizable duration presets (e.g. 8h, 12h, 24h).',
  descriptionRu:
    'Поддержка событий, переходящих через полночь, и настраиваемых пресетов длительности (например: 8ч, 12ч, 24ч).',
  version: '1.0.0',
  author: 'DayDock Core',
  enabled: true,
  settings: {
    durationPresets: '8, 12, 24',
    defaultStartTime: '09:00',
    defaultTemplateHours: 12,
  },
  settingsSchema: [
    {
      key: 'durationPresets',
      label: 'Duration presets in hours (comma-separated)',
      labelRu: 'Пресеты длительности в часах (через запятую)',
      type: 'text',
      default: '8, 12, 24',
    },
    {
      key: 'defaultStartTime',
      label: 'Default block start time (HH:MM)',
      labelRu: 'Время начала по умолчанию (ЧЧ:ММ)',
      type: 'text',
      default: '09:00',
    },
    {
      key: 'defaultTemplateHours',
      label: 'Default preset duration (hours)',
      labelRu: 'Длительность шаблона по умолчанию (часов)',
      type: 'number',
      default: 12,
    },
  ],
  onInit: () => {
    pluginManager.registerEventType(
      OVERNIGHT_TEMPLATES_PLUGIN_ID,
      'overnight',
      'Overnight / Long Block',
      '#3b82f6'
    );
  },
  onEventCreate: (event) => {
    const start = new Date(event.startTime);
    const end = new Date(event.endTime);
    const crossesMidnight =
      start.getFullYear() !== end.getFullYear() ||
      start.getMonth() !== end.getMonth() ||
      start.getDate() !== end.getDate();

    if (crossesMidnight && event.type === 'standard') {
      return { ...event, type: 'overnight' };
    }
    return event;
  },
};
