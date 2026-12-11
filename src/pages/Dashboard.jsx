import { useMemo } from 'react';
import {
  Flame,
  Target,
  Play,
  CheckCircle2,
  TrendingUp,
  BookMarked,
  Trophy,
  Sparkles,
  Layers,
  Clock,
} from 'lucide-react';
import { STAGES, CURRICULUM, compareLessonId } from '../data/curriculum';
import { getLocalDateString } from '../hooks/useProgress';

const STAGE_LEVEL_LABELS = {
  0: { badge: 'Nhập môn C++', short: 'Từ số 0' },
  1: { badge: 'HSG Cấp Trường', short: 'Cấp Trường' },
  2: { badge: 'HSG Cụm / Quận', short: 'Cụm / Quận' },
  3: { badge: 'HSG Tỉnh / TP', short: 'Tỉnh / TP' },
  4: { badge: 'Đội tuyển VOI', short: 'Quốc gia (VOI)' },
};

const DIFFICULTY_TOOLTIP_STYLES = {
  'Cơ bản': 'bg-sky-500/20 text-sky-300 border-sky-400/30',
  'Trung bình': 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  'Nâng cao': 'bg-rose-500/20 text-rose-300 border-rose-400/30',
  Khó: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
  VOI: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
};

function getRecent7Days(studyDates = []) {
  const studySet = new Set(studyDates);
  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const days = [];
  const now = new Date();

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = getLocalDateString(d);
    days.push({
      key,
      label: dayNames[d.getDay()],
      isToday: i === 0,
      studied: studySet.has(key),
    });
  }
  return days;
}

