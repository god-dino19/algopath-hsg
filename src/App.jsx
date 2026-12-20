import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Download, Minimize2, Moon, Sun, Upload } from 'lucide-react';
import ArchetypesView from './components/ArchetypesView';
import CurriculumView from './components/CurriculumView';
import DashboardView from './components/DashboardView';
import ExamArchiveView from './components/examArchive/ExamArchiveView';
import HandbookView from './components/HandbookView';
import LabTools from './components/LabTools';
import LessonView from './components/LessonView';
import MistakeLog from './components/MistakeLog';
import PracticeHubView from './components/PracticeHubView';
import SettingsView from './components/SettingsView';
import WorkspaceSidebar from './components/WorkspaceSidebar';
import { ALL_LESSONS, getLessonById } from './data/curriculum';
import { useCpproArchive } from './hooks/useCpproArchive';
import { useProgress } from './hooks/useProgress';
import { useStudyExtras } from './hooks/useStudyExtras';
import { COACH_HISTORY_STORAGE_KEY, loadCoachHistory } from './utils/judgeCoach';
import { loadRunnerConfig, saveRunnerConfig } from './utils/mastery';
import { WORKSPACE_NAV_META } from './utils/uiHelpers';

const THEME_STORAGE_KEY = 'algopath_theme_v1';
const SIDEBAR_STORAGE_KEY = 'algopath_sidebar_collapsed_v1';

