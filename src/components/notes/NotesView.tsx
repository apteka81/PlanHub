import React, { useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { Language, Note, ThemeMode } from '../../types';
import { getTranslations } from '../../i18n/translations';
import {
  FileText,
  Plus,
  Search,
  Tag,
  Folder,
  Calendar,
  Link2,
  Bold,
  Italic,
  Heading,
  CheckSquare,
  Hash,
  ArrowLeft,
  Trash2,
  BookOpen,
} from 'lucide-react';

interface NotesViewProps {
  language: Language;
  theme: ThemeMode;
  notes: Note[];
  activeNoteId?: string;
  onSelectNote: (id: string) => void;
  onSaveNote: (note: Note) => void;
  onCreateNote: (title?: string) => void;
  onDeleteNote: (id: string) => void;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const NotesView: React.FC<NotesViewProps> = ({
  language,
  theme,
  notes,
  activeNoteId,
  onSelectNote,
  onSaveNote,
  onCreateNote,
  onDeleteNote,
}) => {
  const t = getTranslations(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const allTags = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => n.tags?.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      if (selectedTag && (!n.tags || !n.tags.includes(selectedTag))) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((tag) => tag.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [notes, selectedTag, searchQuery]);

  // Outgoing [[Wiki-links]] in activeNote
  const outgoingLinks = useMemo(() => {
    if (!activeNote) return [];
    const matches = Array.from(activeNote.content.matchAll(/\[\[([^\]]+)\]\]/g));
    const uniqueTitles = Array.from(new Set(matches.map((m) => m[1].trim()).filter(Boolean)));
    return uniqueTitles.map((title) => ({
      title,
      targetNote: notes.find((n) => n.title.toLowerCase() === title.toLowerCase()),
    }));
  }, [activeNote, notes]);

  // Backlinks pointing to activeNote via [[Title]]
  const backlinks = useMemo(() => {
    if (!activeNote || !activeNote.title.trim()) return [];
    const wikiPattern = new RegExp(`\\[\\[${escapeRegExp(activeNote.title.trim())}\\]\\]`, 'i');
    return notes.filter((n) => n.id !== activeNote.id && wikiPattern.test(n.content));
  }, [activeNote, notes]);

  const handleEditorChange = (value: string) => {
    if (!activeNote) return;
    onSaveNote({
      ...activeNote,
      content: value,
      isDemo: activeNote.isDemo ? false : undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleTitleChange = (newTitle: string) => {
    if (!activeNote) return;
    onSaveNote({
      ...activeNote,
      title: newTitle,
      isDemo: activeNote.isDemo ? false : undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  const insertFormatting = (prefix: string, suffix: string = '') => {
    if (!activeNote) return;
    const sample = language === 'ru' ? 'текст' : 'text';
    handleEditorChange(`${activeNote.content}\n${prefix}${sample}${suffix}`);
  };

  return (
    <div className="flex-1 flex h-full app-bg text-primary overflow-hidden relative pb-16 sm:pb-0">
      {/* Left Sidebar: Note List */}
      <aside
        className={`w-full sm:w-72 md:w-80 border-r border-theme surface-bg flex flex-col h-full shrink-0 ${
          mobileSidebarOpen ? 'block absolute inset-0 z-30' : 'hidden sm:flex'
        }`}
      >
        {/* Header */}
        <div className="p-3 border-b border-theme flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-500" />
            <span className="font-semibold text-sm text-primary">
              {t.notes.allNotes} ({notes.length})
            </span>
          </div>

          <button
            type="button"
            onClick={() => onCreateNote()}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-xs transition-colors"
            title={t.notes.newNote}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.notes.newNote}</span>
          </button>
        </div>

        {/* Search & Tag Filter */}
        <div className="p-2.5 border-b border-theme-subtle space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.notes.searchPlaceholder}
              className="w-full pl-8 pr-3 py-1.5 app-bg border border-theme rounded-lg text-xs text-primary placeholder:text-muted focus:outline-none focus:border-indigo-500"
            />
          </div>

          {allTags.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors shrink-0 ${
                  selectedTag === null
                    ? 'bg-indigo-600 text-white'
                    : 'elevated-bg text-secondary hover:text-primary'
                }`}
              >
                {t.notes.allTags}
              </button>
              {allTags.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors shrink-0 flex items-center gap-0.5 ${
                    selectedTag === tag
                      ? 'bg-indigo-600 text-white'
                      : 'elevated-bg text-secondary hover:text-primary'
                  }`}
                >
                  <Tag className="w-2.5 h-2.5" />
                  <span>#{tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredNotes.map((note) => {
            const isActive = activeNote && note.id === activeNote.id;
            return (
              <button
                type="button"
                key={note.id}
                onClick={() => {
                  onSelectNote(note.id);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                  isActive
                    ? 'bg-indigo-500/12 border-indigo-500/40 text-primary'
                    : 'border-transparent hover:elevated-bg text-secondary hover:text-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-medium text-xs truncate text-primary">{note.title}</span>
                  {note.scheduledDate && (
                    <span className="shrink-0 text-[9px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                      {note.scheduledDate}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-muted mt-1">
                  <Folder className="w-3 h-3 shrink-0" />
                  <span className="truncate">{note.path}</span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Editor */}
      {activeNote ? (
        <div className="flex-1 flex flex-col h-full overflow-hidden app-bg">
          {/* Mobile Back to List */}
          <div className="sm:hidden px-3 py-2 border-b border-theme flex items-center justify-between surface-bg">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="flex items-center gap-1 text-xs text-indigo-500 font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                {t.notes.backToList} ({notes.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => onCreateNote()}
              className="flex items-center gap-1 text-xs font-medium text-indigo-500"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.notes.newNote}</span>
            </button>
          </div>

          {/* Note Header & Formatting Toolbar */}
          <div className="px-4 sm:px-6 py-4 border-b border-theme surface-bg/60">
            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="flex-1 text-lg sm:text-xl font-bold bg-transparent text-primary focus:outline-none placeholder:text-muted"
                placeholder={t.notes.titlePlaceholder}
              />

              <button
                type="button"
                onClick={() => onDeleteNote(activeNote.id)}
                className="p-1.5 text-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                title={t.notes.deleteNoteTooltip}
                aria-label={t.notes.deleteNoteTooltip}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-muted font-mono">
              <div className="flex items-center gap-1">
                <Folder className="w-3.5 h-3.5" />
                <span>{activeNote.path}</span>
              </div>

              {activeNote.scheduledDate && (
                <div className="flex items-center gap-1 text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {t.notes.linkedDatePrefix} {activeNote.scheduledDate}
                  </span>
                </div>
              )}
            </div>

            {/* Formatting Toolbar */}
            <div className="flex items-center gap-1 mt-3 pt-2.5 border-t border-theme-subtle overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => insertFormatting('**', '**')}
                className="p-1.5 hover:elevated-bg rounded text-secondary hover:text-primary transition-colors"
                title={t.notes.boldTooltip}
                aria-label={t.notes.boldTooltip}
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('*', '*')}
                className="p-1.5 hover:elevated-bg rounded text-secondary hover:text-primary transition-colors"
                title={t.notes.italicTooltip}
                aria-label={t.notes.italicTooltip}
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('## ')}
                className="p-1.5 hover:elevated-bg rounded text-secondary hover:text-primary transition-colors"
                title={t.notes.headingTooltip}
                aria-label={t.notes.headingTooltip}
              >
                <Heading className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('- [ ] ')}
                className="p-1.5 hover:elevated-bg rounded text-secondary hover:text-primary transition-colors"
                title={t.notes.checklistTooltip}
                aria-label={t.notes.checklistTooltip}
              >
                <CheckSquare className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('[[', ']]')}
                className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded transition-colors flex items-center gap-1 text-[11px] font-mono"
                title={t.notes.wikiLinkTooltip}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>{t.notes.wikiLinkLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('#')}
                className="p-1.5 hover:elevated-bg rounded text-secondary hover:text-primary transition-colors"
                title={t.notes.tagTooltip}
                aria-label={t.notes.tagTooltip}
              >
                <Hash className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* CodeMirror 6 Editor + Wiki-Links & Backlinks */}
          <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-3 space-y-6">
            <CodeMirror
              value={activeNote.content}
              theme={theme === 'light' ? 'light' : 'dark'}
              extensions={[markdown({ base: markdownLanguage, codeLanguages: languages })]}
              onChange={handleEditorChange}
              className="text-sm font-mono"
            />

            {/* Outgoing Wiki-Links (Click to open or create) */}
            {outgoingLinks.length > 0 && (
              <div className="p-3.5 surface-bg border border-theme rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                  <Link2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>
                    {t.notes.outgoingLinks} ({outgoingLinks.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {outgoingLinks.map(({ title, targetNote }) => (
                    <button
                      type="button"
                      key={title}
                      onClick={() =>
                        targetNote ? onSelectNote(targetNote.id) : onCreateNote(title)
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        targetNote
                          ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25 hover:bg-indigo-500/20'
                          : 'elevated-bg text-secondary border-dashed border-theme hover:text-primary'
                      }`}
                    >
                      [[{title}]]
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Backlinks Panel */}
            <div className="p-4 border border-theme surface-bg/70 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-secondary">
                <Link2 className="w-4 h-4 text-indigo-400" />
                <span>
                  {t.notes.backlinksTitle} ({backlinks.length})
                </span>
              </div>

              {backlinks.length > 0 ? (
                <div className="space-y-1.5">
                  {backlinks.map((bl) => (
                    <button
                      type="button"
                      key={bl.id}
                      onClick={() => onSelectNote(bl.id)}
                      className="w-full text-left p-2.5 rounded-lg app-bg border border-theme hover:border-indigo-500/40 transition-all flex items-center justify-between gap-2"
                    >
                      <span className="text-xs text-indigo-400 font-medium truncate">
                        {bl.title}
                      </span>
                      <span className="text-[10px] text-muted font-mono shrink-0">{bl.path}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted">
                  {t.notes.noBacklinks}{' '}
                  <code className="text-indigo-400 font-mono">[[{activeNote.title}]]</code>
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Friendly Empty State */
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-sm text-center space-y-3 surface-bg border border-theme rounded-2xl p-8">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-primary">{t.notes.emptyTitle}</h3>
            <p className="text-xs text-secondary leading-relaxed">{t.notes.emptySubtitle}</p>
            <button
              type="button"
              onClick={() => onCreateNote()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.notes.createFirstNote}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
