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

DayDock ships with five universal, toggleable modules that live inside `src/core/plugins/`. Disable any module in **Modules & Settings** and its UI disappears cleanly from the workspace:

- **Overnight & Shift Templates** — seamless support for events crossing midnight plus user-defined duration presets (e.g., `8h`, `12h`, `24h`).
- **Event Buffers** — configurable **Before** and **After** intervals rendered directly on the timeline for preparation, commute, or recovery.
- **Custom Contexts & Shared Layers** — create your own spaces (such as *Work*, *Personal*, *Shared*) with custom colors and instant timeline filtering.
- **Smart Schedule Importer** — universal parser for tables, CSV files, and schedule screenshots filtered by your own keyword and event template.
- **Public Holidays (Offline-First)** — auto-detects OS language and country region (`Intl.Locale` / Tauri OS) and displays national holidays offline via `date-holidays` with a 1-click toggle.

## Native Desktop & Mobile (Tauri 2.0), Sync & Migration

- **Linux (`.deb` / `.AppImage`) & Android (`.apk`):** Powered by **Tauri 2.0** (`src-tauri/`) with automated builds in [GitHub Actions](https://github.com/apteka81/PlanHub/actions/workflows/release-builds.yml).
- **Obsidian Vault Auto-Discovery:** Automatically detects local Obsidian vaults on Linux (`~/.config/obsidian/obsidian.json`, `~/Documents`, `~/Notes`, `~/Obsidian`) and Android (`/storage/emulated/0/`) with 1-click 2-way Markdown sync or read-only copy import.
- **NAS / Folder & WebDAV Sync:** Sync Markdown notes and `events.json` with a local/mounted network share (`/mnt`, `gvfs`) or directly via **WebDAV** (Synology, Nextcloud, TrueNAS). Concurrent offline edits create non-destructive `note.conflict-YYYY-MM-DD.md` files.
- **Calendar Migration Wizard:** Import existing schedules with automatic deduplication from Android system calendars (`CalendarContract` — Google, Samsung, Yandex, DAVx5), Linux calendars (GNOME/Evolution, Thunderbird, KOrganizer), `.ics` files, or CalDAV/ICS URLs.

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

Requires **Node.js 20+** (and Rust + Tauri prerequisites for native builds).

```bash
git clone https://github.com/apteka81/PlanHub.git daydock && cd daydock
npm install
npm run dev
```

Build native packages locally:

```bash
# Linux (.deb & .AppImage)
npx tauri build --bundles deb,appimage

# Android (.apk, arm64)
npx tauri android init --ci
npm run tauri:android:setup
npx tauri android build --apk --debug --target aarch64
```

Pre-built **Android `.apk`** and **Linux `.deb` / `.AppImage`** packages are automatically built on every push to `main` under **Actions → Build Native Apps (Android APK & Linux) → Artifacts**.

---

## Roadmap

- [x] Zero-friction Calendar (Day, Week, Month, Agenda) + Progressive Disclosure event modal
- [x] Obsidian-style CodeMirror 6 Markdown editor with YAML frontmatter, `[[Wiki-links]]`, and Backlinks
- [x] Persistent `PluginManager` with 5 universal built-in modules & auto-detected EN/RU + Offline Public Holidays
- [x] Native cross-platform **Tauri 2.0** shell (Linux `.deb`/`.AppImage` & Android `.apk` CI builds)
- [x] Obsidian Vault auto-discovery, Local/NAS folder & WebDAV sync, and Calendar Migration Wizard
- [ ] PWA offline mode with Service Worker caching
- [ ] On-device OCR / Vision table extraction for schedule screenshots
- [ ] Pluggable peer-to-peer / BYO-storage sync (**Git**, **WebDAV**, **S3**)

---

## Contributing

Contributions, bug reports, and custom modules are warmly welcome! Please see **[CONTRIBUTING.md](CONTRIBUTING.md)** to get started.

## License

Released under the **[MIT License](LICENSE)**.
