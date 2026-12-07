import React, { useState, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { Note } from '../../types';
import { FileText, Plus, Search, Tag, Folder, Calendar, Link2, Bold, Italic, Heading, CheckSquare, Hash, ArrowLeft } from 'lucide-react';

interface NotesViewProps {
  notes: Note[];
  activeNoteId?: string;
  onSelectNote: (id: string) => void;
  onSaveNote: (note: Note) => void;
  onCreateNote: () => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  activeNoteId,
  onSelectNote,
  onSaveNote,
  onCreateNote
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const activeNote = notes.find(n => n.id === activeNoteId) || notes[0];

  // Extract all unique tags
  const allTags = useMemo(() => {
    const set = new Set<string>();
    notes.forEach(n => n.tags?.forEach(t => set.add(t)));
    return Array.from(set);
  }, [notes]);

  // Filter notes
  const filteredNotes = notes.filter(n => {
    if (selectedTag && (!n.tags || !n.tags.includes(selectedTag))) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
    }
    return true;
  });

  // Calculate Backlinks (notes that reference activeNote via [[Title]])
  const backlinks = useMemo(() => {
    if (!activeNote) return [];
    const wikiPattern = new RegExp(`\\[\\[${activeNote.title}\\]\\]`, 'i');
    return notes.filter(n => n.id !== activeNote.id && wikiPattern.test(n.content));
  }, [activeNote, notes]);

  const handleEditorChange = (value: string) => {
    if (!activeNote) return;
    const updated: Note = {
      ...activeNote,
      content: value,
      updatedAt: new Date().toISOString()
    };
    onSaveNote(updated);
  };

  const handleTitleChange = (newTitle: string) => {
    if (!activeNote) return;
    onSaveNote({
      ...activeNote,
      title: newTitle,
      updatedAt: new Date().toISOString()
    });
  };

  // Quick formatting helpers
  const insertFormatting = (prefix: string, suffix: string = '') => {
    if (!activeNote) return;
    const newContent = activeNote.content + `\n${prefix}Текст${suffix}`;
    handleEditorChange(newContent);
  };

  return (
    <div className="flex-1 flex h-full bg-zinc-950 text-zinc-100 overflow-hidden relative">

      {/* Left Sidebar: Note List & Search */}
      <div className={`w-full sm:w-72 md:w-80 border-r border-zinc-800 bg-zinc-900/50 flex flex-col h-full shrink-0 ${
        mobileSidebarOpen ? 'block absolute inset-0 z-30 bg-zinc-950' : 'hidden sm:flex'
      }`}>

        {/* Top Header */}
        <div className="p-3 border-b border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <span className="font-semibold text-sm">Все заметки ({notes.length})</span>
          </div>

          <button
            onClick={onCreateNote}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Создать</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="p-2.5 border-b border-zinc-800/60">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Поиск по заметкам и [[ссылкам]]..."
              className="w-full pl-8 pr-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Tags Pills */}
          {allTags.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto mt-2 pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors shrink-0 ${
                  selectedTag === null ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Все
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors shrink-0 flex items-center gap-0.5 ${
                    selectedTag === tag ? 'bg-indigo-600 text-white' : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Tag className="w-2.5 h-2.5" />
                  <span>#{tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Note List */}
        <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
          {filteredNotes.map(note => {
            const isActive = activeNote && note.id === activeNote.id;
            return (
              <div
                key={note.id}
                onClick={() => {
                  onSelectNote(note.id);
                  setMobileSidebarOpen(false);
                }}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/15 border-indigo-500/40 text-white'
                    : 'bg-zinc-900/30 border-transparent hover:bg-zinc-800/50 text-zinc-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-medium text-xs truncate">{note.title}</span>
                  {note.scheduledDate && (
                    <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1 py-0.5 rounded">
                      📅 {note.scheduledDate}
                    </span>
                  )}
                </div>

                {/* Path & Snippet */}
                <div className="flex items-center gap-1 text-[10px] text-zinc-500 mt-1">
                  <Folder className="w-3 h-3 text-zinc-500" />
                  <span className="truncate">{note.path}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Main Note Editor Area */}
      {activeNote ? (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950">

          {/* Mobile Back Button to Note List */}
          <div className="sm:hidden p-2 border-b border-zinc-800 flex items-center">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="flex items-center gap-1 text-xs text-indigo-400 font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>К списку заметок ({notes.length})</span>
            </button>
          </div>

          {/* Note Title & Metadata Bar */}
          <div className="p-4 border-b border-zinc-800/80 bg-zinc-900/30">
            <input
              type="text"
              value={activeNote.title}
              onChange={e => handleTitleChange(e.target.value)}
              className="w-full text-lg sm:text-xl font-bold bg-transparent text-white focus:outline-none placeholder-zinc-600"
              placeholder="Название заметки..."
            />

            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-zinc-400 font-mono">
              <div className="flex items-center gap-1">
                <Folder className="w-3.5 h-3.5 text-zinc-500" />
                <span>{activeNote.path}</span>
              </div>

              {activeNote.scheduledDate && (
                <div className="flex items-center gap-1 text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Привязана к {activeNote.scheduledDate}</span>
                </div>
              )}
            </div>

            {/* Quick Touch Formatting Toolbar */}
            <div className="flex items-center gap-1 mt-3 pt-2 border-t border-zinc-800/60 overflow-x-auto scrollbar-none">
              <button
                onClick={() => insertFormatting('**', '**')}
                className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
                title="Жирный"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertFormatting('*', '*')}
                className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
                title="Курсив"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertFormatting('# ')}
                className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
                title="Заголовок H1"
              >
                <Heading className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertFormatting('- [ ] ')}
                className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
                title="Чекбокс"
              >
                <CheckSquare className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => insertFormatting('[[', ']]')}
                className="p-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 rounded transition-colors flex items-center gap-1 text-[11px] font-mono px-2"
                title="Вики-ссылка на другую заметку"
              >
                <Link2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>[[Ссылка]]</span>
              </button>
              <button
                onClick={() => insertFormatting('#')}
                className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors"
                title="Тег"
              >
                <Hash className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* CodeMirror 6 Editor Container */}
          <div className="flex-1 overflow-y-auto p-2">
            <CodeMirror
              value={activeNote.content}
              height="100%"
              theme="dark"
              extensions={[markdown({ base: markdownLanguage, codeLanguages: languages })]}
              onChange={handleEditorChange}
              className="text-sm font-mono"
            />

            {/* Backlinks Section (Obsidian Style) */}
            <div className="mt-8 p-4 border-t border-zinc-800/80 bg-zinc-900/30 rounded-xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 mb-2">
                <Link2 className="w-4 h-4 text-indigo-400" />
                <span>Обратные ссылки (Backlinks — {backlinks.length})</span>
              </div>

              {backlinks.length > 0 ? (
                <div className="space-y-1.5">
                  {backlinks.map(bl => (
                    <button
                      key={bl.id}
                      onClick={() => onSelectNote(bl.id)}
                      className="w-full text-left p-2 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-indigo-500/40 transition-all flex items-center justify-between"
                    >
                      <span className="text-xs text-indigo-300 font-medium">{bl.title}</span>
                      <span className="text-[10px] text-zinc-500 font-mono">{bl.path}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-600 italic">
                  На эту заметку пока нет ссылок из других документов. Используй <code className="text-indigo-400">[[{activeNote.title}]]</code> в других файлах.
                </p>
              )}
            </div>
          </div>

        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-zinc-600 text-sm">
          Выберите заметку из списка или создайте новую
        </div>
      )}

    </div>
  );
};
