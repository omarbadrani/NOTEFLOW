import React, { useState } from 'react';
import { Note, NoteFolder, NoteStatus, AttachmentItem } from '../types';
import {
  Calendar,
  Clock,
  FolderOpen,
  FileText,
  Activity,
  Award,
  Paperclip,
  Plus,
  Trash2,
  FileMinus,
  Sparkles,
  RefreshCw,
  Info
} from 'lucide-react';

interface MetaPanelProps {
  note: Note;
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
}

export default function MetaPanel({ note, onUpdateNote }: MetaPanelProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'activity'>('info');

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleFolderChange = (folder: NoteFolder) => {
    onUpdateNote(note.id, { folder });
  };

  const handleStatusChange = (status: NoteStatus) => {
    onUpdateNote(note.id, { status });
  };

  const handleAddAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const newAttachment: AttachmentItem = {
        id: 'attach-' + Date.now(),
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        type: file.type
      };
      onUpdateNote(note.id, { attachments: [...note.attachments, newAttachment] });
    }
  };

  const handleRemoveAttachment = (id: string) => {
    const updated = note.attachments.filter(a => a.id !== id);
    onUpdateNote(note.id, { attachments: updated });
  };

  return (
    <aside className="w-72 border-l border-gray-900 bg-gray-950/80 flex flex-col justify-start overflow-hidden backdrop-blur-xl shrink-0">
      {/* Tab Selectors header */}
      <div className="h-14 px-4 border-b border-gray-900 flex items-center justify-around bg-gray-950/40">
        <button
          onClick={() => setActiveTab('info')}
          className={`flex items-center gap-1.5 pb-2 pt-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition ${
            activeTab === 'info'
              ? 'text-violet-400 border-violet-500'
              : 'text-gray-500 border-transparent hover:text-gray-300'
          }`}
        >
          <Info className="w-3.5 h-3.5" />
          <span>Info</span>
        </button>
        <button
          onClick={() => setActiveTab('activity')}
          className={`flex items-center gap-1.5 pb-2 pt-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition ${
            activeTab === 'activity'
              ? 'text-violet-400 border-violet-500'
              : 'text-gray-500 border-transparent hover:text-gray-300'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Activité</span>
        </button>
      </div>

      {/* Main Panel views scrollbox */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {activeTab === 'info' ? (
          <>
            {/* Created / Updated Info rows */}
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 font-mono flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-600" />
                  Créé le
                </span>
                <p className="text-xs text-gray-300 font-medium pl-5">
                  {formatDate(note.createdAt)}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 font-mono flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gray-600" />
                  Mis à jour
                </span>
                <p className="text-xs text-gray-300 font-medium pl-5">
                  {formatDate(note.updatedAt)}
                </p>
              </div>
            </div>

            {/* Folder Reassignment */}
            <div className="space-y-2 pt-4 border-t border-gray-900">
              <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-violet-400" />
                Dossier parent
              </span>
              <div className="relative">
                <select
                  value={note.folder}
                  onChange={(e) => handleFolderChange(e.target.value as NoteFolder)}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-gray-900 border border-gray-900 text-gray-200 focus:outline-none focus:border-violet-500 transition cursor-pointer"
                >
                  <option value="work">Travail 💼</option>
                  <option value="projects">Projets 💻</option>
                  <option value="personal">Personnel 🏠</option>
                  <option value="ideas">idées & Vœux 💡</option>
                  <option value="archive">Archive 💾</option>
                  <option value="trash">Corbeille 🗑️</option>
                </select>
              </div>
            </div>

            {/* Note Status tracker */}
            <div className="space-y-2 pt-4 border-t border-gray-900">
              <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-blue-400" />
                Statut
              </span>

              <div className="grid grid-cols-2 gap-1.5">
                {(['Backlog', 'In Progress', 'Completed', 'To Review'] as NoteStatus[]).map((statusVal) => {
                  const isSelected = note.status === statusVal;

                  const colorMap: Record<NoteStatus, string> = {
                    Backlog: 'border-yellow-500/20 text-yellow-400 bg-yellow-500/5',
                    'In Progress': 'border-blue-500/20 text-blue-400 bg-blue-500/5',
                    Completed: 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5',
                    'To Review': 'border-purple-500/20 text-purple-400 bg-purple-500/5'
                  };

                  return (
                    <button
                      key={statusVal}
                      onClick={() => handleStatusChange(statusVal)}
                      className={`text-[10px] p-2 py-1.5 rounded-md border text-center transition font-medium cursor-pointer ${
                        isSelected
                          ? colorMap[statusVal] + ' border-current shadow-md shadow-violet-500/5'
                          : 'border-gray-900 text-gray-500 hover:text-gray-300 hover:bg-gray-900/50'
                      }`}
                    >
                      {statusVal === 'In Progress' ? 'En Cours ⚡' : statusVal === 'To Review' ? 'À Valider' : statusVal === 'Completed' ? 'Terminé ✓' : 'En Attente'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Attachments Section with upload simulation */}
            <div className="space-y-3 pt-4 border-t border-gray-900">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-emerald-400" />
                  Pièces Jointes
                </span>
                <label className="text-[10px] text-violet-400 hover:text-white transition flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3 h-3" />
                  <span>Joindre</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleAddAttachment}
                  />
                </label>
              </div>

              {note.attachments.length === 0 ? (
                <div className="text-center p-4 border border-dashed border-gray-900 rounded-lg">
                  <p className="text-[11px] text-gray-600">Aucune pièce jointe</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {note.attachments.map((attach) => (
                    <div
                      key={attach.id}
                      className="p-2 border border-gray-900 rounded-lg bg-gray-900/10 flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className="h-7 w-7 rounded bg-violet-600/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                          <FileText className="w-3.5 h-3.5 text-violet-400" />
                        </div>
                        <div className="truncate text-left">
                          <p className="text-[11px] font-medium text-gray-200 truncate w-36">
                            {attach.name}
                          </p>
                          <span className="text-[9px] text-gray-500 font-mono block">
                            {attach.size}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveAttachment(attach.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition cursor-pointer"
                        title="Détacher le fichier"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          /* Activity/Timeline View mockup */
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 font-mono">
                Historique d'édition
              </span>
            </div>

            <div className="relative border-l border-gray-900 pl-4 space-y-5">
              {/* Event 1 */}
              <div className="relative">
                <div className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full bg-violet-600 border-2 border-gray-950" />
                <span className="text-[10px] text-gray-500 font-mono block">Il y a quelques minutes</span>
                <p className="text-xs text-gray-300">
                  <strong className="text-white font-medium">Alex Morgan</strong> a enregistré les modifications.
                </p>
              </div>

              {/* Event 2 */}
              <div className="relative">
                <div className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full bg-violet-600/30 border-2 border-violet-500/40" />
                <span className="text-[10px] text-gray-500 font-mono block">Il y a une heure</span>
                <p className="text-xs text-gray-400 font-sans">
                  NoteFlow AI Core a effectué une classification automatique sur le tag <code className="text-violet-400 text-[10px]">#Design</code>.
                </p>
              </div>

              {/* Event 3 */}
              <div className="relative">
                <div className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full bg-gray-800 border-2 border-gray-950" />
                <span className="text-[10px] text-gray-500 font-mono block">Hier</span>
                <p className="text-xs text-gray-400">
                  <strong className="text-white font-medium">Alex Morgan</strong> a ajouté la pièce jointe <code className="text-[10px] text-emerald-400 font-mono">dashboard.png</code>
                </p>
              </div>

              {/* Event 4 */}
              <div className="relative">
                <div className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full bg-gray-900 border-2 border-gray-950" />
                <span className="text-[10px] text-gray-500 font-mono block">Création</span>
                <p className="text-xs text-gray-400">
                  Note rédigée pour la première fois.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
