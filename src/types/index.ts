export type EventType = 'standard' | 'overnight' | 'routine' | string;
export type ThemeMode = 'light' | 'dark' | 'amoled';
export type Language = 'en' | 'ru';
export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly';
export type ActiveView = 'day' | 'week' | 'month' | 'list' | 'notes' | 'settings';

export interface EventBuffer {
  beforeMinutes: number;
  afterMinutes: number;
}

export interface CalendarLayer {
  id: string;
  name: string;
  color: string;
  isShared?: boolean;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  isAllDay?: boolean;
  type: EventType;
  layerId?: string;
  buffer?: EventBuffer;
  recurrence?: RecurrenceRule;
  noteId?: string;
  color?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  path: string; // e.g. "Projects/Roadmap.md" or "Daily/2026-12-08.md"
  tags: string[];
  scheduledDate?: string; // YYYY-MM-DD
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PluginSettingSchema {
  key: string;
  label: string;
  labelRu?: string;
  type: 'text' | 'boolean' | 'number' | 'select';
  default: string | number | boolean;
  options?: string[];
}

export interface DayDockPlugin {
  id: string;
  name: string;
  nameRu?: string;
  description: string;
  descriptionRu?: string;
  version: string;
  author: string;
  enabled: boolean;
  settings: Record<string, any>;
  settingsSchema?: PluginSettingSchema[];

  onInit?: () => void;
  onEventCreate?: (event: Event) => Event;
  onNoteSave?: (note: Note) => Note;
  getCustomEventTypes?: () => { type: EventType; label: string; color: string }[];
}

export interface UserSettings {
  theme: ThemeMode;
  language: Language;
  accentColor: string;
  weekStart: 'monday' | 'sunday';
  hourScale: number; // 44px to 96px per hour
  activeView: ActiveView;
  activeNoteId?: string;
  layers: CalendarLayer[];
  defaultImportKeyword: string;
}
