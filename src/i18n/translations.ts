import { Language } from '../types';

export interface Translations {
  appTagline: string;
  loading: string;
  nav: {
    calendar: string;
    notes: string;
    modules: string;
    importSchedule: string;
    newEvent: string;
    today: string;
    prevPeriod: string;
    nextPeriod: string;
    switchTheme: string;
    switchLanguage: string;
    day: string;
    week: string;
    month: string;
    agenda: string;
  };
  calendar: {
    allLayers: string;
    dailyNote: string;
    createDailyNote: string;
    clickToAdd: string;
    overnightBadge: string;
    bufferBefore: string;
    bufferAfter: string;
    linkedNote: string;
    noEventsDay: string;
    noEventsHint: string;
    createFirstEvent: string;
    repeats: Record<'none' | 'daily' | 'weekly' | 'monthly', string>;
    moreEvents: string;
  };
  eventModal: {
    createTitle: string;
    editTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    startLabel: string;
    endLabel: string;
    layerLabel: string;
    colorLabel: string;
    optionalAddons: string;
    addonPreset: string;
    addonBuffer: string;
    addonRepeat: string;
    addonNote: string;
    addonDetails: string;
    presetHint: string;
    bufferBeforeLabel: string;
    bufferAfterLabel: string;
    repeatLabel: string;
    linkNoteLabel: string;
    noNoteSelected: string;
    detailsLabel: string;
    detailsPlaceholder: string;
    deleteBtn: string;
    cancelBtn: string;
    saveBtn: string;
    minutesUnit: string;
    hoursUnit: string;
  };
  importer: {
    title: string;
    subtitle: string;
    keywordLabel: string;
    keywordPlaceholder: string;
    keywordHint: string;
    templateLabel: string;
    startTimeLabel: string;
    layerLabel: string;
    includeBuffers: string;
    uploadPrompt: string;
    uploadedPrefix: string;
    uploadFormats: string;
    processing: string;
    previewCount: string;
    readyBadge: string;
    cancel: string;
    importBtn: string;
    emptyNotice: string;
  };
  notes: {
    allNotes: string;
    newNote: string;
    searchPlaceholder: string;
    allTags: string;
    backToList: string;
    titlePlaceholder: string;
    linkedDatePrefix: string;
    boldTooltip: string;
    italicTooltip: string;
    headingTooltip: string;
    checklistTooltip: string;
    wikiLinkTooltip: string;
    tagTooltip: string;
    wikiLinkLabel: string;
    deleteNoteTooltip: string;
    outgoingLinks: string;
    backlinksTitle: string;
    noBacklinks: string;
    emptyTitle: string;
    emptySubtitle: string;
    createFirstNote: string;
    untitledNote: string;
    untitledContent: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceTitle: string;
    languageLabel: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
    themeAmoled: string;
    hourScaleLabel: string;
    layersTitle: string;
    layersSubtitle: string;
    newLayerPlaceholder: string;
    sharedLayerLabel: string;
    addLayerBtn: string;
    removeLayerTooltip: string;
    modulesTitle: string;
    modulesSubtitle: string;
    moduleSettingsLabel: string;
    dataTitle: string;
    dataDescription: string;
    exportBtn: string;
    importBtn: string;
    clearDemoBtn: string;
    restoreDemoBtn: string;
    demoClearedStatus: string;
    demoRestoredStatus: string;
    demoEmptyHint: string;
    backupSuccess: string;
    backupError: string;
  };
}