function getInitialTheme() {
  try {
    const saved =
      window.localStorage.getItem(THEME_STORAGE_KEY) ||
      window.localStorage.getItem('algopath_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage error
  }
  return 'light';
}

function getInitialCollapsed() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function getInitialTab() {
  try {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab && WORKSPACE_NAV_META.some((n) => n.id === tab)) return tab;
  } catch {
    // Ignore URL error
  }
  return 'overview';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [roadmapStageFilter, setRoadmapStageFilter] = useState('all');
  const [theme, setTheme] = useState(getInitialTheme);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialCollapsed);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  const progress = useProgress();
  const studyExtras = useStudyExtras();
  // Strictly lazy-loads categories.json + catalog.json only once the user opens "Kho đề thi" or "Tin học trẻ"
  const isExamTab = activeTab === 'exams' || activeTab === 'tht';
  const cpproArchive = useCpproArchive({ active: isExamTab });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const effectiveFocusMode =
    focusMode && isExamTab && Boolean(cpproArchive.selectedProblemSlug);

  const handleSelectTab = useCallback(
    (tabId) => {
      if (tabId === 'tht') {
        cpproArchive.setSelectedCategory(10);
        cpproArchive.setSearchQuery('');
        cpproArchive.setStatusFilter('all');
        cpproArchive.clearSelectedExam();
      } else if (tabId === 'exams' && activeTab === 'tht') {
        cpproArchive.setSelectedCategory('all');
        cpproArchive.clearSelectedExam();
      }
      setActiveTab(tabId);
      setActiveLessonId(null);
      setFocusMode(false);
    },
    [activeTab, cpproArchive]
  );

  const handleOpenLesson = useCallback((lessonId) => {
    setActiveTab('roadmap');
    setActiveLessonId(lessonId);
    setFocusMode(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenStage = useCallback((stageId) => {
    setRoadmapStageFilter(stageId);
    setActiveTab('roadmap');
    setActiveLessonId(null);
    setFocusMode(false);
  }, []);

  const handleOpenExamCategory = useCallback(
    (categoryId) => {
      cpproArchive.setSelectedCategory(categoryId);
      cpproArchive.setSearchQuery('');
      cpproArchive.setStatusFilter('all');
      cpproArchive.clearSelectedExam();
      setActiveTab(Number(categoryId) === 10 ? 'tht' : 'exams');
      setFocusMode(false);
    },
    [cpproArchive]
  );

  const handleOpenLocalCpproSlug = useCallback(
    (slug) => {
      if (!slug) return;
      setActiveTab('exams');
      setFocusMode(false);
      cpproArchive.openStandaloneProblem(slug);
    },
    [cpproArchive]
  );

  const quickImportRef = useRef(null);
  const [backupToast, setBackupToast] = useState('');

  // Unified v4 backup across all isolated localStorage stores (backwards compatible with v1..v3)
  const handleExportAll = useCallback(() => {
    const payload = {
      version: 4,
      exportedAt: new Date().toISOString(),
      progressMap: progress.progressMap,
      notesMap: progress.notesMap,
      mistakes: progress.mistakes,
      activityDates: progress.activityDates,
      dailyCounts: progress.dailyCounts,
      todayCount: progress.todayCount,
      cpproSolvedMap: cpproArchive.solvedMap,
      cpproMasteryMap: cpproArchive.masteryMap,
      cpproNotesMap: cpproArchive.notesMap,
      practiceSolvedMap: studyExtras.practiceSolvedMap,
      passedQuizzes: studyExtras.passedQuizzes,
      checkedChecklist: studyExtras.checkedChecklist,
      judgeCoachHistory: loadCoachHistory(),
      runnerConfig: loadRunnerConfig(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algopath-hsg-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupToast('Đã xuất bản sao lưu .json!');
    setTimeout(() => setBackupToast(''), 2500);
  }, [progress, cpproArchive.solvedMap, cpproArchive.masteryMap, cpproArchive.notesMap, studyExtras]);

  const handleImportAll = useCallback(
    async (file, mode = 'merge') => {
      if (!file) return false;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
        const hasKnownKey =
          'progressMap' in parsed ||
          'cpproSolvedMap' in parsed ||
          'cpproMasteryMap' in parsed ||
          'judgeCoachHistory' in parsed;
        if (!hasKnownKey) return false;

        if (mode === 'replace') {
          progress.resetData();
          studyExtras.resetAllExtras();
        }

        const ok = await progress.importData(
          new File([text], file.name || 'backup.json', { type: 'application/json' })
        );
        if (!ok) return false;

        if (parsed.cpproSolvedMap && typeof parsed.cpproSolvedMap === 'object') {
          if (mode === 'replace') {
            cpproArchive.replaceSolvedMap(parsed.cpproSolvedMap);
          } else {
            cpproArchive.replaceSolvedMap({ ...cpproArchive.solvedMap, ...parsed.cpproSolvedMap });
          }
        }
        if (parsed.cpproMasteryMap && typeof parsed.cpproMasteryMap === 'object') {
          for (const [slug, val] of Object.entries(parsed.cpproMasteryMap)) {
            const st = typeof val === 'string' ? val : val?.status;
            if (st === 'mastered' || st === 'review' || st === 'unlearned') {
              cpproArchive.setProblemMastery(slug, st);
            }
          }
        }
        if (parsed.cpproNotesMap && typeof parsed.cpproNotesMap === 'object') {
          for (const [slug, noteText] of Object.entries(parsed.cpproNotesMap)) {
            if (typeof noteText === 'string') {
              cpproArchive.saveProblemNote(slug, noteText);
            }
          }
        }
        if (parsed.judgeCoachHistory && typeof parsed.judgeCoachHistory === 'object') {
          try {
            const mergedCoach =
              mode === 'replace'
                ? parsed.judgeCoachHistory
                : { ...loadCoachHistory(), ...parsed.judgeCoachHistory };
            window.localStorage.setItem(COACH_HISTORY_STORAGE_KEY, JSON.stringify(mergedCoach));
          } catch {
            // ignore quota
          }
        }
        if (parsed.runnerConfig && typeof parsed.runnerConfig === 'object') {
          saveRunnerConfig(parsed.runnerConfig);
        }
        studyExtras.restoreExtras({
          practiceSolvedMap: parsed.practiceSolvedMap,
          passedQuizzes: parsed.passedQuizzes,
          checkedChecklist: parsed.checkedChecklist,
        });
        setBackupToast(mode === 'replace' ? 'Đã khôi phục (ghi đè) tiến độ!' : 'Đã gộp tiến độ từ tệp sao lưu!');
        setTimeout(() => setBackupToast(''), 2800);
        return true;
      } catch {
        return false;
      }
    },
    [progress, cpproArchive, studyExtras]
  );

  const handleResetAll = useCallback(() => {
    progress.resetData();
    studyExtras.resetAllExtras();
  }, [progress, studyExtras]);

  const completedLessons = useMemo(
    () => ALL_LESSONS.filter((l) => progress.progressMap[l.id] === 'completed').length,
    [progress.progressMap]
  );

  const reviewLessonsCount = useMemo(
    () => ALL_LESSONS.filter((l) => progress.progressMap[l.id] === 'in_progress').length,
    [progress.progressMap]
  );

  const activeNav = WORKSPACE_NAV_META.find((n) => n.id === activeTab);
  const activeLesson = activeLessonId ? getLessonById(activeLessonId) : null;

  const breadcrumbTrail = useMemo(() => {
    const trail = [{ label: activeNav?.label || 'Tổng quan' }];
    if (activeTab === 'roadmap' && activeLesson) {
      trail.push({ label: `Bài ${activeLesson.id}` });
    } else if (isExamTab) {
      if (cpproArchive.selectedExam) {
        trail.push({ label: cpproArchive.selectedExam.title });
      }
      if (cpproArchive.selectedProblemSummary?.problem_code) {
        trail.push({ label: cpproArchive.selectedProblemSummary.problem_code });
      } else if (cpproArchive.problemDetail?.problem_code) {
        trail.push({ label: cpproArchive.problemDetail.problem_code });
      }
    }
    return trail;
  }, [
    activeNav,
    activeTab,
    isExamTab,
    activeLesson,
    cpproArchive.selectedExam,
    cpproArchive.selectedProblemSummary,
    cpproArchive.problemDetail,
  ]);

  const desktopPaddingClass = effectiveFocusMode
    ? 'lg:pl-0'
    : sidebarCollapsed
      ? 'lg:pl-[68px]'
      : 'lg:pl-[248px]';

  const isSplitProblemOpen = isExamTab && Boolean(cpproArchive.selectedProblemSlug);

  return (
    <div className="min-h-screen text-slate-900 transition-colors dark:text-[#E6EDF3]">
      <WorkspaceSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        mobileOpen={mobileMenuOpen}
        onOpenMobile={() => setMobileMenuOpen(true)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        focusMode={effectiveFocusMode}
        completedLessons={completedLessons}
        reviewLessonsCount={reviewLessonsCount}
        tinSolvedCount={studyExtras.tinSolvedCount}
        cpproSolvedCount={cpproArchive.solvedCount}
        cpproReviewCount={cpproArchive.reviewCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <div className={`min-h-screen transition-[padding] duration-200 ${desktopPaddingClass}`}>
        {/* Desktop Contextual Top Breadcrumb Strip */}
        <div className="sticky top-0 z-20 hidden h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-6 backdrop-blur-md lg:flex dark:border-[#30363D] dark:bg-[#0D1117]/90">
          <nav aria-label="Vị trí hiện tại" className="flex min-w-0 items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handleSelectTab('overview')}
              className="shrink-0 cursor-pointer font-semibold text-slate-500 transition-colors hover:text-blue-600 dark:text-[#8B949E] dark:hover:text-[#58A6FF]"
            >
              AlgoPath HSG
            </button>
            {breadcrumbTrail.map((crumb, idx) => {
              const isLast = idx === breadcrumbTrail.length - 1;
              return (
                <span key={`${crumb.label}-${idx}`} className="flex min-w-0 items-center gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-[#8B949E]" />
                  <span
                    className={`truncate ${
                      isLast
                        ? 'font-semibold text-slate-900 dark:text-[#E6EDF3]'
                        : 'text-slate-500 dark:text-[#8B949E]'
                    }`}
                  >
                    {crumb.label}
                  </span>
                </span>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            {backupToast && (
              <span className="hidden rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-block dark:bg-emerald-950/40 dark:text-emerald-300">
                {backupToast}
              </span>
            )}
            <button
              type="button"
              data-testid="quick-export-backup"
              onClick={handleExportAll}
              title="Sao lưu nhanh tiến độ học tập (.json)"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sao lưu</span>
            </button>
            <button
              type="button"
              data-testid="quick-import-backup"
              onClick={() => quickImportRef.current?.click()}
              title="Khôi phục nhanh tiến độ từ tệp .json"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Khôi phục</span>
            </button>
            <input
              ref={quickImportRef}
              type="file"
              accept="application/json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const ok = await handleImportAll(file, 'merge');
                if (!ok) {
                  setBackupToast('Tệp JSON sao lưu không hợp lệ.');
                  setTimeout(() => setBackupToast(''), 2500);
                }
                e.target.value = '';
              }}
              className="hidden"
            />
            {effectiveFocusMode && (
              <>
                <button
                  type="button"
                  onClick={() => setFocusMode(false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-[#58A6FF] dark:text-[#0D1117]"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Thoát chế độ tập trung (Esc)</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleTheme}
                  aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
                >
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-blue-600" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main Workspace Container */}
        <main
          className={`mx-auto px-4 pt-5 pb-24 sm:px-6 lg:py-6 ${
            isSplitProblemOpen || effectiveFocusMode ? 'max-w-[1480px]' : 'max-w-[1260px]'
          }`}
        >
          {activeTab === 'overview' && (
            <DashboardView
              progressMap={progress.progressMap}
              streak={progress.streak}
              todayCount={progress.todayCount}
              dailyCounts={progress.dailyCounts}
              activityDates={progress.activityDates}
              solvedMap={cpproArchive.solvedMap}
              practiceSolvedMap={studyExtras.practiceSolvedMap}
              passedQuizzes={studyExtras.passedQuizzes}
              cpproSolvedCount={cpproArchive.solvedCount}
              cpproReviewCount={cpproArchive.reviewCount}
              reviewProblems={cpproArchive.reviewProblems}
              tinSolvedCount={studyExtras.tinSolvedCount}
              passedQuizCount={studyExtras.passedQuizCount}
              onNavigate={handleSelectTab}
              onOpenLesson={handleOpenLesson}
              onOpenStage={handleOpenStage}
              onOpenExamCategory={handleOpenExamCategory}
              onOpenLocalCpproSlug={handleOpenLocalCpproSlug}
            />
          )}

          {activeTab === 'roadmap' &&
            (activeLessonId ? (
              <LessonView
                key={activeLessonId}
                lessonId={activeLessonId}
                onBack={() => setActiveLessonId(null)}
                status={progress.progressMap[activeLessonId] || 'not_started'}
                onChangeStatus={progress.setStatus}
                note={progress.notesMap[activeLessonId] || ''}
                onSaveNote={progress.saveNote}
                onAddMistake={progress.addMistake}
                onOpenLesson={handleOpenLesson}
                onOpenCpproSlug={handleOpenLocalCpproSlug}
                quizRecord={studyExtras.passedQuizzes[activeLessonId] || null}
                onQuizPassed={studyExtras.recordQuizResult}
              />
            ) : (
              <CurriculumView
                progressMap={progress.progressMap}
                selectedStage={roadmapStageFilter}
                onSelectStage={setRoadmapStageFilter}
                onOpenLesson={handleOpenLesson}
              />
            ))}

          {activeTab === 'practice' && (
            <PracticeHubView
              practiceSolvedMap={studyExtras.practiceSolvedMap}
              onToggleSolved={studyExtras.togglePracticeSolved}
              onOpenLocalCpproSlug={handleOpenLocalCpproSlug}
            />
          )}

          {activeTab === 'exams' && (
            <ExamArchiveView
              archive={cpproArchive}
              focusMode={effectiveFocusMode}
              onToggleFocusMode={() => setFocusMode((v) => !v)}
              onExitFocusMode={() => setFocusMode(false)}
              onOpenSettings={() => handleSelectTab('settings')}
              onOpenLesson={handleOpenLesson}
            />
          )}

          {activeTab === 'tht' && (
            <ExamArchiveView
              archive={cpproArchive}
              focusMode={effectiveFocusMode}
              onToggleFocusMode={() => setFocusMode((v) => !v)}
              onExitFocusMode={() => setFocusMode(false)}
              onOpenSettings={() => handleSelectTab('settings')}
              onOpenLesson={handleOpenLesson}
              titleOverride="Kho đề Tin học trẻ (Bảng A · B · C)"
              subtitleOverride="Tuyển tập đề thi Tin học trẻ các cấp trong kho CPPro — đọc đề trực tiếp kèm Test Studio & Sinh test mạnh."
            />
          )}

          {activeTab === 'archetypes' && (
            <ArchetypesView onOpenProblem={handleOpenLocalCpproSlug} />
          )}

          {activeTab === 'handbook' && (
            <HandbookView
              checkedChecklist={studyExtras.checkedChecklist}
              onToggleChecklist={studyExtras.toggleChecklistItem}
              onResetChecklist={studyExtras.resetChecklist}
            />
          )}

          {activeTab === 'mistakes' && (
            <MistakeLog
              mistakes={progress.mistakes}
              onAddMistake={progress.addMistake}
              onDeleteMistake={progress.deleteMistake}
            />
          )}

          {activeTab === 'lab' && (
            <LabTools
              onOpenHandbook={() => handleSelectTab('handbook')}
              onOpenSettings={() => handleSelectTab('settings')}
              onOpenLesson={handleOpenLesson}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              onExport={handleExportAll}
              onImport={handleImportAll}
              onReset={handleResetAll}
            />
          )}
        </main>
      </div>
    </div>
  );
}
