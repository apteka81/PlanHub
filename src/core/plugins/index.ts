import { DayDockPlugin } from '../../types';
import { overnightTemplatesPlugin } from './overnightTemplatesPlugin';
import { eventBuffersPlugin } from './eventBuffersPlugin';
import { customLayersPlugin } from './customLayersPlugin';
import { scheduleImporterPlugin } from './scheduleImporterPlugin';
import { publicHolidaysPlugin } from './publicHolidaysPlugin';

export const builtInPlugins: DayDockPlugin[] = [
  publicHolidaysPlugin,
  overnightTemplatesPlugin,
  eventBuffersPlugin,
  customLayersPlugin,
  scheduleImporterPlugin,
];

export {
  publicHolidaysPlugin,
  overnightTemplatesPlugin,
  eventBuffersPlugin,
  customLayersPlugin,
  scheduleImporterPlugin,
};
export { PUBLIC_HOLIDAYS_PLUGIN_ID } from './publicHolidaysPlugin';
export { OVERNIGHT_TEMPLATES_PLUGIN_ID, parseDurationPresets } from './overnightTemplatesPlugin';
export { EVENT_BUFFERS_PLUGIN_ID } from './eventBuffersPlugin';
export { CUSTOM_LAYERS_PLUGIN_ID } from './customLayersPlugin';
export { SCHEDULE_IMPORTER_PLUGIN_ID } from './scheduleImporterPlugin';
