import { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { HabitEntry } from '../lib/types';

interface HabitItemProps {
  label: string;
  icon?: string;
  entry: HabitEntry;
  onChange: (entry: HabitEntry) => void;
  subtitle?: string;
  testId?: string;
}

export function HabitItem({ label, icon, entry, onChange, subtitle, testId }: HabitItemProps) {
  const [showNotes, setShowNotes] = useState(false);

  const handleToggle = () => {
    onChange({ ...entry, completed: !entry.completed });
  };

  return (
    <div
      className={`rounded-xl p-4 border transition-all duration-200 habit-card ${
        entry.completed
          ? 'border-yellow-500/40 bg-yellow-500/5'
          : 'border-white/10 bg-white/5'
      }`}
      data-testid={testId || `habit-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggle}
          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
            entry.completed
              ? 'bg-yellow-500 border-yellow-500'
              : 'border-white/30 hover:border-yellow-500/60'
          }`}
          data-testid={`checkbox-${testId || label.toLowerCase().replace(/\s+/g, '-')}`}
        >
          {entry.completed && <Check size={14} className="text-black" strokeWidth={3} />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {icon && <span className="text-base">{icon}</span>}
            <span className={`font-medium text-sm ${entry.completed ? 'line-through text-muted-foreground' : 'text-white'}`}>
              {label}
            </span>
          </div>
          {subtitle && (
            <span className="text-xs text-muted-foreground">{subtitle}</span>
          )}
        </div>

        <button
          onClick={() => setShowNotes(!showNotes)}
          className="text-xs text-muted-foreground hover:text-white transition-colors p-1 rounded hover:bg-white/10"
          data-testid={`notes-toggle-${testId || label.toLowerCase().replace(/\s+/g, '-')}`}
        >
          {showNotes ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {showNotes && (
        <textarea
          value={entry.notes}
          onChange={e => onChange({ ...entry, notes: e.target.value })}
          placeholder={`Notes for ${label}...`}
          rows={2}
          className="mt-3 w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-muted-foreground focus:outline-none focus:border-yellow-500/60 resize-none transition-all"
          data-testid={`notes-input-${testId || label.toLowerCase().replace(/\s+/g, '-')}`}
        />
      )}
    </div>
  );
}
