export type EventType = 'standard' | 'shift' | 'routine' | string;
export type ThemeMode = 'light' | 'dark' | 'amoled';

export interface TravelTime {
  beforeMinutes: number;
  afterMinutes: number;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  isAllDay?: boolean;
  type: EventType;
  travelTime?: TravelTime;
  noteId?: string;
  participants?: string[];
  visibility?: 'private' | 'shared';
  color?: string;
  routineCategory?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  path: string; // e.g. "Work/Project.md" or "Daily/2026-12-08.md"
  tags: string[];
  scheduledDate?: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface PluginSettingSchema {
  key: string;
  label: string;
  type: 'text' | 'boolean' | 'number' | 'select';
  default: any;
  options?: string[];
}

export interface DayDockPlugin {
  id: string;
  name: string;
  description: string;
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
  accentColor: string;
  weekStart: 'monday' | 'sunday';
  hourScale: number; // 40px to 100px per hour
  showRoutines: boolean;
  activeView: 'day' | 'week' | 'month' | 'list' | 'notes' | 'settings';
  activeNoteId?: string;
  userLastName?: string;
  familyMembers: string[];
}
