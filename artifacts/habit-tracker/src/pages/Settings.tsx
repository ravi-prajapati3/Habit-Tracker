import { useState } from 'react';
import { AlertTriangle, Calendar, RotateCcw, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TOTAL_DAYS } from '../lib/types';

export function Settings() {
  const { state, setStartDate, resetData } = useApp();
  const [newStartDate, setNewStartDate] = useState(state.startDate);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleDateChange = () => {
    if (newStartDate && newStartDate !== state.startDate) {
      setStartDate(newStartDate);
    }
  };

  const endDate = (() => {
    const start = new Date(state.startDate);
    start.setDate(start.getDate() + TOTAL_DAYS - 1);
    return start.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  })();

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-8">
      <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
        Settings
      </h2>

      {/* Info */}
      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 flex gap-3">
        <Info size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-300/80">
          <p className="font-medium text-blue-300 mb-1">About Habit Tracker</p>
          <p>All data is stored locally in your browser. No login required. Track habits for 90 days with CAT study tracking, streaks, and performance analytics.</p>
        </div>
      </div>

      {/* Start Date */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-bold text-white mb-3 flex items-center gap-2">
          <Calendar size={16} className="text-yellow-500" />
          90-Day Challenge Dates
        </h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Start Date</label>
            <div className="flex gap-2">
              <input
                type="date"
                value={newStartDate}
                onChange={e => setNewStartDate(e.target.value)}
                className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-500/60 transition-all"
                data-testid="input-start-date"
              />
              <button
                onClick={handleDateChange}
                disabled={newStartDate === state.startDate}
                className="px-4 py-2.5 rounded-xl bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 text-sm font-medium transition-all disabled:opacity-40 border border-yellow-500/20"
                data-testid="btn-update-date"
              >
                Update
              </button>
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="flex-1 rounded-xl bg-white/5 p-3">
              <p className="text-xs text-muted-foreground">Start</p>
              <p className="font-semibold text-white mt-1">
                {new Date(state.startDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <div className="flex-1 rounded-xl bg-white/5 p-3">
              <p className="text-xs text-muted-foreground">End</p>
              <p className="font-semibold text-white mt-1">{endDate}</p>
            </div>
          </div>
        </div>
        {newStartDate !== state.startDate && (
          <p className="text-xs text-orange-400 mt-2 flex items-center gap-1">
            <AlertTriangle size={12} />
            Changing start date will clear all saved progress
          </p>
        )}
      </div>

      {/* Study Goals Info */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-bold text-white mb-3">Daily Study Goals</h3>
        <div className="space-y-2">
          {[
            { subject: 'DILR', goal: 1.5, weekly: 9 },
            { subject: 'Quants', goal: 2.0, weekly: 12 },
            { subject: 'VARC', goal: 1.5, weekly: 9 },
          ].map(s => (
            <div key={s.subject} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
              <span className="text-sm text-white font-medium">{s.subject}</span>
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span>Daily: <span className="text-yellow-400 font-semibold">{s.goal}hr</span></span>
                <span>Weekly: <span className="text-yellow-400 font-semibold">{s.weekly}hr</span></span>
                <span>90-day: <span className="text-yellow-400 font-semibold">{s.weekly * Math.floor(90/7)}hr</span></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
        <h3 className="font-bold text-red-400 mb-3 flex items-center gap-2">
          <AlertTriangle size={16} />
          Danger Zone
        </h3>
        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium transition-all border border-red-500/20"
            data-testid="btn-reset"
          >
            <RotateCcw size={15} />
            Reset All Progress
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-red-300">Are you sure? This will delete ALL your habit data and reset to Day 1. This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  resetData();
                  setShowResetConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-all"
                data-testid="btn-confirm-reset"
              >
                Yes, Reset Everything
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-all"
                data-testid="btn-cancel-reset"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
