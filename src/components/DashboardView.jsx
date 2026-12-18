import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  FolderArchive,
  ListChecks,
} from 'lucide-react';
import { ALL_LESSONS, STAGES } from '../data/curriculum';
import { CPPRO_MISSING_NOTE, CPPRO_TOTAL_PROBLEMS } from '../utils/cppro';
import {
  buildPracticeHeatmap,
  COMPETITION_SPOTLIGHT_LIST,
  getCompetitionIdentity,
} from '../utils/uiHelpers';
import CompetitionIcon from './CompetitionIcon';

const HEATMAP_LEVEL_CLASSES = [
  'bg-slate-100 dark:bg-[#21262D]',
  'bg-emerald-200 dark:bg-emerald-950',
  'bg-emerald-400 dark:bg-emerald-800',
  'bg-emerald-500 dark:bg-emerald-600',
  'bg-emerald-700 dark:bg-emerald-400',
];

function MasteryRing({ percentage, completed, total }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-blue-200/80 bg-white/90 px-5 py-4 shadow-xs dark:border-[#30363D] dark:bg-[#0D1117]/80">
      <div className="relative flex h-24 w-24 items-center justify-center">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-slate-200 dark:text-[#21262D]"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="text-blue-600 transition-[stroke-dashoffset] duration-500 dark:text-[#58A6FF]"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-[#E6EDF3]">
            {clamped}%
          </span>
          <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-[#8B949E]">
            {completed}/{total}
          </span>
        </div>
      </div>
      <span className="mt-2 font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
        Tiến độ lộ trình
      </span>
    </div>
  );
}

export default function DashboardView({
  progressMap,
  streak,
  todayCount,
  dailyCounts = {},
  activityDates = [],
  solvedMap = {},
  practiceSolvedMap = {},
  passedQuizzes = {},
  cpproSolvedCount,
  cpproReviewCount = 0,
  reviewProblems = [],
  tinSolvedCount = 0,
  passedQuizCount = 0,
  onNavigate,
  onOpenLesson,
  onOpenStage,
  onOpenExamCategory,
  onOpenLocalCpproSlug,
}) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const completedLessons = ALL_LESSONS.filter((l) => progressMap[l.id] === 'completed').length;
  const reviewLessons = useMemo(
    () => ALL_LESSONS.filter((l) => progressMap[l.id] === 'in_progress'),
    [progressMap]
  );

  const nextLesson =
    reviewLessons[0] ||
    ALL_LESSONS.find((l) => progressMap[l.id] !== 'completed') ||
    ALL_LESSONS[0];

  const lessonPct = Math.round((completedLessons / ALL_LESSONS.length) * 100);
  const cpproDonePct = Math.min(100, Math.round((cpproSolvedCount / CPPRO_TOTAL_PROBLEMS) * 100));
  const cpproReviewPct = Math.min(
    100 - cpproDonePct,
    Math.round((cpproReviewCount / CPPRO_TOTAL_PROBLEMS) * 100)
  );

  const heatmap = useMemo(
    () =>
      buildPracticeHeatmap({
        dailyCounts,
        activityDates,
        solvedMap,
        practiceSolvedMap,
        passedQuizzes,
        weeks: 16,
      }),
    [dailyCounts, activityDates, solvedMap, practiceSolvedMap, passedQuizzes]
  );

  const totalReviewQueue = reviewLessons.length + reviewProblems.length;

  return (
    <div className="space-y-5">
      {/* Row 1: Calm Study Soft-Tinted Hero + Momentum KPI Stack */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section
          aria-label="Tổng quan lộ trình"
          className="algo-hero flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center lg:col-span-8"
        >
          <div className="min-w-0 flex-1 space-y-3">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-700 uppercase dark:text-[#58A6FF]">
              AlgoPath HSG · Lộ trình C++17 đến VOI
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 [text-wrap:balance] sm:text-3xl dark:text-[#E6EDF3]">
              Luyện thuật toán sắc bén. Chinh phục mọi kỳ thi HSG.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-[#C9D1D9]">
              Hệ thống hóa 52 chuyên đề trọng tâm, Cẩm nang phản xạ C++17, 349 bài tập theo tuần cùng kho 279 đề thi thực chiến CPPro (990 bài đầy đủ, kèm Test Studio & Sinh test mạnh).
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('exams')}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-[#58A6FF] dark:text-[#0D1117] dark:hover:bg-blue-400"
              >
                <FolderArchive className="h-4 w-4 shrink-0" />
                <span>Mở Kho đề thi</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson.id)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3] dark:hover:bg-[#21262D]"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-blue-600 dark:text-[#58A6FF]" />
                <span>Học tiếp bài {nextLesson.id}</span>
              </button>
            </div>
          </div>

          <MasteryRing
            percentage={lessonPct}
            completed={completedLessons}
            total={ALL_LESSONS.length}
          />
        </section>

        {/* Right KPI Stack */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <div className="algo-card flex items-center justify-between gap-4 p-5">
            <div className="min-w-0 space-y-1">
              <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
                Chuỗi luyện tập
              </div>
              <div className="font-mono text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-[#E6EDF3]">
                {streak} ngày
              </div>
              <div className="text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
                Hôm nay: {todayCount} hoạt động · Quiz đạt {passedQuizCount}/{ALL_LESSONS.length}
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-400">
              <Flame className="h-5 w-5" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('exams')}
            className="algo-card group flex cursor-pointer flex-col justify-between gap-3 p-5 text-left transition-colors hover:border-blue-300 dark:hover:border-blue-500/60"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
                  Kho đề thi CPPro
                </div>
                <div className="font-mono text-2xl font-extrabold tracking-tight text-emerald-700 tabular-nums dark:text-emerald-400">
                  {cpproSolvedCount}
                  <span className="text-base font-semibold text-slate-400 dark:text-[#8B949E]">
                    {' '}
                    / {CPPRO_TOTAL_PROBLEMS}
                  </span>
                </div>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-400 dark:group-hover:bg-[#58A6FF] dark:group-hover:text-[#0D1117]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>

            <div className="w-full space-y-1.5">
              {/* Segmented Emerald / Amber / Slate bar */}
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#21262D]">
                {cpproDonePct > 0 && (
                  <div
                    className="h-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                    style={{ width: `${cpproDonePct}%` }}
                  />
                )}
                {cpproReviewPct > 0 && (
                  <div
                    className="h-full bg-amber-400 transition-[width] duration-300 dark:bg-amber-500"
                    style={{ width: `${cpproReviewPct}%` }}
                  />
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8B949E]">
                <span>
                  {cpproReviewCount > 0 ? `Chưa chắc chắn: ${cpproReviewCount}` : 'Đã hoàn thành'}
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-[#E6EDF3]">
                  {cpproDonePct}%
                </span>
              </div>
              <div className="text-[10px] text-slate-400 dark:text-[#8B949E]">{CPPRO_MISSING_NOTE}</div>
            </div>
          </button>
        </div>
      </div>

      {/* Review Queue Card ("Hàng đợi cần ôn lại") */}
      <section
        aria-label="Hàng đợi cần ôn lại"
        data-testid="review-queue-card"
        className="algo-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
                Hàng đợi cần ôn lại
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#8B949E]">
                Tất cả bài học & đề CPPro bạn đánh dấu &ldquo;Chưa chắc chắn&rdquo; để quay lại luyện kỹ.
              </p>
            </div>
          </div>
          <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs font-bold text-amber-800 tabular-nums dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300">
            {totalReviewQueue} mục chờ ôn
          </span>
        </div>

        {totalReviewQueue === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-500 dark:border-[#30363D] dark:bg-[#0D1117]/60 dark:text-[#8B949E]">
            Hàng đợi đang trống. Khi học bài mới hoặc giải đề CPPro chưa tự tin, hãy chọn trạng thái <strong className="text-amber-700 dark:text-amber-400">Chưa chắc chắn</strong> để tự động ghim vào đây.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {reviewLessons.slice(0, 6).map((lesson) => (
              <button
                key={`lesson-${lesson.id}`}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                className="group flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-amber-200/80 bg-amber-50/40 px-3 py-2 text-left transition-colors hover:border-amber-400 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-amber-950/20 dark:hover:border-amber-400/60"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-bold text-amber-700 dark:text-amber-400">
                    BÀI HỌC · {lesson.id}
                  </div>
                  <div className="truncate text-xs font-semibold text-slate-900 dark:text-[#E6EDF3]">
                    {lesson.title}
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              </button>
            ))}

            {reviewProblems.slice(0, 6).map((slug) => (
              <button
                key={`cppro-${slug}`}
                type="button"
                onClick={() => onOpenLocalCpproSlug?.(slug)}
                className="group flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-amber-200/80 bg-amber-50/40 px-3 py-2 text-left transition-colors hover:border-amber-400 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-amber-950/20 dark:hover:border-amber-400/60"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-bold text-amber-700 dark:text-amber-400">
                    KHO ĐỀ CPPRO
                  </div>
                  <div className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-[#E6EDF3]">
                    {slug}
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Row 2: Analytical Bento — 5-Stage Progress Chart & 16-Week Practice Heatmap */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 5-Stage Progress Bar Chart */}
        <section
          aria-label="Biểu đồ tiến độ 5 chặng"
          className="algo-card flex flex-col justify-between p-5 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
                  Tiến độ 5 chặng lộ trình
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
                  {completedLessons}/{ALL_LESSONS.length} hoàn thành · {reviewLessons.length} chưa chắc chắn
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenStage?.('all')}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-[#58A6FF]"
              >
                <span>Lộ trình</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {STAGES.map((stage) => {
                const done = stage.lessons.filter((l) => progressMap[l.id] === 'completed').length;
                const doing = stage.lessons.filter(
                  (l) => progressMap[l.id] === 'in_progress'
                ).length;
                const donePct = Math.round((done / stage.lessons.length) * 100);
                const doingPct = Math.round((doing / stage.lessons.length) * 100);
                const shortTitle = stage.title.replace(/^Chặng \d+:\s*/, '');

                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => onOpenStage?.(stage.id)}
                    className="group -mx-1.5 block w-full cursor-pointer rounded-lg p-1.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-[#21262D]/60"
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 font-mono font-bold text-blue-700 tabular-nums dark:text-[#58A6FF]">
                          C{stage.id}
                        </span>
                        <span className="truncate font-medium text-slate-700 group-hover:text-slate-950 dark:text-[#C9D1D9] dark:group-hover:text-[#E6EDF3]">
                          {shortTitle}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-600 tabular-nums dark:text-[#8B949E]">
                        {done}/{stage.lessons.length} ({donePct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#21262D]">
                      {donePct > 0 && (
                        <div
                          className="h-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                          style={{ width: `${donePct}%` }}
                        />
                      )}
                      {doingPct > 0 && (
                        <div
                          className="h-full bg-amber-400 transition-[width] duration-300 dark:bg-amber-500"
                          style={{ width: `${doingPct}%` }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-[#30363D] dark:text-[#8B949E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-500" />
              Hoàn thành
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400 dark:bg-amber-500" />
              Chưa chắc chắn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-200 dark:bg-[#30363D]" />
              Chưa học
            </span>
          </div>
        </section>

        {/* 16-Week Practice Activity Heatmap */}
        <section
          aria-label="Heatmap luyện tập 16 tuần"
          data-testid="practice-heatmap"
          className="algo-card flex flex-col justify-between p-5 lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
                Heatmap luyện tập 16 tuần gần nhất
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
                {heatmap.totalActivities} hoạt động ghi nhận · {heatmap.activeDays} ngày có luyện tập
              </p>
            </div>

            <div className="min-h-[20px] font-mono text-[11px] font-medium text-slate-600 tabular-nums dark:text-[#C9D1D9]">
              {hoveredDay ? (
                <span>
                  {hoveredDay.label}: {hoveredDay.count} hoạt động
                </span>
              ) : (
                <span className="text-slate-400 dark:text-[#8B949E]">
                  Di chuột vào ô để xem chi tiết ngày
                </span>
              )}
            </div>
          </div>

          <div className="algo-scroll mt-4 overflow-x-auto pb-1">
            <div className="inline-flex min-w-full flex-col gap-1.5">
              {/* Month Labels Row */}
              <div className="flex items-center gap-1.5 pl-7">
                {heatmap.weeks.map((week) => (
                  <div
                    key={week.weekIndex}
                    className="w-4 text-left font-mono text-[10px] font-medium text-slate-400 sm:w-5 xl:w-6 dark:text-[#8B949E]"
                  >
                    {week.monthLabel}
                  </div>
                ))}
              </div>

              {/* 7-Row Day Grid */}
              <div className="flex items-start gap-2">
                <div className="flex w-5 flex-col gap-1.5 pt-0.5 font-mono text-[10px] text-slate-400 dark:text-[#8B949E]">
                  <span className="h-4 leading-4 sm:h-5 sm:leading-5 xl:h-6 xl:leading-6" />
                  <span className="h-4 leading-4 sm:h-5 sm:leading-5 xl:h-6 xl:leading-6">T2</span>
                  <span className="h-4 leading-4 sm:h-5 sm:leading-5 xl:h-6 xl:leading-6" />
                  <span className="h-4 leading-4 sm:h-5 sm:leading-5 xl:h-6 xl:leading-6">T4</span>
                  <span className="h-4 leading-4 sm:h-5 sm:leading-5 xl:h-6 xl:leading-6" />
                  <span className="h-4 leading-4 sm:h-5 sm:leading-5 xl:h-6 xl:leading-6">T6</span>
                  <span className="h-4 leading-4 sm:h-5 sm:leading-5 xl:h-6 xl:leading-6" />
                </div>

                <div className="flex gap-1.5" role="grid" aria-label="Lưới tần suất luyện tập theo ngày">
                  {heatmap.weeks.map((week) => (
                    <div key={week.weekIndex} className="flex flex-col gap-1.5" role="row">
                      {week.days.map((day) => (
                        <button
                          key={day.dateKey}
                          type="button"
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onMouseLeave={() => setHoveredDay(null)}
                          onBlur={() => setHoveredDay(null)}
                          aria-label={`${day.label}: ${day.count} hoạt động`}
                          className={`h-4 w-4 cursor-pointer rounded-[4px] transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 sm:h-5 sm:w-5 xl:h-6 xl:w-6 dark:focus-visible:outline-blue-400 ${
                            HEATMAP_LEVEL_CLASSES[day.level]
                          } ${
                            day.isToday
                              ? 'ring-1 ring-blue-600 ring-offset-1 ring-offset-white dark:ring-[#58A6FF] dark:ring-offset-[#161B22]'
                              : ''
                          }`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-[#30363D] dark:text-[#8B949E]">
            <span>Tổng hợp tự động từ Lộ trình, Bài tập theo tuần, Quiz Themis & Kho đề CPPro</span>
            <div className="flex items-center gap-1.5">
              <span>Ít</span>
              {HEATMAP_LEVEL_CLASSES.map((cls, idx) => (
                <span key={idx} className={`h-3 w-3 rounded-[3px] ${cls}`} />
              ))}
              <span>Nhiều</span>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2.5: C++17 Handbook & Weekly Practice Quick Entry */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('handbook')}
          className="algo-card group flex cursor-pointer items-center justify-between gap-4 p-5 text-left transition-colors hover:border-blue-300 dark:hover:border-blue-500/60"
        >
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/30 dark:text-[#58A6FF]">
              <Code2 className="h-5 w-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="font-mono text-[11px] font-bold text-blue-700 dark:text-[#58A6FF]">
                40 DẠNG C++17 · PHẢN XẠ 30S · STRESS TEST
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                Cẩm nang Phản xạ & Thư viện Code Mẫu Themis
              </div>
              <div className="text-xs text-slate-500 dark:text-[#8B949E]">
                Tra cứu nhanh 4 cấp độ từ Cấp Trường đến VOI, template sol.cpp & checklist 15 phút cuối.
              </div>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:group-hover:text-[#58A6FF]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="algo-card group flex cursor-pointer items-center justify-between gap-4 p-5 text-left transition-colors hover:border-blue-300 dark:hover:border-blue-500/60"
        >
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-400">
              <ListChecks className="h-5 w-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="font-mono text-[11px] font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                {tinSolvedCount}/349 BÀI THEO TUẦN · +36 BÀI VNOJ/CSES/CF
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                Lộ trình Bài tập theo tuần & Tuyển tập OJ
              </div>
              <div className="text-xs text-slate-500 dark:text-[#8B949E]">
                7 chương hệ thống từ cơ bản đến QHĐ/Đồ thị, lọc độ khó và đánh dấu trực tiếp vào Heatmap.
              </div>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:group-hover:text-[#58A6FF]" />
        </button>
      </div>

      {/* Row 3: Competition Category Spotlight Cards */}
      <section aria-label="Kho đề theo giải đấu" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
              Kho đề thi theo kỳ thi trọng điểm
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#8B949E]">
              Chọn nhanh một hệ thống giải để mở thẳng danh sách đề thi tương ứng trong Kho đề CPPro.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExamCategory?.('all')}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-[#58A6FF]"
          >
            <span>Tất cả 279 đề</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPETITION_SPOTLIGHT_LIST.map((item) => {
            const identity = getCompetitionIdentity(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenExamCategory?.(item.id)}
                className="algo-card group flex cursor-pointer items-start justify-between gap-3 p-4 text-left transition-all hover:border-blue-300 dark:hover:border-blue-500/60"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${identity.softBgClass} ${identity.borderClass} ${identity.textClass}`}
                  >
                    <CompetitionIcon name={identity.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className={`font-mono font-bold ${identity.textClass}`}>
                        {identity.code}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-[#30363D]">
                        ·
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums dark:text-[#8B949E]">
                        {item.count} đề
                      </span>
                    </div>
                    <div className="truncate text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                      {item.name}
                    </div>
                    <div className="truncate text-xs text-slate-500 dark:text-[#8B949E]">
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:text-[#8B949E] dark:group-hover:text-[#58A6FF]" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
