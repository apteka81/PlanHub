import { DayDockPlugin } from '../../types';
import { overnightTemplatesPlugin } from './overnightTemplatesPlugin';
import { eventBuffersPlugin } from './eventBuffersPlugin';
import { customLayersPlugin } from './customLayersPlugin';
import { scheduleImporterPlugin } from './scheduleImporterPlugin';

export const builtInPlugins: DayDockPlugin[] = [
  overnightTemplatesPlugin,
  eventBuffersPlugin,
  customLayersPlugin,
  scheduleImporterPlugin,
];

export {
  overnightTemplatesPlugin,
  eventBuffersPlugin,
  customLayersPlugin,
  scheduleImporterPlugin,
};
export { OVERNIGHT_TEMPLATES_PLUGIN_ID, parseDurationPresets } from './overnightTemplatesPlugin';
export { EVENT_BUFFERS_PLUGIN_ID } from './eventBuffersPlugin';
export { CUSTOM_LAYERS_PLUGIN_ID } from './customLayersPlugin';
export { SCHEDULE_IMPORTER_PLUGIN_ID } from './scheduleImporterPlugin';
