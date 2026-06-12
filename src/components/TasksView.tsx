import React, { useState, useMemo } from 'react';
import { Note, TaskItem } from '../types';
import { CheckSquare, ListTodo, Plus, Info, CheckCircle2, Circle, Eye, Sparkles } from 'lucide-react';

interface TasksViewProps {
  notes: Note[];
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  setActiveTab: (tab: 'notes' | 'tasks' | 'calendar' | 'settings') => void;
  setActiveNoteId: (id: string) => void;
}

export default function TasksView({ notes, onUpdateNote, setActiveTab, setActiveNoteId }: TasksViewProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [quickTaskText, setQuickTaskText] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(notes[0]?.id || '');

  // Extract all tasks with their parent note references
  const allTasks = useMemo(() => {
    return notes
      .filter(n => n.folder !== 'trash')
      .flatMap(n =>
        n.tasks.map(t => ({
          ...t,
          parentNoteId: n.id,
          parentNoteTitle: n.title
        }))
      );
  }, [notes]);

  // Calculations
  const stats = useMemo(() => {
    const total = allTasks.length;
    const completed = allTasks.filter(t => t.isCompleted).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percentage };
  }, [allTasks]);

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return allTasks.filter(t => {
      if (filter === 'active') return !t.isCompleted;
      if (filter === 'completed') return t.isCompleted;
      return true;
    });
  }, [allTasks, filter]);

  const handleToggleTask = (noteId: string, taskId: string, isCompleted: boolean) => {
    const targetNote = notes.find(n => n.id === noteId);
    if (!targetNote) return;

    const updatedTasks = targetNote.tasks.map(t =>
      t.id === taskId ? { ...t, isCompleted: !isCompleted } : t
    );
    onUpdateNote(noteId, { tasks: updatedTasks });
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskText.trim()) return;

    const targetNote = notes.find(n => n.id === selectedNoteId);
    if (!targetNote) return;

    const newTask: TaskItem = {
      id: 'task-' + Date.now(),
      text: quickTaskText.trim(),
      isCompleted: false
    };

    onUpdateNote(selectedNoteId, {
      tasks: [...targetNote.tasks, newTask]
    });
    setQuickTaskText('');
  };

  const handleNavigateToNote = (noteId: string) => {
    setActiveNoteId(noteId);
    setActiveTab('notes');
  };

  return (
    <div className="flex-1 bg-gray-950 p-8 overflow-y-auto space-y-6">
      {/* Visual Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-violet-600/10 border border-violet-500/20">
          <ListTodo className="w-6 h-6 text-violet-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight font-display">
            NoteFlow Tâches
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Optimisation du workflow à travers l'agrégation de vos checklists
          </p>
        </div>
      </div>

      {/* Progress metrics widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-gray-900/30 border border-gray-900 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-bold font-mono">Toutes les tâches</span>
            <div className="text-2xl font-bold text-white font-display mt-0.5">{stats.total}</div>
          </div>
          <CheckSquare className="w-8 h-8 text-violet-500/10" />
        </div>

        <div className="p-4 rounded-xl bg-gray-900/30 border border-gray-900 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-bold font-mono">Terminées</span>
            <div className="text-2xl font-bold text-emerald-400 font-display mt-0.5">{stats.completed}</div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500/10" />
        </div>

        {/* Progression Rate */}
        <div className="p-4 rounded-xl bg-gray-900/30 border border-gray-900 flex flex-col justify-center space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-gray-500 uppercase font-bold font-mono">Taux de réalisation</span>
            <span className="text-xs font-bold text-violet-300 font-mono">{stats.percentage}%</span>
          </div>
          <div className="h-2 w-full bg-gray-950 rounded-full overflow-hidden border border-gray-900">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Add Global Task Panel */}
      <form onSubmit={handleQuickAdd} className="p-4 rounded-xl bg-gray-900/15 border border-gray-900/60 max-w-2xl flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <input
            type="text"
            required
            value={quickTaskText}
            onChange={(e) => setQuickTaskText(e.target.value)}
            placeholder="Planifier une nouvelle tâche..."
            className="w-full text-xs p-2.5 px-3.5 rounded-lg bg-gray-950 border border-gray-900 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-violet-500 transition"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={selectedNoteId}
            onChange={(e) => setSelectedNoteId(e.target.value)}
            className="text-xs px-2.5 rounded-lg bg-gray-950 border border-gray-900 text-gray-400 focus:outline-none focus:border-violet-500 transition max-w-44 truncate"
          >
            {notes.filter(n => n.folder !== 'trash').map(n => (
              <option key={n.id} value={n.id}>
                {n.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium rounded-lg transition flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter</span>
          </button>
        </div>
      </form>

      {/* Checklist Tasks Results List */}
      <div className="space-y-4 max-w-4xl">
        {/* Filters */}
        <div className="flex bg-gray-900/40 p-0.5 rounded-lg border border-gray-900 max-w-md">
          {(['all', 'active', 'completed'] as const).map(tabKey => (
            <button
              key={tabKey}
              onClick={() => setFilter(tabKey)}
              className={`flex-1 text-center py-1.5 text-xs font-medium rounded transition ${
                filter === tabKey
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tabKey === 'all' ? 'Toutes' : tabKey === 'active' ? 'À faire' : 'Terminées'}
            </button>
          ))}
        </div>

        {/* Main List */}
        {filteredTasks.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-gray-900 rounded-xl space-y-2">
            <CheckSquare className="w-8 h-8 text-gray-800 mx-auto" />
            <p className="text-xs text-gray-500">Aucune tâche ne correspond à la recherche.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map(task => (
              <div
                key={task.id}
                className="p-3 px-4 border border-gray-900 hover:border-gray-800/80 rounded-xl bg-gray-950/40 flex items-center justify-between group transition duration-150"
              >
                <div className="flex items-center gap-3.5 truncate">
                  <button
                    onClick={() => handleToggleTask(task.parentNoteId, task.id, task.isCompleted)}
                    className="p-1 rounded text-gray-500 hover:text-white transition cursor-pointer shrink-0"
                  >
                    {task.isCompleted ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-violet-500 fill-violet-500/10" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-gray-700 hover:text-violet-400" />
                    )}
                  </button>
                  <div className="text-left font-sans text-xs">
                    <p className={`text-gray-200 truncate pr-4 ${task.isCompleted ? 'line-through text-gray-500' : ''}`}>
                      {task.text}
                    </p>
                    <span className="text-[10px] text-gray-500 mt-1 block">
                      Note parente : <strong className="text-violet-400/80 font-medium">{task.parentNoteTitle}</strong>
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleNavigateToNote(task.parentNoteId)}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-900 bg-gray-900/20 hover:bg-violet-600/15 hover:border-violet-500/40 opacity-0 group-hover:opacity-100 transition-all text-[10px] text-gray-400 hover:text-violet-300 flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" />
                  <span>Ouvrir la note</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
