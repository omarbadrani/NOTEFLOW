import React, { useState, useMemo } from 'react';
import { Note, NoteFolder } from '../types';
import { Search, Pin, Star, Plus, ListFilter, CalendarRange, Folder, Sparkles, Menu, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotesListProps {
  notes: Note[];
  activeNoteId: string;
  setActiveNoteId: (id: string) => void;
  activeFolder: NoteFolder | 'all' | 'favorites';
  activeTag: string | null;
  onAddNote: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
}

export default function NotesList({
  notes,
  activeNoteId,
  setActiveNoteId,
  activeFolder,
  activeTag,
  onAddNote,
  onOpenMenu,
  onOpenSearch
}: NotesListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Human friendly time formatting in French
  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "À l'instant";
    if (mins < 60) return `Il y a ${mins}m`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days === 1) return 'Hier';
    if (days < 7) return `Il y a ${days}j`;

    return new Date(timestamp).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
    });
  };

  // Human folders title
  const listTitle = useMemo(() => {
    if (activeTag) return `Tag: #${activeTag}`;
    if (activeFolder === 'all') return 'Toutes les Notes';
    if (activeFolder === 'favorites') return 'Favoris ✨';

    const labels: Record<NoteFolder, string> = {
      work: 'Travail 💼',
      personal: 'Personnel 🏠',
      projects: 'Projets 💻',
      ideas: 'idées & Vœux 💡',
      archive: 'Archive 💾',
      trash: 'Corbeille 🗑️'
    };
    return labels[activeFolder] || 'Notes';
  }, [activeFolder, activeTag]);

  // Exclude note if it is deleted unless we are in the trash folder
  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      // Direct Search query check
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tags.some(t => t.toLowerCase().includes(query));

      if (!matchesSearch) return false;

      // Tag selection override
      if (activeTag) {
        return note.tags.includes(activeTag) && note.folder !== 'trash';
      }

      // Folder filtering
      if (activeFolder === 'favorites') {
        return note.isFavorite && note.folder !== 'trash';
      }

      if (activeFolder === 'trash') {
        return note.folder === 'trash';
      }

      // Hide trashed notes for normal other folder queries
      return note.folder === activeFolder || (activeFolder === 'all' && note.folder !== 'trash');
    });
  }, [notes, activeFolder, activeTag, searchQuery]);

  // Seperate pinned and standard items
  const { pinnedNotes, regularNotes } = useMemo(() => {
    const pinned = filteredNotes.filter(n => n.isPinned);
    const ordinary = filteredNotes.filter(n => !n.isPinned);
    // Sort by updated time (newest first)
    return {
      pinnedNotes: pinned.sort((a, b) => b.updatedAt - a.updatedAt),
      regularNotes: ordinary.sort((a, b) => b.updatedAt - a.updatedAt)
    };
  }, [filteredNotes]);

  // Strip Markdown markers for clean card excerpt previews
  const generateExcerpt = (mdtext: string) => {
    if (!mdtext) return 'Commencez à rédiger...';
    const cleanText = mdtext
      .replace(/[#*`\-~_\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return cleanText.length > 50 ? cleanText.substring(0, 50) + '...' : cleanText;
  };

  return (
    <div className="w-full lg:w-80 border-r border-gray-900 bg-gray-950/40 flex flex-col justify-between overflow-hidden relative">
      <div className="p-4 border-b border-gray-900/60 space-y-4">
        {/* Title & Count indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onOpenMenu && (
              <button
                onClick={onOpenMenu}
                className="lg:hidden p-1.5 -ml-1 text-gray-400 hover:text-white hover:bg-gray-900 rounded-lg transition cursor-pointer"
                title="Ouvrir le menu"
              >
                <Menu className="w-5 h-5 text-violet-400" />
              </button>
            )}
            <div>
              <h2 className="text-sm font-bold text-gray-200 uppercase tracking-wider font-display">
                {listTitle}
              </h2>
              <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                {filteredNotes.length} document{filteredNotes.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenSearch && (
              <button
                onClick={onOpenSearch}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-900 transition flex items-center gap-1 cursor-pointer"
                title="Recherche globale (⌘K)"
              >
                <Command className="w-4 h-4 text-violet-400" />
                <span className="text-[9px] font-mono bg-gray-900 px-1 py-0.2 rounded text-gray-500 hidden md:inline">⌘K</span>
              </button>
            )}
            <button className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-900 transition cursor-pointer">
              <ListFilter className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Local Search Input Area */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer mes notes..."
            className="w-full text-xs py-2 pl-9 pr-4 rounded-lg bg-gray-900/50 border border-gray-900 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-violet-500/50 focus:bg-gray-900 transition"
          />
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
        </div>
      </div>

      {/* Main List Scroller */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {pinnedNotes.length === 0 && regularNotes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CalendarRange className="w-8 h-8 text-gray-700 stroke-[1.5] mb-2" />
            <p className="text-xs text-gray-500">Aucune note trouvée</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-[11px] text-violet-400 underline mt-1"
              >
                Effacer la recherche
              </button>
            )}
          </div>
        )}

        {/* Pinned Section */}
        {pinnedNotes.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 px-2 mb-1">
              <Pin className="w-3 h-3 text-violet-400" />
              <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 font-mono">
                Épinglées
              </span>
            </div>
            <div className="space-y-2">
              {pinnedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  isActive={note.id === activeNoteId}
                  onSelect={() => setActiveNoteId(note.id)}
                  timeAgo={formatTimeAgo(note.updatedAt)}
                  excerpt={generateExcerpt(note.content)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Standard Notes Section */}
        {regularNotes.length > 0 && (
          <div className="space-y-1.5">
            {pinnedNotes.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 mb-1 pt-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 font-mono">
                  Récents
                </span>
              </div>
            )}
            <div className="space-y-2">
              {regularNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  isActive={note.id === activeNoteId}
                  onSelect={() => setActiveNoteId(note.id)}
                  timeAgo={formatTimeAgo(note.updatedAt)}
                  excerpt={generateExcerpt(note.content)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Add Note Accent Button. Inside middle panel, positioned at bottom right */}
      <div className="absolute bottom-5 right-5 z-10">
        <motion.button
          onClick={onAddNote}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-xl shadow-indigo-600/20 border border-violet-500/30 hover:shadow-violet-500/30 transition-all cursor-pointer"
          title="Ajouter une nouvelle note"
        >
          <Plus className="w-5.5 h-5.5 stroke-[2]" />
        </motion.button>
      </div>
    </div>
  );
}

interface NoteCardProps {
  key?: string | number;
  note: Note;
  isActive: boolean;
  onSelect: () => void;
  timeAgo: string;
  excerpt: string;
}

function NoteCard({ note, isActive, onSelect, timeAgo, excerpt }: NoteCardProps) {
  // Folder accent tags colored border styling
  const getBadgeStyle = (f: string) => {
    const styleMap: Record<string, string> = {
      work: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      projects: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      personal: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
      ideas: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      archive: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      trash: 'bg-red-500/10 text-red-400 border-red-500/20'
    };
    return styleMap[f] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  const getFolderLabel = (f: string) => {
    const labels: Record<string, string> = {
      work: 'Pro 💼',
      projects: 'Dev 💻',
      personal: 'Privé 🏠',
      ideas: 'idées 💡',
      archive: 'Archivé',
      trash: 'Supprimé'
    };
    return labels[f] || f;
  };

  return (
    <div
      onClick={onSelect}
      className={`relative group cursor-pointer p-3.5 rounded-xl transition-all duration-200 border text-left ${
        isActive
          ? 'bg-violet-950/15 border-violet-500/40 shadow-lg shadow-violet-500/5'
          : 'bg-gray-900/15 border-gray-900/60 hover:bg-gray-900/30 hover:border-gray-800'
      }`}
    >
      {/* Light highlight indicator on active card */}
      {isActive && (
        <div className="absolute top-0 bottom-0 left-0 w-[3px] bg-gradient-to-b from-violet-500 to-indigo-500 rounded-l" />
      )}

      {/* Header (Title & Icons) */}
      <div className="flex items-start justify-between gap-2">
        <h3 className={`text-xs font-semibold line-clamp-1 flex-1 tracking-wide ${isActive ? 'text-white' : 'text-gray-300'}`}>
          {note.title.trim() === '' ? 'Sans titre' : note.title}
        </h3>
        <div className="flex items-center gap-1 text-gray-500 shrink-0">
          {note.isPinned && <Pin className="w-2.5 h-2.5 text-violet-400" />}
          {note.isFavorite && <Star className="w-2.5 h-2.5 fill-amber-400/20 text-amber-400" />}
        </div>
      </div>

      {/* Excerpt Body */}
      <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 px-0.5 font-sans leading-relaxed">
        {excerpt}
      </p>

      {/* Footer Info */}
      <div className="flex items-center justify-between mt-3 text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className={`px-1.5 py-0.5 rounded border ${getBadgeStyle(note.folder)} font-mono text-[9px]`}>
            {getFolderLabel(note.folder)}
          </span>
          {note.tags.length > 0 && (
            <span className="text-gray-600 truncate max-w-24">
              #{note.tags[0]}
            </span>
          )}
        </div>
        <span className="text-gray-600 font-mono tracking-wider">
          {timeAgo}
        </span>
      </div>
    </div>
  );
}
