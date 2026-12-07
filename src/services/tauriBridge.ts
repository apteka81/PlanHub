import { DiscoveredCalendar, Event, ObsidianVault } from '../types';

export interface AndroidCalendarBridgeAPI {
  hasCalendarPermission: () => boolean;
  requestCalendarPermission: () => void;
  hasAllFilesAccess?: () => boolean;
  requestAllFilesAccess?: () => void;
  listCalendars: () => string; // JSON array of DiscoveredCalendar
  getCalendarEvents: (calendarId: string) => string; // JSON array of raw Android events
  discoverObsidianVaults?: () => string; // JSON array of ObsidianVault
}

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
    DayDockAndroidCalendar?: AndroidCalendarBridgeAPI;
  }
}

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function hasAndroidCalendarBridge(): boolean {
  return typeof window !== 'undefined' && Boolean(window.DayDockAndroidCalendar);
}

export function needsAndroidAllFilesAccess(): boolean {
  if (!hasAndroidCalendarBridge() || !window.DayDockAndroidCalendar?.hasAllFilesAccess) {
    return false;
  }
  try {
    return !window.DayDockAndroidCalendar.hasAllFilesAccess();
  } catch {
    return false;
  }
}

export function requestAndroidAllFilesAccess(): void {
  if (hasAndroidCalendarBridge() && window.DayDockAndroidCalendar?.requestAllFilesAccess) {
    window.DayDockAndroidCalendar.requestAllFilesAccess();
  }
}

export async function invokeTauri<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<T>(cmd, args);
}

export async function pickDirectoryDialog(title?: string): Promise<string | null> {
  if (!isTauriRuntime()) return null;
  try {
    const { open } = await import('@tauri-apps/plugin-dialog');
    const selected = await open({
      directory: true,
      multiple: false,
      title: title || 'Select Folder',
    });
    if (typeof selected === 'string') return selected;
    return null;
  } catch (err) {
    console.warn('Directory picker failed:', err);
    return null;
  }
}

export async function discoverObsidianVaultsNative(): Promise<ObsidianVault[]> {
  // 1. Android native bridge if available
  if (hasAndroidCalendarBridge() && window.DayDockAndroidCalendar?.discoverObsidianVaults) {
    try {
      const raw = window.DayDockAndroidCalendar.discoverObsidianVaults();
      const parsed = JSON.parse(raw) as ObsidianVault[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (err) {
      console.warn('Android Obsidian discovery failed:', err);
    }
  }

  // 2. Tauri Rust backend (Linux + Android filesystem scan)
  if (isTauriRuntime()) {
    try {
      return await invokeTauri<ObsidianVault[]>('discover_obsidian_vaults');
    } catch (err) {
      console.warn('Tauri Obsidian discovery failed:', err);
    }
  }

  return [];
}

export async function discoverSystemCalendarsNative(): Promise<{
  needsPermission?: boolean;
  calendars: DiscoveredCalendar[];
}> {
  // 1. Android CalendarContract native bridge
  if (hasAndroidCalendarBridge() && window.DayDockAndroidCalendar) {
    const bridge = window.DayDockAndroidCalendar;
    if (!bridge.hasCalendarPermission()) {
      return { needsPermission: true, calendars: [] };
    }
    try {
      const raw = bridge.listCalendars();
      const parsed = JSON.parse(raw) as DiscoveredCalendar[];
      return { calendars: Array.isArray(parsed) ? parsed : [] };
    } catch (err) {
      console.warn('Android calendar list failed:', err);
      return { calendars: [] };
    }
  }

  // 2. Linux Desktop (Evolution / GNOME Calendar, Thunderbird, KDE KOrganizer)
  if (isTauriRuntime()) {
    try {
      const calendars = await invokeTauri<DiscoveredCalendar[]>('discover_linux_calendars');
      return { calendars: Array.isArray(calendars) ? calendars : [] };
    } catch (err) {
      console.warn('Linux calendar discovery failed:', err);
    }
  }

  return { calendars: [] };
}

export function requestAndroidCalendarPermission(): void {
  if (hasAndroidCalendarBridge() && window.DayDockAndroidCalendar) {
    window.DayDockAndroidCalendar.requestCalendarPermission();
  }
}

export async function readAndroidCalendarEvents(
  calendarId: string,
  calendarName: string,
  calendarColor: string,
  targetLayerId: string
): Promise<Event[]> {
  if (!hasAndroidCalendarBridge() || !window.DayDockAndroidCalendar) return [];
  try {
    const raw = window.DayDockAndroidCalendar.getCalendarEvents(calendarId);
    const items = JSON.parse(raw) as Array<{
      id: string;
      title: string;
      description?: string;
      startMs: number;
      endMs: number;
      allDay?: boolean;
    }>;

    const nowISO = new Date().toISOString();
    return items.map((item) => {
      const start = new Date(item.startMs);
      const end = new Date(
        item.endMs && item.endMs > item.startMs ? item.endMs : item.startMs + 60 * 60 * 1000
      );
      const crossesMidnight =
        start.getFullYear() !== end.getFullYear() ||
        start.getMonth() !== end.getMonth() ||
        start.getDate() !== end.getDate();

      return {
        id: `ext-android-${calendarId}-${item.id}`,
        externalId: `android:${calendarId}:${item.id}`,
        sourceCalendar: calendarName,
        title: item.title || 'Untitled Event',
        description: item.description || undefined,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        isAllDay: Boolean(item.allDay),
        type: crossesMidnight ? 'overnight' : 'standard',
        layerId: targetLayerId,
        color: calendarColor || '#6366f1',
        createdAt: nowISO,
        updatedAt: nowISO,
      };
    });
  } catch (err) {
    console.warn('Failed to read Android calendar events:', err);
    return [];
  }
}

export async function fetchTextCrossPlatform(
  url: string,
  init?: RequestInit
): Promise<Response> {
  if (isTauriRuntime()) {
    try {
      const { fetch: tauriFetch } = await import('@tauri-apps/plugin-http');
      return await tauriFetch(url, init as any);
    } catch {
      // Fall back to standard fetch
    }
  }
  return fetch(url, init);
}
