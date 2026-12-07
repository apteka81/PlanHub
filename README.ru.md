<div align="center">
  <img src="public/logo.svg" width="112" height="112" alt="Логотип DayDock" />
  <h1>DayDock</h1>
  <p><strong>Свободный модульный менеджер расписания и базы знаний, объединяющий ясность Apple Calendar с гибкостью Markdown-заметок в духе Obsidian.</strong></p>

  <p>
    <a href="README.md">English</a> &nbsp;|&nbsp;
    <strong>Русский</strong>
  </p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-6366f1.svg" alt="Лицензия: MIT" /></a>
    <img src="https://img.shields.io/badge/React-19-61dafb.svg?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6.svg?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Architecture-Local--First-10b981.svg" alt="Local-First" />
    <a href="https://github.com/apteka81/PlanHub/actions/workflows/ci.yml"><img src="https://github.com/apteka81/PlanHub/actions/workflows/ci.yml/badge.svg" alt="Статус CI" /></a>
  </p>

  <p>
    <a href="https://apteka81.github.io/PlanHub/"><strong>Открыть Live Demo &rarr;</strong></a>
  </p>
</div>

---

## Философия проекта

1. **Нулевой порог входа (Zero-Friction Base):** работает сразу из коробки — без аккаунтов, интернета и сложных экранов настройки. Базовые календарь и заметки понятны с первой секунды, а дополнительные опции раскрываются только по запросу.
2. **Настоящий Local-First:** ваши данные принадлежат только вам. Всё хранится локально в **IndexedDB (Dexie.js)** и чистом **Markdown с YAML Frontmatter**, с экспортом и восстановлением резервной копии в один клик.
3. **Модульность по умолчанию (Modular by Design):** включайте только те возможности, которые нужны именно вам — от буферов времени и сквозных блоков до пользовательских слоёв и умного импорта расписаний.

---

## Интерфейс

