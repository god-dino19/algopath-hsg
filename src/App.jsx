import { useState, useCallback, useMemo } from 'react';
import {
  LayoutDashboard,
  Map,
  BookMarked,
  FlaskConical,
  Settings as SettingsIcon,
  Flame,
  Code2,
  CheckCircle2,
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
    deleteMistake,
    setLastLessonId,
    setDailyGoal,
    exportData,
    importData,
    resetData,
  } = useProgress();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeLessonId, setActiveLessonId] = useState(null);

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
    <div
      className="min-h-screen text-slate-800 font-sans flex flex-col"
      style={{
        backgroundColor: '#F8FAFC',
        backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Thanh Header cố định */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-3">
            {/* Góc trái: Logo AlgoPath HSG */}
            <button
              type="button"
              onClick={() => handleSelectTab('dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
            >
              <div className="w-9 h-9 rounded-xl bg-[#2563EB] border-2 border-slate-900 shadow-[2px_2px_0px_0px_#1E293B] text-white flex items-center justify-center group-hover:-translate-y-0.5 transition-transform">
                <Code2 className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-base font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5">
                  <span>AlgoPath</span>
                  <span className="font-mono text-xs font-extrabold px-1.5 py-0.5 rounded-md bg-blue-50 text-[#2563EB] border border-blue-200">
                    HSG
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] font-medium text-slate-500">
                  Lộ trình Số 0 -&gt; VOI
                </div>
              </div>
            </button>

            {/* Ở giữa: 4 Tab điều hướng (Desktop) */}
            <nav
              aria-label="Điều hướng chính"
              className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200"
            >
              {NAV_TABS.map((tab) => {
                const NavIcon = tab.Icon;
                const isCurrent = !activeLessonId && activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    <NavIcon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {tab.id === 'mistakes' && mistakes.length > 0 && (
                      <span
                        className={`font-mono text-[11px] px-1.5 py-0.2 rounded-full ${
                          isCurrent
                            ? 'bg-white/20 text-white'
                            : 'bg-rose-100 text-[#F43F5E]'
                        }`}
                      >
                        {mistakes.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Góc phải: Tiến độ tổng & Streak */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectTab('roadmap')}
                title="Tiến độ hoàn thành lộ trình"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border-2 border-slate-800 shadow-[2px_2px_0px_0px_#1E293B] px-3 py-1.5 hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-mono text-xs sm:text-sm font-extrabold text-emerald-700">
                  {completedCount}/{CURRICULUM.length}
                </span>
              </button>

              <div
                title={`Chuỗi ngày học liên tiếp: ${streak} ngày`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 border-2 border-slate-800 shadow-[2px_2px_0px_0px_#1E293B] px-3 py-1.5"
              >
                <Flame className="w-4 h-4 text-[#F43F5E] fill-[#F43F5E]/25" />
                <span className="font-mono text-sm font-extrabold text-[#F43F5E]">
                  {streak}
                </span>
                <span className="hidden sm:inline text-xs font-bold text-slate-700">
                  ngày
                </span>
              </div>
            </div>
          </div>

          {/* Thanh 4 Tab trên màn hình nhỏ (Mobile) */}
          <nav
            aria-label="Điều hướng di động"
            className="md:hidden flex items-center gap-1 overflow-x-auto pb-2.5 pt-0.5"
          >
            {NAV_TABS.map((tab) => {
              const NavIcon = tab.Icon;
              const isCurrent = !activeLessonId && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`flex-1 min-w-fit inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <NavIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{tab.label}</span>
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
            onOpenLesson={handleOpenLesson}
          />
        ) : activeTab === 'roadmap' ? (
          <Roadmap
            progressMap={progressMap}
            notesMap={notesMap}
            onOpenLesson={handleOpenLesson}
          />
        ) : activeTab === 'mistakes' ? (
          <MistakeLog
            mistakes={mistakes}
            onAddMistake={addMistake}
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

      <footer className="mt-10 border-t border-slate-200/80 bg-white/70 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <span className="font-mono px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800">
              AlgoPath HSG
            </span>
            <span>Lộ trình Lập trình Thi đấu C++17 chuẩn Themis (Số 0 &rarr; VOI)</span>
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            52 chuyên đề &middot; 349+ bài thực hành CPPro &middot; Stress Testing Lab
          </div>
        </div>
      </footer>
    </div>
  );
}
