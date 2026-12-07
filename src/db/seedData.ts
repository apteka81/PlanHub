import { Event, Note, UserSettings } from '../types';

export const getDefaultSettings = (): UserSettings => ({
  theme: 'amoled',
  accentColor: '#6366f1', // Indigo
  weekStart: 'monday',
  hourScale: 64,
  showRoutines: true,
  activeView: 'day',
  userLastName: 'Иванов',
  familyMembers: ['Я', 'Девушка', 'Семья']
});

export const getSeedEvents = (): Event[] => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  // Today 09:00 to Tomorrow 09:00 (24h shift)
  const shiftStart = new Date(now);
  shiftStart.setHours(9, 0, 0, 0);

  const shiftEnd = new Date(shiftStart);
  shiftEnd.setDate(shiftEnd.getDate() + 1);

  // Routine: Morning run
  const runStart = new Date(now);
  runStart.setHours(7, 30, 0, 0);
  const runEnd = new Date(now);
  runEnd.setHours(8, 30, 0, 0);

  // Standard event: Sprint planning
  const sprintStart = new Date(now);
  sprintStart.setHours(11, 0, 0, 0);
  const sprintEnd = new Date(now);
  sprintEnd.setHours(12, 30, 0, 0);

  // Shared event: Dinner with partner
  const dinnerStart = new Date(now);
  dinnerStart.setHours(19, 30, 0, 0);
  const dinnerEnd = new Date(now);
  dinnerEnd.setHours(21, 30, 0, 0);

  const todayStr = `${year}-${month}-${day}`;

  return [
    {
      id: 'event-shift-1',
      title: 'Суточное дежурство (Смена)',
      description: 'Плановая суточная смена 24 часа. Дорога 60 мин.',
      startTime: shiftStart.toISOString(),
      endTime: shiftEnd.toISOString(),
      type: 'shift',
      travelTime: { beforeMinutes: 60, afterMinutes: 45 },
      participants: ['Я'],
      visibility: 'private',
      color: '#3b82f6', // Blue
      noteId: 'note-shift-doc',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'event-routine-1',
      title: 'Утренняя зарядка и бег',
      description: 'Регулярная рутина 5км + разминка',
      startTime: runStart.toISOString(),
      endTime: runEnd.toISOString(),
      type: 'routine',
      routineCategory: 'Здоровье',
      participants: ['Я'],
      color: '#10b981', // Emerald
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'event-sprint-1',
      title: 'Синхронизация по релизу DayDock MVP',
      description: 'Обсуждение архитектуры плагинов и IndexedDB',
      startTime: sprintStart.toISOString(),
      endTime: sprintEnd.toISOString(),
      type: 'standard',
      participants: ['Я'],
      color: '#6366f1', // Indigo
      noteId: 'note-arch-plan',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'event-family-1',
      title: 'Совместный ужин и поход в кино',
      description: 'Билеты куплены на 20:00',
      startTime: dinnerStart.toISOString(),
      endTime: dinnerEnd.toISOString(),
      type: 'standard',
      participants: ['Я', 'Девушка'],
      visibility: 'shared',
      color: '#ec4899', // Pink
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];
};

export const getSeedNotes = (): Note[] => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;

  return [
    {
      id: 'note-daily-today',
      title: `Заметка дня: ${todayStr}`,
      path: `Daily/${todayStr}.md`,
      tags: ['daily', 'work', 'focus'],
      scheduledDate: todayStr,
      content: `---
title: Заметка дня ${todayStr}
scheduled: ${todayStr}
tags: [daily, work, focus]
---

# Заметка дня ${todayStr}

## 🎯 Задачи на сегодня
- [x] Запустить локальную базу данных Dexie.js
- [x] Реализовать плагин суточных смен и времени на дорогу
- [ ] Проверить отображение на Samsung S20 (120Гц)
- [ ] Оформить двусторонние ссылки на проект [[Архитектурный План DayDock]]

## 📝 Заметки к дежурству
Ссылка на документы смены: [[Инструкция по суточным сменам]]
Контекст встречи: [[Синхронизация по релизу DayDock MVP]]
`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'note-arch-plan',
      title: 'Архитектурный План DayDock',
      path: 'Projects/DayDock-Architecture.md',
      tags: ['architecture', 'kmp', 'tauri', 'local-first'],
      content: `---
title: Архитектурный План DayDock
tags: [architecture, kmp, tauri, local-first]
---

# Архитектура DayDock (Local-First)

DayDock — это персональный менеджер расписания, объединяющий **Apple Calendar UI** и **Obsidian Knowledge Base**.

## 🚀 Технологический Стек
- **UI:** Vite + React 19 + TypeScript + Tailwind CSS v4
- **Storage:** Dexie.js (IndexedDB) + Local Markdown Files
- **Editor:** CodeMirror 6 с поддержкой [[вики-ссылок]]
- **Desktop/Mobile:** Tauri 2.0 (cross-platform wrapper)

## 🧩 Слой Плагинов (PluginManager)
Плагины подключаются через \`DayDockPlugin\` интерфейс:
- \`shiftTravelPlugin\` (Суточные смены 09:00 - 09:00 + travel time)
- \`sharedEventsPlugin\` (Семейный доступ)
`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'note-shift-doc',
      title: 'Инструкция по суточным сменам',
      path: 'Work/Shift-Guide.md',
      tags: ['work', 'shifts'],
      content: `---
title: Инструкция по суточным сменам
tags: [work, shifts]
---

# Памятка по суточным дежурствам

Смена начинается в **09:00** и заканчивается в **09:00 следующего дня**.

- Время на дорогу "туда": 60 минут
- Время на дорогу "обратно": 45 минут
- Связанный проект: [[Архитектурный План DayDock]]
`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];
};
