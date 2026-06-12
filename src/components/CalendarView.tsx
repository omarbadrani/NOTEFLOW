import { useState, useMemo } from 'react';
import { Note } from '../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Eye, Sparkles, FolderDot } from 'lucide-react';

interface CalendarViewProps {
  notes: Note[];
  setActiveTab: (tab: 'notes' | 'tasks' | 'calendar' | 'settings') => void;
  setActiveNoteId: (id: string) => void;
}

export default function CalendarView({ notes, setActiveTab, setActiveNoteId }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(() => new Date().getDate());

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Month labels in French
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  // Calculate days list
  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate();
  }, [currentYear, currentMonth]);

  const firstDayIndex = useMemo(() => {
    // Get the day of week index for first day of month (convert Sunday 0 to day 7 indexed starting Monday)
    const day = new Date(currentYear, currentMonth, 1).getDay();
    return day === 0 ? 6 : day - 1;
  }, [currentYear, currentMonth]);

  const monthNotes = useMemo(() => {
    return notes.filter(note => {
      if (note.folder === 'trash') return false;
      const date = new Date(note.updatedAt);
      return date.getFullYear() === currentYear && date.getMonth() === currentMonth;
    });
  }, [notes, currentYear, currentMonth]);

  // Find if a specific day has notes
  const getNotesForDay = (day: number) => {
    return monthNotes.filter(note => {
      const noteDate = new Date(note.updatedAt);
      return noteDate.getDate() === day;
    });
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    setSelectedDay(null);
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDay(null);
  };

  // Notes updated on the highlighted day
  const highlightedNotes = useMemo(() => {
    if (selectedDay === null) return [];
    return getNotesForDay(selectedDay);
  }, [selectedDay, monthNotes]);

  const handleNavigateToNote = (noteId: string) => {
    setActiveNoteId(noteId);
    setActiveTab('notes');
  };

  return (
    <div className="flex-1 bg-gray-950 p-8 overflow-y-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-violet-600/10 border border-violet-500/20">
          <CalendarIcon className="w-6 h-6 text-violet-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight font-display">
            Planificateur NoteFlow
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Explorez chronologiquement vos notes d'après les dates de modification
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Calendar Grid Container (Col span 7) */}
        <div className="lg:col-span-7 p-6 rounded-xl border border-gray-900 bg-gray-900/10 space-y-6">
          {/* Month selector toolbar */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white font-display flex items-center gap-2">
              {monthNames[currentMonth]} {currentYear}
            </h2>
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-1 px-2 text-gray-500 hover:text-white rounded bg-gray-900 border border-gray-900 hover:border-gray-800 transition"
                title="Mois précédent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1 px-2 text-gray-500 hover:text-white rounded bg-gray-900 border border-gray-900 hover:border-gray-800 transition"
                title="Mois suivant"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday headers layout */}
          <div className="grid grid-cols-7 gap-1 text-center border-b border-gray-900 pb-2">
            {weekDays.map(d => (
              <span key={d} className="text-[10px] font-mono tracking-wider font-bold text-gray-500 uppercase">
                {d}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Empty slots for offset padding */}
            {Array.from({ length: firstDayIndex }).map((_, idx) => (
              <div key={`offset-${idx}`} className="h-10 rounded-lg bg-transparent" />
            ))}

            {/* Actual Month Days */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const isSelected = day === selectedDay;
              const hasTodayNotes = getNotesForDay(day).length > 0;
              const dayNotesCount = getNotesForDay(day).length;

              // Check if current calendar day matches active real-time calendar date
              const realToday = new Date();
              const isRealToday = realToday.getDate() === day && realToday.getMonth() === currentMonth && realToday.getFullYear() === currentYear;

              return (
                <button
                  key={`day-${day}`}
                  onClick={() => setSelectedDay(day)}
                  className={`h-11 rounded-lg flex flex-col items-center justify-around p-1 text-xs relative transition duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-violet-600 text-white font-semibold'
                      : isRealToday
                      ? 'bg-violet-950/15 border border-violet-500/30 text-violet-300'
                      : 'bg-gray-900/20 text-gray-400 hover:text-white hover:bg-gray-900/40 border border-gray-900/10'
                  }`}
                >
                  <span>{day}</span>

                  {/* Pulsing indicator if day has structured notes */}
                  {hasTodayNotes && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-violet-400'
                      }`}
                      title={`${dayNotesCount} documents(s)`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Info Notes list (Col span 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 px-5 rounded-xl bg-gray-900/15 border border-gray-900/70 text-left">
            <h3 className="text-sm font-semibold text-gray-200 font-display flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-violet-400" />
              <span>Notes du {selectedDay ? `${selectedDay} ${monthNames[currentMonth]}` : 'Sélectionnez un jour'}</span>
            </h3>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">
              {selectedDay ? `${highlightedNotes.length} note(s) modifiée(s) ce jour` : ''}
            </p>
          </div>

          <div className="space-y-3">
            {selectedDay === null ? (
              <p className="text-xs text-gray-600 text-center py-6">Veuillez sélectionner un jour sur le calendrier pour visualiser les travaux.</p>
            ) : highlightedNotes.length === 0 ? (
              <div className="text-center p-8 border border-dashed border-gray-900 rounded-xl space-y-1">
                <FolderDot className="w-5 h-5 text-gray-800 mx-auto" />
                <p className="text-xs text-gray-600">Aucun historique d'édition enregistré pour ce jour.</p>
              </div>
            ) : (
              highlightedNotes.map(n => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-xl border border-gray-900 bg-gray-950/40 hover:border-gray-800 flex items-center justify-between group transition duration-150"
                >
                  <div className="truncate text-left font-sans text-xs">
                    <p className="text-gray-200 font-semibold truncate pr-4">{n.title}</p>
                    <span className="text-[10px] text-gray-500 mt-1 block font-mono">
                      Statut: <span className="text-violet-400">{n.status}</span>
                    </span>
                  </div>

                  <button
                    onClick={() => handleNavigateToNote(n.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-gray-900 bg-gray-900/20 hover:bg-violet-600/15 hover:border-violet-500/40 opacity-0 group-hover:opacity-100 transition-all text-[10px] text-gray-400 hover:text-violet-300 flex items-center gap-1.5"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Ouvrir</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
