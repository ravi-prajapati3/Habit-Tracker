import { useState } from 'react';
import { Clock, ChevronDown, ChevronUp } from 'lucide-react';
import type { StudyEntry } from '../lib/types';
import { ProgressBar } from './ProgressBar';

interface StudyCardProps {
  subject: string;
  goalHours: number;
  entry: StudyEntry;
  onChange: (entry: StudyEntry) => void;
  priority?: 'high' | 'normal';
}

export function StudyCard({ subject, goalHours, entry, onChange, priority = 'high' }: StudyCardProps) {
  const [showNotes, setShowNotes] = useState(false);
  const pct = Math.min(100, (entry.actualHours / goalHours) * 100);
  const isCompleted = entry.actualHours >= goalHours;

  const handleHoursChange = (val: string) => {
    const num = parseFloat(val) || 0;
    onChange({ ...entry, actualHours: Math.max(0, num) });
  };

  const handleNotesChange = (val: string) => {
    onChange({ ...entry, notes: val });
  };

  return (
    <div
      className={`rounded-xl p-4 border transition-all duration-200 habit-card ${
        isCompleted
          ? 'border-yellow-500/40 bg-yellow-500/5 gold-glow'
          : 'border-white/10 bg-white/5'
      }`}
      data-testid={`study-card-${subject.toLowerCase()}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {priority === 'high' && (
            <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
          )}
          <span className="font-semibold text-white">{subject}</span>
          {isCompleted && (
            <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full font-medium">
              Done
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Clock size={13} className="text-yellow-500" />
          <span>Goal: {goalHours}hr</span>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1">
          <ProgressBar
            value={entry.actualHours}
            max={goalHours}
            color={isCompleted ? 'gold' : 'blue'}
            size="md"
          />
        </div>
        <span className={`text-sm font-semibold min-w-[80px] text-right ${isCompleted ? 'text-yellow-400' : 'text-white'}`}>
          {entry.actualHours.toFixed(1)} / {goalHours}hr
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 flex-1">
          <label className="text-xs text-muted-foreground whitespace-nowrap">Actual time:</label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="12"
            value={entry.actualHours || ''}
            onChange={e => handleHoursChange(e.target.value)}
            placeholder="0.0"
            className="w-20 bg-white/10 border border-white/20 rounded-lg px-2 py-1.5 text-sm text-white text-center focus:outline-none focus:border-yellow-500/60 focus:ring-1 focus:ring-yellow-500/30 transition-all"
            data-testid={`input-hours-${subject.toLowerCase()}`}
          />
          <span className="text-xs text-muted-foreground">hrs</span>
        </div>
        <button
          onClick={() => setShowNotes(!showNotes)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-white transition-colors px-2 py-1 rounded-lg hover:bg-white/10"
          data-testid={`toggle-notes-${subject.toLowerCase()}`}
        >
          Notes {showNotes ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>

      {showNotes && (
        <textarea
          value={entry.notes}
          onChange={e => handleNotesChange(e.target.value)}
          placeholder={`Notes for ${subject}...`}
          rows={2}
          className="mt-2 w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-muted-foreground focus:outline-none focus:border-yellow-500/60 resize-none transition-all"
          data-testid={`notes-${subject.toLowerCase()}`}
        />
      )}
    </div>
  );
}
