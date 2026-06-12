import { useState, useEffect, useMemo, useRef } from 'react';
import { Note, NoteFolder } from '../types';
import { Search, FileText, CheckSquare, Calendar, Command, CornerDownLeft, Sparkles, X, Plus } from 'lucide-react';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  notes: Note[];
  setActiveTab: (tab: 'notes' | 'tasks' | 'calendar' | 'settings') => void;
  setActiveNoteId: (id: string) => void;
  onAddNote: () => void;
}

export default function SearchOverlay({
  isOpen,
  onClose,
  notes,
  setActiveTab,
  setActiveNoteId,
  onAddNote
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Toggle overlay on command+K / CTRL+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape closes
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Auto-focus input when menu launches
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  // Compute fuzzy match list
  const searchResults = useMemo(() => {
    const term = query.toLowerCase().trim();

    // Standard static commands when query is empty
    const staticCommands = [
      {
        id: 'cmd-create',
        title: 'Créer une nouvelle note',
        subtitle: 'Ajouter un mémo vierge à vos dossiers',
        type: 'command',
        action: () => {
          onAddNote();
          onClose();
        },
        icon: Plus
      },
      {
        id: 'cmd-tasks',
        title: 'Accéder aux tâches globales',
        subtitle: 'Agrégateur de checklists',
        type: 'command',
        action: () => {
          setActiveTab('tasks');
          onClose();
        },
        icon: CheckSquare
      },
      {
        id: 'cmd-cal',
        title: 'Afficher le calendrier NoteFlow',
        subtitle: 'Visualisation temporelle',
        type: 'command',
        action: () => {
          setActiveTab('calendar');
          onClose();
        },
        icon: Calendar
      }
    ];

    if (!term) return staticCommands;

    const matchedNotes = notes
      .filter(n => n.folder !== 'trash')
      .filter(n =>
        n.title.toLowerCase().includes(term) ||
        n.content.toLowerCase().includes(term) ||
        n.tags.some(t => t.toLowerCase().includes(term))
      )
      .slice(0, 5)
      .map(note => ({
        id: note.id,
        title: note.title,
        subtitle: `Dossier: ${note.folder.toUpperCase()} • Tags: #${note.tags.join(', #')}`,
        type: 'note',
        action: () => {
          setActiveNoteId(note.id);
          setActiveTab('notes');
          onClose();
        },
        icon: FileText
      }));

    return [...matchedNotes, ...staticCommands];
  }, [query, notes]);

  // Keyboard navigation up, down, enter
  useEffect(() => {
    if (!isOpen) return;

    const handleNav = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % searchResults.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + searchResults.length) % searchResults.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (searchResults[selectedIndex]) {
          searchResults[selectedIndex].action();
        }
      }
    };

    window.addEventListener('keydown', handleNav);
    return () => window.removeEventListener('keydown', handleNav);
  }, [isOpen, searchResults, selectedIndex]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-gray-950/85 backdrop-blur-md transition-all">
      {/* Outer Click Closer */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />

      {/* Main Command Modal Card */}
      <div className="w-full max-w-xl rounded-2xl border border-gray-900 bg-gray-950 shadow-2xl shadow-black/80 overflow-hidden flex flex-col relative">
        {/* Subtle internal purple lighting element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Input area */}
        <div className="relative border-b border-gray-900 p-4">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Rechercher une note ou saisir un raccourci..."
            className="w-full text-sm pl-11 pr-12 py-2 bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none"
          />
          <Search className="absolute left-5 top-6 w-4 h-4 text-violet-400" />
          <button
            onClick={onClose}
            className="absolute right-5 top-5 p-1 rounded hover:bg-gray-900 text-gray-500 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List Section */}
        <div className="max-h-80 overflow-y-auto p-2">
          {searchResults.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="w-8 h-8 text-gray-800 mx-auto" />
              <p className="text-xs text-gray-500 mt-2">Aucun résultat ne correspond à "{query}"</p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-gray-500 font-mono">
                {query ? 'Résultats correspondants' : 'Suggestions de navigation'}
              </p>

              {searchResults.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const IconComp = item.icon;

                return (
                  <div
                    key={item.id}
                    onClick={item.action}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition ${
                      isSelected
                        ? 'bg-violet-950/15 border border-violet-500/30'
                        : 'border border-transparent hover:bg-gray-900/30'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 truncate">
                      <div className={`p-2 rounded-lg ${
                        isSelected ? 'bg-violet-600/10 text-violet-400' : 'bg-gray-900 text-gray-500'
                      }`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div className="text-left font-sans text-xs shrink-1 truncate">
                        <p className={`font-semibold ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                          {item.title}
                        </p>
                        <span className="text-[10px] text-gray-500 truncate block mt-0.5 max-w-sm md:max-w-md">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>

                    {/* Return feedback indicator for keyboard control transparency */}
                    {isSelected && (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-violet-400/80 mr-1.5 shrink-0">
                        <span>Entrée</span>
                        <CornerDownLeft className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Command Menu Footer */}
        <div className="p-3 bg-gray-950/80 border-t border-gray-900 flex items-center justify-between text-[10px] font-mono text-gray-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="border border-gray-800 bg-gray-900 px-1 rounded">↑↓</span> Sélectionner
            </span>
            <span className="flex items-center gap-1">
              <span className="border border-gray-800 bg-gray-900 px-1 rounded">Entrée</span> Valider
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Command className="w-3 h-3" />
            <span>Esc pour quitter</span>
          </div>
        </div>
      </div>
    </div>
  );
}
