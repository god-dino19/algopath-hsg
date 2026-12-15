import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  Map,
  BookMarked,
  FlaskConical,
  Settings as SettingsIcon,
  Flame,
  Code2,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react';
import { useProgress } from './hooks/useProgress';
import { CURRICULUM } from './data/curriculum';
import Dashboard from './pages/Dashboard';
import Roadmap from './pages/Roadmap';
import MistakeLog from './pages/MistakeLog';
import LabTools from './pages/LabTools';
import Settings from './pages/Settings';
import LessonView from './pages/LessonView';

const NAV_TABS = [
  { id: 'dashboard', label: 'Tổng quan', Icon: LayoutDashboard },
  { id: 'roadmap', label: 'Lộ trình', Icon: Map },
  { id: 'mistakes', label: 'Sổ tay lỗi sai', Icon: BookMarked },
  { id: 'lab', label: 'Phòng Lab', Icon: FlaskConical },
  { id: 'settings', label: 'Cài đặt', Icon: SettingsIcon },
];

export default function App() {
  const {
    progressMap,
    notesMap,
    quizMap,
    mistakes,
    studyDates,
    lastLessonId,
    dailyGoal,
    streak,
    todayCount,
    setStatus,
    saveNote,
    saveQuizAnswers,
    addMistake,
    markMistakeReviewed,
    deleteMistake,
    setLastLessonId,
    setDailyGoal,
    exportData,
    importData,
    resetData,
  } = useProgress();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [examTrack, setExamTrack] = useState(() => {
    try {
      const saved = window.localStorage.getItem('algopath_exam_track');
      return saved === 'B' || saved === 'C2' || saved === 'C1' ? saved : 'all';
    } catch {
      return 'all';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('algopath_exam_track', examTrack);
    } catch {
      // ignore
    }
  }, [examTrack]);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = window.localStorage.getItem('algopath_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('algopath_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const completedCount = useMemo(
    () => Object.values(progressMap || {}).filter((st) => st === 'completed').length,
    [progressMap]
  );

  const handleSelectTab = useCallback((tabId) => {
    setActiveTab(tabId);
    setActiveLessonId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLesson = useCallback(
    (lessonId) => {
      if (!lessonId) return;
      setLastLessonId(lessonId);
      if (!progressMap[lessonId] || progressMap[lessonId] === 'not_started') {
        setStatus(lessonId, 'in_progress');
      }
      setActiveLessonId(lessonId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progressMap, setLastLessonId, setStatus]
  );

  const handleBackFromLesson = useCallback(() => {
    setActiveLessonId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLessonStatusChange = useCallback(
    (arg1, arg2) => {
      if (arg2 !== undefined) {
        setStatus(arg1, arg2);
      } else if (activeLessonId) {
        setStatus(activeLessonId, arg1);
      }
    },
    [activeLessonId, setStatus]
  );

  const handleLessonSaveNote = useCallback(
    (arg1, arg2) => {
      if (arg2 !== undefined) {
        saveNote(arg1, arg2);
      } else if (activeLessonId) {
        saveNote(activeLessonId, arg1);
      }
    },
    [activeLessonId, saveNote]
  );

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 font-sans flex flex-col">
      {/* Thanh Header cố định (Light + Dark) */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Góc trái: Logo AlgoPath HSG */}
            <button
              type="button"
              onClick={() => handleSelectTab('dashboard')}
              className="flex items-center gap-3 text-left group cursor-pointer shrink-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white shadow-xs flex items-center justify-center group-hover:scale-95 transition-transform duration-150">
                <Code2 className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <span>AlgoPath</span>
                  <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 border border-blue-200/80 dark:border-blue-500/30">
                    HSG
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Lộ trình Số 0 -&gt; VOI
                </div>
              </div>
            </button>

            {/* Ở giữa: 5 Tab điều hướng (Desktop) */}
            <nav
              aria-label="Điều hướng chính"
              className="hidden md:flex items-center gap-6 h-16"
            >
              {NAV_TABS.map((tab) => {
                const NavIcon = tab.Icon;
                const isCurrent = !activeLessonId && activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`h-full inline-flex items-center gap-2 border-b-2 text-sm transition-colors duration-150 cursor-pointer ${
                      isCurrent
                        ? 'border-[#2563EB] dark:border-blue-400 text-[#2563EB] dark:text-blue-400 font-semibold'
                        : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'
                    }`}
                  >
                    <NavIcon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {tab.id === 'mistakes' && mistakes.length > 0 && (
                      <span
                        className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                          isCurrent
                            ? 'bg-rose-100 dark:bg-rose-500/20 text-[#F43F5E] dark:text-rose-300'
                            : 'bg-rose-100/80 dark:bg-rose-500/20 text-[#F43F5E] dark:text-rose-300'
                        }`}
                      >
                        {mistakes.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Góc phải: Tiến độ tổng, Streak & Theme toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectTab('roadmap')}
                title="Tiến độ hoàn thành lộ trình"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-50/90 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2.5 py-1.5 hover:border-emerald-400 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] dark:text-emerald-400" />
                <span className="font-mono tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {completedCount}/{CURRICULUM.length}
                </span>
              </button>

              <div
                title={`Chuỗi ngày học liên tiếp: ${streak} ngày`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50/90 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30 px-2.5 py-1.5"
              >
                <Flame className="w-3.5 h-3.5 text-[#F43F5E] fill-[#F43F5E]/25" />
                <span className="font-mono tabular-nums text-xs font-semibold text-[#F43F5E] dark:text-rose-300">
                  {streak}
                </span>
                <span className="hidden sm:inline font-mono text-xs font-medium text-[#F43F5E] dark:text-rose-300">
                  ngày
                </span>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Chuyển sang Nền sáng' : 'Chuyển sang Nền tối'}
                aria-label="Chuyển đổi giao diện Sáng / Tối"
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#131C2E] text-slate-600 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Thanh Tab trên màn hình nhỏ (Mobile) */}
          <nav
            aria-label="Điều hướng di động"
            className="md:hidden flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5"
          >
            {NAV_TABS.map((tab) => {
              const NavIcon = tab.Icon;
              const isCurrent = !activeLessonId && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`flex-1 min-w-fit inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-slate-100/80 dark:bg-[#131C2E] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]'
                  }`}
                >
                  <NavIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {tab.id === 'mistakes' && mistakes.length > 0 && (
                    <span
                      className={`font-mono text-[10px] px-1.5 rounded-full ${
                        isCurrent
                          ? 'bg-white/20 text-white'
                          : 'bg-rose-100 dark:bg-rose-500/20 text-[#F43F5E] dark:text-rose-300'
                      }`}
                    >
                      {mistakes.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Nội dung trang chính / LessonView */}
      <main
        key={activeLessonId || activeTab}
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 animate-fade-slide-up"
      >
        {activeLessonId ? (
          <LessonView
            key={activeLessonId}
            lessonId={activeLessonId}
            onBack={handleBackFromLesson}
            onSelectLesson={handleOpenLesson}
            status={progressMap[activeLessonId] || 'not_started'}
            onChangeStatus={handleLessonStatusChange}
            note={notesMap[activeLessonId] || ''}
            onSaveNote={handleLessonSaveNote}
            savedQuiz={quizMap[activeLessonId]}
            onSaveQuiz={(ans) => saveQuizAnswers(activeLessonId, ans)}
            onAddMistake={addMistake}
          />
        ) : activeTab === 'dashboard' ? (
          <Dashboard
            progressMap={progressMap}
            mistakes={mistakes}
            studyDates={studyDates}
            streak={streak}
            todayCount={todayCount}
            dailyGoal={dailyGoal}
            lastLessonId={lastLessonId}
            examTrack={examTrack}
            onChangeExamTrack={setExamTrack}
            onOpenLesson={handleOpenLesson}
          />
        ) : activeTab === 'roadmap' ? (
          <Roadmap
            progressMap={progressMap}
            notesMap={notesMap}
            examTrack={examTrack}
            onChangeExamTrack={setExamTrack}
            onOpenLesson={handleOpenLesson}
          />
        ) : activeTab === 'mistakes' ? (
          <MistakeLog
            mistakes={mistakes}
            onAddMistake={addMistake}
            onMarkReviewed={markMistakeReviewed}
            onDeleteMistake={deleteMistake}
          />
        ) : activeTab === 'lab' ? (
          <LabTools />
        ) : (
          <Settings
            dailyGoal={dailyGoal}
            onChangeDailyGoal={setDailyGoal}
            progressMap={progressMap}
            notesMap={notesMap}
            mistakes={mistakes}
            streak={streak}
            onExportData={exportData}
            onImportData={importData}
            onResetData={resetData}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0B1120]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            <span className="font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#131C2E] border border-slate-200 dark:border-white/[0.1] text-slate-800 dark:text-blue-400">
              AlgoPath HSG
            </span>
            <span>Lộ trình Lập trình Thi đấu C++17 chuẩn Themis (Số 0 &rarr; VOI)</span>
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            {CURRICULUM.length} chuyên đề &middot; Đa bảng THT (B, C2, C1) &middot; Stress Testing Lab
          </div>
        </div>
      </footer>
    </div>
  );
}
