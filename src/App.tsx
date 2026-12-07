import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, initializeDatabase, getSettings, updateSetting } from './db/database';
import { Event, Note, UserSettings } from './types';
import { pluginManager } from './core/pluginSystem';
import { shiftTravelPlugin } from './core/plugins/shiftTravelPlugin';
import { sharedEventsPlugin } from './core/plugins/sharedEventsPlugin';

import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { CalendarView } from './components/calendar/CalendarView';
import { NotesView } from './components/notes/NotesView';
import { SettingsView } from './components/settings/SettingsView';
import { EventModal } from './components/modals/EventModal';
import { OcrParserModal } from './components/modals/OcrParserModal';
import { getDefaultSettings } from './db/seedData';

export const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(getDefaultSettings());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Modals state
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>(undefined);
  const [slotStartTime, setSlotStartTime] = useState<string | undefined>(undefined);
  const [isOcrModalOpen, setIsOcrModalOpen] = useState(false);

  // Dexie Reactive Live Queries
  const events = useLiveQuery(() => db.events.toArray()) || [];
  const notes = useLiveQuery(() => db.notes.toArray()) || [];

  // Initialize DB and Plugins on startup
  useEffect(() => {
    async function init() {
      await initializeDatabase();
      const loadedSettings = await getSettings();
      setSettings(loadedSettings);

      // Register Plugins
      pluginManager.registerPlugin(shiftTravelPlugin);
      pluginManager.registerPlugin(sharedEventsPlugin);

      setIsReady(true);
    }
    init();
  }, []);

  const handleUpdateSettings = async (newSettings: Partial<UserSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);

    for (const [key, val] of Object.entries(newSettings)) {
      await updateSetting(key as keyof UserSettings, val);
    }
  };

  // Event handlers
  const handleSaveEvent = async (event: Event) => {
    const processed = pluginManager.runEventCreateHooks(event);
    await db.events.put(processed);
  };

  const handleDeleteEvent = async (id: string) => {
    await db.events.delete(id);
  };

  const handleAddBatchEvents = async (batch: Event[]) => {
    for (const ev of batch) {
      const processed = pluginManager.runEventCreateHooks(ev);
      await db.events.put(processed);
    }
  };

  // Note handlers
  const handleSaveNote = async (note: Note) => {
    const processed = pluginManager.runNoteSaveHooks(note);
    await db.notes.put(processed);
  };

  const handleCreateNote = async () => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: 'Новая заметка',
      path: 'General/Untitled.md',
      content: '# Новая заметка\n\nНачните писать здесь...',
      tags: ['general'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await db.notes.put(newNote);
    handleUpdateSettings({ activeNoteId: newNote.id });
  };

  // Class for theme mode
  const themeClass = settings.theme === 'amoled' ? 'amoled dark' : settings.theme === 'dark' ? 'dark' : 'light';

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-950 text-white font-mono text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Загрузка локальной БД Dexie.js...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen w-screen overflow-hidden ${themeClass}`}>

      {/* Top Navbar */}
      <Navbar
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onOpenEventModal={() => {
          setEditingEvent(undefined);
          setSlotStartTime(undefined);
          setIsEventModalOpen(true);
        }}
        onOpenOcrModal={() => setIsOcrModalOpen(true)}
      />

      {/* Main Screen Router */}
      <main className="flex-1 flex overflow-hidden relative">
        {settings.activeView === 'notes' ? (
          <NotesView
            notes={notes}
            activeNoteId={settings.activeNoteId}
            onSelectNote={id => handleUpdateSettings({ activeNoteId: id })}
            onSaveNote={handleSaveNote}
            onCreateNote={handleCreateNote}
          />
        ) : settings.activeView === 'settings' ? (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onReloadData={() => window.location.reload()}
          />
        ) : (
          <CalendarView
            events={events}
            notes={notes}
            settings={settings}
            selectedDate={selectedDate}
            onSelectEvent={event => {
              setEditingEvent(event);
              setIsEventModalOpen(true);
            }}
            onSlotClick={startTimeISO => {
              setEditingEvent(undefined);
              setSlotStartTime(startTimeISO);
              setIsEventModalOpen(true);
            }}
            onOpenNote={noteId => {
              handleUpdateSettings({ activeView: 'notes', activeNoteId: noteId });
            }}
            onToggleRoutines={() => handleUpdateSettings({ showRoutines: !settings.showRoutines })}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenEventModal={() => {
          setEditingEvent(undefined);
          setSlotStartTime(undefined);
          setIsEventModalOpen(true);
        }}
        onOpenOcrModal={() => setIsOcrModalOpen(true)}
      />

      {/* Event Creation & Editing Modal */}
      {isEventModalOpen && (
        <EventModal
          initialStartTimeISO={slotStartTime}
          existingEvent={editingEvent}
          familyMembers={settings.familyMembers}
          onClose={() => setIsEventModalOpen(false)}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
        />
      )}

      {/* OCR Parser Modal */}
      {isOcrModalOpen && (
        <OcrParserModal
          userLastName={settings.userLastName || 'Иванов'}
          onClose={() => setIsOcrModalOpen(false)}
          onAddBatchEvents={handleAddBatchEvents}
        />
      )}

    </div>
  );
};
