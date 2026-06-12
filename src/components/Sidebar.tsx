import { Note, NoteFolder, ActiveTab, UserProfile } from '../types';
import {
  FileText,
  CheckSquare,
  Calendar,
  Search,
  Settings,
  Briefcase,
  User,
  Heart,
  Terminal,
  Lightbulb,
  Archive,
  Trash2,
  CloudCheck,
  Compass,
  Cpu,
  Sparkles,
  Command,
  Sun,
  Moon
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeFolder: NoteFolder | 'all' | 'favorites';
  setActiveFolder: (folder: NoteFolder | 'all' | 'favorites') => void;
  notes: Note[];
  activeTag: string | null;
  setActiveTag: (tag: string | null) => void;
  onOpenSearch: () => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  profile: UserProfile;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  activeFolder,
  setActiveFolder,
  notes,
  activeTag,
  setActiveTag,
  onOpenSearch,
  theme,
  setTheme,
  profile
}: SidebarProps) {
  // Compute counts per folder
  const getFolderCount = (folder: NoteFolder) => {
    return notes.filter(n => n.folder === folder).length;
  };

  const getFavoritesCount = () => {
    return notes.filter(n => n.isFavorite && n.folder !== 'trash').length;
  };

  // Get distinct tags
  const allTags = Array.from(
    new Set(notes.filter(n => n.folder !== 'trash').flatMap(n => n.tags))
  ).slice(0, 7);

  const folderIcons: Record<NoteFolder, any> = {
    work: Briefcase,
    personal: Heart,
    projects: Terminal,
    ideas: Lightbulb,
    archive: Archive,
    trash: Trash2
  };

  const folderLabels: Record<NoteFolder, string> = {
    work: 'Travail',
    personal: 'Personnel',
    projects: 'Projets',
    ideas: 'idées & Vœux',
    archive: 'Archives',
    trash: 'Corbeille'
  };

  return (
    <aside className="w-68 border-r border-gray-900 bg-gray-950/80 flex flex-col justify-between overflow-hidden relative backdrop-blur-xl">
      {/* Background Neon Aura Flare */}
      <div className="absolute -top-16 -left-16 w-36 h-36 bg-violet-600/10 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />

      {/* Top Header Logo */}
      <div className="p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl overflow-hidden bg-gray-900 border border-gray-800 shadow-lg shadow-violet-500/10">
            <img 
              src="/src/assets/images/noteflow_logo_1781247958332.jpg" 
              alt="Noteflow Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-violet-500/10 hover:bg-transparent transition-colors pointer-events-none" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white font-display flex items-center gap-1.5 leading-none">
              Noteflow
            </h1>
            <span className="text-[10px] text-violet-400 font-mono tracking-wider uppercase font-medium">
              V2.5 Premium
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action Button (Search shortcut info) */}
      <div className="px-4 py-2">
        <button
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-gray-900/60 hover:bg-gray-900 text-gray-400 hover:text-white border border-gray-800/80 transition-all text-xs"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-violet-400" />
            Recherche...
          </span>
          <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-gray-800 rounded font-mono text-[10px] text-gray-500">
            <Command className="w-2.5 h-2.5" />K
          </span>
        </button>
      </div>

      {/* Scrollable middle container */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6">
        {/* Navigation Categories */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-normal">
            Général
          </p>

          <button
            onClick={() => {
              setActiveTab('notes');
              setActiveFolder('all');
              setActiveTag(null);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
              activeTab === 'notes' && activeFolder === 'all' && !activeTag
                ? 'text-white bg-violet-500/10 border-l-2 border-violet-500'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
            }`}
          >
            <FileText className={`w-4 h-4 transition-transform group-hover:scale-110 ${activeTab === 'notes' ? 'text-violet-400' : ''}`} />
            <span>Notes</span>
            {activeTab === 'notes' && activeFolder === 'all' && !activeTag && (
              <motion.div
                layoutId="activeTabGlow"
                className="absolute inset-0 bg-violet-500/5 rounded-lg -z-10 blur-sm"
              />
            )}
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
              activeTab === 'tasks'
                ? 'text-white bg-violet-500/10 border-l-2 border-violet-500'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
            }`}
          >
            <CheckSquare className={`w-4 h-4 transition-transform group-hover:scale-110 ${activeTab === 'tasks' ? 'text-violet-400' : ''}`} />
            <span className="flex-1 text-left">Tâches</span>
            <span className="text-[10px] bg-gray-900 border border-gray-800 text-gray-400 px-1.5 py-0.5 rounded font-mono">
              {notes.flatMap(n => n.tasks).filter(t => !t.isCompleted).length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
              activeTab === 'calendar'
                ? 'text-white bg-violet-500/10 border-l-2 border-violet-500'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'
            }`}
          >
            <Calendar className={`w-4 h-4 transition-transform group-hover:scale-110 ${activeTab === 'calendar' ? 'text-violet-400' : ''}`} />
            <span>Calendrier</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('notes');
              setActiveFolder('favorites');
              setActiveTag(null);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
              activeTab === 'notes' && activeFolder === 'favorites'
                ? 'text-white bg-violet-500/10 border-l-2 border-violet-500'
                : 'text-gray-400 hover:text-gray-100 hover:bg-gray-900/40'
            }`}
          >
            <Sparkles className={`w-4 h-4 text-amber-400 transition-transform group-hover:rotate-12`} />
            <span className="flex-1 text-left">Favoris</span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20">
              {getFavoritesCount()}
            </span>
          </button>
        </div>

        {/* Folders list */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-normal">
            Dossiers
          </p>

          {(['work', 'personal', 'projects', 'ideas', 'archive', 'trash'] as NoteFolder[]).map(key => {
            const Icon = folderIcons[key];
            const isActive = activeTab === 'notes' && activeFolder === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setActiveTab('notes');
                  setActiveFolder(key);
                  setActiveTag(null);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all text-left ${
                  isActive
                    ? 'text-white bg-violet-500/10 font-medium'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/30'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-violet-400' : 'text-gray-500'} shrink-0`} />
                  <span className="truncate">{folderLabels[key]}</span>
                </span>
                <span className="text-xs text-gray-500 bg-gray-900/80 px-1.5 py-0.5 rounded font-mono border border-gray-800/40">
                  {getFolderCount(key)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Tags filter */}
        {allTags.length > 0 && (
          <div className="space-y-2">
            <p className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-normal">
              Tags rapides
            </p>
            <div className="flex flex-wrap gap-1.5 px-3">
              {allTags.map(tag => {
                const isSelected = activeTag === tag;
                return (
                  <button
                    key={tag}
                    onClick={() => {
                      setActiveTab('notes');
                      setActiveTag(isSelected ? null : tag);
                    }}
                    className={`text-[11px] px-2 py-1 rounded transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-violet-500/20 text-violet-300 border-violet-500'
                        : 'bg-gray-900/60 text-gray-400 border-gray-800 hover:border-gray-700 hover:text-white'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* User Information and Sync Status at the bottom */}
      <div className="p-3 bg-gray-950/90 border-t border-gray-900 flex flex-col gap-2">
        <div className="flex items-center justify-between px-2 py-1.5 bg-gray-900/30 border border-gray-900 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <span className="text-[11px] text-gray-450 font-mono">
              Synchro Cloud
            </span>
          </div>
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-white px-1.5 py-0.5 rounded bg-gray-950 border border-gray-800/60 font-mono cursor-pointer transition"
            title="Recherche globale"
          >
            <Command className="w-2.5 h-2.5" />
            <span>⌘K</span>
          </button>
        </div>

        {/* Profile Info */}
        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-900/50 transition duration-200">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={profile.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
                alt={`${profile.name} Avatar`}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-violet-500/30"
              />
              <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-gray-950 ${
                profile.status === 'online' ? 'bg-emerald-500' :
                profile.status === 'away' ? 'bg-amber-500' : 'bg-gray-400'
              }`} />
            </div>
            <div>
              <div className="text-xs font-semibold text-white tracking-wide truncate w-32">
                {profile.name}
              </div>
              <div className="text-[10px] text-gray-500 truncate w-32 font-mono">
                {profile.email}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1 rounded text-gray-500 hover:text-white hover:bg-gray-800 transition"
              title={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className="p-1 rounded text-gray-500 hover:text-white hover:bg-gray-800 transition"
              title="Modifier les options"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
