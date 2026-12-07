import { DayDockPlugin, Event, Note, EventType } from '../types';

export interface CalendarOverlayRenderer {
  pluginId: string;
  render: (event: Event) => React.ReactNode | null;
}

export interface CustomEventType {
  pluginId: string;
  type: EventType;
  label: string;
  color: string;
}

export interface SidebarViewContribution {
  pluginId: string;
  id: string;
  title: string;
  iconName: string;
  renderView: () => React.ReactNode;
}

export interface ModalContribution {
  pluginId: string;
  id: string;
  title: string;
  renderModal: (onClose: () => void) => React.ReactNode;
}

class PluginManager {
  private plugins: Map<string, DayDockPlugin> = new Map();
  private eventTypes: CustomEventType[] = [];
  private calendarOverlays: CalendarOverlayRenderer[] = [];
  private sidebarViews: SidebarViewContribution[] = [];
  private modals: ModalContribution[] = [];
  private noteSaveHooks: Array<(note: Note) => Note> = [];
  private eventCreateHooks: Array<(event: Event) => Event> = [];

  registerPlugin(plugin: DayDockPlugin) {
    this.plugins.set(plugin.id, plugin);
    if (plugin.enabled && plugin.onInit) {
      plugin.onInit();
    }
  }

  getPlugins(): DayDockPlugin[] {
    return Array.from(this.plugins.values());
  }

  getPlugin(id: string): DayDockPlugin | undefined {
    return this.plugins.get(id);
  }

  togglePlugin(id: string, enabled: boolean) {
    const plugin = this.plugins.get(id);
    if (plugin) {
      plugin.enabled = enabled;
      if (enabled && plugin.onInit) {
        plugin.onInit();
      }
    }
  }

  updatePluginSettings(id: string, settings: Record<string, any>) {
    const plugin = this.plugins.get(id);
    if (plugin) {
      plugin.settings = { ...plugin.settings, ...settings };
    }
  }

  // Hook Registration API
  registerEventType(pluginId: string, type: EventType, label: string, color: string) {
    this.eventTypes.push({ pluginId, type, label, color });
  }

  registerCalendarOverlay(pluginId: string, renderer: (event: Event) => React.ReactNode | null) {
    this.calendarOverlays.push({ pluginId, render: renderer });
  }

  registerSidebarView(contribution: SidebarViewContribution) {
    this.sidebarViews.push(contribution);
  }

  registerModal(contribution: ModalContribution) {
    this.modals.push(contribution);
  }

  registerNoteSaveHook(hook: (note: Note) => Note) {
    this.noteSaveHooks.push(hook);
  }

  registerEventCreateHook(hook: (event: Event) => Event) {
    this.eventCreateHooks.push(hook);
  }

  // Hook Executors
  getRegisteredEventTypes(): CustomEventType[] {
    return this.eventTypes.filter(et => this.isPluginEnabled(et.pluginId));
  }

  getCalendarOverlays(): CalendarOverlayRenderer[] {
    return this.calendarOverlays.filter(co => this.isPluginEnabled(co.pluginId));
  }

  getSidebarViews(): SidebarViewContribution[] {
    return this.sidebarViews.filter(sv => this.isPluginEnabled(sv.pluginId));
  }

  getModals(): ModalContribution[] {
    return this.modals.filter(m => this.isPluginEnabled(m.pluginId));
  }

  runNoteSaveHooks(note: Note): Note {
    let currentNote = { ...note };
    for (const plugin of this.plugins.values()) {
      if (plugin.enabled && plugin.onNoteSave) {
        currentNote = plugin.onNoteSave(currentNote);
      }
    }
    for (const hook of this.noteSaveHooks) {
      currentNote = hook(currentNote);
    }
    return currentNote;
  }

  runEventCreateHooks(event: Event): Event {
    let currentEvent = { ...event };
    for (const plugin of this.plugins.values()) {
      if (plugin.enabled && plugin.onEventCreate) {
        currentEvent = plugin.onEventCreate(currentEvent);
      }
    }
    for (const hook of this.eventCreateHooks) {
      currentEvent = hook(currentEvent);
    }
    return currentEvent;
  }

  private isPluginEnabled(pluginId: string): boolean {
    const plugin = this.plugins.get(pluginId);
    return plugin ? plugin.enabled : false;
  }
}

export const pluginManager = new PluginManager();
