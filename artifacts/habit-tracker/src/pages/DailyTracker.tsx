import { useMemo } from 'react';
import { Flame, Trophy, Target, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudyCard } from '../components/StudyCard';
import { HabitItem } from '../components/HabitItem';
import { ProgressBar, CircularProgress } from '../components/ProgressBar';
import { STUDY_GOALS, DAY_NAMES, FULL_DAY_NAMES, getDayCompletionPercent, TOTAL_DAYS } from '../lib/types';
import type { DayData } from '../lib/types';

export function DailyTracker() {
  const { currentDay, currentDayNumber, updateCurrentDay, state, todayDayNumber } = useApp();

  const dayDate = new Date(currentDay.date + 'T00:00:00');
  const dayOfWeek = FULL_DAY_NAMES[dayDate.getDay()];
  const formattedDate = dayDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const isToday = currentDayNumber === todayDayNumber;
  const isSunday = !currentDay.isWorkDay;

  const completionPct = getDayCompletionPercent(currentDay);
  const completedCount = useMemo(() => {
    if (currentDay.isWorkDay) {
      let c = 0;
      if (currentDay.studyDILR.actualHours >= STUDY_GOALS.DILR) c++;
      if (currentDay.studyQuants.actualHours >= STUDY_GOALS.Quants) c++;
      if (currentDay.studyVARC.actualHours >= STUDY_GOALS.VARC) c++;
      if (currentDay.workout.completed) c++;
      if (currentDay.learningAI.completed) c++;
      if (currentDay.readingBook.completed) c++;
      if (currentDay.youtubeVideo.completed) c++;
      return { done: c, total: 7 };
    } else {
      let c = 0;
      if (currentDay.writingYoutubeScript.completed) c++;
      if (currentDay.recordingVideo.completed) c++;
      if (currentDay.readingBook.completed) c++;
      if (currentDay.studyQuants.actualHours > 0) c++;
      return { done: c, total: 4 };
    }
  }, [currentDay]);

  const motivationalLines = [
    'Stay consistent!',
    'Every rep counts!',
    'You\'re on fire!',
    'Push through!',
    'Champions grind!',
    'No shortcuts!',
    'Stay focused!',
    'One more!',
  ];
  const motivLine = motivationalLines[currentDayNumber % motivationalLines.length];

  const update = (patch: Partial<DayData>) => {
    updateCurrentDay({ ...currentDay, ...patch });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-8">
      {/* Day Header */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 gold-glow">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {isToday && (
                <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide">
                  Today
                </span>
              )}
              {isSunday && (
                <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide">
                  Sunday
                </span>
              )}
            </div>
            <h2 className="text-3xl font-bold text-yellow-400" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Day {currentDayNumber}
            </h2>
            <p className="text-muted-foreground mt-0.5">{dayOfWeek}, {formattedDate}</p>
          </div>

          <div className="flex items-center gap-4">
            <CircularProgress value={completionPct} size={80} strokeWidth={7}>
              <span className="text-sm font-bold text-yellow-400">{completionPct}%</span>
            </CircularProgress>
            <div>
              <p className="text-lg font-semibold text-white">
                {completedCount.done}/{completedCount.total}
              </p>
              <p className="text-xs text-muted-foreground">habits done</p>
              <p className="text-xs text-yellow-400 mt-1 font-medium">{motivLine}</p>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <ProgressBar value={completionPct} size="lg" showLabel={false} />
        </div>

        {/* Streak info */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2">
            <span className="fire-icon text-orange-400">
              <Flame size={18} />
            </span>
            <span className="text-sm font-semibold text-orange-400">{state.streakData.currentStreak} Day Streak</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Trophy size={15} className="text-yellow-500" />
            <span className="text-sm">Best: {state.streakData.longestStreak} days</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-muted-foreground">
            <Target size={14} />
            <span className="text-sm">{TOTAL_DAYS - currentDayNumber + 1} days left</span>
          </div>
        </div>
      </div>

      {/* Work Day Content */}
      {currentDay.isWorkDay ? (
        <>
          {/* CAT Study Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                CAT Study
              </h3>
              <span className="text-xs text-red-400 font-semibold bg-red-500/10 px-2 py-0.5 rounded-full">
                HIGH PRIORITY
              </span>
              <div className="flex items-center gap-1 ml-auto text-xs text-muted-foreground">
                <TrendingUp size={13} />
                <span>Goal: 5hrs/day</span>
              </div>
            </div>
            <div className="space-y-3">
              <StudyCard
                subject="DILR"
                goalHours={STUDY_GOALS.DILR}
                entry={currentDay.studyDILR}
                onChange={e => update({ studyDILR: e })}
              />
              <StudyCard
                subject="Quants"
                goalHours={STUDY_GOALS.Quants}
                entry={currentDay.studyQuants}
                onChange={e => update({ studyQuants: e })}
              />
              <StudyCard
                subject="VARC"
                goalHours={STUDY_GOALS.VARC}
                entry={currentDay.studyVARC}
                onChange={e => update({ studyVARC: e })}
              />
            </div>
          </div>

          {/* Other Habits */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Other Habits
              </h3>
            </div>
            <div className="space-y-3">
              <HabitItem
                label="Workout"
                icon="💪"
                subtitle="1 hour"
                entry={currentDay.workout}
                onChange={e => update({ workout: e })}
                testId="workout"
              />
              <HabitItem
                label="Learning AI"
                icon="🤖"
                entry={currentDay.learningAI}
                onChange={e => update({ learningAI: e })}
                testId="learning-ai"
              />
              <HabitItem
                label="Reading Book"
                icon="📚"
                entry={currentDay.readingBook}
                onChange={e => update({ readingBook: e })}
                testId="reading-book"
              />
              <HabitItem
                label="YouTube Video"
                icon="🎬"
                subtitle="Create / Edit / Upload"
                entry={currentDay.youtubeVideo}
                onChange={e => update({ youtubeVideo: e })}
                testId="youtube-video"
              />
            </div>
          </div>
        </>
      ) : (
        /* Sunday Content */
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-blue-400" />
            <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Sunday Routine
            </h3>
            <span className="text-xs text-blue-400 font-semibold bg-blue-500/10 px-2 py-0.5 rounded-full ml-1">
              DIFFERENT DAY
            </span>
          </div>
          <div className="space-y-3">
            <HabitItem
              label="Writing YouTube Script"
              icon="✍️"
              entry={currentDay.writingYoutubeScript}
              onChange={e => update({ writingYoutubeScript: e })}
              testId="youtube-script"
            />
            <HabitItem
              label="Recording Video"
              icon="🎥"
              entry={currentDay.recordingVideo}
              onChange={e => update({ recordingVideo: e })}
              testId="recording-video"
            />
            <HabitItem
              label="Reading Book"
              icon="📚"
              entry={currentDay.readingBook}
              onChange={e => update({ readingBook: e })}
              testId="reading-book-sun"
            />
            <StudyCard
              subject="Quants"
              goalHours={1}
              entry={currentDay.studyQuants}
              onChange={e => update({ studyQuants: e })}
              priority="normal"
            />
          </div>
        </div>
      )}
    </div>
  );
}
