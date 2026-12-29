import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Circle, Clock } from 'lucide-react';
import { ALL_LESSONS, EXAM_SCOPES, STAGES } from '../data/curriculum';

const STATUS_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'not_started', label: 'Chưa học' },
  { id: 'in_progress', label: 'Chưa chắc chắn' },
  { id: 'completed', label: 'Hoàn thành' },
];

export default function CurriculumView({
  progressMap,
  selectedStage = 'all',
  onSelectStage,
  onOpenLesson,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [scopeFilter, setScopeFilter] = useState('all');

  const activeScopeSet = useMemo(() => {
    const found = EXAM_SCOPES.find((sc) => sc.id === scopeFilter);
    return found?.lessonIds ? new Set(found.lessonIds) : null;
  }, [scopeFilter]);

  const stats = useMemo(() => {
    let completed = 0;
    let review = 0;
    for (const l of ALL_LESSONS) {
      const s = progressMap[l.id] || 'not_started';
      if (s === 'completed') completed += 1;
      else if (s === 'in_progress') review += 1;
    }
    const unlearned = ALL_LESSONS.length - completed - review;
    return {
      completed,
      review,
      unlearned,
      completedPct: Math.round((completed / ALL_LESSONS.length) * 100),
      reviewPct: Math.round((review / ALL_LESSONS.length) * 100),
    };
  }, [progressMap]);

  const visibleStages = useMemo(() => {
    const base =
      selectedStage === 'all'
        ? STAGES
        : STAGES.filter((s) => Number(s.id) === Number(selectedStage));

    if (statusFilter === 'all' && !activeScopeSet) return base;
    return base
      .map((stage) => ({
        ...stage,
        lessons: stage.lessons.filter((l) => {
          if (activeScopeSet && !activeScopeSet.has(l.id)) return false;
          if (statusFilter !== 'all' && (progressMap[l.id] || 'not_started') !== statusFilter) {
            return false;
          }
          return true;
        }),
      }))
      .filter((stage) => stage.lessons.length > 0);
  }, [selectedStage, statusFilter, activeScopeSet, progressMap]);

  return (
    <div className="space-y-5">
      {/* Header + 52-Tile Mastery Matrix */}
      <section aria-label="Bản đồ làm chủ 52 chuyên đề" className="algo-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">
              C++17 Curriculum · 5 Chặng · 52 Chuyên đề
            </div>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-[#E6EDF3]">
              Lộ trình 52 chuyên đề HSG Tin học
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#8B949E]">
              Nhấp trực tiếp vào bất kỳ ô bài học nào để mở lý thuyết C++17, sơ đồ Mermaid, bảng Trace, Quiz Themis và ghi chú cá nhân.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              Hoàn thành: {stats.completed}/{ALL_LESSONS.length}
            </span>
            <span className="text-slate-300 dark:text-[#30363D]" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              Chưa chắc chắn: {stats.review}
            </span>
          </div>
        </div>

        {/* Segmented Mastery Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#21262D]">
            {stats.completedPct > 0 && (
              <div
                className="h-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                style={{ width: `${stats.completedPct}%` }}
              />
            )}
            {stats.reviewPct > 0 && (
              <div
                className="h-full bg-amber-400 transition-[width] duration-300 dark:bg-amber-500"
                style={{ width: `${stats.reviewPct}%` }}
              />
            )}
          </div>
        </div>

        {/* 52-Tile Matrix */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-[#30363D] dark:bg-[#0D1117]/70">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-[#8B949E]">
            <span className="font-mono font-semibold text-slate-700 dark:text-[#E6EDF3]">
              Ma trận làm chủ 52 bài học
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] border border-slate-300 bg-white dark:border-[#30363D] dark:bg-[#161B22]" />
                Chưa học ({stats.unlearned})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-amber-400 dark:bg-amber-500" />
                Chưa chắc chắn ({stats.review})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-600 dark:bg-emerald-500" />
                Hoàn thành ({stats.completed})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 md:grid-cols-13">
            {ALL_LESSONS.map((lesson) => {
              const status = progressMap[lesson.id] || 'not_started';
              const dimmed = activeScopeSet && !activeScopeSet.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  title={`${lesson.id}: ${lesson.title}`}
                  className={`flex h-9 cursor-pointer items-center justify-center rounded-md border font-mono text-[11px] font-semibold tabular-nums transition-all hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 sm:h-8 dark:focus-visible:outline-blue-400 ${
                    dimmed ? 'opacity-30 hover:opacity-80' : ''
                  } ${
                    status === 'completed'
                      ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#0D1117]'
                      : status === 'in_progress'
                        ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-500/70 dark:bg-amber-500/20 dark:text-amber-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-700 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#8B949E] dark:hover:border-blue-500 dark:hover:text-[#E6EDF3]'
                  }`}
                >
                  {lesson.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exam Scope Tags */}
        <div
          role="group"
          aria-label="Lọc theo phạm vi thi"
          className="mt-4 flex flex-wrap items-center gap-1.5"
        >
          <span className="mr-1 font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
            Phạm vi thi:
          </span>
          {EXAM_SCOPES.map((sc) => {
            const active = scopeFilter === sc.id;
            const total = sc.lessonIds ? sc.lessonIds.length : ALL_LESSONS.length;
            const done = sc.lessonIds
              ? sc.lessonIds.filter((id) => progressMap[id] === 'completed').length
              : stats.completed;
            return (
              <button
                key={sc.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScopeFilter(sc.id)}
                className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? sc.id === 'cum-01'
                      ? 'border-violet-600 bg-violet-600 text-white dark:border-violet-500 dark:bg-violet-500 dark:text-[#0D1117]'
                      : sc.id === 'cap-truong'
                        ? 'border-cyan-600 bg-cyan-600 text-white dark:border-cyan-500 dark:bg-cyan-500 dark:text-[#0D1117]'
                        : 'border-slate-800 bg-slate-800 text-white dark:border-[#E6EDF3] dark:bg-[#E6EDF3] dark:text-[#0D1117]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#8B949E] dark:hover:bg-[#21262D]'
                }`}
              >
                <span>{sc.label}</span>
                <span className="font-mono text-[11px] opacity-80 tabular-nums">
                  {sc.lessonIds ? `${done}/${total}` : total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Stage & Status Filters */}
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Lọc theo chặng lộ trình"
            className="algo-scroll flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            <button
              type="button"
              aria-pressed={selectedStage === 'all'}
              onClick={() => onSelectStage?.('all')}
              className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedStage === 'all'
                  ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500 dark:text-[#0D1117]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
              }`}
            >
              <span>Tất cả chặng</span>
              <span className="font-mono text-[11px] opacity-80 tabular-nums">{ALL_LESSONS.length}</span>
            </button>

            {STAGES.map((stage) => {
              const active = Number(selectedStage) === Number(stage.id);
              const done = stage.lessons.filter((l) => progressMap[l.id] === 'completed').length;
              return (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectStage?.(stage.id)}
                  className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500 dark:text-[#0D1117]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
                  }`}
                >
                  <span>Chặng {stage.id}</span>
                  <span className="font-mono text-[11px] opacity-80 tabular-nums">
                    {done}/{stage.lessons.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Lọc theo trạng thái làm chủ"
            className="algo-scroll flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            {STATUS_FILTERS.map((sf) => {
              const active = statusFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(sf.id)}
                  className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? sf.id === 'completed'
                        ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#0D1117]'
                        : sf.id === 'in_progress'
                          ? 'border-amber-500 bg-amber-500 text-white dark:text-[#0D1117]'
                          : 'border-slate-800 bg-slate-800 text-white dark:border-[#E6EDF3] dark:bg-[#E6EDF3] dark:text-[#0D1117]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#8B949E] dark:hover:bg-[#21262D]'
                  }`}
                >
                  {sf.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Empty State */}
      {visibleStages.length === 0 && (
        <div className="algo-card p-8 text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-[#8B949E]">
            Không có bài học nào khớp trạng thái lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setScopeFilter('all');
              onSelectStage?.('all');
            }}
            className="mt-3 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-blue-400"
          >
            Hiện toàn bộ 52 bài học
          </button>
        </div>
      )}

      {/* Stage Lesson Lists */}
      {visibleStages.map((stage) => {
        const fullStage = STAGES.find((s) => s.id === stage.id) || stage;
        const doneCount = fullStage.lessons.filter((l) => progressMap[l.id] === 'completed').length;
        const reviewCount = fullStage.lessons.filter((l) => progressMap[l.id] === 'in_progress').length;
        const donePct = Math.round((doneCount / fullStage.lessons.length) * 100);
        const reviewPct = Math.round((reviewCount / fullStage.lessons.length) * 100);

        return (
          <section key={stage.id} className="algo-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-[#30363D] dark:bg-[#0D1117]/60">
              <div className="min-w-0">
                <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-[#E6EDF3]">
                  {stage.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#8B949E]">{stage.subtitle}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <div className="hidden h-2 w-28 overflow-hidden rounded-full bg-slate-200 sm:flex dark:bg-[#21262D]">
                  {donePct > 0 && (
                    <div
                      className="h-full bg-emerald-600 dark:bg-emerald-500"
                      style={{ width: `${donePct}%` }}
                    />
                  )}
                  {reviewPct > 0 && (
                    <div
                      className="h-full bg-amber-400 dark:bg-amber-500"
                      style={{ width: `${reviewPct}%` }}
                    />
                  )}
                </div>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-[#C9D1D9]">
                  {doneCount}/{fullStage.lessons.length}
                </span>
              </div>
            </div>

            <ul className="divide-y divide-slate-200/80 dark:divide-[#21262D]">
              {stage.lessons.map((lesson) => {
                const status = progressMap[lesson.id] || 'not_started';
                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="group flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-blue-50/40 dark:hover:bg-[#21262D]/60"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {status === 'completed' ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : status === 'in_progress' ? (
                          <Clock className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-[#30363D]" />
                        )}
                        <span className="w-10 shrink-0 font-mono text-xs font-bold text-blue-700 tabular-nums dark:text-blue-400">
                          {lesson.id}
                        </span>
                        <span className="truncate text-sm font-medium text-slate-800 group-hover:text-slate-950 dark:text-[#E6EDF3] dark:group-hover:text-white">
                          {lesson.title}
                        </span>
                        {lesson.visualizerType && (
                          <span className="hidden shrink-0 font-mono text-[11px] font-medium text-blue-600 md:inline dark:text-blue-400">
                            · Mô phỏng
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {status === 'in_progress' && (
                          <span className="hidden rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 sm:inline dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300">
                            Chưa chắc chắn
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-[#8B949E] dark:group-hover:text-blue-400" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
