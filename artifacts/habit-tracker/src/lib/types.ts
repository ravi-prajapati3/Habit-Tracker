export interface StudyEntry {
  actualHours: number;
  notes: string;
}

export interface HabitEntry {
  completed: boolean;
  notes: string;
}

export interface DayData {
  dayNumber: number; // 1-90
  date: string; // ISO date string YYYY-MM-DD
  isWorkDay: boolean; // Mon-Sat = work, Sun = off
  studyDILR: StudyEntry;
  studyQuants: StudyEntry;
  studyVARC: StudyEntry;
  workout: HabitEntry;
  learningAI: HabitEntry;
  readingBook: HabitEntry;
  youtubeVideo: HabitEntry;
  // Sunday-only habits
  writingYoutubeScript: HabitEntry;
  recordingVideo: HabitEntry;
  // Sunday also has readingBook and studyQuants (shared)
}

export interface AppState {
  startDate: string; // ISO date string
  days: Record<number, DayData>; // keyed by dayNumber
  streakData: {
    currentStreak: number;
    longestStreak: number;
    lastCompletedDay: number | null;
  };
}

export const STUDY_GOALS = {
  DILR: 1.5,
  Quants: 2.0,
  VARC: 1.5,
};

export const TOTAL_DAYS = 90;

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const FULL_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function isDayWorkDay(date: Date): boolean {
  const day = date.getDay(); // 0=Sun, 1=Mon...6=Sat
  return day !== 0; // Sunday is 0 (not a work day)
}

export function createEmptyDayData(dayNumber: number, date: string, isWorkDay: boolean): DayData {
  return {
    dayNumber,
    date,
    isWorkDay,
    studyDILR: { actualHours: 0, notes: '' },
    studyQuants: { actualHours: 0, notes: '' },
    studyVARC: { actualHours: 0, notes: '' },
    workout: { completed: false, notes: '' },
    learningAI: { completed: false, notes: '' },
    readingBook: { completed: false, notes: '' },
    youtubeVideo: { completed: false, notes: '' },
    writingYoutubeScript: { completed: false, notes: '' },
    recordingVideo: { completed: false, notes: '' },
  };
}

export function getDateForDay(startDate: string, dayNumber: number): string {
  const start = new Date(startDate);
  start.setDate(start.getDate() + dayNumber - 1);
  return start.toISOString().split('T')[0];
}

export function getDayNumberForDate(startDate: string, date: string): number {
  const start = new Date(startDate);
  const target = new Date(date);
  const diff = Math.floor((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff + 1;
}

export function getTodayDayNumber(startDate: string): number {
  const today = new Date().toISOString().split('T')[0];
  return getDayNumberForDate(startDate, today);
}

export function isDayCompleted(day: DayData): boolean {
  if (!day) return false;
  if (day.isWorkDay) {
    const studyDone = (day.studyDILR.actualHours >= STUDY_GOALS.DILR) &&
      (day.studyQuants.actualHours >= STUDY_GOALS.Quants) &&
      (day.studyVARC.actualHours >= STUDY_GOALS.VARC);
    const habitsDone = day.workout.completed && day.learningAI.completed &&
      day.readingBook.completed && day.youtubeVideo.completed;
    return studyDone && habitsDone;
  } else {
    return day.writingYoutubeScript.completed && day.recordingVideo.completed &&
      day.readingBook.completed;
  }
}

export function getWorkDayCompletionPercent(day: DayData): number {
  if (!day.isWorkDay) return 0;
  let total = 0;
  let completed = 0;

  // Study: 3 subjects
  if (day.studyDILR.actualHours >= STUDY_GOALS.DILR) completed++;
  if (day.studyQuants.actualHours >= STUDY_GOALS.Quants) completed++;
  if (day.studyVARC.actualHours >= STUDY_GOALS.VARC) completed++;
  total += 3;

  // Habits: 4
  if (day.workout.completed) completed++;
  if (day.learningAI.completed) completed++;
  if (day.readingBook.completed) completed++;
  if (day.youtubeVideo.completed) completed++;
  total += 4;

  return Math.round((completed / total) * 100);
}

export function getSundayCompletionPercent(day: DayData): number {
  if (day.isWorkDay) return 0;
  let completed = 0;
  if (day.writingYoutubeScript.completed) completed++;
  if (day.recordingVideo.completed) completed++;
  if (day.readingBook.completed) completed++;
  if (day.studyQuants.actualHours > 0) completed++;
  return Math.round((completed / 4) * 100);
}

export function getDayCompletionPercent(day: DayData): number {
  if (!day) return 0;
  if (day.isWorkDay) return getWorkDayCompletionPercent(day);
  return getSundayCompletionPercent(day);
}
