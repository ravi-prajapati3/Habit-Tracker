import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useApp } from '../context/AppContext';
import { STUDY_GOALS, getTodayDayNumber, TOTAL_DAYS } from '../lib/types';
import { ProgressBar, CircularProgress } from '../components/ProgressBar';

interface SubjectStats {
  totalGoal: number;
  totalActual: number;
  weeklyGoal: number;
  weeklyActual: number;
  completionPct: number;
  weeklyPct: number;
}

export function StudyDashboard() {
  const { state } = useApp();
  const todayDayNum = getTodayDayNumber(state.startDate);

  const daysPassed = Math.min(todayDayNum, TOTAL_DAYS);

  // Count work days passed (Mon-Sat)
  const workDaysPassed = useMemo(() => {
    let count = 0;
    for (let d = 1; d <= daysPassed; d++) {
      const day = state.days[d];
      if (day?.isWorkDay) count++;
      else {
        // compute from date
        const start = new Date(state.startDate);
        start.setDate(start.getDate() + d - 1);
        if (start.getDay() !== 0) count++;
      }
    }
    return count;
  }, [state, daysPassed]);

  // Current week days
  const currentWeekStart = Math.max(1, daysPassed - ((todayDayNum - 1) % 7));
  const currentWeekDays = useMemo(() => {
    const days = [];
    for (let d = currentWeekStart; d <= Math.min(currentWeekStart + 6, TOTAL_DAYS); d++) {
      const day = state.days[d];
      if (day?.isWorkDay) days.push(day);
    }
    return days;
  }, [state, currentWeekStart]);

  const allWorkDays = useMemo(() => {
    return Object.values(state.days).filter(d => d.isWorkDay && d.dayNumber <= daysPassed);
  }, [state, daysPassed]);

  const stats: Record<string, SubjectStats> = useMemo(() => {
    const workDayCount = workDaysPassed;

    const dilrGoalTotal = workDayCount * STUDY_GOALS.DILR;
    const quantsGoalTotal = workDayCount * STUDY_GOALS.Quants;
    const varcGoalTotal = workDayCount * STUDY_GOALS.VARC;

    const dilrActual = allWorkDays.reduce((s, d) => s + d.studyDILR.actualHours, 0);
    const quantsActual = allWorkDays.reduce((s, d) => s + d.studyQuants.actualHours, 0);
    const varcActual = allWorkDays.reduce((s, d) => s + d.studyVARC.actualHours, 0);

    const wDILR = currentWeekDays.reduce((s, d) => s + d.studyDILR.actualHours, 0);
    const wQuants = currentWeekDays.reduce((s, d) => s + d.studyQuants.actualHours, 0);
    const wVARC = currentWeekDays.reduce((s, d) => s + d.studyVARC.actualHours, 0);
    const wCount = currentWeekDays.length;

    return {
      DILR: {
        totalGoal: dilrGoalTotal,
        totalActual: dilrActual,
        weeklyGoal: wCount * STUDY_GOALS.DILR,
        weeklyActual: wDILR,
        completionPct: dilrGoalTotal > 0 ? Math.round((dilrActual / dilrGoalTotal) * 100) : 0,
        weeklyPct: (wCount * STUDY_GOALS.DILR) > 0 ? Math.round((wDILR / (wCount * STUDY_GOALS.DILR)) * 100) : 0,
      },
      Quants: {
        totalGoal: quantsGoalTotal,
        totalActual: quantsActual,
        weeklyGoal: wCount * STUDY_GOALS.Quants,
        weeklyActual: wQuants,
        completionPct: quantsGoalTotal > 0 ? Math.round((quantsActual / quantsGoalTotal) * 100) : 0,
        weeklyPct: (wCount * STUDY_GOALS.Quants) > 0 ? Math.round((wQuants / (wCount * STUDY_GOALS.Quants)) * 100) : 0,
      },
      VARC: {
        totalGoal: varcGoalTotal,
        totalActual: varcActual,
        weeklyGoal: wCount * STUDY_GOALS.VARC,
        weeklyActual: wVARC,
        completionPct: varcGoalTotal > 0 ? Math.round((varcActual / varcGoalTotal) * 100) : 0,
        weeklyPct: (wCount * STUDY_GOALS.VARC) > 0 ? Math.round((wVARC / (wCount * STUDY_GOALS.VARC)) * 100) : 0,
      },
    };
  }, [allWorkDays, currentWeekDays, workDaysPassed]);

  // Chart data — last 14 days study hours
  const chartData = useMemo(() => {
    const data = [];
    for (let d = Math.max(1, daysPassed - 13); d <= daysPassed; d++) {
      const day = state.days[d];
      data.push({
        day: `D${d}`,
        DILR: day?.studyDILR?.actualHours || 0,
        Quants: day?.studyQuants?.actualHours || 0,
        VARC: day?.studyVARC?.actualHours || 0,
        goal: day?.isWorkDay ? STUDY_GOALS.DILR + STUDY_GOALS.Quants + STUDY_GOALS.VARC : 0,
      });
    }
    return data;
  }, [state, daysPassed]);

  // Weekly performance
  const weeklyData = useMemo(() => {
    const data = [];
    for (let week = 1; week <= Math.ceil(TOTAL_DAYS / 7); week++) {
      const startDay = (week - 1) * 7 + 1;
      const endDay = Math.min(week * 7, TOTAL_DAYS);
      if (startDay > daysPassed) break;

      let totalStudy = 0;
      let totalGoal = 0;
      for (let d = startDay; d <= Math.min(endDay, daysPassed); d++) {
        const day = state.days[d];
        if (day?.isWorkDay) {
          totalStudy += day.studyDILR.actualHours + day.studyQuants.actualHours + day.studyVARC.actualHours;
          totalGoal += STUDY_GOALS.DILR + STUDY_GOALS.Quants + STUDY_GOALS.VARC;
        }
      }

      data.push({
        week: `W${week}`,
        actual: Math.round(totalStudy * 10) / 10,
        goal: Math.round(totalGoal * 10) / 10,
        pct: totalGoal > 0 ? Math.round((totalStudy / totalGoal) * 100) : 0,
      });
    }
    return data;
  }, [state, daysPassed]);

  const subjectColors: Record<string, string> = {
    DILR: '#FFD700',
    Quants: '#4ade80',
    VARC: '#60a5fa',
  };

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/90 border border-white/20 rounded-xl p-3 shadow-xl">
          <p className="text-xs text-muted-foreground mb-2">{label}</p>
          {payload.map((p) => (
            <div key={p.name} className="flex items-center gap-2 text-xs">
              <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
              <span className="text-white/70">{p.name}:</span>
              <span className="text-white font-semibold">{p.value}h</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const overallPct = Math.round(
    (Object.values(stats).reduce((s, v) => s + v.totalActual, 0) /
    Math.max(0.01, Object.values(stats).reduce((s, v) => s + v.totalGoal, 0))) * 100
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-8">
      <div>
        <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
          Study Performance Dashboard
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Day {Math.min(daysPassed, TOTAL_DAYS)} of {TOTAL_DAYS} — {workDaysPassed} work days tracked
        </p>
      </div>

      {/* Overall Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 col-span-2 flex items-center gap-4">
          <CircularProgress value={overallPct} size={90} strokeWidth={8}>
            <span className="text-lg font-bold text-yellow-400">{overallPct}%</span>
          </CircularProgress>
          <div>
            <p className="text-sm text-muted-foreground">Overall Study</p>
            <p className="text-2xl font-bold text-white mt-1">
              {Object.values(stats).reduce((s, v) => s + v.totalActual, 0).toFixed(1)}h
            </p>
            <p className="text-sm text-muted-foreground">
              of {Object.values(stats).reduce((s, v) => s + v.totalGoal, 0).toFixed(1)}h goal
            </p>
          </div>
        </div>

        {[
          { label: 'Total Hours', val: Object.values(stats).reduce((s, v) => s + v.totalActual, 0).toFixed(1), unit: 'hrs', color: 'text-yellow-400' },
          { label: 'This Week', val: Object.values(stats).reduce((s, v) => s + v.weeklyActual, 0).toFixed(1), unit: 'hrs', color: 'text-green-400' },
        ].map(item => (
          <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className={`text-3xl font-bold mt-2 ${item.color}`} style={{ fontFamily: 'Poppins, sans-serif' }}>
              {item.val}<span className="text-sm ml-1 text-muted-foreground">{item.unit}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Per Subject Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        {Object.entries(stats).map(([subject, stat]) => (
          <div
            key={subject}
            className="rounded-2xl border border-white/10 bg-white/5 p-5"
            data-testid={`subject-card-${subject.toLowerCase()}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: subjectColors[subject] }} />
                <h3 className="font-bold text-white">{subject}</h3>
              </div>
              <span
                className="text-xl font-bold"
                style={{ color: stat.completionPct >= 80 ? '#FFD700' : stat.completionPct >= 50 ? '#f97316' : '#ef4444' }}
              >
                {stat.completionPct}%
              </span>
            </div>

            <div className="mb-3">
              <CircularProgress value={stat.completionPct} size={70} strokeWidth={6} color={subjectColors[subject]}>
                <span className="text-xs font-bold" style={{ color: subjectColors[subject] }}>{stat.completionPct}%</span>
              </CircularProgress>
            </div>

            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Overall</span>
                  <span className="text-white">{stat.totalActual.toFixed(1)}h / {stat.totalGoal.toFixed(1)}h</span>
                </div>
                <ProgressBar value={stat.completionPct} size="sm" color="gold" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">This Week</span>
                  <span className="text-white">{stat.weeklyActual.toFixed(1)}h / {stat.weeklyGoal.toFixed(1)}h</span>
                </div>
                <ProgressBar value={stat.weeklyPct} size="sm" color="green" />
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Daily Goal</p>
                <p className="text-sm font-semibold text-white">{STUDY_GOALS[subject as keyof typeof STUDY_GOALS]}hr</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Weekly Goal</p>
                <p className="text-sm font-semibold text-white">{(STUDY_GOALS[subject as keyof typeof STUDY_GOALS] * 6).toFixed(1)}hr</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-bold text-white mb-4">Daily Study Hours (Last 14 Days)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis tick={{ fill: '#888', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="DILR" fill="#FFD700" radius={[4,4,0,0]} maxBarSize={20} />
            <Bar dataKey="Quants" fill="#4ade80" radius={[4,4,0,0]} maxBarSize={20} />
            <Bar dataKey="VARC" fill="#60a5fa" radius={[4,4,0,0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-3 justify-center flex-wrap">
          {Object.entries(subjectColors).map(([s, c]) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: c }} />
              <span className="text-xs text-muted-foreground">{s}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-bold text-white mb-4">Weekly Study Completion %</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={weeklyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="week" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis tick={{ fill: '#888', fontSize: 11 }} domain={[0, 100]} />
            <Tooltip content={({ active, payload, label }) => {
              if (active && payload?.length) {
                return (
                  <div className="bg-black/90 border border-white/20 rounded-xl p-3 shadow-xl text-xs">
                    <p className="text-muted-foreground mb-1">{label}</p>
                    <p className="text-yellow-400 font-bold">{payload[0]?.value}% completion</p>
                    <p className="text-white/70">{payload[0]?.payload?.actual}h / {payload[0]?.payload?.goal}h</p>
                  </div>
                );
              }
              return null;
            }} />
            <Line type="monotone" dataKey="pct" stroke="#FFD700" strokeWidth={2} dot={{ fill: '#FFD700', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
