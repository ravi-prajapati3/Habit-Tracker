import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AppState, DayData } from '../lib/types';
import { getTodayDayNumber, TOTAL_DAYS } from '../lib/types';
import { loadState, saveState, getOrCreateDay, updateDay, computeStreak } from '../lib/storage';

interface AppContextType {
  state: AppState;
  currentDayNumber: number;
  setCurrentDayNumber: (n: number) => void;
  currentDay: DayData;
  updateCurrentDay: (day: DayData) => void;
  getDayData: (n: number) => DayData;
  resetData: () => void;
  setStartDate: (date: string) => void;
  todayDayNumber: number;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [currentDayNumber, setCurrentDayNumber] = useState<number>(() => {
    const s = loadState();
    const today = getTodayDayNumber(s.startDate);
    return Math.min(Math.max(today, 1), TOTAL_DAYS);
  });

  const todayDayNumber = Math.min(Math.max(getTodayDayNumber(state.startDate), 1), TOTAL_DAYS);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const getDayData = useCallback((n: number): DayData => {
    return getOrCreateDay(state, n);
  }, [state]);

  const currentDay = getDayData(currentDayNumber);

  const updateCurrentDay = useCallback((day: DayData) => {
    setState(prev => {
      const newState = updateDay(prev, day);
      const streak = computeStreak(newState);
      return { ...newState, streakData: streak };
    });
  }, []);

  const resetData = useCallback(() => {
    const fresh = { startDate: new Date().toISOString().split('T')[0], days: {}, streakData: { currentStreak: 0, longestStreak: 0, lastCompletedDay: null } };
    setState(fresh);
    setCurrentDayNumber(1);
  }, []);

  const setStartDate = useCallback((date: string) => {
    setState(prev => ({ ...prev, startDate: date, days: {} }));
    setCurrentDayNumber(1);
  }, []);

  return (
    <AppContext.Provider value={{
      state,
      currentDayNumber,
      setCurrentDayNumber,
      currentDay,
      updateCurrentDay,
      getDayData,
      resetData,
      setStartDate,
      todayDayNumber,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
