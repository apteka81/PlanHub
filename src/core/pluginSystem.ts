import React from 'react';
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

type PluginChangeListener = () => void;

class PluginManager {
  private plugins: Map<string, DayDockPlugin> = new Map();
  private eventTypes: CustomEventType[] = [];
  private calendarOverlays: CalendarOverlayRenderer[] = [];
  private sidebarViews: SidebarViewContribution[] = [];
  private modals: ModalContribution[] = [];
  private noteSaveHooks: Array<{ pluginId?: string; hook: (note: Note) => Note }> = [];
  private eventCreateHooks: Array<{ pluginId?: string; hook: (event: Event) => Event }> = [];
  private listeners: Set<PluginChangeListener> = new Set();

  subscribe(listener: PluginChangeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  registerPlugin(
    plugin: DayDockPlugin,
    persistedConfig?: { enabled: boolean; settings: Record<string, any> }
  ) {
    const mergedPlugin: DayDockPlugin = {
      ...plugin,
      enabled: persistedConfig ? persistedConfig.enabled : plugin.enabled,
      settings: persistedConfig
        ? { ...plugin.settings, ...persistedConfig.settings }
        : { ...plugin.settings },
    };

    // Keep reference to live settings inside plugin object so hooks read latest config
    plugin.enabled = mergedPlugin.enabled;
    plugin.settings = mergedPlugin.settings;

    this.plugins.set(plugin.id, plugin);

    if (plugin.enabled && plugin.onInit) {
      plugin.onInit();
    }
    this.notify();
  }

  getPlugins(): DayDockPlugin[] {
    return Array.from(this.plugins.values());
  }

  getPlugin(id: string): DayDockPlugin | undefined {
    return this.plugins.get(id);
  }

  isPluginEnabled(pluginId: string): boolean {
    const plugin = this.plugins.get(pluginId);
    return plugin ? plugin.enabled : false;
  }

  togglePlugin(id: string, enabled: boolean) {
    const plugin = this.plugins.get(id);
    if (plugin) {
      plugin.enabled = enabled;
      if (enabled && plugin.onInit) {
        plugin.onInit();
      }
      this.notify();
    }
  }

  updatePluginSettings(id: string, settings: Record<string, any>) {
    const plugin = this.plugins.get(id);
    if (plugin) {
      plugin.settings = { ...plugin.settings, ...settings };
      this.notify();
    }
  }

  // Hook Registration API (deduplicated per pluginId + type/id)
  registerEventType(pluginId: string, type: EventType, label: string, color: string) {
    const existingIdx = this.eventTypes.findIndex(
      (et) => et.pluginId === pluginId && et.type === type
    );
    if (existingIdx >= 0) {
      this.eventTypes[existingIdx] = { pluginId, type, label, color };
    } else {
      this.eventTypes.push({ pluginId, type, label, color });
    }
  }

  registerCalendarOverlay(pluginId: string, renderer: (event: Event) => React.ReactNode | null) {
    const existingIdx = this.calendarOverlays.findIndex((co) => co.pluginId === pluginId);
    if (existingIdx >= 0) {
      this.calendarOverlays[existingIdx] = { pluginId, render: renderer };
    } else {
      this.calendarOverlays.push({ pluginId, render: renderer });
    }
  }

  registerSidebarView(contribution: SidebarViewContribution) {
    const existingIdx = this.sidebarViews.findIndex(
      (sv) => sv.pluginId === contribution.pluginId && sv.id === contribution.id
    );
    if (existingIdx >= 0) {
      this.sidebarViews[existingIdx] = contribution;
    } else {
      this.sidebarViews.push(contribution);
    }
  }

  registerModal(contribution: ModalContribution) {
    const existingIdx = this.modals.findIndex(
      (m) => m.pluginId === contribution.pluginId && m.id === contribution.id
    );
    if (existingIdx >= 0) {
      this.modals[existingIdx] = contribution;
    } else {
      this.modals.push(contribution);
    }
  }

  registerNoteSaveHook(hook: (note: Note) => Note, pluginId?: string) {
    this.noteSaveHooks.push({ pluginId, hook });
  }

  registerEventCreateHook(hook: (event: Event) => Event, pluginId?: string) {
    this.eventCreateHooks.push({ pluginId, hook });
  }

  // Hook Executors
  getRegisteredEventTypes(): CustomEventType[] {
    return this.eventTypes.filter((et) => this.isPluginEnabled(et.pluginId));
  }

  getCalendarOverlays(): CalendarOverlayRenderer[] {
    return this.calendarOverlays.filter((co) => this.isPluginEnabled(co.pluginId));
  }

  getSidebarViews(): SidebarViewContribution[] {
    return this.sidebarViews.filter((sv) => this.isPluginEnabled(sv.pluginId));
  }

  getModals(): ModalContribution[] {
    return this.modals.filter((m) => this.isPluginEnabled(m.pluginId));
  }

  runNoteSaveHooks(note: Note): Note {
    let currentNote = { ...note };
    for (const plugin of this.plugins.values()) {
      if (plugin.enabled && plugin.onNoteSave) {
        currentNote = plugin.onNoteSave(currentNote);
      }
    }
    for (const entry of this.noteSaveHooks) {
      if (!entry.pluginId || this.isPluginEnabled(entry.pluginId)) {
        currentNote = entry.hook(currentNote);
      }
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
    for (const entry of this.eventCreateHooks) {
      if (!entry.pluginId || this.isPluginEnabled(entry.pluginId)) {
        currentEvent = entry.hook(currentEvent);
      }
    }
    return currentEvent;
  }
}

export const pluginManager = new PluginManager();
