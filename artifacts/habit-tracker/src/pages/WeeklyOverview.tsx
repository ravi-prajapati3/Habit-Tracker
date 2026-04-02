import { useMemo } from 'react';
import { CheckCircle2, XCircle, Minus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAY_NAMES, STUDY_GOALS, getTodayDayNumber, TOTAL_DAYS } from '../lib/types';
import { ProgressBar } from '../components/ProgressBar';

interface WeekInfo {
  weekNumber: number;
  days: Array<{
    dayNum: number;
    dayName: string;
    date: string;
    isSunday: boolean;
    isFuture: boolean;
    isToday: boolean;
    completion: number;
    studyDILR: number;
    studyQuants: number;
    studyVARC: number;
    workout: boolean;
    learningAI: boolean;
    readingBook: boolean;
    youtubeVideo: boolean;
    writingScript: boolean;
    recording: boolean;
  }>;
}

export function WeeklyOverview() {
  const { state, setCurrentDayNumber, currentDayNumber } = useApp();
  const todayDayNum = getTodayDayNumber(state.startDate);

  const weeks = useMemo<WeekInfo[]>(() => {
    const result: WeekInfo[] = [];
    let weekNum = 1;

    for (let startDay = 1; startDay <= TOTAL_DAYS; startDay += 7) {
      const week: WeekInfo = { weekNumber: weekNum++, days: [] };

      for (let d = startDay; d < startDay + 7 && d <= TOTAL_DAYS; d++) {
        const day = state.days[d];
        const dateStr = day?.date || (() => {
          const start = new Date(state.startDate);
          start.setDate(start.getDate() + d - 1);
          return start.toISOString().split('T')[0];
        })();
        const dateObj = new Date(dateStr + 'T00:00:00');
        const dayOfWeek = dateObj.getDay();
        const isSunday = dayOfWeek === 0;
        const isFuture = d > todayDayNum;
        const isToday = d === todayDayNum;

        let completion = 0;
        if (day) {
          if (day.isWorkDay) {
            let c = 0;
            if (day.studyDILR.actualHours >= STUDY_GOALS.DILR) c++;
            if (day.studyQuants.actualHours >= STUDY_GOALS.Quants) c++;
            if (day.studyVARC.actualHours >= STUDY_GOALS.VARC) c++;
            if (day.workout.completed) c++;
            if (day.learningAI.completed) c++;
            if (day.readingBook.completed) c++;
            if (day.youtubeVideo.completed) c++;
            completion = Math.round((c / 7) * 100);
          } else {
            let c = 0;
            if (day.writingYoutubeScript.completed) c++;
            if (day.recordingVideo.completed) c++;
            if (day.readingBook.completed) c++;
            if (day.studyQuants.actualHours > 0) c++;
            completion = Math.round((c / 4) * 100);
          }
        }

        week.days.push({
          dayNum: d,
          dayName: DAY_NAMES[dayOfWeek],
          date: dateStr,
          isSunday,
          isFuture,
          isToday,
          completion,
          studyDILR: day?.studyDILR.actualHours || 0,
          studyQuants: day?.studyQuants.actualHours || 0,
          studyVARC: day?.studyVARC.actualHours || 0,
          workout: day?.workout.completed || false,
          learningAI: day?.learningAI.completed || false,
          readingBook: day?.readingBook.completed || false,
          youtubeVideo: day?.youtubeVideo.completed || false,
          writingScript: day?.writingYoutubeScript?.completed || false,
          recording: day?.recordingVideo?.completed || false,
        });
      }
      result.push(week);
    }
    return result;
  }, [state, todayDayNum]);

  const currentWeekIndex = useMemo(() => {
    return Math.max(0, weeks.findIndex(w => w.days.some(d => d.dayNum === todayDayNum)));
  }, [weeks, todayDayNum]);

  const displayWeek = weeks[currentWeekIndex] || weeks[0];

  const StatusIcon = ({ val, isFuture }: { val: boolean; isFuture: boolean }) => {
    if (isFuture) return <Minus size={14} className="text-white/20" />;
    if (val) return <CheckCircle2 size={14} className="text-yellow-400" />;
    return <XCircle size={14} className="text-red-400/70" />;
  };

  const StudyStatus = ({ val, goal, isFuture }: { val: number; goal: number; isFuture: boolean }) => {
    if (isFuture) return <span className="text-xs text-white/20">-</span>;
    if (val >= goal) return <span className="text-xs text-yellow-400 font-medium">{val.toFixed(1)}h</span>;
    if (val > 0) return <span className="text-xs text-orange-400">{val.toFixed(1)}h</span>;
    return <XCircle size={14} className="text-red-400/70" />;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
          Weekly Overview
        </h2>
        <span className="text-sm text-muted-foreground">Week {currentWeekIndex + 1} of {weeks.length}</span>
      </div>

      {/* Week Selector */}
      <div className="flex gap-2 flex-wrap">
        {weeks.map((w, i) => {
          const hasData = w.days.some(d => state.days[d.dayNum]);
          return (
            <button
              key={w.weekNumber}
              onClick={() => {
                const firstDay = w.days.find(d => !d.isFuture) || w.days[0];
                setCurrentDayNumber(firstDay.dayNum);
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                i === currentWeekIndex
                  ? 'bg-yellow-500 text-black'
                  : hasData
                  ? 'bg-white/10 text-white hover:bg-white/15'
                  : 'bg-white/5 text-muted-foreground hover:bg-white/10'
              }`}
              data-testid={`week-btn-${w.weekNumber}`}
            >
              Wk {w.weekNumber}
            </button>
          );
        })}
      </div>

      {/* Current Week Grid */}
      {displayWeek && (
        <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/10 bg-yellow-500/5">
            <h3 className="font-bold text-yellow-400">Week {displayWeek.weekNumber} — Days {displayWeek.days[0]?.dayNum}–{displayWeek.days[displayWeek.days.length - 1]?.dayNum}</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Habit</th>
                  {displayWeek.days.map(d => (
                    <th
                      key={d.dayNum}
                      className="p-3 text-center cursor-pointer"
                      onClick={() => setCurrentDayNumber(d.dayNum)}
                    >
                      <div className={`text-xs font-semibold ${d.isSunday ? 'text-blue-400' : 'text-muted-foreground'} uppercase`}>{d.dayName}</div>
                      <div className={`text-sm font-bold mt-0.5 ${
                        d.isToday ? 'text-yellow-400' :
                        d.dayNum === currentDayNumber ? 'text-yellow-300' :
                        d.isFuture ? 'text-white/30' : 'text-white'
                      }`}>
                        {d.dayNum}
                      </div>
                      {d.isToday && <div className="w-1 h-1 bg-yellow-400 rounded-full mx-auto mt-0.5" />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Completion row */}
                <tr className="border-b border-white/5 bg-yellow-500/5">
                  <td className="p-3 text-xs font-semibold text-yellow-400">Overall %</td>
                  {displayWeek.days.map(d => (
                    <td key={d.dayNum} className="p-3 text-center">
                      {d.isFuture ? (
                        <span className="text-xs text-white/20">-</span>
                      ) : (
                        <div>
                          <span className={`text-sm font-bold ${d.completion >= 80 ? 'text-yellow-400' : d.completion >= 50 ? 'text-orange-400' : 'text-red-400'}`}>
                            {d.completion}%
                          </span>
                          <ProgressBar value={d.completion} size="sm" className="mt-1" />
                        </div>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Study rows - only for work days */}
                {[
                  { label: 'DILR', key: 'studyDILR' as const, goal: STUDY_GOALS.DILR },
                  { label: 'Quants', key: 'studyQuants' as const, goal: STUDY_GOALS.Quants },
                  { label: 'VARC', key: 'studyVARC' as const, goal: STUDY_GOALS.VARC },
                ].map(({ label, key, goal }) => (
                  <tr key={label} className="border-b border-white/5">
                    <td className="p-3 text-xs text-white/70 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                      {label}
                    </td>
                    {displayWeek.days.map(d => (
                      <td key={d.dayNum} className="p-3 text-center">
                        {d.isSunday && key !== 'studyQuants' ? (
                          <span className="text-xs text-white/20">—</span>
                        ) : (
                          <StudyStatus val={d[key]} goal={d.isSunday ? 1 : goal} isFuture={d.isFuture} />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}

                {/* Habit rows */}
                {[
                  { label: 'Workout', key: 'workout' as const },
                  { label: 'Learning AI', key: 'learningAI' as const },
                  { label: 'Reading', key: 'readingBook' as const },
                  { label: 'YT Video', key: 'youtubeVideo' as const },
                ].map(({ label, key }) => (
                  <tr key={label} className="border-b border-white/5">
                    <td className="p-3 text-xs text-white/70">{label}</td>
                    {displayWeek.days.map(d => (
                      <td key={d.dayNum} className="p-3 text-center">
                        {d.isSunday && (key === 'workout' || key === 'learningAI' || key === 'youtubeVideo') ? (
                          <span className="text-xs text-white/20">—</span>
                        ) : (
                          <StatusIcon val={d[key]} isFuture={d.isFuture} />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}

                {/* Sunday rows */}
                {[
                  { label: 'YT Script', key: 'writingScript' as const },
                  { label: 'Recording', key: 'recording' as const },
                ].map(({ label, key }) => (
                  <tr key={label} className="border-b border-white/5">
                    <td className="p-3 text-xs text-blue-300/70">{label}</td>
                    {displayWeek.days.map(d => (
                      <td key={d.dayNum} className="p-3 text-center">
                        {!d.isSunday ? (
                          <span className="text-xs text-white/20">—</span>
                        ) : (
                          <StatusIcon val={d[key]} isFuture={d.isFuture} />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Weeks Summary */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="font-bold text-white mb-4">90-Day Progress Map</h3>
        <div className="grid grid-cols-13 gap-1">
          {Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1).map(dayNum => {
            const day = state.days[dayNum];
            const isFuture = dayNum > todayDayNum;
            const isToday = dayNum === todayDayNum;
            const completion = day ? (() => {
              if (day.isWorkDay) {
                let c = 0;
                if (day.studyDILR.actualHours >= STUDY_GOALS.DILR) c++;
                if (day.studyQuants.actualHours >= STUDY_GOALS.Quants) c++;
                if (day.studyVARC.actualHours >= STUDY_GOALS.VARC) c++;
                if (day.workout.completed) c++;
                if (day.learningAI.completed) c++;
                if (day.readingBook.completed) c++;
                if (day.youtubeVideo.completed) c++;
                return (c / 7) * 100;
              } else {
                let c = 0;
                if (day.writingYoutubeScript.completed) c++;
                if (day.recordingVideo.completed) c++;
                if (day.readingBook.completed) c++;
                if (day.studyQuants.actualHours > 0) c++;
                return (c / 4) * 100;
              }
            })() : 0;

            const color = isFuture
              ? 'bg-white/5'
              : completion >= 80
              ? 'bg-yellow-500'
              : completion >= 50
              ? 'bg-yellow-500/50'
              : completion > 0
              ? 'bg-orange-600/50'
              : 'bg-red-900/40';

            return (
              <button
                key={dayNum}
                onClick={() => setCurrentDayNumber(dayNum)}
                title={`Day ${dayNum} — ${completion.toFixed(0)}%`}
                className={`w-6 h-6 rounded transition-all hover:scale-110 ${color} ${isToday ? 'ring-2 ring-yellow-400' : ''} ${dayNum === currentDayNumber ? 'ring-2 ring-white/50' : ''}`}
                data-testid={`day-dot-${dayNum}`}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-yellow-500" /><span className="text-xs text-muted-foreground">&ge;80% done</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-yellow-500/50" /><span className="text-xs text-muted-foreground">50-79%</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-orange-600/50" /><span className="text-xs text-muted-foreground">1-49%</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-red-900/40" /><span className="text-xs text-muted-foreground">Missed</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-white/5" /><span className="text-xs text-muted-foreground">Future</span></div>
        </div>
      </div>
    </div>
  );
}
