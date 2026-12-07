import { DayDockPlugin } from '../../types';

export const EVENT_BUFFERS_PLUGIN_ID = 'event-buffers';

export const eventBuffersPlugin: DayDockPlugin = {
  id: EVENT_BUFFERS_PLUGIN_ID,
  name: 'Event Buffers',
  nameRu: 'Буферы времени «До» и «После»',
  description:
    'Add configurable preparation, commute, or recovery intervals before and after any event directly on the timeline.',
  descriptionRu:
    'Настраиваемые интервалы до и после события — для подготовки, дороги, переключения или отдыха прямо на таймлайне.',
  version: '1.0.0',
  author: 'DayDock Core',
  enabled: true,
  settings: {
    defaultBeforeMinutes: 30,
    defaultAfterMinutes: 20,
    autoApplyToOvernight: false,
  },
  settingsSchema: [
    {
      key: 'defaultBeforeMinutes',
      label: 'Default buffer before event (minutes)',
      labelRu: 'Буфер «До» по умолчанию (минут)',
      type: 'number',
      default: 30,
    },
    {
      key: 'defaultAfterMinutes',
      label: 'Default buffer after event (minutes)',
      labelRu: 'Буфер «После» по умолчанию (минут)',
      type: 'number',
      default: 20,
    },
    {
      key: 'autoApplyToOvernight',
      label: 'Auto-apply buffers to overnight blocks',
      labelRu: 'Автоматически добавлять буферы к сквозным блокам',
      type: 'boolean',
      default: false,
    },
  ],
  onEventCreate: (event) => {
    if (
      eventBuffersPlugin.settings.autoApplyToOvernight &&
      event.type === 'overnight' &&
      !event.buffer
    ) {
      return {
        ...event,
        buffer: {
          beforeMinutes: Number(eventBuffersPlugin.settings.defaultBeforeMinutes) || 30,
          afterMinutes: Number(eventBuffersPlugin.settings.defaultAfterMinutes) || 20,
        },
      };
    }
    return event;
  },
};
