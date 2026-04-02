import { useState } from 'react';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider, useApp } from './context/AppContext';
import { DailyTracker } from './pages/DailyTracker';
import { WeeklyOverview } from './pages/WeeklyOverview';
import { StudyDashboard } from './pages/StudyDashboard';
import { DaySelector } from './pages/DaySelector';
import { Settings } from './pages/Settings';
import { ChevronLeft, ChevronRight, Flame, Target, BarChart2, CalendarDays, Settings as SettingsIcon, CheckSquare } from 'lucide-react';
import { TOTAL_DAYS } from './lib/types';

const queryClient = new QueryClient();

type Page = 'today' | 'weekly' | 'dashboard' | 'days' | 'settings';

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode; shortLabel: string }[] = [
  { id: 'today', label: 'Daily Tracker', shortLabel: 'Today', icon: <CheckSquare size={18} /> },
  { id: 'weekly', label: 'Weekly Overview', shortLabel: 'Weekly', icon: <CalendarDays size={18} /> },
  { id: 'dashboard', label: 'Study Dashboard', shortLabel: 'Study', icon: <BarChart2 size={18} /> },
  { id: 'days', label: 'Day Selector', shortLabel: 'Days', icon: <Target size={18} /> },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: <SettingsIcon size={18} /> },
];

function AppLayout() {
  const [page, setPage] = useState<Page>('today');
  const { state, currentDayNumber, setCurrentDayNumber, todayDayNumber } = useApp();

  const prevDay = () => setCurrentDayNumber(Math.max(1, currentDayNumber - 1));
  const nextDay = () => setCurrentDayNumber(Math.min(TOTAL_DAYS, currentDayNumber + 1));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-background/95 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3 max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
              <span className="fire-icon text-yellow-500"><Flame size={16} /></span>
            </div>
            <div>
              <h1 className="text-base font-bold text-yellow-400 leading-none" style={{ fontFamily: 'Poppins, sans-serif' }}>
                HabitForge
              </h1>
              <p className="text-xs text-muted-foreground">90-Day Challenge</p>
            </div>
          </div>

          {/* Day Navigator (shown on today/weekly tabs) */}
          {(page === 'today' || page === 'days') && (
            <div className="flex items-center gap-2">
              <button
                onClick={prevDay}
                disabled={currentDayNumber <= 1}
                className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 transition-all"
                data-testid="header-prev-day"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage('days')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 transition-all text-sm font-semibold"
                data-testid="header-day-label"
              >
                <span className="text-yellow-400">Day {currentDayNumber}</span>
                <span className="text-muted-foreground text-xs">/ {TOTAL_DAYS}</span>
              </button>
              <button
                onClick={nextDay}
                disabled={currentDayNumber >= TOTAL_DAYS}
                className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 transition-all"
                data-testid="header-next-day"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* Streak */}
          <div className="flex items-center gap-2">
            <span className="fire-icon text-orange-400"><Flame size={16} /></span>
            <span className="text-sm font-bold text-orange-400">{state.streakData.currentStreak}</span>
            <span className="text-xs text-muted-foreground hidden sm:block">streak</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 max-w-6xl mx-auto w-full">
        {page === 'today' && <DailyTracker />}
        {page === 'weekly' && <WeeklyOverview />}
        {page === 'dashboard' && <StudyDashboard />}
        {page === 'days' && <DaySelector />}
        {page === 'settings' && <Settings />}
      </main>

      {/* Bottom Navigation */}
      <nav className="sticky bottom-0 z-50 border-t border-white/10 bg-background/95 backdrop-blur-sm">
        <div className="flex items-center max-w-6xl mx-auto">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-3 px-1 gap-1 transition-all ${
                page === item.id
                  ? 'text-yellow-400'
                  : 'text-muted-foreground hover:text-white'
              }`}
              data-testid={`nav-${item.id}`}
            >
              <span className={`${page === item.id ? 'text-yellow-400' : ''}`}>
                {item.icon}
              </span>
              <span className="text-xs font-medium">{item.shortLabel}</span>
              {page === item.id && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-yellow-400 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <AppLayout />
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
