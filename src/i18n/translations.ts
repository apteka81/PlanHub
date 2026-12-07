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
    holidaysLayer: string;
    holidaysTooltip: string;
    publicHolidayBadge: string;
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
    migrateBannerText: string;
    migrateBannerCta: string;
    obsidianBannerFound: string;
    obsidianConnectBtn: string;
    obsidianImportBtn: string;
    dismiss: string;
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
  migration: {
    title: string;
    subtitle: string;
    deviceTab: string;
    icsFileTab: string;
    icsUrlTab: string;
    scanBtn: string;
    grantPermissionBtn: string;
    permissionHint: string;
    noDeviceCalendars: string;
    icsUploadPrompt: string;
    icsUrlPlaceholder: string;
    fetchUrlBtn: string;
    targetLayerLabel: string;
    eventsLabel: string;
    importSelectedBtn: string;
    cancel: string;
    resultImported: string;
    resultSkipped: string;
    fetchError: string;
  };
  sync: {
    title: string;
    subtitle: string;
    obsidianTitle: string;
    scanObsidianBtn: string;
    obsidianFoundPrefix: string;
    notesCountSuffix: string;
    connectTwoWayBtn: string;
    importCopyBtn: string;
    noVaultsFound: string;
    grantFilesAccessBtn: string;
    filesAccessHint: string;
    importMdFilesBtn: string;
    modeOff: string;
    modeFolder: string;
    modeWebdav: string;
    folderPathLabel: string;
    folderPathPlaceholder: string;
    pickFolderBtn: string;
    folderHint: string;
    webdavUrlLabel: string;
    webdavUrlPlaceholder: string;
    webdavUserLabel: string;
    webdavPassLabel: string;
    webdavHint: string;
    syncNowBtn: string;
    syncing: string;
    lastSyncedLabel: string;
    conflictNote: string;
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
    countryLabel: string;
    holidaysToggleLabel: string;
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
    migrationCardTitle: string;
    migrationCardSubtitle: string;
    openMigrationBtn: string;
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
    holidaysLayer: 'Holidays',
    holidaysTooltip: 'Toggle offline Public Holidays layer',
    publicHolidayBadge: 'Public Holiday',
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
    migrateBannerText: 'Bring your existing schedule from Google, Samsung, Evolution, or .ics files without duplicates.',
    migrateBannerCta: 'Import Calendars',
    obsidianBannerFound: 'Obsidian vault detected:',
    obsidianConnectBtn: 'Connect (2-way .md sync)',
    obsidianImportBtn: 'Import copy',
    dismiss: 'Dismiss',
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
  migration: {
    title: 'Import from Other Calendars',
    subtitle: 'Migrate events from Android, Linux desktop calendars, .ics files, or CalDAV/ICS links without duplicates',
    deviceTab: 'Device Calendars',
    icsFileTab: '.ics Files',
    icsUrlTab: 'ICS / CalDAV Link',
    scanBtn: 'Rescan Device',
    grantPermissionBtn: 'Grant Calendar Access',
    permissionHint: 'Allow read-only calendar access to list Google, Samsung, Yandex, and DAVx5 calendars on your device.',
    noDeviceCalendars: 'No local system calendars detected here. Use .ics file upload or ICS/CalDAV link, or run DayDock on Linux / Android.',
    icsUploadPrompt: 'Click to select one or more .ics calendar files',
    icsUrlPlaceholder: 'https://example.com/calendar.ics',
    fetchUrlBtn: 'Load Feed',
    targetLayerLabel: 'Import into DayDock layer',
    eventsLabel: 'events',
    importSelectedBtn: 'Import Selected',
    cancel: 'Close',
    resultImported: 'Imported events:',
    resultSkipped: 'Duplicates skipped:',
    fetchError: 'Could not load calendar feed. Check URL or network connection.',
  },
  sync: {
    title: 'Obsidian, NAS Folder & WebDAV Sync',
    subtitle: 'Sync Markdown notes (with YAML Frontmatter) and events.json across devices — 100% under your control',
    obsidianTitle: 'Obsidian Vault Auto-Discovery',
    scanObsidianBtn: 'Scan for Vaults',
    obsidianFoundPrefix: 'Obsidian vault found:',
    notesCountSuffix: 'notes',
    connectTwoWayBtn: 'Connect (2-way sync)',
    importCopyBtn: 'Import Copy',
    noVaultsFound: 'No Obsidian vaults auto-detected in standard paths yet. You can select any folder below or import .md files.',
    grantFilesAccessBtn: 'Grant Files Access',
    filesAccessHint: 'Android 11+ requires All Files Access to detect and sync local Obsidian vaults in Documents/Obsidian.',
    importMdFilesBtn: 'Import .md Files',
    modeOff: 'Local Only',
    modeFolder: 'Folder / NAS Mount',
    modeWebdav: 'WebDAV (NAS)',
    folderPathLabel: 'Sync Directory (Local, Obsidian Vault, or /mnt / gvfs NAS mount)',
    folderPathPlaceholder: '/home/user/Obsidian/Vault or /mnt/nas/daydock',
    pickFolderBtn: 'Browse...',
    folderHint: 'Works with local folders, Obsidian vaults, and mounted SMB/NFS shares on Linux & Android.',
    webdavUrlLabel: 'WebDAV Server URL (Synology, Nextcloud, TrueNAS)',
    webdavUrlPlaceholder: 'https://nas.local:5006/daydock',
    webdavUserLabel: 'Username',
    webdavPassLabel: 'Password',
    webdavHint: 'Direct WebDAV sync without OS mounting — works on both Android and Linux.',
    syncNowBtn: 'Sync Now',
    syncing: 'Syncing...',
    lastSyncedLabel: 'Last synced:',
    conflictNote: 'Offline edits are reconciled by mtime & SHA-256 hash. Simultaneous conflicts are safely saved as note.conflict-YYYY-MM-DD.md.',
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
    appearanceTitle: 'Appearance, Language & Region',
    languageLabel: 'Interface Language',
    countryLabel: 'Country (Offline Public Holidays)',
    holidaysToggleLabel: 'Show Public Holidays layer in Calendar',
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
    migrationCardTitle: 'Import from Other Calendars',
    migrationCardSubtitle: 'Migrate from Google, Samsung, Yandex, Evolution, Thunderbird, KOrganizer, or .ics feeds with duplicate detection',
    openMigrationBtn: 'Open Import Wizard',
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
    holidaysLayer: 'Праздники',
    holidaysTooltip: 'Показать или скрыть офлайн-слой государственных праздников',
    publicHolidayBadge: 'Государственный праздник',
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
    migrateBannerText: 'Перенесите события из Google, Samsung, Evolution или .ics-файлов без дубликатов.',
    migrateBannerCta: 'Импорт календарей',
    obsidianBannerFound: 'Найдено хранилище Obsidian:',
    obsidianConnectBtn: 'Подключить (.md синхронизация)',
    obsidianImportBtn: 'Импортировать копию',
    dismiss: 'Скрыть',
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
  migration: {
    title: 'Импорт из других календарей',
    subtitle: 'Перенос событий из календарей Android, Linux (Evolution, Thunderbird, KOrganizer), файлов .ics или по ссылке CalDAV/ICS без дублей',
    deviceTab: 'Календари устройства',
    icsFileTab: 'Файлы .ics',
    icsUrlTab: 'Ссылка ICS / CalDAV',
    scanBtn: 'Сканировать снова',
    grantPermissionBtn: 'Разрешить доступ к календарю',
    permissionHint: 'Разрешите чтение системных календарей (Google, Samsung, Яндекс, DAVx5), чтобы выбрать события для переноса.',
    noDeviceCalendars: 'Системные календари не обнаружены. Загрузите файл .ics, укажите ссылку ICS/CalDAV или откройте нативное приложение DayDock (Linux / Android).',
    icsUploadPrompt: 'Нажмите, чтобы выбрать один или несколько файлов .ics',
    icsUrlPlaceholder: 'https://example.com/calendar.ics',
    fetchUrlBtn: 'Загрузить ленту',
    targetLayerLabel: 'Слой DayDock для переноса',
    eventsLabel: 'событий',
    importSelectedBtn: 'Перенести выбранные',
    cancel: 'Закрыть',
    resultImported: 'Перенесено событий:',
    resultSkipped: 'Пропущено дубликатов:',
    fetchError: 'Не удалось загрузить календарь по ссылке. Проверьте URL и подключение.',
  },
  sync: {
    title: 'Obsidian, Сетевая папка (NAS) и WebDAV',
    subtitle: 'Двусторонняя синхронизация заметок (.md с YAML Frontmatter) и расписания (events.json) без облачной зависимости',
    obsidianTitle: 'Автопоиск хранилищ Obsidian',
    scanObsidianBtn: 'Найти Vault',
    obsidianFoundPrefix: 'Найдено хранилище Obsidian:',
    notesCountSuffix: 'заметок',
    connectTwoWayBtn: 'Подключить (2-way .md)',
    importCopyBtn: 'Импортировать копию',
    noVaultsFound: 'Хранилища Obsidian в стандартных папках пока не найдены. Вы можете указать папку вручную ниже или импортировать .md файлы.',
    grantFilesAccessBtn: 'Выдать доступ к файлам',
    filesAccessHint: 'На Android 11+ требуется разрешение «Доступ ко всем файлам» для автопоиска и синхронизации Obsidian Vault.',
    importMdFilesBtn: 'Импорт .md файлов',
    modeOff: 'Только локально',
    modeFolder: 'Папка / NAS Mount',
    modeWebdav: 'WebDAV (NAS)',
    folderPathLabel: 'Папка синхронизации (локальная, Obsidian Vault или /mnt / gvfs шара)',
    folderPathPlaceholder: '/home/user/Obsidian/Vault или /mnt/nas/daydock',
    pickFolderBtn: 'Выбрать...',
    folderHint: 'Поддерживает локальные каталоги, Obsidian Vault и примонтированные SMB/NFS папки на Linux и Android.',
    webdavUrlLabel: 'URL WebDAV-сервера (Synology, Nextcloud, TrueNAS)',
    webdavUrlPlaceholder: 'https://nas.local:5006/daydock',
    webdavUserLabel: 'Логин',
    webdavPassLabel: 'Пароль',
    webdavHint: 'Прямое подключение к NAS без монтирования — работает на Android и Linux.',
    syncNowBtn: 'Синхронизировать',
    syncing: 'Синхронизация...',
    lastSyncedLabel: 'Последняя синхронизация:',
    conflictNote: 'Сверка по mtime и SHA-256 хэшу: при одновременных правках в офлайне создаётся безопасная копия note.conflict-YYYY-MM-DD.md.',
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
    appearanceTitle: 'Оформление, Язык и Регион',
    languageLabel: 'Язык интерфейса',
    countryLabel: 'Страна (Офлайн-праздники)',
    holidaysToggleLabel: 'Показывать слой «Праздники» в календаре',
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
    migrationCardTitle: 'Импорт из других календарей',
    migrationCardSubtitle: 'Перенос из Google, Samsung, Яндекс, Evolution, Thunderbird, KOrganizer или .ics без дубликатов',
    openMigrationBtn: 'Открыть мастер импорта',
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