export function Dashboard({
  progressMap = {},
  mistakes = [],
  studyDates = [],
  streak = 0,
  todayCount = 0,
  dailyGoal = 2,
  lastLessonId = null,
  onOpenLesson,
}) {
  const totalLessons = CURRICULUM.length;

  const resumeLesson = useMemo(() => {
    if (lastLessonId) {
      const found = CURRICULUM.find((item) => item.id === lastLessonId);
      if (found) return found;
    }
    return CURRICULUM[0];
  }, [lastLessonId]);

  const stats = useMemo(() => {
    const stageStats = STAGES.map((stage) => {
      const lessons = CURRICULUM.filter((item) => item.stage === stage.id).sort((a, b) =>
        compareLessonId(a.id, b.id)
      );
      let stageCompleted = 0;
      let stageInProgress = 0;

      for (const lesson of lessons) {
        const st = progressMap[lesson.id] || 'not_started';
        if (st === 'completed') {
          stageCompleted += 1;
        } else if (st === 'in_progress') {
          stageInProgress += 1;
        }
      }

      const percent =
        lessons.length > 0 ? Math.round((stageCompleted / lessons.length) * 100) : 0;

      return {
        ...stage,
        lessons,
        completed: stageCompleted,
        inProgress: stageInProgress,
        activeTotal: stageCompleted + stageInProgress,
        percent,
      };
    });

    const completedCount = stageStats.reduce((sum, s) => sum + s.completed, 0);
    const inProgressCount = stageStats.reduce((sum, s) => sum + s.inProgress, 0);

    // Tự tính Trình độ hiện tại theo Chặng đang học nhiều nhất
    let dominantStageId = 0;
    const stagesWithInProgress = stageStats.filter((s) => s.inProgress > 0);

    if (stagesWithInProgress.length > 0) {
      stagesWithInProgress.sort(
        (a, b) =>
          b.inProgress - a.inProgress ||
          b.activeTotal - a.activeTotal ||
          b.id - a.id
      );
      dominantStageId = stagesWithInProgress[0].id;
    } else {
      const partiallyCompleted = stageStats.filter(
        (s) => s.completed > 0 && s.completed < s.lessons.length
      );
      if (partiallyCompleted.length > 0) {
        partiallyCompleted.sort(
          (a, b) => b.completed - a.completed || b.id - a.id
        );
        dominantStageId = partiallyCompleted[0].id;
      } else {
        const fullyCompleted = stageStats.filter(
          (s) => s.completed === s.lessons.length && s.lessons.length > 0
        );
        if (fullyCompleted.length > 0) {
          dominantStageId = fullyCompleted[fullyCompleted.length - 1].id;
        }
      }
    }

    const completionPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    return {
      completedCount,
      inProgressCount,
      completionPercent,
      dominantStageId,
      stageStats,
    };
  }, [progressMap, totalLessons]);

  const recent7Days = useMemo(() => getRecent7Days(studyDates), [studyDates]);

  const safeGoal = Math.max(1, dailyGoal || 2);
  const goalProgressPercent = Math.min(100, Math.round((todayCount / safeGoal) * 100));
  const goalReached = todayCount >= safeGoal;
  const remainingToday = Math.max(0, safeGoal - todayCount);
  const currentLevel = STAGE_LEVEL_LABELS[stats.dominantStageId] || STAGE_LEVEL_LABELS[0];

  return (
    <div className="space-y-7 pb-10">
      {/* HÀNG 1: Banner chào mừng (2 phần) + Mục tiêu & Streak (1 phần) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Cột trái: Banner Cobalt-Indigo hiện đại */}
        <div
          className="lg:col-span-2 relative overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-br from-[#1E40AF] via-[#2563EB] to-[#4338CA] text-white p-6 sm:p-8 flex flex-col justify-between shadow-[0_16px_40px_-14px_rgba(37,99,235,0.35)]"
        >
          {/* Họa tiết lưới mờ */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-sky-300/20 blur-2xl"
          />

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-slate-950 px-3 py-1 text-xs font-extrabold tracking-wide uppercase shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                Lộ trình chuẩn hóa
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 text-xs font-semibold text-blue-50">
                <Layers className="w-3.5 h-3.5" />
                {STAGES.length} Chặng • <span className="font-mono font-bold text-white">{totalLessons}</span> Chuyên đề
              </span>
            </div>

            <div className="space-y-2 max-w-2xl">
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold leading-tight tracking-tight text-white">
                Chinh phục HSG Tin học{' '}
                <span className="text-amber-300 font-mono">(Số 0 -&gt; VOI)</span>
              </h1>
              <p className="text-sm sm:text-base text-blue-100/95 leading-relaxed">
                Hệ thống tự học thuật toán C++ trực quan từng bước: từ cú pháp cơ bản,
                kỹ thuật duyệt tối ưu đến cấu trúc dữ liệu &amp; quy hoạch động cấp Quốc gia.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-7 pt-5 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                {lastLessonId ? 'Bài đang theo dõi gần nhất' : 'Điểm khởi đầu đề xuất'}
              </div>
              <div className="mt-0.5 flex items-center gap-2 truncate">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white/20 text-white shrink-0">
                  {resumeLesson.id}
                </span>
                <span className="font-semibold text-sm sm:text-base text-white truncate">
                  {resumeLesson.title}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenLesson?.(resumeLesson.id)}
              className="shrink-0 inline-flex items-center justify-center gap-2.5 rounded-xl bg-white text-slate-900 hover:bg-amber-300 px-5 py-3 text-sm font-extrabold shadow-md transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current text-[#2563EB]" />
              Tiếp tục học bài gần nhất
            </button>
          </div>
        </div>

        {/* Cột phải: 2 thẻ nhỏ xếp dọc (Mục tiêu hôm nay + Streak) */}
        <div className="flex flex-col gap-5 justify-between">
          {/* Thẻ 1: Mục tiêu hôm nay */}
          <div className="flex-1 card-hub-dark p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                    goalReached
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-[#10B981]'
                      : 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/30 text-[#2563EB] dark:text-blue-400'
                  }`}
                >
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Mục tiêu hôm nay
                  </h2>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                    {goalReached ? 'Đã hoàn thành xuất sắc!' : 'Duy trì nhịp độ mỗi ngày'}
                  </p>
                </div>
              </div>

              <span
                className={`font-mono tabular-nums text-lg font-extrabold px-2.5 py-1 rounded-lg border ${
                  goalReached
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-[#10B981] border-emerald-200 dark:border-emerald-500/30'
                    : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-white border-slate-200 dark:border-white/[0.08]'
                }`}
              >
                {todayCount}/{safeGoal}
              </span>
            </div>

            <div className="mt-4 space-y-2">
              <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    goalReached ? 'bg-[#10B981]' : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${goalProgressPercent}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {goalReached
                  ? `Bạn đã hoàn thành ${todayCount} bài trong hôm nay. Tiếp tục bứt phá nhé!`
                  : `Còn ${remainingToday} bài chưa hoàn thành nữa để đạt mục tiêu ngày.`}
              </p>
            </div>
          </div>

          {/* Thẻ 2: Chuỗi ngày học (Streak) */}
          <div className="flex-1 card-hub-dark p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-[#F43F5E] fill-[#F43F5E]/20" />
                </div>
                <div>
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Chuỗi ngày học (Streak)
                  </h2>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="font-mono tabular-nums text-2xl font-extrabold text-[#F43F5E] dark:text-rose-400">
                      {streak}
                    </span>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">ngày liên tiếp</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Thanh 7 ngày gần nhất */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.08] grid grid-cols-7 gap-1.5 text-center">
              {recent7Days.map((day) => (
                <div key={day.key} className="flex flex-col items-center gap-1">
                  <div
                    title={`${day.key}${day.studied ? ' — Đã học' : ' — Chưa học'}`}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold border transition-colors ${
                      day.studied
                        ? 'bg-[#F43F5E] border-rose-600 text-white'
                        : day.isToday
                          ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-300'
                          : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-white/[0.08] text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {day.studied ? '✓' : '·'}
                  </div>
                  <span
                    className={`text-[10px] font-bold ${
                      day.isToday ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HÀNG 2: 4 thẻ chỉ số */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Chỉ số 1: Tổng bài đã xong */}
        <div className="card-hub p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Tổng bài đã xong
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats.completedCount}
            </span>
            <span className="text-base font-bold text-slate-400 dark:text-slate-500">/ {totalLessons}</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
            {stats.inProgressCount > 0
              ? `Đang nghiên cứu dở ${stats.inProgressCount} chuyên đề`
              : 'Chưa có bài nào đang bỏ dở'}
          </p>
        </div>

        {/* Chỉ số 2: Phần trăm hoàn thành tổng */}
        <div className="card-hub p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Hoàn thành tổng
            </span>
            <TrendingUp className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
          </div>
          <div className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-[#2563EB] dark:text-blue-400">
            {stats.completionPercent}%
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#0B1120] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#10B981] transition-all duration-500"
              style={{ width: `${stats.completionPercent}%` }}
            />
          </div>
        </div>

        {/* Chỉ số 3: Số lỗi đã ghi sổ tay */}
        <div className="card-hub p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sổ tay lỗi sai
            </span>
            <BookMarked className="w-4 h-4 text-[#F43F5E]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-3xl font-extrabold text-slate-900 dark:text-white">
              {mistakes.length}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">bản ghi</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
            Kinh nghiệm rút ra từ WA / TLE / RTE
          </p>
        </div>

        {/* Chỉ số 4: Trình độ hiện tại */}
        <div className="card-hub p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Trình độ hiện tại
            </span>
            <Trophy className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white truncate">
            {currentLevel.badge}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
            Trọng tâm:{' '}
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
              Chặng {stats.dominantStageId}
            </span>{' '}
            ({currentLevel.short})
          </p>
        </div>
      </section>

      {/* HÀNG 3: Lưới tiến trình chuyên đề */}
      <section className="card-hub-dark p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/[0.08]">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Bản đồ tiến trình <span className="font-mono text-[#2563EB] dark:text-blue-400">{totalLessons}</span> chuyên đề
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Di chuột vào từng ô để xem chi tiết, nhấn trực tiếp vào ô để mở bài học ngay lập tức.
            </p>
          </div>

          {/* Chú thích màu sắc */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-white dark:bg-[#0B1120] border-2 border-slate-300 dark:border-white/20 inline-block" />
              Chưa học
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#F59E0B] border border-amber-600 inline-block" />
              Đang học
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#10B981] border border-emerald-600 inline-block" />
              Hoàn thành
            </span>
          </div>
        </div>

        {/* 5 Nhóm theo 5 Chặng */}
        <div className="mt-6 space-y-5">
          {stats.stageStats.map((stage) => (
            <div
              key={stage.id}
              className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B1120]/65 p-4 sm:p-5"
            >
              {/* Header từng Chặng + thanh tiến độ nhỏ riêng */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-blue-500/20 dark:text-blue-300 dark:border dark:border-blue-500/30 text-white">
                    CHẶNG {stage.id}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-800 dark:text-white">
                    {stage.name.replace(/^Chặng \d+:\s*/, '')}
                  </h3>
                </div>

                <div className="flex items-center gap-3 sm:w-56">
                  <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-[#131C2E] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                      style={{ width: `${stage.percent}%` }}
                    />
                  </div>
                  <span className="font-mono tabular-nums text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0 w-14 text-right">
                    {stage.completed}/{stage.lessons.length}
                  </span>
                </div>
              </div>

              {/* Lưới các ô bài học của Chặng */}
              <div className="flex flex-wrap gap-2.5">
                {stage.lessons.map((lesson) => {
                  const status = progressMap[lesson.id] || 'not_started';
                  let tileClasses =
                    'bg-white dark:bg-[#131C2E] border-2 border-slate-200 dark:border-white/[0.12] text-slate-700 dark:text-slate-200 hover:border-[#2563EB] dark:hover:border-blue-400 hover:text-[#2563EB] dark:hover:text-blue-300';
                  let statusLabel = 'Chưa học';

                  if (status === 'completed') {
                    tileClasses =
                      'bg-[#10B981] border-2 border-emerald-600 text-white hover:bg-emerald-600';
                    statusLabel = 'Hoàn thành';
                  } else if (status === 'in_progress') {
                    tileClasses =
                      'bg-[#F59E0B] border-2 border-amber-600 text-white hover:bg-amber-600';
                    statusLabel = 'Đang học';
                  }

                  const diffBadge =
                    DIFFICULTY_TOOLTIP_STYLES[lesson.difficulty] ||
                    'bg-slate-700 text-slate-200 border-slate-600';

                  return (
                    <div key={lesson.id} className="relative group">
                      <button
                        type="button"
                        data-lesson-id={lesson.id}
                        onClick={() => onOpenLesson?.(lesson.id)}
                        aria-label={`Bài ${lesson.id}: ${lesson.title} (${lesson.difficulty})`}
                        className={`w-12 h-12 rounded-xl font-mono text-xs font-extrabold flex items-center justify-center transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shadow-xs ${tileClasses}`}
                      >
                        {lesson.id}
                      </button>

                      {/* Tooltip khi hover */}
                      <div
                        role="tooltip"
                        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-30 w-64 rounded-xl bg-slate-900 text-white p-3 shadow-xl border border-slate-700"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-mono text-[11px] font-bold text-blue-300">
                            Bài {lesson.id}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${diffBadge}`}
                          >
                            {lesson.difficulty}
                          </span>
                        </div>
                        <div className="text-xs font-bold leading-snug text-white">
                          {lesson.title}
                        </div>
                        <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {lesson.estimatedTime}
                          </span>
                          <span className="font-semibold">{statusLabel}</span>
                        </div>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
