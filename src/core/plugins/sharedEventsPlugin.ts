import { DayDockPlugin } from '../../types';
import { pluginManager } from '../pluginSystem';

export const sharedEventsPlugin: DayDockPlugin = {
  id: 'shared-events-plugin',
  name: 'Семейный доступ (Shared Events)',
  description: 'Привязка участников к событиям (Я, Девушка, Семья), совместные метки и визуальное отличие личных и общих дел.',
  version: '1.0.0',
  author: 'DayDock Core',
  enabled: true,
  settings: {
    partnerName: 'Девушка',
    enableSyncBadge: true
  },
  settingsSchema: [
    {
      key: 'partnerName',
      label: 'Имя партнера для семейного доступа',
      type: 'text',
      default: 'Девушка'
    },
    {
      key: 'enableSyncBadge',
      label: 'Показывать значок синхронизации',
      type: 'boolean',
      default: true
    }
  ],
  onInit: () => {
    // Registered
  }
};
