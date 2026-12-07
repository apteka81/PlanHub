import { DayDockPlugin } from '../../types';
import { pluginManager } from '../pluginSystem';

export const shiftTravelPlugin: DayDockPlugin = {
  id: 'shift-travel-plugin',
  name: 'Суточные смены и Дорога (Shift & Travel Time)',
  description: 'Поддержка суточных смен 24 часа (09:00 - 09:00) с переходом через полночь и расчетом буферного времени на дорогу туда/обратно.',
  version: '1.0.0',
  author: 'DayDock Core',
  enabled: true,
  settings: {
    defaultShiftStart: '09:00',
    defaultShiftHours: 24,
    defaultTravelBefore: 60,
    defaultTravelAfter: 45
  },
  settingsSchema: [
    {
      key: 'defaultShiftStart',
      label: 'Время начала смены по умолчанию',
      type: 'text',
      default: '09:00'
    },
    {
      key: 'defaultShiftHours',
      label: 'Длительность смены (часов)',
      type: 'number',
      default: 24
    },
    {
      key: 'defaultTravelBefore',
      label: 'Время на дорогу до работы (минут)',
      type: 'number',
      default: 60
    },
    {
      key: 'defaultTravelAfter',
      label: 'Время на дорогу после работы (минут)',
      type: 'number',
      default: 45
    }
  ],
  onInit: () => {
    pluginManager.registerEventType(
      'shift-travel-plugin',
      'shift',
      'Суточная смена (24 ч)',
      '#3b82f6'
    );
  },
  onEventCreate: (event) => {
    if (event.type === 'shift' && !event.travelTime) {
      event.travelTime = {
        beforeMinutes: shiftTravelPlugin.settings.defaultTravelBefore || 60,
        afterMinutes: shiftTravelPlugin.settings.defaultTravelAfter || 45
      };
    }
    return event;
  }
};
