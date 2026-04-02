import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TOTAL_DAYS, getTodayDayNumber, FULL_DAY_NAMES, getDayCompletionPercent, STUDY_GOALS } from '../lib/types';
import { ProgressBar } from '../components/ProgressBar';

export function DaySelector() {
  const { state, currentDayNumber, setCurrentDayNumber, getDayData, todayDayNumber } = useApp();
  const [viewMonth, setViewMonth] = useState<number>(() => {
    return Math.ceil(todayDayNumber / 30);
  });

  const totalMonths = Math.ceil(TOTAL_DAYS / 30);
  const monthStart = (viewMonth - 1) * 30 + 1;
  const monthEnd = Math.min(viewMonth * 30, TOTAL_DAYS);

  const handleSelect = (day: number) => {
    setCurrentDayNumber(day);
  };

  const getDayColor = (dayNum: number) => {
    const isFuture = dayNum > todayDayNumber;
    if (isFuture) return 'bg-white/5 text-white/30 cursor-not-allowed';
    const day = state.days[dayNum];
    if (!day) return 'bg-white/8 text-white/60 hover:bg-white/15 cursor-pointer';
    const pct = getDayCompletionPercent(day);
    if (pct >= 80) return 'bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30 cursor-pointer';
    if (pct >= 50) return 'bg-orange-500/20 text-orange-300 hover:bg-orange-500/30 cursor-pointer';
    if (pct > 0) return 'bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer';
    return 'bg-red-900/20 text-red-400/70 hover:bg-red-900/30 cursor-pointer';
  };

  const dayInMonth = Array.from({ length: monthEnd - monthStart + 1 }, (_, i) => monthStart + i);

  const selectedDay = getDayData(currentDayNumber);
  const selectedDate = new Date(selectedDay.date + 'T00:00:00');
  const selectedDayName = FULL_DAY_NAMES[selectedDate.getDay()];
  const pct = getDayCompletionPercent(selectedDay);

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-8">
      <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
        Day Selector
      </h2>

      {/* Month Navigator */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setViewMonth(m => Math.max(1, m - 1))}
            disabled={viewMonth === 1}
            className="p-2 rounded-xl hover:bg-white/10 disabled:opacity-30 transition-all"
            data-testid="prev-month"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="text-center">
            <p className="font-bold text-white">Month {viewMonth} of 3</p>
            <p className="text-xs text-muted-foreground">Days {monthStart}–{monthEnd}</p>
          </div>
          <button
            onClick={() => setViewMonth(m => Math.min(totalMonths, m + 1))}
            disabled={viewMonth === totalMonths}
            className="p-2 rounded-xl hover:bg-white/10 disabled:opacity-30 transition-all"
            data-testid="next-month"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
          {dayInMonth.map(dayNum => {
            const isSelected = dayNum === currentDayNumber;
            const isToday = dayNum === todayDayNumber;
            const isFuture = dayNum > todayDayNumber;

            return (
              <button
                key={dayNum}
                onClick={() => !isFuture && handleSelect(dayNum)}
                className={`
                  relative flex flex-col items-center justify-center p-2 rounded-xl text-xs font-semibold
                  transition-all duration-150
                  ${getDayColor(dayNum)}
                  ${isSelected ? '!ring-2 !ring-yellow-400 !bg-yellow-500/20 !text-yellow-300 scale-105' : ''}
                  ${isToday && !isSelected ? 'ring-1 ring-yellow-500/50' : ''}
                `}
                data-testid={`day-btn-${dayNum}`}
              >
                {isToday && !isSelected && (
                  <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                )}
                <span>{dayNum}</span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-3 mt-4 flex-wrap">
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-yellow-500/20" /><span className="text-xs text-muted-foreground">&ge;80%</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-orange-500/20" /><span className="text-xs text-muted-foreground">50-79%</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-red-900/20" /><span className="text-xs text-muted-foreground">Started</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-white/5" /><span className="text-xs text-muted-foreground">Future</span></div>
        </div>
      </div>

      {/* Quick Jump */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
          <Calendar size={16} className="text-yellow-500" />
          Quick Jump
        </h3>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentDayNumber(Math.max(1, currentDayNumber - 1))}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium transition-all"
            data-testid="prev-day"
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <div className="flex-1 text-center">
            <span className="text-sm text-muted-foreground">Day </span>
            <input
              type="number"
              min={1}
              max={TOTAL_DAYS}
              value={currentDayNumber}
              onChange={e => {
                const val = parseInt(e.target.value);
                if (!isNaN(val) && val >= 1 && val <= TOTAL_DAYS) {
                  setCurrentDayNumber(val);
                }
              }}
              className="w-16 bg-white/10 border border-white/20 rounded-lg px-2 py-1.5 text-sm text-white text-center focus:outline-none focus:border-yellow-500/60"
              data-testid="day-input"
            />
            <span className="text-sm text-muted-foreground"> / {TOTAL_DAYS}</span>
          </div>
          <button
            onClick={() => setCurrentDayNumber(Math.min(TOTAL_DAYS, currentDayNumber + 1))}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium transition-all"
            data-testid="next-day"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
        <button
          onClick={() => setCurrentDayNumber(todayDayNumber)}
          className="mt-3 w-full py-2 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 text-sm font-medium transition-all border border-yellow-500/20"
          data-testid="goto-today"
        >
          Go to Today (Day {todayDayNumber})
        </button>
      </div>

      {/* Selected Day Preview */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          Day {currentDayNumber} Preview
          {currentDayNumber === todayDayNumber && (
            <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Today</span>
          )}
        </h3>
        <div className="flex items-center gap-4 mb-4">
          <div>
            <p className="text-sm text-muted-foreground">{selectedDayName}</p>
            <p className="text-lg font-bold text-white">
              {new Date(selectedDay.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </p>
            <p className={`text-xs mt-1 ${selectedDay.isWorkDay ? 'text-yellow-400' : 'text-blue-400'}`}>
              {selectedDay.isWorkDay ? 'Work Day' : 'Sunday Routine'}
            </p>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Completion</span>
              <span className="text-white font-medium">{pct}%</span>
            </div>
            <ProgressBar value={pct} size="md" />
          </div>
        </div>

        {selectedDay.isWorkDay && state.days[currentDayNumber] && (
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'DILR', val: selectedDay.studyDILR.actualHours, goal: STUDY_GOALS.DILR },
              { label: 'Quants', val: selectedDay.studyQuants.actualHours, goal: STUDY_GOALS.Quants },
              { label: 'VARC', val: selectedDay.studyVARC.actualHours, goal: STUDY_GOALS.VARC },
            ].map(s => (
              <div key={s.label} className="rounded-xl bg-white/5 p-3">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-sm font-bold mt-1 ${s.val >= s.goal ? 'text-yellow-400' : 'text-white'}`}>
                  {s.val.toFixed(1)}h
                </p>
                <p className="text-xs text-muted-foreground">/ {s.goal}h</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
