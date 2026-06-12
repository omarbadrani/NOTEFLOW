import { useState, useEffect } from 'react';
import { Note, NoteFolder, ActiveTab, UserProfile } from './types';
import { SEED_NOTES } from './data/seedNotes';
import Sidebar from './components/Sidebar';
import NotesList from './components/NotesList';
import Editor from './components/Editor';
import MetaPanel from './components/MetaPanel';
import TasksView from './components/TasksView';
import CalendarView from './components/CalendarView';
import SettingsView from './components/SettingsView';
import SearchOverlay from './components/SearchOverlay';
import { FileEdit, Plus, Sparkles, Command, FileText, CheckSquare, Calendar, Settings } from 'lucide-react';

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('noteflow_notes');
    return saved ? JSON.parse(saved) : SEED_NOTES;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('notes');
  const [activeFolder, setActiveFolder] = useState<NoteFolder | 'all' | 'favorites'>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string>(() => {
    // Attempt to select first note from the storage
    const firstGroup = savedOrSeedNotes();
    return firstGroup[0]?.id || 'note-1';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [editorFont, setEditorFont] = useState<'sans' | 'mono' | 'display'>('sans');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('noteflow_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  // Automatically turn off Focus Mode if the user switches tabs (e.g., to Tasks or Calendar)
  useEffect(() => {
    if (activeTab !== 'notes') {
      setIsFocusMode(false);
    }
  }, [activeTab]);

  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
  const [showMobileEditor, setShowMobileEditor] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isAppInstalled, setIsAppInstalled] = useState(false);

  useEffect(() => {
    // Check if running in standalone display mode
    const isStandalone = typeof window !== 'undefined' && (
      window.matchMedia('(display-mode: standalone)').matches || 
      (navigator as any).standalone === true
    );
    setIsAppInstalled(isStandalone);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsAppInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('noteflow_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback below
      }
    }
    return {
      name: 'Alex Morgan',
      email: 'alex@gmail.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      status: 'online',
      role: 'Product Designer'
    };
  });

  // Backup theme state to local storage and update body className
  useEffect(() => {
    localStorage.setItem('noteflow_theme', theme);
    if (theme === 'light') {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [theme]);

  // Backup profile state to local storage
  useEffect(() => {
    localStorage.setItem('noteflow_profile', JSON.stringify(profile));
  }, [profile]);

  function savedOrSeedNotes() {
    const saved = localStorage.getItem('noteflow_notes');
    return saved ? JSON.parse(saved) : SEED_NOTES;
  }

  // Backup state to local storage
  useEffect(() => {
    localStorage.setItem('noteflow_notes', JSON.stringify(notes));
  }, [notes]);

  // Command+K / Ctrl+K keyboard listener
  useEffect(() => {
    const handleShortcuts = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, []);

  // Compute active note structure
  const activeNote = notes.find(n => n.id === activeNoteId) || notes.filter(n => n.folder !== 'trash')[0] || notes[0];

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev =>
      prev.map(n => (n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n))
    );
  };

  const addNote = () => {
    const defaultFolder: NoteFolder =
      activeFolder !== 'all' && activeFolder !== 'favorites' && activeFolder !== 'trash'
        ? activeFolder
        : 'work';

    const newNote: Note = {
      id: 'note-' + Date.now().toString(),
      title: 'Nouvelle Note 📝',
      content: '### Ma nouvelle note...\n\nCommencez à écrire en Markdown ici.',
      folder: defaultFolder,
      tags: activeTag ? [activeTag] : ['Idées'],
      isPinned: false,
      isFavorite: false,
      status: 'In Progress',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tasks: [],
      attachments: []
    };

    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setActiveTab('notes');
    if (isMobile) {
      setShowMobileEditor(true);
    }
  };

  const deleteNotePermanently = (id: string) => {
    const remainder = notes.filter(n => n.id !== id);
    setNotes(remainder);

    // Select alternative note
    const activeGroup = remainder.filter(n => n.folder !== 'trash');
    if (activeGroup.length > 0) {
      setActiveNoteId(activeGroup[0].id);
    } else if (remainder.length > 0) {
      setActiveNoteId(remainder[0].id);
    }
  };

  const handleResetSeedData = () => {
    if (confirm('Voulez-vous restaurer les notes de démonstration ? Vos modifications actuelles seront écrasées.')) {
      setNotes(SEED_NOTES);
      setActiveNoteId('note-1');
      setActiveTab('notes');
      setActiveFolder('all');
      setActiveTag(null);
    }
  };

  const handleClearAllData = () => {
    if (confirm('Voulez-vous supprimer définitivement toutes vos notes et checklists pour avoir un espace entièrement vide / vierge ? Cette action est irréversible.')) {
      setNotes([]);
      setActiveNoteId('');
      setActiveTab('notes');
      setActiveFolder('all');
      setActiveTag(null);
    }
  };

  // Assign font styles dynamically
  const getFontFamilyClass = () => {
    if (editorFont === 'mono') return 'font-mono';
    if (editorFont === 'display') return 'font-display';
    return 'font-sans';
  };

  return (
    <div className={`h-screen w-screen overflow-hidden flex bg-gray-950 text-gray-100 ${getFontFamilyClass()} relative selection:bg-violet-500/20 selection:text-white ${theme === 'light' ? 'light-mode' : ''}`}>
      {/* Background Neon ambient lighting */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: '3s' }} />

      {/* Embedded Command fuzzy Search overlay */}
      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        notes={notes}
        setActiveTab={setActiveTab}
        setActiveNoteId={(id) => {
          setActiveNoteId(id);
          if (isMobile) {
            setShowMobileEditor(true);
          }
        }}
        onAddNote={addNote}
      />

      {/* SIDESIDE OR OVERLAY DRAWER FOR SIDEBAR */}
      <div className={`h-full shrink-0 ${
        isFocusMode ? 'hidden' : ''
      } ${
        isMobile 
          ? `fixed inset-y-0 left-0 z-50 w-68 transform transition-transform duration-300 ease-in-out ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}` 
          : 'relative hidden lg:flex'
      }`}>
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setMobileSidebarOpen(false);
            if (tab === 'notes') setShowMobileEditor(false);
          }}
          activeFolder={activeFolder}
          setActiveFolder={(folder) => {
            setActiveFolder(folder);
            setMobileSidebarOpen(false);
            setShowMobileEditor(false);
          }}
          notes={notes}
          activeTag={activeTag}
          setActiveTag={(tag) => {
            setActiveTag(tag);
            setMobileSidebarOpen(false);
            setShowMobileEditor(false);
          }}
          onOpenSearch={() => {
            setSearchOpen(true);
            setMobileSidebarOpen(false);
          }}
          theme={theme}
          setTheme={setTheme}
          profile={profile}
        />
      </div>

      {/* Backdrop overlay for Mobile Sidebar Drawer */}
      {isMobile && mobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 cursor-pointer"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* PRIMARY TRANSITIONAL VIEWS ENGINE */}
      <div className="flex-1 flex overflow-hidden pb-16 lg:pb-0">
        {activeTab === 'notes' ? (
          <>
            {/* COLUMN 2: Searchable catalog note column - Hidden if mobile editor is active or Focus Mode is enabled */}
            {(!isMobile || !showMobileEditor) && !isFocusMode && (
              <NotesList
                notes={notes}
                activeNoteId={activeNoteId}
                setActiveNoteId={(id) => {
                  setActiveNoteId(id);
                  if (isMobile) {
                    setShowMobileEditor(true);
                  }
                }}
                activeFolder={activeFolder}
                activeTag={activeTag}
                onAddNote={addNote}
                onOpenMenu={() => setMobileSidebarOpen(true)}
                onOpenSearch={() => setSearchOpen(true)}
              />
            )}

            {/* COLUMN 3: Master Editor (Full-screen on mobile if active, otherwise displays on desktop side-by-side) */}
            {activeNote ? (
              <>
                {(!isMobile || showMobileEditor) && (
                  <Editor
                    note={activeNote}
                    onUpdateNote={updateNote}
                    onDeleteNote={deleteNotePermanently}
                    onBack={isMobile ? () => setShowMobileEditor(false) : undefined}
                    onOpenSearch={() => setSearchOpen(true)}
                    isFocusMode={isFocusMode}
                    onToggleFocusMode={() => setIsFocusMode(!isFocusMode)}
                  />
                )}

                {/* RIGHT INFOS PANEL - Completely hidden on mobile viewports or in Focus Mode for clean focus */}
                {!isMobile && !isFocusMode && (
                  <MetaPanel
                    note={activeNote}
                    onUpdateNote={updateNote}
                  />
                )}
              </>
            ) : (
              (!isMobile || !showMobileEditor) && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 active-note-empty bg-gray-950/20 border-t border-transparent relative">
                  <div className="relative w-64 h-64 mb-8">
                    <img 
                      src="/src/assets/images/noteflow_empty_state_1781247975923.jpg" 
                      alt="Noteflow Illustration" 
                      className="w-full h-full object-cover rounded-2xl opacity-60 mix-blend-screen"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent opacity-80" />
                    <div className="absolute -inset-4 bg-violet-500/10 rounded-full blur-3xl -z-10 animate-pulse-glow" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-100 font-display tracking-tight">Prêt à créer avec Noteflow ?</h3>
                  <p className="text-sm text-gray-400 mt-2 max-w-sm leading-relaxed">
                    Votre carnet d'idées est prêt. Que ce soit pour un projet, une pensée fugitive ou une tâche cruciale, commencez ici.
                  </p>
                  <button
                    onClick={addNote}
                    className="mt-8 flex items-center gap-2 px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-500 transition-all shadow-xl shadow-violet-900/20 text-sm font-bold text-white group"
                  >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> 
                    <span>Nouvelle note</span>
                  </button>
                </div>
              )
            )}
          </>
        ) : activeTab === 'tasks' ? (
          /* GLOBAL CHECKLIST PANEL - Wrapped in padding auto adaptation classes */
          <div className="flex-1 overflow-y-auto p-1 sm:p-2 bg-gray-950">
            <TasksView
              notes={notes}
              onUpdateNote={updateNote}
              setActiveTab={setActiveTab}
              setActiveNoteId={(id) => {
                setActiveNoteId(id);
                if (isMobile) {
                  setShowMobileEditor(true);
                }
              }}
            />
          </div>
        ) : activeTab === 'calendar' ? (
          /* CALENDAR DATES EXPLORER - Wrapped in padding auto adaptation classes */
          <div className="flex-1 overflow-y-auto p-1 sm:p-2 bg-gray-950">
            <CalendarView
              notes={notes}
              setActiveTab={setActiveTab}
              setActiveNoteId={(id) => {
                setActiveNoteId(id);
                if (isMobile) {
                  setShowMobileEditor(true);
                }
              }}
            />
          </div>
        ) : (
          /* APPLICATION SETTINGS & PREFERENCES - Wrapped in padding auto adaptation classes */
          <div className="flex-1 overflow-y-auto p-1 sm:p-2 bg-gray-950">
            <SettingsView
              notes={notes}
              onResetSeedData={handleResetSeedData}
              onClearAllData={handleClearAllData}
              editorFont={editorFont}
              setEditorFont={setEditorFont}
              theme={theme}
              setTheme={setTheme}
              profile={profile}
              setProfile={setProfile}
              onInstallApp={handleInstallApp}
              isInstallable={isInstallable}
              isAlreadyInstalled={isAppInstalled}
            />
          </div>
        )}
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {isMobile && (!showMobileEditor || activeTab !== 'notes') && (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-gray-950/95 border-t border-gray-900/80 flex items-center justify-around px-4 z-40 backdrop-blur-lg shadow-2xl shadow-black">
          <button
            onClick={() => {
              setActiveTab('notes');
              setShowMobileEditor(false);
            }}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-mono transition-colors cursor-pointer ${
              activeTab === 'notes' ? 'text-violet-400 font-bold' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <FileText className="w-5 h-5 mb-0.5" />
            <span>Mémos</span>
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-mono transition-colors cursor-pointer ${
              activeTab === 'tasks' ? 'text-violet-400 font-bold' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <CheckSquare className="w-5 h-5 mb-0.5" />
            <span>Tâches</span>
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-mono transition-colors cursor-pointer ${
              activeTab === 'calendar' ? 'text-violet-400 font-bold' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Calendar className="w-5 h-5 mb-0.5" />
            <span>Calendrier</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center flex-1 py-1 text-[11px] font-mono transition-colors cursor-pointer ${
              activeTab === 'settings' ? 'text-violet-400 font-bold' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Settings className="w-5 h-5 mb-0.5" />
            <span>Options</span>
          </button>
        </div>
      )}
    </div>
  );
}
