# DayDock Plugin & Module Development Guide

DayDock is built around a **zero-friction core** (calendar + local Markdown notes) paired with a lightweight, reactive **Plugin Engine**. Advanced workflows — duration templates, time buffers, custom contexts, importers, or sync backends — live as toggleable modules implementing `DayDockPlugin`.

---

## Architecture Overview

| File | Responsibility |
| --- | --- |
| `src/types/index.ts` | Core TypeScript interfaces (`DayDockPlugin`, `PluginSettingSchema`, `Event`, `Note`, `CalendarLayer`) |
| `src/core/pluginSystem.ts` | Singleton `pluginManager` with hook registration, lifecycle execution, and reactive subscriptions |
| `src/core/plugins/` | Built-in universal modules exported via `builtInPlugins` |
| `src/db/database.ts` | Persists each module's `enabled` state and `settings` in IndexedDB (`pluginConfigs` table) |

---

## The `DayDockPlugin` Interface

Defined in `src/types/index.ts`:

```ts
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
```

- **`settingsSchema`** automatically renders editable controls inside **Modules & Settings** (`src/components/settings/SettingsView.tsx`). Every change is saved immediately to IndexedDB.
- **`nameRu` / `descriptionRu` / `labelRu`** are optional. If omitted, DayDock cleanly falls back to the English strings.

---

## `pluginManager` Hooks

Import `pluginManager` from `src/core/pluginSystem.ts` inside your module's `onInit` callback:

### 1. Register Custom Event Types

```ts
pluginManager.registerEventType(
  'my-module-id',
  'focus',
  'Deep Focus',
  '#8b5cf6'
);
```

### 2. Intercept Event Creation (`onEventCreate`)

Modify or enrich events right before they are saved to Dexie:

```ts
onEventCreate: (event) => {
  const start = new Date(event.startTime);
  const end = new Date(event.endTime);
  if (start.getDate() !== end.getDate() && event.type === 'standard') {
    return { ...event, type: 'overnight' };
  }
  return event;
}
```

### 3. Intercept Note Saves (`onNoteSave`)

Automatically extract tags, format metadata, or sync notes on save:

```ts
onNoteSave: (note) => {
  const inlineTags = Array.from(note.content.matchAll(/(?:^|\s)#([a-zA-Z0-9_-]+)/g)).map(
    (m) => m[1].toLowerCase()
  );
  const mergedTags = Array.from(new Set([...note.tags, ...inlineTags]));
  return { ...note, tags: mergedTags };
}
```

### 4. UI Extension Points

`PluginManager` also exposes registry APIs for richer UI modules:
- `pluginManager.registerCalendarOverlay(pluginId, (event) => ReactNode | null)`
- `pluginManager.registerSidebarView({ pluginId, id, title, iconName, renderView })`
- `pluginManager.registerModal({ pluginId, id, title, renderModal })`
- `pluginManager.subscribe(listener)` — notifies React views whenever a module is toggled or reconfigured.

---

## Step-by-Step: Adding a New Module

1. Create `src/core/plugins/myModulePlugin.ts`:

```ts
import { DayDockPlugin } from '../../types';

export const MY_MODULE_ID = 'auto-hashtag-extractor';

export const myModulePlugin: DayDockPlugin = {
  id: MY_MODULE_ID,
  name: 'Auto Hashtag Extractor',
  nameRu: 'Авто-извлечение #тегов',
  description: 'Automatically extracts #hashtags from Markdown note content into note metadata.',
  descriptionRu: 'Автоматически извлекает #теги из текста Markdown-заметки в её метаданные.',
  version: '1.0.0',
  author: 'Community',
  enabled: true,
  settings: {
    lowercaseTags: true,
  },
  settingsSchema: [
    {
      key: 'lowercaseTags',
      label: 'Normalize tags to lowercase',
      labelRu: 'Приводить теги к нижнему регистру',
      type: 'boolean',
      default: true,
    },
  ],
  onNoteSave: (note) => {
    const matches = Array.from(note.content.matchAll(/(?:^|\s)#([a-zA-Z0-9_-]+)/g)).map((m) =>
      myModulePlugin.settings.lowercaseTags ? m[1].toLowerCase() : m[1]
    );
    const merged = Array.from(new Set([...note.tags, ...matches]));
    return { ...note, tags: merged };
  },
};
```

2. Export it in `src/core/plugins/index.ts` and append it to `builtInPlugins`:

```ts
import { myModulePlugin } from './myModulePlugin';

export const builtInPlugins: DayDockPlugin[] = [
  overnightTemplatesPlugin,
  eventBuffersPlugin,
  customLayersPlugin,
  scheduleImporterPlugin,
  myModulePlugin,
];
```

3. Run `npm run lint && npm run build` to verify type safety.

---

## Reference Built-in Modules

Explore the four core modules for real-world examples:
- `src/core/plugins/overnightTemplatesPlugin.ts` — Overnight & Shift Templates
- `src/core/plugins/eventBuffersPlugin.ts` — Event Buffers
- `src/core/plugins/customLayersPlugin.ts` — Custom Contexts & Shared Layers
- `src/core/plugins/scheduleImporterPlugin.ts` — Smart Schedule Importer
