import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  ExternalLink,
  FolderArchive,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  CPPRO_MISSING_NOTE,
  CPPRO_TOTAL_PROBLEMS,
  formatScore,
  getExamCompletion,
  getExamMetaSummary,
} from '../../utils/cppro';
import { getCompetitionIdentity } from '../../utils/uiHelpers';
import CompetitionIcon from '../CompetitionIcon';
import ProblemReader from './ProblemReader';

function ExamListSkeleton() {
  return (
    <div className="animate-pulse divide-y divide-slate-200/80 dark:divide-[#30363D]">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="space-y-2 p-4">
          <div className="h-4 w-4/5 rounded bg-slate-200 dark:bg-[#21262D]" />
          <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-[#21262D]" />
        </div>
      ))}
    </div>
  );
}

function ProblemListSkeleton() {
  return (
    <div className="animate-pulse divide-y divide-slate-200/80 dark:divide-[#30363D]">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 p-4">
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-[#21262D]" />
            <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-[#21262D]" />
          </div>
          <div className="h-6 w-16 rounded bg-slate-200 dark:bg-[#21262D]" />
        </div>
      ))}
    </div>
  );
}

export default function ExamArchiveView({
  archive,
  focusMode = false,
  onToggleFocusMode,
  onExitFocusMode,
  onOpenSettings,
  onOpenLesson,
  titleOverride = '',
  subtitleOverride = '',
}) {
  const {
    activeCategories,
    categoryMap,
    categoryCounts,
    catalog,
    filteredExams,
    catalogState,
    catalogError,
    retryCatalog,

    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    statusFilter,
    setStatusFilter,
    archetypeFilter,
    setArchetypeFilter,
    bankFilter,
    setBankFilter,
    judgeSpecsIndex,
    localBankIds,
    availableArchetypes,
    problemTagsMap,

    masteryMap,
    solvedCount,
    reviewCount,
    setProblemMastery,
    notesMap,
    saveProblemNote,
    examProblemsCache,

    selectedExam,
    examState,
    examError,
    examProblems,
    selectExam,
    clearSelectedExam,
    retryExam,

    selectedProblemSlug,
    selectedProblemSummary,
    problemState,
    problemError,
    problemDetail,
    selectProblem,
    openStandaloneProblem,
    closeProblemReader,
    retryProblem,
  } = archive;

  const localBankSet = useMemo(() => new Set(localBankIds || []), [localBankIds]);
  const bankProblemsList = useMemo(() => {
    const map = judgeSpecsIndex?.problems || {};
    return Object.entries(map)
      .filter(([slug, info]) => {
        if (bankFilter === 'bank') return Boolean(info?.bank);
        if (bankFilter === 'local') return localBankSet.has(slug);
        if (bankFilter === 'samples') return Number(info?.sc || 0) > 0;
        return false;
      })
      .map(([slug, info]) => ({ slug, ...info }))
      .sort((a, b) => a.slug.localeCompare(b.slug));
  }, [judgeSpecsIndex, bankFilter, localBankSet]);

  const bankCountTotal = useMemo(() => {
    const map = judgeSpecsIndex?.problems || {};
    return Object.values(map).filter((info) => Boolean(info?.bank)).length;
  }, [judgeSpecsIndex]);

  const samplesCountTotal = useMemo(() => {
    const map = judgeSpecsIndex?.problems || {};
    return Object.values(map).filter((info) => Number(info?.sc || 0) > 0).length;
  }, [judgeSpecsIndex]);

  const currentProblemIndex = useMemo(() => {
    if (!selectedProblemSlug) return -1;
    return examProblems.findIndex((p) => p.public_slug === selectedProblemSlug);
  }, [examProblems, selectedProblemSlug]);

  const filteredExamProblems = useMemo(() => {
    return examProblems.filter((p) => {
      const st = masteryMap[p.public_slug]?.status || 'unlearned';
      if (statusFilter === 'mastered' && st !== 'mastered') return false;
      if (statusFilter === 'review' && st !== 'review') return false;
      if (statusFilter === 'unlearned' && st !== 'unlearned') return false;
      if (archetypeFilter && archetypeFilter !== 'all' && problemTagsMap) {
        const tags = problemTagsMap[p.public_slug]?.archetypes || [];
        if (!tags.includes(archetypeFilter)) return false;
      }
      if (bankFilter && bankFilter !== 'all') {
        const info = judgeSpecsIndex?.problems?.[p.public_slug];
        if (bankFilter === 'bank' && !info?.bank) return false;
        if (bankFilter === 'local' && !localBankSet.has(p.public_slug)) return false;
        if (bankFilter === 'samples' && !(Number(info?.sc || 0) > 0)) return false;
      }
      return true;
    });
  }, [examProblems, statusFilter, masteryMap, archetypeFilter, problemTagsMap, bankFilter, judgeSpecsIndex, localBankSet]);

  const selectedExamMeta = useMemo(
    () => (selectedExam ? getExamMetaSummary(selectedExam) : null),
    [selectedExam]
  );

  const selectedExamCompletion = useMemo(
    () => (selectedExam ? getExamCompletion(selectedExam, masteryMap, examProblemsCache) : null),
    [selectedExam, masteryMap, examProblemsCache]
  );

  const selectedExamIdentity = useMemo(
    () => (selectedExam ? getCompetitionIdentity(selectedExam.category) : null),
    [selectedExam]
  );

  const masteredPct = Math.min(100, Math.round((solvedCount / CPPRO_TOTAL_PROBLEMS) * 100));
  const reviewPct = Math.min(
    100 - masteredPct,
    Math.round((reviewCount / CPPRO_TOTAL_PROBLEMS) * 100)
  );

  const mobileStep = selectedProblemSlug
    ? 'reader'
    : selectedExam || bankFilter === 'bank' || bankFilter === 'local'
      ? 'problems'
      : 'exams';
  const isReaderExpanded = Boolean(selectedProblemSlug);

  const handleSelectExam = (exam) => {
    selectExam(exam);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectProblem = (problem) => {
    selectProblem(problem);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToProblems = () => {
    onExitFocusMode?.();
    closeProblemReader();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setStatusFilter('all');
    setArchetypeFilter('all');
  };

  const cycleProblemMastery = (problem) => {
    const cur = masteryMap[problem.public_slug]?.status || 'unlearned';
    const next = cur === 'unlearned' ? 'review' : cur === 'review' ? 'mastered' : 'unlearned';
    setProblemMastery(problem.public_slug, next, {
      examId: selectedExam?.id ?? null,
      title: problem.title,
      problemCode: problem.problem_code,
    });
  };

  const statusOptions = [
    { id: 'all', label: 'Tất cả' },
    { id: 'unlearned', label: 'Chưa học' },
    { id: 'review', label: 'Chưa chắc chắn' },
    { id: 'mastered', label: 'Hoàn thành' },
  ];

  return (
    <section aria-label="Kho đề thi" className="space-y-4">
      {/* Header + Filter Deck (hidden while reading a problem for full split-pane workspace) */}
      {!isReaderExpanded && (
        <div
          className={`algo-card p-4 sm:p-5 ${
            mobileStep !== 'exams' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
                CPPro Static Archive · 279 Đề thi · {CPPRO_TOTAL_PROBLEMS} Bài khả dụng
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-[#E6EDF3]">
                {titleOverride || 'Kho đề thi CPPro'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-[#8B949E]">
                {subtitleOverride ||
                  `Tuyển tập ${catalog.length > 0 ? catalog.length : 279} đề thi HSG Quốc gia (VOI), Chọn ĐTQG, HSG Tỉnh, Tin học trẻ và Tuyển sinh 10 Chuyên.`}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-[#8B949E]">
                Lưu ý dữ liệu nguồn: {CPPRO_MISSING_NOTE}.
              </p>
            </div>

            {/* Segmented Progress Meter */}
            <div
              data-testid="cppro-stats-counter"
              className="flex shrink-0 flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 sm:min-w-[260px] dark:border-[#30363D] dark:bg-[#0D1117]"
            >
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="font-medium text-slate-600 dark:text-[#8B949E]">
                  Tiến độ kho đề
                </span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                  {solvedCount} / {CPPRO_TOTAL_PROBLEMS} bài
                </span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#21262D]">
                {masteredPct > 0 && (
                  <div
                    className="h-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                    style={{ width: `${masteredPct}%` }}
                  />
                )}
                {reviewPct > 0 && (
                  <div
                    className="h-full bg-amber-500 transition-[width] duration-300 dark:bg-amber-400"
                    style={{ width: `${reviewPct}%` }}
                  />
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums dark:text-[#8B949E]">
                <span>Hoàn thành: {solvedCount}</span>
                <span className="text-amber-700 dark:text-amber-400">
                  Cần ôn: {reviewCount}
                </span>
              </div>
            </div>
          </div>

          {/* Search + 3-State Mastery Filter + Optional Archetype Dropdown */}
          <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <label htmlFor="cppro-exam-search" className="sr-only">
                Tìm kiếm đề thi
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="cppro-exam-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm đề thi (tên, tỉnh, năm, mã kỳ thi)..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:placeholder:text-[#8B949E]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-[#21262D]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {availableArchetypes.length > 0 && (
              <select
                aria-label="Lọc theo dạng bài"
                value={archetypeFilter}
                onChange={(e) => setArchetypeFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
              >
                <option value="all">Tất cả dạng bài</option>
                {availableArchetypes.map((arch) => (
                  <option key={arch} value={arch}>
                    {arch}
                  </option>
                ))}
              </select>
            )}

            <div
              role="group"
              aria-label="Lọc theo trạng thái thành thạo"
              className="algo-scroll inline-flex max-w-full shrink-0 items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-[#30363D] dark:bg-[#0D1117]"
            >
              {statusOptions.map((opt) => {
                const active = statusFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(opt.id)}
                    className={`min-h-[32px] cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-blue-600 text-white dark:bg-[#2563EB]'
                        : 'text-slate-600 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bank / Standalone Judge Filter Pills */}
          <div
            role="group"
            aria-label="Lọc theo kho bộ test độc lập"
            data-testid="bank-filter-pills"
            className="algo-scroll mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5"
          >
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'bank', label: `Có sẵn gen+brute (${bankCountTotal || 38})` },
              { id: 'local', label: `Đã lưu trên máy (${localBankSet.size})` },
              { id: 'samples', label: `Có Sample (${samplesCountTotal || 988})` },
            ].map((opt) => {
              const active = bankFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBankFilter(opt.id)}
                  className={`inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#161B22]'
                  }`}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Category Filter Chips */}
          <div
            role="group"
            aria-label="Lọc theo danh mục kỳ thi"
            className="algo-scroll mt-3.5 flex items-center gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#2563EB]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]'
              }`}
            >
              <span>Tất cả</span>
              <span className="font-mono text-[11px] opacity-80 tabular-nums">{catalog.length}</span>
            </button>

            {activeCategories.map((cat) => {
              const active = Number(selectedCategory) === Number(cat.id);
              const count = categoryCounts.get(cat.id) || 0;
              const identity = getCompetitionIdentity(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#2563EB]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]'
                  }`}
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full ${identity.dotClass}`} />
                  <span>{cat.name}</span>
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Catalog Error State */}
      {catalogState === 'error' && (
        <div className="algo-card flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <AlertTriangle className="h-9 w-9 text-rose-500" />
          <div className="max-w-md space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-[#E6EDF3]">
              Lỗi tải dữ liệu kho đề thi
            </h2>
            <p className="text-sm text-slate-600 dark:text-[#8B949E]">{catalogError}</p>
          </div>
          <button
            type="button"
            onClick={retryCatalog}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Master-Detail Layout OR Full-Width Split-Pane Problem Reader */}
      {catalogState !== 'error' && (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* LEFT PANE: Exam List (hidden when ProblemReader split-pane is active so Statement + Studio get full width) */}
          {!isReaderExpanded && (
            <div
              data-testid="exam-list-pane"
              className={`algo-card overflow-hidden lg:col-span-4 ${
                mobileStep !== 'exams' ? 'hidden lg:block' : 'block'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                <span className="text-xs font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
                  Danh sách đề thi
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
                  {catalogState === 'loading' ? '...' : `${filteredExams.length} đề`}
                </span>
              </div>

              {catalogState === 'loading' || catalogState === 'idle' ? (
                <ExamListSkeleton />
              ) : filteredExams.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2.5 px-5 py-12 text-center">
                  <FolderArchive className="h-8 w-8 text-slate-400" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-[#E6EDF3]">
                    Không tìm thấy đề thi phù hợp
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-1 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              ) : (
                <ul
                  aria-label="Danh sách đề thi lọc được"
                  className="algo-scroll divide-y divide-slate-200/80 lg:max-h-[calc(100vh-300px)] lg:overflow-y-auto dark:divide-[#30363D]"
                >
                  {filteredExams.map((exam) => {
                    const isSelected = selectedExam?.id === exam.id;
                    const meta = getExamMetaSummary(exam);
                    const identity = getCompetitionIdentity(exam.category);
                    const categoryName =
                      categoryMap.get(exam.category)?.name || meta.categoryName || 'Khác';
                    const completion = getExamCompletion(exam, masteryMap, examProblemsCache);
                    const isCompleted =
                      completion.total != null &&
                      completion.total > 0 &&
                      completion.done >= completion.total;

                    return (
                      <li key={exam.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectExam(exam)}
                          aria-current={isSelected ? 'true' : undefined}
                          className={`group flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                            isSelected
                              ? 'bg-blue-50/80 dark:bg-blue-950/30'
                              : 'hover:bg-slate-50 dark:hover:bg-[#0D1117]/60'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <span className={`h-2 w-2 shrink-0 rounded-full ${identity.dotClass}`} />
                              <span className={`font-mono font-bold ${identity.textClass}`}>
                                {identity.code}
                              </span>
                              <span aria-hidden="true" className="text-slate-300 dark:text-[#30363D]">
                                ·
                              </span>
                              <span className="truncate text-slate-500 dark:text-[#8B949E]">
                                {categoryName}
                              </span>
                            </div>

                            <div className="text-sm leading-snug font-semibold text-slate-900 dark:text-[#E6EDF3]">
                              {exam.title}
                            </div>

                            {meta.metaText && (
                              <div className="text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
                                {meta.metaText}
                              </div>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                            {(completion.isExact || completion.done > 0) &&
                              completion.total != null && (
                                <span
                                  className={`font-mono text-xs font-semibold tabular-nums ${
                                    isCompleted
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : completion.done > 0
                                        ? 'text-blue-700 dark:text-[#58A6FF]'
                                        : 'text-slate-400 dark:text-[#6E7681]'
                                  }`}
                                >
                                  {completion.done}/{completion.total}
                                </span>
                              )}
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-[#6E7681] dark:group-hover:text-[#58A6FF]" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* RIGHT PANE: Problem List OR Full Split-Pane Problem Reader */}
          <div
            className={`min-w-0 ${
              isReaderExpanded
                ? 'lg:col-span-12'
                : `lg:col-span-8 ${mobileStep === 'exams' ? 'hidden lg:block' : 'block'}`
            }`}
          >
            {selectedProblemSlug ? (
              <ProblemReader
                exam={selectedExam}
                examProblems={examProblems}
                masteryMap={masteryMap}
                categoryIdentity={selectedExamIdentity}
                problemSummary={selectedProblemSummary}
                problemDetail={problemDetail}
                problemState={problemState}
                problemError={problemError}
                masteryStatus={masteryMap[selectedProblemSlug]?.status || 'unlearned'}
                onChangeMastery={setProblemMastery}
                problemNote={notesMap[selectedProblemSlug] || ''}
                onSaveNote={saveProblemNote}
                onBackToProblems={handleBackToProblems}
                onRetry={retryProblem}
                onSelectProblem={handleSelectProblem}
                problemIndex={currentProblemIndex}
                totalProblems={examProblems.length}
                onPrevProblem={() => {
                  if (currentProblemIndex > 0) {
                    handleSelectProblem(examProblems[currentProblemIndex - 1]);
                  }
                }}
                onNextProblem={() => {
                  if (currentProblemIndex >= 0 && currentProblemIndex < examProblems.length - 1) {
                    handleSelectProblem(examProblems[currentProblemIndex + 1]);
                  }
                }}
                focusMode={focusMode}
                onToggleFocusMode={onToggleFocusMode}
                onExitFocusMode={onExitFocusMode}
                onOpenSettings={onOpenSettings}
                onOpenLesson={onOpenLesson}
              />
            ) : selectedExam ? (
              <div className="algo-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 lg:hidden dark:border-[#30363D] dark:bg-[#0D1117]">
                  <button
                    type="button"
                    onClick={clearSelectedExam}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-200/70 dark:text-[#C9D1D9]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Danh sách đề thi</span>
                  </button>
                </div>

                {/* Selected Exam Header */}
                <div className="border-b border-slate-200 p-5 sm:p-6 dark:border-[#30363D]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      {selectedExamIdentity && (
                        <div
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${selectedExamIdentity.softBgClass} ${selectedExamIdentity.borderClass} ${selectedExamIdentity.textClass}`}
                        >
                          <CompetitionIcon name={selectedExamIdentity.icon} className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-[#8B949E]">
                          {selectedExamIdentity && (
                            <span className={`font-mono font-bold ${selectedExamIdentity.textClass}`}>
                              {selectedExamIdentity.code}
                            </span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700 dark:text-[#C9D1D9]">
                            {categoryMap.get(selectedExam.category)?.name ||
                              selectedExamMeta?.categoryName ||
                              'Đề thi'}
                          </span>
                          {selectedExamMeta?.examDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{selectedExamMeta.examDate}</span>
                            </>
                          )}
                        </div>
                        <h2 className="text-lg font-extrabold tracking-tight text-slate-900 [text-wrap:balance] sm:text-xl dark:text-[#E6EDF3]">
                          {selectedExam.title}
                        </h2>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {selectedExamCompletion && selectedExamCompletion.total != null && (
                        <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-800 tabular-nums dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
                          Hoàn thành: {selectedExamCompletion.done}/{selectedExamCompletion.total}
                        </span>
                      )}
                      {selectedExamMeta?.solutionUrl && (
                        <a
                          href={selectedExamMeta.solutionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
                        >
                          <span>Lời giải tham khảo</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Problems List */}
                {examState === 'loading' ? (
                  <ProblemListSkeleton />
                ) : examState === 'error' ? (
                  <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                    <AlertTriangle className="h-8 w-8 text-rose-500" />
                    <p className="text-sm text-slate-600 dark:text-[#8B949E]">{examError}</p>
                    <button
                      type="button"
                      onClick={retryExam}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>Thử lại</span>
                    </button>
                  </div>
                ) : filteredExamProblems.length === 0 ? (
                  <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-[#8B949E]">
                    {examProblems.length === 0
                      ? 'Đề thi này chưa có bài tập nào được liệt kê.'
                      : 'Không có bài nào khớp với bộ lọc hiện tại.'}
                  </div>
                ) : (
                  <ul
                    aria-label="Danh sách bài tập trong đề thi"
                    className="divide-y divide-slate-200/80 dark:divide-[#30363D]"
                  >
                    {filteredExamProblems.map((problem, idx) => {
                      const st = masteryMap[problem.public_slug]?.status || 'unlearned';
                      const pts = formatScore(problem.points);

                      return (
                        <li
                          key={problem.public_slug || problem.id || idx}
                          className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50 sm:px-6 dark:hover:bg-[#0D1117]/60"
                        >
                          <button
                            type="button"
                            onClick={() => cycleProblemMastery(problem)}
                            title="Chuyển nhanh: Chưa học → Chưa chắc chắn → Hoàn thành"
                            aria-label={`Đổi trạng thái bài ${problem.title}`}
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-[#21262D]"
                          >
                            {st === 'mastered' ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            ) : st === 'review' ? (
                              <Clock className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-300 hover:text-slate-500 dark:text-[#484F58]" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSelectProblem(problem)}
                            className="group flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-4 py-0.5 text-left"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-slate-900 dark:text-[#E6EDF3]">
                                  {problem.problem_code}
                                </span>
                                {st === 'mastered' && (
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    · Hoàn thành
                                  </span>
                                )}
                                {st === 'review' && (
                                  <span className="font-semibold text-amber-700 dark:text-amber-400">
                                    · Chưa chắc chắn
                                  </span>
                                )}
                                {localBankSet.has(problem.public_slug) ? (
                                  <span className="rounded bg-blue-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-[#58A6FF]">
                                    Đã lưu
                                  </span>
                                ) : judgeSpecsIndex?.problems?.[problem.public_slug]?.bank ? (
                                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    gen+brute
                                  </span>
                                ) : Number(judgeSpecsIndex?.problems?.[problem.public_slug]?.sc || 0) > 0 ? (
                                  <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                                    Sample
                                  </span>
                                ) : null}
                              </div>
                              <div className="truncate text-sm font-semibold text-slate-800 group-hover:text-blue-700 sm:text-[15px] dark:text-[#C9D1D9] dark:group-hover:text-[#58A6FF]">
                                {problem.title}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              {pts && (
                                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-[#8B949E]">
                                  {pts} đ
                                </span>
                              )}
                              <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-[#6E7681] dark:group-hover:text-[#58A6FF]" />
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : bankFilter === 'bank' || bankFilter === 'local' ? (
              <div className="algo-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 lg:hidden dark:border-[#30363D] dark:bg-[#0D1117]">
                  <button
                    type="button"
                    onClick={() => setBankFilter('all')}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200/70 dark:text-[#C9D1D9]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Quay lại danh sách đề</span>
                  </button>
                </div>
                <div className="border-b border-slate-200 px-5 py-4 dark:border-[#30363D]">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-[#E6EDF3]">
                    {bankFilter === 'bank'
                      ? `Kho ${bankProblemsList.length} bài độc lập đã kiểm chứng (Sample + gen + brute)`
                      : `Bài có bộ test tự lưu trong C:\\CP_Data\\local_tests (${bankProblemsList.length})`}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8B949E]">
                    Nhấp trực tiếp vào bài để mở Test Studio và chấm offline bằng g++ ngay lập tức.
                  </p>
                </div>
                {bankProblemsList.length === 0 ? (
                  <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-[#8B949E]">
                    Chưa có bài nào trong nhóm lọc này.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-200/80 dark:divide-[#30363D]">
                    {bankProblemsList.map((item) => (
                      <li key={item.slug}>
                        <button
                          type="button"
                          onClick={() => openStandaloneProblem?.(item.slug)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-[#0D1117]/60"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">
                                {item.slug}
                              </span>
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                {item.arch || 'verified'}
                              </span>
                              <span className="font-mono text-[11px] text-slate-500 dark:text-[#8B949E]">
                                {item.io === 'freopen' ? 'Themis freopen' : 'stdio'} · {item.sc || 0} sample
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className="algo-card flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#58A6FF]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
                  Chọn một đề thi để bắt đầu luyện tập
                </h2>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#8B949E]">
                  Nhấp vào đề thi bên trái để đọc đề trực tiếp trên web, mở Split-Pane Code &amp; Sinh Test Mạnh và đánh dấu 3 mức độ thành thạo.
                </p>

                {activeCategories.length > 0 && (
                  <div className="mt-6 grid w-full max-w-xl grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {activeCategories.slice(0, 6).map((cat) => {
                      const identity = getCompetitionIdentity(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategory(cat.id)}
                          className="group flex cursor-pointer flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-[#30363D] dark:bg-[#0D1117] dark:hover:border-[#58A6FF]/50"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className={`h-2 w-2 rounded-full ${identity.dotClass}`} />
                            <span className={`font-mono text-[11px] font-bold ${identity.textClass}`}>
                              {identity.code}
                            </span>
                          </div>
                          <span className="mt-1.5 line-clamp-1 text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">
                            {cat.name}
                          </span>
                          <span className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-[#8B949E]">
                            {categoryCounts.get(cat.id) || 0} đề thi
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
