<div align="center">
  <img src="public/logo.svg" width="112" height="112" alt="DayDock Logo" />
  <h1>DayDock</h1>
  <p><strong>Freedom-first, modular schedule &amp; knowledge manager combining Apple Calendar clarity with Obsidian-style Markdown notes.</strong></p>

  <p>
    <strong>English</strong> &nbsp;|&nbsp;
    <a href="README.ru.md">Русский</a>
  </p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-6366f1.svg" alt="License: MIT" /></a>
    <img src="https://img.shields.io/badge/React-19-61dafb.svg?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6.svg?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Architecture-Local--First-10b981.svg" alt="Local-First" />
    <a href="https://github.com/apteka81/PlanHub/actions/workflows/ci.yml"><img src="https://github.com/apteka81/PlanHub/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
  </p>

  <p>
    <a href="https://apteka81.github.io/PlanHub/"><strong>Try Live Demo &rarr;</strong></a>
  </p>
</div>

---

## Core Philosophy

1. **Zero-Friction Base:** Opens ready to use with zero accounts, zero internet requirements, and zero setup screens. Creating an event or Markdown note takes seconds — advanced options stay out of the way until you ask for them.
2. **True Local-First:** Your schedule and knowledge belong exclusively to you. Everything lives locally in **IndexedDB (Dexie.js)** as clean structured events and portable **Markdown with YAML Frontmatter**, with 1-click JSON export and restore.
3. **Modular by Design:** Keep the core clean and enable only the modules you want — from before/after time buffers and overnight duration presets to custom color layers and schedule table importers.

---

## Preview

Experience DayDock directly in your browser on the **[Live Demo (GitHub Pages)](https://apteka81.github.io/PlanHub/)** — includes a built-in onboarding sandbox with a 1-click **Clear Demo Data** option.

### Calendar Timeline (Day, Week, Month & Agenda)
![DayDock Calendar View](docs/screenshots/calendar-view.png)

### Markdown Knowledge Base (`[[Wiki-links]]` & Backlinks)
![DayDock Notes Editor](docs/screenshots/notes-editor.png)

### Modular Ecosystem & Custom Contexts
![DayDock Modular Plugins](docs/screenshots/modular-plugins.png)

---

## Modular Ecosystem

DayDock ships with four universal, toggleable modules that live inside `src/core/plugins/`. Disable any module in **Modules & Settings** and its UI disappears cleanly from the workspace:

- **Overnight & Shift Templates** — seamless support for events crossing midnight plus user-defined duration presets (e.g., `8h`, `12h`, `24h`).
- **Event Buffers** — configurable **Before** and **After** intervals rendered directly on the timeline for preparation, commute, or recovery.
- **Custom Contexts & Shared Layers** — create your own spaces (such as *Work*, *Personal*, *Shared*) with custom colors and instant timeline filtering.
- **Smart Schedule Importer** — universal parser for tables, CSV files, and schedule screenshots filtered by your own keyword and event template.

### Build Your Own Module

Every module implements the `DayDockPlugin` interface and automatically gets a toggle switch plus auto-generated settings UI:

```ts
import { DayDockPlugin } from '../types';
import { pluginManager } from '../core/pluginSystem';

export const focusTagPlugin: DayDockPlugin = {
  id: 'focus-tag-plugin',
  name: 'Focus Auto-Tag',
  description: 'Automatically tags deep-work notes on save and registers a Focus event type.',
  version: '1.0.0',
  author: 'Your Name',
  enabled: true,
  settings: { defaultTag: 'deep-work' },
  settingsSchema: [
    { key: 'defaultTag', label: 'Default Tag', type: 'text', default: 'deep-work' },
  ],
  onInit: () => {
    pluginManager.registerEventType('focus-tag-plugin', 'focus', 'Focus Block', '#8b5cf6');
  },
  onNoteSave: (note) => {
    const tag = String(focusTagPlugin.settings.defaultTag || 'deep-work');
    if (!note.tags.includes(tag)) {
      return { ...note, tags: [...note.tags, tag] };
    }
    return note;
  },
};
```

Read the full developer guide in **[docs/PLUGINS.md](docs/PLUGINS.md)**.

---

## Quick Start

Requires **Node.js 20+**.

```bash
git clone https://github.com/apteka81/PlanHub.git daydock && cd daydock
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Roadmap

- [x] Zero-friction Calendar (Day, Week, Month, Agenda) + Progressive Disclosure event modal
- [x] Obsidian-style CodeMirror 6 Markdown editor with YAML frontmatter, `[[Wiki-links]]`, and Backlinks
- [x] Persistent `PluginManager` with 4 universal built-in modules & EN/RU localization
- [x] Light, Dark, and AMOLED Black themes + Onboarding Sandbox with 1-click reset
- [ ] PWA offline mode with Service Worker caching
- [ ] Native cross-platform builds via **Tauri 2.0** (Android, Linux, macOS, Windows)
- [ ] On-device OCR / Vision table extraction for schedule screenshots
- [ ] Pluggable peer-to-peer / BYO-storage sync (**Git**, **WebDAV**, **S3**)

---

## Contributing

Contributions, bug reports, and custom modules are warmly welcome! Please see **[CONTRIBUTING.md](CONTRIBUTING.md)** to get started.

## License

Released under the **[MIT License](LICENSE)**.
