import { CalendarLayer, Event, Language, Note, UserSettings } from '../types';
import { detectSystemLocaleSync } from '../utils/localeDetection';

export const getDefaultLayers = (lang: Language = 'en'): CalendarLayer[] => [
  {
    id: 'layer-work',
    name: lang === 'ru' ? 'Работа' : 'Work',
    color: '#6366f1',
  },
  {
    id: 'layer-personal',
    name: lang === 'ru' ? 'Личное' : 'Personal',
    color: '#10b981',
  },
  {
    id: 'layer-shared',
    name: lang === 'ru' ? 'Общее' : 'Shared',
    color: '#ec4899',
    isShared: true,
  },
];

export const detectInitialLanguage = (): Language => {
  return detectSystemLocaleSync().language;
};

export const getDefaultSettings = (
  lang?: Language,
  countryCode?: string
): UserSettings => {
  const detected = detectSystemLocaleSync();
  const resolvedLang = lang || detected.language;
  const resolvedCountry = countryCode || detected.countryCode;

  return {
    theme: 'dark',
    language: resolvedLang,
    countryCode: resolvedCountry,
    showHolidays: true,
    accentColor: '#6366f1',
    weekStart: 'monday',
    hourScale: 64,
    activeView: 'day',
    layers: getDefaultLayers(resolvedLang),
    defaultImportKeyword: '',
    syncConfig: {
      mode: 'none',
    },
    dismissedMigrationPrompt: false,
    dismissedObsidianPrompt: false,
  };
};

const formatDateISO = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getSeedEvents = (lang: Language = 'en'): Event[] => {
  const now = new Date();
  const isRu = lang === 'ru';

  // 1. Morning deep work session (linked to Welcome note, with short prep buffer)
  const focusStart = new Date(now);
  focusStart.setHours(9, 30, 0, 0);
  const focusEnd = new Date(now);
  focusEnd.setHours(11, 30, 0, 0);

  // 2. Afternoon shared sync / lunch
  const sharedStart = new Date(now);
  sharedStart.setHours(14, 0, 0, 0);
  const sharedEnd = new Date(now);
  sharedEnd.setHours(15, 0, 0, 0);

  // 3. Evening overnight / 12h block crossing midnight (demonstrates Overnight + Buffer modules)
  const blockStart = new Date(now);
  blockStart.setHours(20, 0, 0, 0);
  const blockEnd = new Date(blockStart.getTime() + 12 * 60 * 60 * 1000);

  const timestamp = new Date().toISOString();

  return [
    {
      id: 'demo-event-focus',
      title: isRu ? 'Глубокая работа и планирование' : 'Deep Work & Sprint Planning',
      description: isRu
        ? 'Связанная заметка содержит план и контрольный список.'
        : 'Linked to the workspace overview note with today’s key checklist.',
      startTime: focusStart.toISOString(),
      endTime: focusEnd.toISOString(),
      type: 'standard',
      layerId: 'layer-work',
      buffer: { beforeMinutes: 15, afterMinutes: 15 },
      color: '#6366f1',
      noteId: 'demo-note-welcome',
      isDemo: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'demo-event-shared',
      title: isRu ? 'Совместная встреча / обед' : 'Team Sync & Coffee Break',
      description: isRu
        ? 'Пример события в общем слое с цветовой фильтрацией.'
        : 'Example event placed on a shared layer for quick filtering.',
      startTime: sharedStart.toISOString(),
      endTime: sharedEnd.toISOString(),
      type: 'standard',
      layerId: 'layer-shared',
      color: '#ec4899',
      isDemo: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'demo-event-overnight',
      title: isRu ? 'Ночной блок / 12ч шаблон' : 'Overnight 12h Block Template',
      description: isRu
        ? 'Демонстрация сквозного события через полночь с буфером подготовки и отдыха.'
        : 'Demonstrates a midnight-crossing block with customizable before/after buffers.',
      startTime: blockStart.toISOString(),
      endTime: blockEnd.toISOString(),
      type: 'overnight',
      layerId: 'layer-personal',
      buffer: { beforeMinutes: 30, afterMinutes: 30 },
      color: '#10b981',
      noteId: 'demo-note-daily',
      isDemo: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];
};

export const getSeedNotes = (lang: Language = 'en'): Note[] => {
  const now = new Date();
  const todayStr = formatDateISO(now);
  const isRu = lang === 'ru';
  const timestamp = new Date().toISOString();

  const dailyTitle = isRu ? `Заметка дня: ${todayStr}` : `Daily Note: ${todayStr}`;
  const welcomeTitle = isRu ? 'Добро пожаловать в DayDock' : 'Welcome to DayDock';

  return [
    {
      id: 'demo-note-daily',
      title: dailyTitle,
      path: `Daily/${todayStr}.md`,
      tags: ['daily', 'focus'],
      scheduledDate: todayStr,
      isDemo: true,
      content: isRu
        ? `---
title: "${dailyTitle}"
scheduled: ${todayStr}
tags: [daily, focus]
---

# ${dailyTitle}

## План на сегодня
- [x] Открыть DayDock без аккаунтов и лишней настройки
- [ ] Создать своё первое событие кликом по сетке времени
- [ ] Изучить модули и слои в [[${welcomeTitle}]]

## Заметки
Эта заметка привязана к сегодняшней дате и связана двусторонней ссылкой с [[${welcomeTitle}]].
`
        : `---
title: "${dailyTitle}"
scheduled: ${todayStr}
tags: [daily, focus]
---

# ${dailyTitle}

## Today's Focus
- [x] Start planning immediately — zero accounts, 100% local-first
- [ ] Click any time slot on the calendar to add your first event
- [ ] Explore modular add-ons in [[${welcomeTitle}]]

## Notes
This note is pinned to today's calendar view and bi-directionally linked with [[${welcomeTitle}]].
`,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'demo-note-welcome',
      title: welcomeTitle,
      path: 'Guides/Welcome-to-DayDock.md',
      tags: ['guide', 'modular', 'local-first'],
      isDemo: true,
      content: isRu
        ? `---
title: "${welcomeTitle}"
tags: [guide, modular, local-first]
---

# ${welcomeTitle}

**DayDock** объединяет ясность календаря с гибкостью локальных Markdown-заметок.

## Как начать
1. **Простая база:** создавайте события и заметки без сложных меню.
2. **Подключаемые модули:** откройте вкладку **Модули**, чтобы настроить сквозные блоки (8ч / 12ч / 24ч), буферы времени «До» и «После», свои слои и умный импорт расписания.
3. **Связывайте знания:** используйте \`[[Вики-ссылки]]\`, например [[${dailyTitle}]], чтобы автоматически видеть обратные ссылки.

> Готовы начать с чистого листа? Нажмите **«Очистить демо-данные»** в разделе **Модули и Настройки**.
`
        : `---
title: "${welcomeTitle}"
tags: [guide, modular, local-first]
---

# ${welcomeTitle}

**DayDock** combines calendar clarity with the freedom of local-first Markdown notes.

## Getting Started
1. **Zero-Friction Base:** create events and Markdown notes without clutter or sign-ups.
2. **Modular by Design:** open **Modules** to customize overnight templates (8h / 12h / 24h), before/after time buffers, custom color layers, and the schedule importer.
3. **Connected Knowledge:** use \`[[Wiki-links]]\` like [[${dailyTitle}]] to automatically build backlinks across your workspace.

> Ready for a clean slate? Click **Clear Demo Data** anytime in **Modules & Settings**.
`,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];
};
