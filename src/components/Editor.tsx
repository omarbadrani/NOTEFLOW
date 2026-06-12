import React, { useState, useRef, useEffect } from 'react';
import { Note, TaskItem } from '../types';
import {
  Star,
  Share2,
  Trash2,
  Heading1,
  Heading2,
  Heading3,
  Bold,
  Italic,
  Underline,
  Plus,
  CheckSquare,
  List,
  ListOrdered,
  Type,
  RefreshCw,
  ChevronLeft,
  Command,
  Maximize2,
  Minimize2,
  Sparkles,
  CheckCheck,
  X,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EditorProps {
  note: Note;
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
  onBack?: () => void;
  onOpenSearch?: () => void;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
}

// Seamless Markdown-to-HTML parser to load legacy markdown content gracefully in WYSIWYG
function convertMarkdownToHtml(md: string): string {
  if (!md) return '';
  // Check if it already has rich HTML elements
  if (/<[a-z][\s\S]*>/i.test(md)) {
    return md;
  }

  return md.split('\n').map(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ')) {
      return `<h1>${trimmed.substring(2)}</h1>`;
    }
    if (trimmed.startsWith('## ')) {
      return `<h2>${trimmed.substring(3)}</h2>`;
    }
    if (trimmed.startsWith('### ')) {
      return `<h3>${trimmed.substring(4)}</h3>`;
    }
    if (trimmed.startsWith('> ')) {
      return `<blockquote>${trimmed.substring(2)}</blockquote>`;
    }
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      return `<ul><li>${trimmed.substring(2)}</li></ul>`;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const body = trimmed.replace(/^\d+\.\s+/, '');
      return `<ol><li>${body}</li></ol>`;
    }
    if (trimmed === '---') {
      return '<hr/>';
    }

    let parsedLine = trimmed;
    parsedLine = parsedLine.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    parsedLine = parsedLine.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    parsedLine = parsedLine.replace(/`([^`]+)`/g, '<code>$1</code>');

    return parsedLine ? `<p>${parsedLine}</p>` : '<p><br></p>';
  }).join('');
}

export default function Editor({ 
  note, 
  onUpdateNote, 
  onDeleteNote, 
  onBack, 
  onOpenSearch,
  isFocusMode = false,
  onToggleFocusMode
}: EditorProps) {
  const [newTagVal, setNewTagVal] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  // FontSize / FontFamily state configuration using local persistence
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>(() => {
    const saved = localStorage.getItem('noteflow_editor_font_size');
    return (saved as 'sm' | 'base' | 'lg' | 'xl') || 'base';
  });

  const [fontFamily, setFontFamily] = useState<'sans' | 'serif' | 'mono'>(() => {
    const saved = localStorage.getItem('noteflow_editor_font_family');
    return (saved as 'sans' | 'serif' | 'mono') || 'sans';
  });

  // Save font customizer preferences locally
  useEffect(() => {
    localStorage.setItem('noteflow_editor_font_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('noteflow_editor_font_family', fontFamily);
  }, [fontFamily]);

  // AI Spellcheck / Grammar check States
  const [spellCheckActive, setSpellCheckActive] = useState(false);
  const [isCheckingSpell, setIsCheckingSpell] = useState(false);
  const [corrections, setCorrections] = useState<{ original: string; corrected: string; explanation: string }[] | null>(null);
  const [correctedHtml, setCorrectedHtml] = useState('');
  const [spellCheckError, setSpellCheckError] = useState<string | null>(null);

  // Reset spellcheck when switching notes
  useEffect(() => {
    setSpellCheckActive(false);
    setIsCheckingSpell(false);
    setCorrections(null);
    setCorrectedHtml('');
    setSpellCheckError(null);
  }, [note.id]);

  const runSpellCheck = async () => {
    if (!editorRef.current) return;
    setSpellCheckActive(true);
    setIsCheckingSpell(true);
    setSpellCheckError(null);
    setCorrections(null);
    setCorrectedHtml('');

    try {
      const response = await fetch('/api/gemini/spellcheck', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: editorRef.current.innerHTML }),
      });

      if (!response.ok) {
        throw new Error("L'analyse orthographique a échoué. Veuillez réessayer.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setCorrections(data.corrections || []);
      setCorrectedHtml(data.correctedHtml || '');
    } catch (err: any) {
      console.error(err);
      setSpellCheckError(err.message || "Une erreur est survenue lors de la correction.");
    } finally {
      setIsCheckingSpell(false);
    }
  };

  const applySingleCorrection = (original: string, corrected: string) => {
    if (editorRef.current) {
      const currentHtml = editorRef.current.innerHTML;
      
      // Safe find & replace (we try to avoid replacing tags or other properties by replacing first occurrence)
      // Since innerHTML can contain HTML characters, replacement may affect tags, but since we receive exact matches, we can do list replacement
      // If we find the original keyword inside text nodes, we can replace it. A direct replace is a practical and robust fallback:
      const nextHtml = currentHtml.replace(original, corrected);
      editorRef.current.innerHTML = nextHtml;
      onUpdateNote(note.id, { content: nextHtml });

      // Remove this correction from current active corrections
      setCorrections(prev => prev ? prev.filter(c => c.original !== original) : null);
    }
  };

  const applyAllCorrections = () => {
    if (editorRef.current && correctedHtml) {
      editorRef.current.innerHTML = correctedHtml;
      onUpdateNote(note.id, { content: correctedHtml });
      setCorrections([]);
      setSpellCheckActive(false);
    }
  };

  // Synchronize Note Content to visual editable view with cursor safety
  useEffect(() => {
    if (editorRef.current) {
      const rawContent = note.content || '';
      const formattedHtml = convertMarkdownToHtml(rawContent);
      if (editorRef.current.innerHTML !== formattedHtml) {
        editorRef.current.innerHTML = formattedHtml;
      }
    }
  }, [note.id]);

  // Escape shortcut key listener to exit Focus Mode gracefully
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFocusMode && onToggleFocusMode) {
        onToggleFocusMode();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isFocusMode, onToggleFocusMode]);

  // Command executor for standard WYSIWYG commands
  const executeCommand = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onUpdateNote(note.id, { content: editorRef.current.innerHTML });
    }
  };

  // Typing change listener
  const handleInput = () => {
    if (editorRef.current) {
      onUpdateNote(note.id, { content: editorRef.current.innerHTML });
    }
  };

  // Keyboard shortcut events for enhanced typography typing
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Tab space layout matching
    if (e.key === 'Tab') {
      e.preventDefault();
      executeCommand('insertHTML', '&nbsp;&nbsp;&nbsp;&nbsp;');
    }

    // Capture Enter key presses inside headers to automatically reset the style of the newly created block
    if (e.key === 'Enter') {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        let parent: Node | null = range.startContainer;
        while (parent && parent !== editorRef.current) {
          if (parent.nodeName === 'H1' || parent.nodeName === 'H2' || parent.nodeName === 'H3') {
            const isAtEnd = range.startOffset === (range.startContainer.textContent || '').length;
            if (isAtEnd || (parent.textContent || '').trim() === '') {
              // Wait one tick for the browser to create the sibling block
              setTimeout(() => {
                const subSel = window.getSelection();
                if (subSel && subSel.rangeCount > 0) {
                  const subRange = subSel.getRangeAt(0);
                  let activeNode: HTMLElement | null = subRange.startContainer as HTMLElement;
                  if (activeNode && activeNode.nodeType === Node.TEXT_NODE) {
                    activeNode = activeNode.parentElement;
                  }
                  
                  if (activeNode && (activeNode.nodeName === 'H1' || activeNode.nodeName === 'H2' || activeNode.nodeName === 'H3')) {
                    document.execCommand('formatBlock', false, '<p>');
                    if (editorRef.current) {
                      onUpdateNote(note.id, { content: editorRef.current.innerHTML });
                    }
                  }
                }
              }, 15);
            }
            break;
          }
          parent = parent.parentNode;
        }
      }
    }
  };

  // Tag helper controls
  const removeTag = (tagIdx: number) => {
    const updatedTags = note.tags.filter((_, idx) => idx !== tagIdx);
    onUpdateNote(note.id, { tags: updatedTags });
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagVal.trim() !== '') {
      const cleanTag = newTagVal.trim().replace(/[#,]/g, '');
      if (!note.tags.includes(cleanTag)) {
        onUpdateNote(note.id, { tags: [...note.tags, cleanTag] });
      }
      setNewTagVal('');
      setIsAddingTag(false);
    }
  };

  // Share Notes clipboard action
  const runShare = () => {
    setShareSuccess(true);
    navigator.clipboard.writeText(`${window.location.href}/notes/${note.id}`);
    setTimeout(() => setShareSuccess(false), 2000);
  };

  // Checklist helper controls inside note views
  const handleAddTask = () => {
    const newTask: TaskItem = {
      id: 'task-' + Date.now(),
      text: 'Nouvelle sous-tâche',
      isCompleted: false
    };
    onUpdateNote(note.id, { tasks: [...note.tasks, newTask] });
  };

  const toggleTaskLocal = (taskId: string) => {
    const updatedTasks = note.tasks.map(t =>
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
    );
    onUpdateNote(note.id, { tasks: updatedTasks });
  };

  const editTaskLabel = (taskId: string, text: string) => {
    const updatedTasks = note.tasks.map(t =>
      t.id === taskId ? { ...t, text } : t
    );
    onUpdateNote(note.id, { tasks: updatedTasks });
  };

  const removeTaskLocal = (taskId: string) => {
    const updatedTasks = note.tasks.filter(t => t.id !== taskId);
    onUpdateNote(note.id, { tasks: updatedTasks });
  };

  // Custom dynamically matching tailwind styling categories
  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm': return 'text-xs md:text-sm';
      case 'lg': return 'text-base md:text-lg';
      case 'xl': return 'text-lg md:text-xl';
      default: return 'text-sm md:text-base';
    }
  };

  const getFontFamilyClass = () => {
    switch (fontFamily) {
      case 'serif': return 'font-serif';
      case 'mono': return 'font-mono';
      default: return 'font-sans';
    }
  };

  return (
    <div className="flex-1 bg-gray-950 flex flex-col overflow-hidden relative">
      <div className="absolute top-0 left-12 right-12 h-[1px] bg-gradient-to-r from-transparent via-violet-500/15 to-transparent pointer-events-none" />

      {/* Editor Main Header Actions */}
      <div className="h-14 px-4 sm:px-6 border-b border-gray-900 bg-gray-950/20 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="lg:hidden p-1.5 -ml-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-950 transition cursor-pointer"
              title="Retour à la liste"
            >
              <ChevronLeft className="w-5 h-5 text-violet-400" />
            </button>
          )}
          <div className="w-2.5 h-2.5 rounded-full bg-violet-500 shadow-md shadow-violet-500/30 animate-pulse" />
          <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">
            Modifié il y a {Math.floor((Date.now() - note.updatedAt) / 60000) || 0} min — {note.folder}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenSearch && (
            <button
              onClick={onOpenSearch}
              className="p-1.5 rounded-lg border border-transparent text-gray-400 hover:text-white hover:bg-gray-900/40 transition cursor-pointer"
              title="Recherche globale (⌘K)"
            >
              <Command className="w-4 h-4 text-violet-400" />
            </button>
          )}

          {/* Focus Mode action */}
          {onToggleFocusMode && (
            <button
              onClick={onToggleFocusMode}
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                isFocusMode
                  ? 'text-violet-400 bg-violet-500/10 border-violet-500/30 shadow-lg shadow-violet-500/5'
                  : 'text-gray-500 border-transparent hover:text-gray-300 hover:bg-gray-900/40'
              }`}
              title={isFocusMode ? "Désactiver le Mode Focus (Menu complet)" : "Activer le Mode Focus (Sans distraction)"}
            >
              {isFocusMode ? <Minimize2 className="w-4 h-4 text-violet-400 animate-pulse" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}

          {/* Favorite action */}
          <button
            onClick={() => onUpdateNote(note.id, { isFavorite: !note.isFavorite })}
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              note.isFavorite
                ? 'text-amber-400 bg-amber-400/5 border-amber-400/20'
                : 'text-gray-500 border-transparent hover:text-gray-300 hover:bg-gray-900/40'
            }`}
            title="Ajouter aux favoris"
          >
            <Star className={`w-4 h-4 ${note.isFavorite ? 'fill-amber-400/20' : ''}`} />
          </button>

          {/* Spellcheck action */}
          <button
            onClick={() => {
              if (spellCheckActive) {
                setSpellCheckActive(false);
              } else {
                runSpellCheck();
              }
            }}
            className={`p-1.5 rounded-lg border flex items-center gap-1.5 text-xs font-mono transition cursor-pointer select-none ${
              spellCheckActive
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 shadow-md'
                : 'border-transparent text-gray-400 hover:text-white hover:bg-gray-900/40'
            }`}
            title="Activer le correcteur d'orthographe et de grammaire (AI)"
          >
            <Sparkles className={`w-3.5 h-3.5 text-indigo-400 ${isCheckingSpell ? 'animate-pulse' : ''}`} />
            <span>{isCheckingSpell ? 'Vérification...' : 'Corriger (AI)'}</span>
          </button>

          {/* Share note action */}
          <button
            onClick={runShare}
            className={`p-1.5 rounded-lg border flex items-center gap-1.5 text-xs font-mono transition cursor-pointer select-none ${
              shareSuccess ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'border-gray-900 bg-gray-900/30 text-gray-450 hover:text-white'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{shareSuccess ? 'Lien copié !' : 'Partager'}</span>
          </button>

          {/* Archive / Trash management */}
          {note.folder !== 'trash' ? (
            <button
              onClick={() => onUpdateNote(note.id, { folder: 'trash' })}
              className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition cursor-pointer"
              title="Supprimer la note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex gap-1.5 select-none">
              <button
                onClick={() => onUpdateNote(note.id, { folder: 'work' })}
                className="text-[11px] px-2.5 py-1 bg-violet-600/15 text-violet-400 rounded-md hover:bg-violet-600 hover:text-white border border-violet-500/20 transition font-bold"
              >
                Restaurer
              </button>
              <button
                onClick={() => onDeleteNote(note.id)}
                className="p-1 px-1.5 text-red-500 hover:text-white bg-red-500/10 hover:bg-red-650 rounded transition cursor-pointer"
                title="Supprimer définitivement"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Editor Main Content Area (Full container with optional slide-out Side Panel) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-4xl mx-auto w-full space-y-6">
          {/* Core Title */}
        <div className="space-y-3">
          <input
            type="text"
            value={note.title}
            onChange={(e) => onUpdateNote(note.id, { title: e.target.value })}
            placeholder="Titre de votre note..."
            className="w-full text-3xl font-bold text-white tracking-tight focus:outline-none bg-transparent font-display placeholder-gray-700"
          />

          {/* Inline tags box */}
          <div className="flex items-center flex-wrap gap-1.5 py-1">
            {note.tags.map((tag, idx) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-violet-500/10 text-violet-350 border border-violet-500/15"
              >
                #{tag}
                <button
                  onClick={() => removeTag(idx)}
                  className="w-3 h-3 rounded-full inline-flex items-center justify-center hover:bg-violet-500/30 text-violet-400 hover:text-white transition cursor-pointer text-[8px] font-sans"
                >
                  ×
                </button>
              </span>
            ))}

            {isAddingTag ? (
              <input
                type="text"
                value={newTagVal}
                onChange={(e) => setNewTagVal(e.target.value)}
                onKeyDown={handleAddTag}
                onBlur={() => setIsAddingTag(false)}
                placeholder="Nouveau tag..."
                className="text-[10px] w-20 bg-gray-901 border border-violet-500/30 rounded-full px-2 py-0.5 text-violet-300 focus:outline-none focus:border-violet-500"
                autoFocus
              />
            ) : (
              <button
                onClick={() => setIsAddingTag(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-900/60 text-gray-500 hover:text-white hover:bg-gray-800 text-[10px] font-mono border border-gray-900 transition cursor-pointer"
              >
                <Plus className="w-2.5 h-2.5" />
                <span>Tag</span>
              </button>
            )}
          </div>
        </div>

        {/* CLAIRE & SIMPLE VISUAL FORMATTING TOOLBAR */}
        <div className="p-2 sm:p-2.5 rounded-xl bg-gray-900/40 border border-gray-900/80 flex flex-col gap-2.5 backdrop-blur-md sticky top-0 z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Main Rich text controllers */}
            <div className="flex items-center flex-wrap gap-1 select-none">
              {/* Headings */}
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('formatBlock', '<h1>'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition text-xs font-bold cursor-pointer"
                title="Grand Titre (H1)"
              >
                <Heading1 className="w-4 h-4 text-violet-400" />
              </button>
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('formatBlock', '<h2>'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition text-xs font-bold cursor-pointer"
                title="Titre Moyen (H2)"
              >
                <Heading2 className="w-4 h-4 text-violet-400" />
              </button>
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('formatBlock', '<h3>'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition text-xs font-bold cursor-pointer"
                title="Petit Titre (H3)"
              >
                <Heading3 className="w-4 h-4 text-violet-400" />
              </button>

              <div className="w-[1px] h-4 bg-gray-850 mx-1 shrink-0" />

              {/* Bold (Gras) / Italic / Underline */}
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('bold'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition cursor-pointer hover:scale-105 active:scale-95"
                title="Formater en Gras"
              >
                <Bold className="w-4 h-4 text-emerald-400 font-extrabold" />
              </button>
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('italic'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition cursor-pointer hover:scale-105 active:scale-95"
                title="Formater en Italique"
              >
                <Italic className="w-4 h-4 text-emerald-400" />
              </button>
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('underline'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition cursor-pointer hover:scale-105 active:scale-95"
                title="Souligner"
              >
                <Underline className="w-4 h-4 text-emerald-400" />
              </button>

              <div className="w-[1px] h-4 bg-gray-850 mx-1 shrink-0" />

              {/* Bullet / Ordered Bullet list items */}
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('insertUnorderedList'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition cursor-pointer"
                title="Liste Ordinaire"
              >
                <List className="w-4 h-4 text-sky-400" />
              </button>
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('insertOrderedList'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition cursor-pointer"
                title="Liste Numérotée"
              >
                <ListOrdered className="w-4 h-4 text-sky-400" />
              </button>

              <div className="w-[1px] h-4 bg-gray-850 mx-1 shrink-0" />

              {/* Standard text reset helper block */}
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('formatBlock', '<p>'); }}
                className="p-1.5 rounded hover:bg-gray-800 text-gray-450 hover:text-white transition cursor-pointer"
                title="Texte simple normal"
              >
                <Type className="w-4 h-4" />
              </button>
              <button
                onMouseDown={(e) => { e.preventDefault(); executeCommand('removeFormat'); }}
                className="p-1 px-2 rounded hover:bg-gray-800 text-[10px] font-semibold text-gray-500 hover:text-red-400 transition cursor-pointer"
                title="Supprimer la mise en forme"
              >
                Normaliser
              </button>
            </div>

            {/* Editing state description indicator */}
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/15 flex items-center gap-1 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Visuel Saisie Actif</span>
            </div>
          </div>

          {/* ADVANCED RE-SIZING & POLICE CONFIGURATION */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-gray-900/40 text-[11px] text-gray-400 select-none">
            <div className="flex items-center gap-2">
              <span className="font-mono text-gray-500 font-semibold text-[10px]">TAILLE SÉLECTION :</span>
              <div className="flex items-center bg-gray-950 p-0.5 rounded-md border border-gray-900">
                {(['sm', 'base', 'lg', 'xl'] as const).map((sz) => {
                  const label = sz === 'sm' ? 'Petit' : sz === 'base' ? 'Normal' : sz === 'lg' ? 'Grand' : 'Titre';
                  const isActive = fontSize === sz;
                  return (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition cursor-pointer ${
                        isActive ? 'bg-violet-600/20 text-violet-300 border border-violet-500/20 shadow-sm font-bold' : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-gray-500 font-semibold text-[10px]">POLICE / STYLE :</span>
              <div className="flex items-center bg-gray-950 p-0.5 rounded-md border border-gray-900">
                {(['sans', 'serif', 'mono'] as const).map((pol) => {
                  const label = pol === 'sans' ? 'Sans-Sérif' : pol === 'serif' ? 'Sérif' : 'Monospace';
                  const isActive = fontFamily === pol;
                  return (
                    <button
                      key={pol}
                      onClick={() => setFontFamily(pol)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition cursor-pointer ${
                        isActive ? 'bg-violet-600/20 text-violet-300 border border-violet-500/20 shadow-sm font-bold' : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* COMPREHENSIVE PURE VISUAL EDITING WORKSPACE CANVAS */}
        <div className="min-h-[350px] relative">
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            className={`wysiwyg-editor focus:outline-none min-h-[380px] outline-none ${getFontSizeClass()} ${getFontFamilyClass()} text-gray-300 leading-relaxed pb-12`}
            placeholder="Écrivez directement vos notes ici sous forme visuelle... Sélectionnez du texte et cliquez sur Gras (G), Italique (I), ou Souligné (S) pour formater en temps réel et appliquez des tailles de polices élégantes."
            style={{
              fontStyle: fontFamily === 'serif' ? 'serif' : undefined
            }}
          />
        </div>

        {/* SUBTASKS INTERACTIVE CHECKLIST VIEW */}
        <div className="mt-8 pt-6 border-t border-gray-900/60">
          <div className="flex items-center justify-between mb-4 select-none">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-violet-400" />
              <span>Sous-tâches Checklist ({note.tasks.filter(t => t.isCompleted).length}/{note.tasks.length})</span>
            </h4>
            <button
              onClick={handleAddTask}
              className="text-[10px] text-violet-300 hover:text-white bg-violet-600/15 hover:bg-violet-600 border border-violet-500/20 px-2.5 py-1 rounded-lg transition flex items-center gap-1 font-bold cursor-pointer"
            >
              <Plus className="w-2.5 h-2.5" />
              <span>Ajouter une sous-tâche</span>
            </button>
          </div>

          {note.tasks.length === 0 ? (
            <p className="text-xs text-gray-500 italic pl-1 select-none">Aucune sous-tâche pour cette note. Créez-en une pour structurer vos idées.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {note.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-2.5 border border-gray-900 rounded-xl bg-gray-900/10 group transition hover:border-gray-800"
                >
                  <input
                    type="checkbox"
                    checked={task.isCompleted}
                    onChange={() => toggleTaskLocal(task.id)}
                    className="w-4 h-4 rounded border-gray-700 bg-gray-950 focus:ring-violet-500 focus:ring-offset-gray-950 text-violet-600 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={task.text}
                    onChange={(e) => editTaskLabel(task.id, e.target.value)}
                    className={`flex-1 text-xs bg-transparent focus:outline-none focus:border-b focus:border-violet-500/30 text-gray-200 ${
                      task.isCompleted ? 'line-through text-gray-500' : ''
                    }`}
                  />
                  <button
                    onClick={() => removeTaskLocal(task.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition cursor-pointer font-bold text-xs"
                    title="Supprimer la tâche"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        </div> {/* Close max-w-4xl wrapper */}
      </div> {/* Close Editor Body */}

      {/* Interactive Spellchecker AI Sidebar Panel */}
      <AnimatePresence>
        {spellCheckActive && (
          <motion.div
            initial={{ opacity: 0, x: 280 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 280 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-96 border-l border-gray-900 bg-gray-950/95 flex flex-col overflow-hidden h-full shadow-2xl relative shrink-0 z-20"
          >
            {/* Header of Sidebar */}
            <div className="h-14 px-4 border-b border-gray-900 flex items-center justify-between bg-gray-950/40 select-none">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-gray-200 font-mono">
                  Correcteur AI
                </span>
              </div>
              <button
                onClick={() => setSpellCheckActive(false)}
                className="p-1 rounded hover:bg-gray-900 text-gray-500 hover:text-gray-300 transition cursor-pointer"
                title="Fermer le correcteur"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content of Sidebar */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isCheckingSpell ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4 animate-fade-in">
                  <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-gray-250">Analyse en cours...</p>
                    <p className="text-[11px] text-gray-400 leading-normal max-w-[220px]">
                      Gemini vérifie l'orthographe, les accords et la syntaxe de votre note.
                    </p>
                  </div>
                </div>
              ) : spellCheckError ? (
                <div className="p-4 rounded-xl border border-red-500/10 bg-red-500/5 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
                  <p className="text-xs text-red-350 font-medium">{spellCheckError}</p>
                  <button
                    onClick={runSpellCheck}
                    className="text-xs px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition font-semibold cursor-pointer"
                  >
                    Réessayer
                  </button>
                </div>
              ) : corrections && corrections.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <CheckCheck className="w-8 h-8 text-emerald-400 bg-emerald-500/10 p-2 rounded-full border border-emerald-500/25" />
                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-gray-200">Zéro faute !</p>
                    <p className="text-[11px] text-gray-400 max-w-[220px] leading-normal">
                      Aucune erreur d'orthographe ou de grammaire n'a été détectée par l'intelligence artificielle.
                    </p>
                  </div>
                </div>
              ) : corrections && corrections.length > 0 ? (
                <div className="space-y-4">
                  <div className="bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-xl flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-indigo-300">
                        {corrections.length} correction{corrections.length > 1 ? 's' : ''} disponible{corrections.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <button
                      onClick={applyAllCorrections}
                      className="w-full text-xs py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition shadow-md shadow-indigo-650/10 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Appliquer toutes les corrections
                    </button>
                  </div>

                  <div className="space-y-3">
                    {corrections.map((corr, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-gray-900 border border-gray-801 rounded-xl space-y-2.5 transition hover:border-gray-700"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">
                            {corr.explanation || "CORRECTION AI"}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs line-through text-red-400 bg-red-500/5 px-1.5 py-0.5 rounded border border-red-500/10 font-medium">
                              {corr.original}
                            </span>
                            <span className="text-xs text-gray-500">→</span>
                            <span className="text-xs text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/15 font-bold">
                              {corr.corrected}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => applySingleCorrection(corr.original, corr.corrected)}
                          className="w-full text-[10px] uppercase tracking-wider font-mono font-bold py-1.5 bg-gray-950 hover:bg-gray-800 text-indigo-300 border border-gray-800 hover:border-gray-700 rounded-md transition cursor-pointer"
                        >
                          Appliquer cette correction
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div> {/* Close Editor Main Content Area */}
  </div>
  );
}