const en: Translations = {
  appTagline: 'Local-First',
  loading: 'Loading DayDock...',
  nav: {
    calendar: 'Calendar',
    notes: 'Notes',
    modules: 'Modules',
    importSchedule: 'Import',
    newEvent: 'Event',
    today: 'Today',
    prevPeriod: 'Previous',
    nextPeriod: 'Next',
    switchTheme: 'Switch theme',
    switchLanguage: 'Switch language (EN / RU)',
    day: 'Day',
    week: 'Week',
    month: 'Month',
    agenda: 'Agenda',
  },
  calendar: {
    allLayers: 'All',
    dailyNote: 'Daily Note',
    createDailyNote: 'Create Daily Note',
    clickToAdd: 'Click any slot to add an event',
    overnightBadge: 'Overnight',
    bufferBefore: 'Before',
    bufferAfter: 'After',
    linkedNote: 'Open linked note',
    noEventsDay: 'Your schedule is clear',
    noEventsHint: 'Click any time slot or create an event to start planning.',
    createFirstEvent: 'Create event',
    repeats: {
      none: 'Does not repeat',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
    },
    moreEvents: 'more',
  },
  eventModal: {
    createTitle: 'New Event',
    editTitle: 'Edit Event',
    titleLabel: 'Title',
    titlePlaceholder: 'Deep work, meeting, workout...',
    startLabel: 'Start',
    endLabel: 'End',
    layerLabel: 'Layer & Color',
    colorLabel: 'Color',
    optionalAddons: 'Modular Options',
    addonPreset: 'Duration Preset',
    addonBuffer: 'Time Buffer',
    addonRepeat: 'Repeat',
    addonNote: 'Link Note',
    addonDetails: 'Details',
    presetHint: 'Quickly set duration (supports crossing midnight):',
    bufferBeforeLabel: 'Before (min)',
    bufferAfterLabel: 'After (min)',
    repeatLabel: 'Repeat',
    linkNoteLabel: 'Linked Markdown Note',
    noNoteSelected: 'No linked note',
    detailsLabel: 'Details',
    detailsPlaceholder: 'Add context, checklist, or location...',
    deleteBtn: 'Delete',
    cancelBtn: 'Cancel',
    saveBtn: 'Save',
    minutesUnit: 'm',
    hoursUnit: 'h',
  },
  importer: {
    title: 'Smart Schedule Importer',
    subtitle: 'Extract recurring blocks from a table, CSV, or schedule screenshot',
    keywordLabel: 'Filter keyword or name',
    keywordPlaceholder: 'e.g. Team A, Alex, Shift 1',
    keywordHint: 'Matches rows containing this keyword and applies your selected event template.',
    templateLabel: 'Duration template',
    startTimeLabel: 'Default start time',
    layerLabel: 'Target layer',
    includeBuffers: 'Attach default time buffers',
    uploadPrompt: 'Click to upload a schedule screenshot, CSV, or text file',
    uploadedPrefix: 'Loaded:',
    uploadFormats: 'Supports PNG, JPG, CSV, TXT, PDF',
    processing: 'Scanning schedule for',
    previewCount: 'Events ready to import:',
    readyBadge: 'Ready',
    cancel: 'Cancel',
    importBtn: 'Import to Calendar',
    emptyNotice: 'Enter a keyword and upload a file to preview extracted events.',
  },
  notes: {
    allNotes: 'Notes',
    newNote: 'New',
    searchPlaceholder: 'Search notes, tags, or [[links]]...',
    allTags: 'All',
    backToList: 'All notes',
    titlePlaceholder: 'Note title...',
    linkedDatePrefix: 'Scheduled:',
    boldTooltip: 'Bold',
    italicTooltip: 'Italic',
    headingTooltip: 'Heading',
    checklistTooltip: 'Checklist item',
    wikiLinkTooltip: 'Insert [[Wiki-link]]',
    tagTooltip: 'Insert #tag',
    wikiLinkLabel: '[[Link]]',
    deleteNoteTooltip: 'Delete note',
    outgoingLinks: 'Linked Notes',
    backlinksTitle: 'Backlinks',
    noBacklinks: 'No other notes link here yet. Reference this note with',
    emptyTitle: 'Your knowledge dock is empty',
    emptySubtitle: 'Capture ideas in plain Markdown, organize with #tags, and connect notes using [[wiki-links]].',
    createFirstNote: 'Create first note',
    untitledNote: 'Untitled Note',
    untitledContent: '# Untitled Note\n\nStart writing in Markdown...\n',
  },
  settings: {
    title: 'Modules & Settings',
    subtitle: 'Keep the base minimal and enable only the modules you need',
    appearanceTitle: 'Appearance & Language',
    languageLabel: 'Interface Language',
    themeLabel: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeAmoled: 'AMOLED',
    hourScaleLabel: 'Timeline hour height',
    layersTitle: 'Custom Contexts & Layers',
    layersSubtitle: 'Create your own spaces (e.g. Work, Personal, Shared) with custom colors and filters',
    newLayerPlaceholder: 'New layer name (e.g. Study, Health)',
    sharedLayerLabel: 'Shared layer',
    addLayerBtn: 'Add layer',
    removeLayerTooltip: 'Remove layer',
    modulesTitle: 'Modular Ecosystem',
    modulesSubtitle: 'Toggle built-in capabilities on or off — changes apply immediately',
    moduleSettingsLabel: 'Module Options',
    dataTitle: 'Local-First Data & Sandbox',
    dataDescription: 'Everything stays on your device in IndexedDB as clean structured data and Markdown. Export or restore anytime.',
    exportBtn: 'Export Backup (JSON)',
    importBtn: 'Restore Backup',
    clearDemoBtn: 'Clear Demo Data',
    restoreDemoBtn: 'Load Demo Data',
    demoClearedStatus: 'Demo events and notes have been cleared.',
    demoRestoredStatus: 'Demo sandbox data has been loaded.',
    demoEmptyHint: 'No demo items left in your workspace.',
    backupSuccess: 'Backup restored successfully!',
    backupError: 'Could not import backup file. Please check the JSON format.',
  },
};

