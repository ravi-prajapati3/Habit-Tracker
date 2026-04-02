import type { AppState, DayData } from './types';
import { createEmptyDayData, getDateForDay, isDayWorkDay, isDayCompleted, TOTAL_DAYS } from './types';

const STORAGE_KEY = 'habit_tracker_v1';

export function initAppState(startDate?: string): AppState {
  const start = startDate || new Date().toISOString().split('T')[0];
  return {
    startDate: start,
    days: {},
    streakData: {
      currentStreak: 0,
      longestStreak: 0,
      lastCompletedDay: null,
    },
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AppState;
    }
  } catch {
    // ignore parse errors
  }
  return initAppState();
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function getOrCreateDay(state: AppState, dayNumber: number): DayData {
  if (state.days[dayNumber]) {
    return state.days[dayNumber];
  }
  const date = getDateForDay(state.startDate, dayNumber);
  const d = new Date(date);
  return createEmptyDayData(dayNumber, date, isDayWorkDay(d));
}

export function updateDay(state: AppState, dayData: DayData): AppState {
  const newDays = { ...state.days, [dayData.dayNumber]: dayData };
  return { ...state, days: newDays };
}

export function computeStreak(state: AppState): { currentStreak: number; longestStreak: number; lastCompletedDay: number | null } {
  let longestStreak = 0;
  let tempStreak = 0;
  let lastCompletedDay: number | null = null;

  const allDayNumbers = Object.keys(state.days).map(Number).sort((a, b) => a - b);
  for (const dayNum of allDayNumbers) {
    const day = state.days[dayNum];
    const todayDate = new Date().toISOString().split('T')[0];
    if (day && day.date > todayDate) continue; // skip future days
    if (day && isDayCompleted(day)) {
      tempStreak++;
      lastCompletedDay = dayNum;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  // Current streak: count backwards from today
  const todayDate = new Date().toISOString().split('T')[0];
  let currentStreak = 0;
  const checkDate = new Date(todayDate);

  for (let i = 0; i < TOTAL_DAYS; i++) {
    const dateStr = checkDate.toISOString().split('T')[0];
    const startD = new Date(state.startDate);
    const diff = Math.floor((checkDate.getTime() - startD.getTime()) / (1000 * 60 * 60 * 24));
    const dayNum = diff + 1;

    if (dayNum < 1) break;
    const day = state.days[dayNum];
    if (day && isDayCompleted(day)) {
      currentStreak++;
    } else if (dateStr < todayDate) {
      break;
    }
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return { currentStreak, longestStreak, lastCompletedDay };
}