Попробуйте DayDock прямо в браузере в **[Live Demo (GitHub Pages)](https://apteka81.github.io/PlanHub/)** — при первом запуске доступна стартовая демо-песочница с кнопкой **«Очистить демо-данные»** в настройках.

### Календарь и таймлайн (День, Неделя, Месяц, Список)
![Календарь DayDock](docs/screenshots/calendar-view.png)

### База знаний в Markdown (`[[Вики-ссылки]]` и Обратные ссылки)
![Редактор заметок DayDock](docs/screenshots/notes-editor.png)

### Модульная экосистема и пользовательские слои
![Модули и настройки DayDock](docs/screenshots/modular-plugins.png)

---

## Модульная экосистема

В DayDock встроены пять универсальных модулей (`src/core/plugins/`), которые можно свободно включать и настраивать в разделе **Модули и Настройки**:

- **Сквозные блоки и шаблоны длительности (Overnight & Shift Templates)** — поддержка событий, переходящих через полночь, и настраиваемых пресетов длительности (например: `8ч`, `12ч`, `24ч`).
- **Буферы времени «До» и «После» (Event Buffers)** — настраиваемые интервалы вокруг события на подготовку, дорогу или отдых прямо на сетке дня.
- **Пользовательские слои и пространства (Custom Contexts & Shared Layers)** — создавайте любые контексты (*Работа*, *Личное*, *Общее*) со своими цветами и быстрой фильтрацией.
- **Умный импорт расписания (Smart Schedule Importer)** — универсальный разбор таблиц, CSV и скриншотов расписаний по заданному фильтру (ключевому слову) и шаблону события.
- **Государственные праздники (Offline-First)** — автоматическое определение языка и страны пользователя (`Intl.Locale` / Tauri OS) и офлайн-слой праздников (`date-holidays`) с переключением в 1 клик.

## Нативные сборки Tauri 2.0 (Linux и Android), синхронизация и миграция

- **Linux (`.deb` / `.AppImage`) и Android (`.apk`):** кроссплатформенная оболочка **Tauri 2.0** (`src-tauri/`) с автоматической облачной сборкой в [GitHub Actions](https://github.com/apteka81/PlanHub/actions/workflows/release-builds.yml).
- **Автопоиск хранилищ Obsidian:** автоматическое обнаружение папок с `.obsidian/` на Linux (`~/.config/obsidian/obsidian.json`, `~/Documents`, `~/Notes`, `~/Obsidian`) и Android (`/storage/emulated/0/`) с выбором: подключить двустороннюю синхронизацию `.md` или импортировать копию.
- **Синхронизация с NAS / папкой и WebDAV:** синхронизация заметок и `events.json` через локальную/примонтированную сетевую папку (`/mnt`, `gvfs`) или напрямую по **WebDAV** (Synology, Nextcloud, TrueNAS) без монтирования в ОС. При офлайн-конфликтах автоматически сохраняется копия `note.conflict-YYYY-MM-DD.md`.
- **Мастер миграции календарей:** перенос событий с защитой от дубликатов из системных календарей Android (`CalendarContract` — Google, Samsung, Яндекс, DAVx5), календарей Linux (GNOME/Evolution, Thunderbird, KOrganizer), файлов `.ics` и по ссылкам ICS/CalDAV.

### Как написать свой модуль

Каждый плагин реализует интерфейс `DayDockPlugin` и автоматически получает переключатель и форму настроек в интерфейсе:

```ts
import { DayDockPlugin } from '../types';
import { pluginManager } from '../core/pluginSystem';

export const focusTagPlugin: DayDockPlugin = {
  id: 'focus-tag-plugin',
  name: 'Focus Auto-Tag',
  nameRu: 'Авто-тег фокуса',
  description: 'Automatically tags deep-work notes on save and registers a Focus event type.',
  descriptionRu: 'Автоматически добавляет тег к заметкам при сохранении и регистрирует тип события Focus.',
  version: '1.0.0',
  author: 'Your Name',
  enabled: true,
  settings: { defaultTag: 'deep-work' },
  settingsSchema: [
    { key: 'defaultTag', label: 'Default Tag', labelRu: 'Тег по умолчанию', type: 'text', default: 'deep-work' },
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

Подробная документация по API плагинов — в **[docs/PLUGINS.md](docs/PLUGINS.md)**.

---

## Быстрый старт

Требуется **Node.js 20+** (и Rust / Android NDK для локальной нативной сборки).

```bash
git clone https://github.com/apteka81/PlanHub.git daydock && cd daydock
npm install
npm run dev
```

Сборка нативных пакетов локально:

```bash
# Linux (.deb и .AppImage)
npx tauri build --bundles deb,appimage

# Android (.apk, arm64)
npx tauri android init --ci
npm run tauri:android:setup
npx tauri android build --apk --debug --target aarch64
```

Готовые сборки **Android `.apk`** и **Linux `.deb` / `.AppImage`** автоматически собираются при каждом пуше в `main` во вкладке **Actions → Build Native Apps (Android APK & Linux) → Artifacts**.

---

## Дорожная карта (Roadmap)

- [x] Базовый календарь (День, Неделя, Месяц, Список) и минималистичная карточка события (Progressive Disclosure)
- [x] Markdown-редактор CodeMirror 6 с YAML Frontmatter, `[[Вики-ссылками]]` и обратными ссылками
- [x] Персистентный `PluginManager`, 5 универсальных встроенных модулей, авто-локализация и офлайн-праздники
- [x] Кроссплатформенная оболочка **Tauri 2.0** (Linux `.deb`/`.AppImage` и Android `.apk` в GitHub Actions)
- [x] Автопоиск Obsidian Vault, синхронизация с NAS/WebDAV и Мастер миграции календарей
- [ ] Полноценный PWA оффлайн-режим (Service Worker)
- [ ] Нативные сборки через **Tauri 2.0** (Android, Linux, macOS, Windows)
- [ ] Локальный OCR / Vision-импорт таблиц со скриншотов
- [ ] Подключаемая синхронизация через **Git**, **WebDAV** и **S3**

---

## Участие в развитии

Мы рады новым идеям, отчётам об ошибках и pull request! Ознакомьтесь с **[CONTRIBUTING.md](CONTRIBUTING.md)** перед отправкой изменений.

## Лицензия

Проект распространяется по открытой лицензии **[MIT License](LICENSE)**.