const ru: Translations = {
  appTagline: 'Local-First',
  loading: 'Загрузка DayDock...',
  nav: {
    calendar: 'Календарь',
    notes: 'Заметки',
    modules: 'Модули',
    importSchedule: 'Импорт',
    newEvent: 'Событие',
    today: 'Сегодня',
    prevPeriod: 'Назад',
    nextPeriod: 'Вперёд',
    switchTheme: 'Переключить тему',
    switchLanguage: 'Переключить язык (EN / RU)',
    day: 'День',
    week: 'Неделя',
    month: 'Месяц',
    agenda: 'Список',
  },
  calendar: {
    allLayers: 'Все',
    dailyNote: 'Заметка дня',
    createDailyNote: 'Создать заметку дня',
    clickToAdd: 'Нажмите на любой час, чтобы добавить событие',
    overnightBadge: 'Через полночь',
    bufferBefore: 'До',
    bufferAfter: 'После',
    linkedNote: 'Открыть связанную заметку',
    noEventsDay: 'На этот день планов нет',
    noEventsHint: 'Нажмите на свободный слот или создайте новое событие.',
    createFirstEvent: 'Создать событие',
    repeats: {
      none: 'Без повтора',
      daily: 'Каждый день',
      weekly: 'Каждую неделю',
      monthly: 'Каждый месяц',
    },
    moreEvents: 'ещё',
  },
  eventModal: {
    createTitle: 'Новое событие',
    editTitle: 'Редактировать событие',
    titleLabel: 'Название',
    titlePlaceholder: 'Глубокая работа, встреча, тренировка...',
    startLabel: 'Начало',
    endLabel: 'Конец',
    layerLabel: 'Слой и цвет',
    colorLabel: 'Цвет',
    optionalAddons: 'Дополнительные опции',
    addonPreset: 'Шаблон длительности',
    addonBuffer: 'Буфер времени',
    addonRepeat: 'Повтор',
    addonNote: 'Связать заметку',
    addonDetails: 'Описание',
    presetHint: 'Быстрая длительность (поддерживает переход через полночь):',
    bufferBeforeLabel: 'До события (мин)',
    bufferAfterLabel: 'После события (мин)',
    repeatLabel: 'Повторение',
    linkNoteLabel: 'Связанная Markdown-заметка',
    noNoteSelected: 'Не выбрана',
    detailsLabel: 'Описание',
    detailsPlaceholder: 'Контекст, список задач или адрес...',
    deleteBtn: 'Удалить',
    cancelBtn: 'Отмена',
    saveBtn: 'Сохранить',
    minutesUnit: 'м',
    hoursUnit: 'ч',
  },
  importer: {
    title: 'Умный импорт расписания',
    subtitle: 'Извлечение блоков из таблицы, CSV или скриншота расписания',
    keywordLabel: 'Ключевое слово или фильтр',
    keywordPlaceholder: 'например: Команда А, Смена 1, Дизайн',
    keywordHint: 'Находит строки с указанным фильтром и применяет выбранный шаблон события.',
    templateLabel: 'Шаблон длительности',
    startTimeLabel: 'Время начала по умолчанию',
    layerLabel: 'Целевой слой',
    includeBuffers: 'Добавить буферы времени по умолчанию',
    uploadPrompt: 'Нажмите, чтобы загрузить скриншот таблицы, CSV или текстовый файл',
    uploadedPrefix: 'Загружен файл:',
    uploadFormats: 'Поддерживаются PNG, JPG, CSV, TXT, PDF',
    processing: 'Анализ расписания по фильтру',
    previewCount: 'Событий готово к импорту:',
    readyBadge: 'Готово',
    cancel: 'Отмена',
    importBtn: 'Добавить в календарь',
    emptyNotice: 'Укажите фильтр и выберите файл, чтобы увидеть предпросмотр событий.',
  },
  notes: {
    allNotes: 'Заметки',
    newNote: 'Новая',
    searchPlaceholder: 'Поиск по заметкам, тегам и [[ссылкам]]...',
    allTags: 'Все',
    backToList: 'К списку заметок',
    titlePlaceholder: 'Заголовок заметки...',
    linkedDatePrefix: 'Дата:',
    boldTooltip: 'Жирный',
    italicTooltip: 'Курсив',
    headingTooltip: 'Заголовок',
    checklistTooltip: 'Список задач',
    wikiLinkTooltip: 'Вставить [[Вики-ссылку]]',
    tagTooltip: 'Вставить #тег',
    wikiLinkLabel: '[[Ссылка]]',
    deleteNoteTooltip: 'Удалить заметку',
    outgoingLinks: 'Связанные заметки',
    backlinksTitle: 'Обратные ссылки',
    noBacklinks: 'Другие заметки пока не ссылаются сюда. Добавьте ссылку:',
    emptyTitle: 'Заметок пока нет',
    emptySubtitle: 'Пишите в чистом Markdown, добавляйте #теги и связывайте идеи через [[вики-ссылки]].',
    createFirstNote: 'Создать первую заметку',
    untitledNote: 'Новая заметка',
    untitledContent: '# Новая заметка\n\nНачните писать здесь...\n',
  },
  settings: {
    title: 'Модули и Настройки',
    subtitle: 'Чистая основа из коробки — включайте только нужные модули',
    appearanceTitle: 'Оформление и Язык',
    languageLabel: 'Язык интерфейса',
    themeLabel: 'Тема',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    themeAmoled: 'AMOLED',
    hourScaleLabel: 'Масштаб сетки (высота часа)',
    layersTitle: 'Пользовательские слои и пространства',
    layersSubtitle: 'Создавайте свои контексты (Работа, Личное, Общее) с цветом и фильтрацией',
    newLayerPlaceholder: 'Название слоя (например: Учёба, Спорт)',
    sharedLayerLabel: 'Общий слой',
    addLayerBtn: 'Добавить слой',
    removeLayerTooltip: 'Удалить слой',
    modulesTitle: 'Модульная экосистема',
    modulesSubtitle: 'Включайте и настраивайте встроенные модули — изменения применяются мгновенно',
    moduleSettingsLabel: 'Параметры модуля',
    dataTitle: 'Локальные данные и Демо-песочница',
    dataDescription: 'Все данные хранятся только на вашем устройстве в IndexedDB и формате Markdown. Вы можете сделать резервную копию в любой момент.',
    exportBtn: 'Экспорт бэкапа (JSON)',
    importBtn: 'Восстановить бэкап',
    clearDemoBtn: 'Очистить демо-данные',
    restoreDemoBtn: 'Загрузить демо-данные',
    demoClearedStatus: 'Демо-события и демо-заметки удалены.',
    demoRestoredStatus: 'Демо-набор успешно загружен.',
    demoEmptyHint: 'Демо-данные уже очищены.',
    backupSuccess: 'Резервная копия успешно восстановлена!',
    backupError: 'Не удалось прочитать файл резервной копии.',
  },
};

const dictionary: Record<Language, Translations> = { en, ru };

export function getTranslations(lang: Language): Translations {
  return dictionary[lang] || en;
}

export function getDateLocale(lang: Language): string {
  return lang === 'ru' ? 'ru-RU' : 'en-US';
}
