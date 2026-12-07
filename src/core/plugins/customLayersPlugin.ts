import { DayDockPlugin } from '../../types';

export const CUSTOM_LAYERS_PLUGIN_ID = 'custom-layers';

export const customLayersPlugin: DayDockPlugin = {
  id: CUSTOM_LAYERS_PLUGIN_ID,
  name: 'Custom Contexts & Shared Layers',
  nameRu: 'Пользовательские слои и пространства',
  description:
    'Organize your schedule with custom color-coded contexts (e.g. Work, Personal, Shared) and quick filter chips.',
  descriptionRu:
    'Создавайте собственные контексты и пространства (например: Работа, Личное, Общее) с выбором цвета и быстрой фильтрацией.',
  version: '1.0.0',
  author: 'DayDock Core',
  enabled: true,
  settings: {
    showLayerFilterBar: true,
    showSharedIndicator: true,
  },
  settingsSchema: [
    {
      key: 'showLayerFilterBar',
      label: 'Show layer filter bar in Calendar',
      labelRu: 'Показывать панель фильтров слоёв в календаре',
      type: 'boolean',
      default: true,
    },
    {
      key: 'showSharedIndicator',
      label: 'Highlight shared layers on event cards',
      labelRu: 'Отмечать общие слои на карточках событий',
      type: 'boolean',
      default: true,
    },
  ],
};
