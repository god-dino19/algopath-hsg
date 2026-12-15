import { useMemo } from 'react';
import {
  Flame,
  Play,
  TrendingUp,
  Trophy,
  Sparkles,
  Layers,
  Clock,
} from 'lucide-react';
import { STAGES, CURRICULUM, EXAM_TRACKS, isLessonInTrack, compareLessonId } from '../data/curriculum';
import { getLocalDateString } from '../hooks/useProgress';

const STAGE_LEVEL_LABELS = {
  0: { badge: 'Làm quen C++', short: 'Làm quen C++' },
  1: { badge: 'HSG Cấp Trường', short: 'Cấp Trường' },
  2: { badge: 'HSG Cấp Cụm', short: 'Cấp Cụm' },
  3: { badge: 'HSG Cấp Thành phố', short: 'Cấp Thành phố' },
  4: { badge: 'Đội tuyển VOI', short: 'Cấp Quốc gia (VOI)' },
  5: { badge: 'Mẹo & Chiến thuật', short: 'Mẹo Thực Chiến' },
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
  examTrack = 'all',
  onChangeExamTrack,
  onOpenLesson,
}) {
  const trackLessons = useMemo(
    () => CURRICULUM.filter((item) => isLessonInTrack(item.id, examTrack)),
    [examTrack]
  );
  const totalLessons = trackLessons.length;
  const activeTrackMeta = useMemo(
    () => EXAM_TRACKS.find((t) => t.id === examTrack) || EXAM_TRACKS[0],
    [examTrack]
  );

  const resumeLesson = useMemo(() => {
    if (lastLessonId) {
      const found = trackLessons.find((item) => item.id === lastLessonId) || CURRICULUM.find((item) => item.id === lastLessonId);
      if (found) return found;
    }
    return trackLessons[0] || CURRICULUM[0];
  }, [lastLessonId, trackLessons]);

  const stats = useMemo(() => {
    const stageStats = STAGES.map((stage) => {
      const lessons = trackLessons
        .filter((item) => item.stage === stage.id)
        .sort((a, b) => compareLessonId(a.id, b.id));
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
      stageStats: stageStats.filter((s) => s.lessons.length > 0),
    };
  }, [progressMap, totalLessons, trackLessons]);

  const recent7Days = useMemo(() => getRecent7Days(studyDates), [studyDates]);

  const safeGoal = Math.max(1, dailyGoal || 2);
  const goalProgressPercent = Math.min(100, Math.round((todayCount / safeGoal) * 100));
  const goalReached = todayCount >= safeGoal;
  const remainingToday = Math.max(0, safeGoal - todayCount);
  const currentLevel = STAGE_LEVEL_LABELS[stats.dominantStageId] || STAGE_LEVEL_LABELS[0];

  return (
    <div className="space-y-6 pb-10">
      {/* Thanh chọn Mục tiêu Bảng thi (Đa bảng THT B, C2, C1 & HSG) */}
      {onChangeExamTrack && (
        <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mục tiêu bảng thi
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {activeTrackMeta.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#1B263B] p-1 rounded-xl border border-slate-200 dark:border-white/[0.08] shrink-0">
            {EXAM_TRACKS.map((track) => {
              const active = examTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onChangeExamTrack(track.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#131C2E]'
                  }`}
                >
                  {track.shortLabel}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* HÀNG 1: Banner chào mừng (2 phần) + Mục tiêu & Streak (1 phần) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5 items-stretch">
        {/* Cột trái: Banner Cobalt-Indigo hiện đại */}
        <div
          className="lg:col-span-2 relative overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-br from-[#004AC6] via-[#2563EB] to-[#1D4ED8] text-white p-6 sm:p-7 flex flex-col justify-between min-h-[260px] shadow-[0_12px_32px_-12px_rgba(37,99,235,0.35)]"
        >
          {/* Họa tiết lưới mờ */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-sky-300/20 blur-2xl"
          />

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/15 backdrop-blur-sm border border-white/20 px-2.5 py-1 font-mono text-[11px] font-medium text-white tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Lộ trình chuẩn hóa
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/15 backdrop-blur-sm border border-white/20 px-2.5 py-1 font-mono text-[11px] font-medium text-blue-50">
                <Layers className="w-3.5 h-3.5" />
                {STAGES.length} Chặng • <span className="font-bold text-white">{totalLessons}</span> Chuyên đề
              </span>
            </div>

            <div className="space-y-2 max-w-xl">
              <h1 className="text-2xl sm:text-[32px] font-bold leading-tight tracking-tight text-white">
                Chinh phục HSG Tin học{' '}
                <span className="text-amber-300 font-mono">(Số 0 -&gt; VOI)</span>
              </h1>
              <p className="text-sm text-blue-100/90 leading-relaxed">
                Hệ thống tự học thuật toán C++ trực quan từng bước: từ cú pháp cơ bản,
                kỹ thuật duyệt tối ưu đến cấu trúc dữ liệu &amp; quy hoạch động cấp Quốc gia.
              </p>
            </div>
          </div>

          {/* Thanh tiếp tục học bài gần nhất (Frosted Resume Bar) */}
          <div className="relative z-10 mt-6 p-3.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-white text-[#2563EB] shrink-0 shadow-xs">
                {resumeLesson.id}
              </span>
              <div className="min-w-0">
                <div className="font-mono text-[11px] font-medium text-blue-100/85">
                  {lastLessonId ? 'Bài học gần nhất' : 'Điểm khởi đầu đề xuất'}
                </div>
                <div className="font-semibold text-sm sm:text-base text-white truncate">
                  {resumeLesson.title}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenLesson?.(resumeLesson.id)}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-white text-[#2563EB] hover:bg-blue-50 px-4 py-2.5 text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Tiếp tục học bài gần nhất
            </button>
          </div>
        </div>

        {/* Cột phải: 2 thẻ nhỏ xếp dọc (Mục tiêu hôm nay + Streak) */}
        <div className="flex flex-col gap-4 justify-between">
          {/* Thẻ 1: Mục tiêu hôm nay */}
          <div className="flex-1 card-hub p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    goalReached ? 'bg-[#10B981]' : 'bg-[#2563EB]'
                  }`}
                />
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Mục tiêu hôm nay
                </h2>
              </div>

              <span
                className={`font-mono tabular-nums text-xl font-semibold ${
                  goalReached
                    ? 'text-[#10B981]'
                    : 'text-[#2563EB] dark:text-blue-400'
                }`}
              >
                {todayCount}/{safeGoal}
              </span>
            </div>

            <div className="my-3">
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#0B1120] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    goalReached ? 'bg-[#10B981]' : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${goalProgressPercent}%` }}
                />
              </div>
            </div>

            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              {goalReached
                ? `Bạn đã hoàn thành ${todayCount} bài trong hôm nay. Tiếp tục bứt phá nhé!`
                : `Hoàn thành thêm ${remainingToday} chuyên đề để đạt mục tiêu ngày.`}
            </p>
          </div>

          {/* Thẻ 2: Chuỗi ngày học (Streak) */}
          <div className="flex-1 card-hub p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Chuỗi ngày học (Streak)
              </h2>
              <Flame className="w-5 h-5 text-[#F43F5E] fill-[#F43F5E]/25" />
            </div>

            <div className="my-2 flex items-baseline gap-1.5">
              <span className="font-mono tabular-nums text-[28px] leading-tight font-bold text-slate-900 dark:text-white">
                {streak}
              </span>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                ngày liên tiếp
              </span>
            </div>

            {/* Thanh 7 ngày gần nhất */}
            <div className="pt-2 grid grid-cols-7 gap-1.5 text-center">
              {recent7Days.map((day) => (
                <div key={day.key} className="flex flex-col items-center gap-1">
                  <div
                    title={`${day.key}${day.studied ? ' — Đã học' : ' — Chưa học'}`}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-mono font-semibold border transition-colors ${
                      day.studied
                        ? day.isToday
                          ? 'bg-rose-50 dark:bg-rose-500/20 border-rose-200 dark:border-rose-500/40 text-[#F43F5E] dark:text-rose-300'
                          : 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-500/40 text-[#10B981] dark:text-emerald-300'
                        : day.isToday
                          ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-600 dark:text-amber-300'
                          : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-white/[0.08] text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {day.studied ? '✓' : '·'}
                  </div>
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      day.isToday
                        ? 'text-[#F43F5E] dark:text-rose-400 font-semibold'
                        : 'text-slate-500 dark:text-slate-400'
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
        <div className="card-hub p-5 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
            Tổng bài đã xong
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono tabular-nums text-[28px] leading-tight font-bold text-slate-900 dark:text-white whitespace-nowrap">
              {stats.completedCount} / {totalLessons}
            </span>
            <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 whitespace-nowrap shrink-0">
              Chuyên đề
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {stats.inProgressCount > 0
              ? `Đang nghiên cứu dở ${stats.inProgressCount} chuyên đề`
              : 'Chưa có bài nào đang bỏ dở'}
          </p>
        </div>

        {/* Chỉ số 2: Phần trăm hoàn thành tổng */}
        <div className="card-hub p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
              Hoàn thành tổng
            </span>
            <TrendingUp className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="space-y-2">
            <span className="font-mono tabular-nums text-[28px] leading-tight font-bold text-[#10B981]">
              {stats.completionPercent}%
            </span>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#0B1120] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                style={{ width: `${stats.completionPercent}%` }}
              />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tiến độ toàn lộ trình ({STAGES.length} chặng)
          </p>
        </div>

        {/* Chỉ số 3: Số lỗi đã ghi sổ tay */}
        <div className="card-hub p-5 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
            Sổ tay lỗi sai
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="font-mono tabular-nums text-[28px] leading-tight font-bold text-[#F43F5E]">
                {mistakes.length}
              </span>
              <span className="text-sm font-semibold text-rose-500/90 dark:text-rose-300/90 whitespace-nowrap">
                bản ghi
              </span>
            </div>
            <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-[#F43F5E] dark:text-rose-300 whitespace-nowrap shrink-0">
              Cần ôn
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kinh nghiệm rút ra từ WA / TLE / RTE
          </p>
        </div>

        {/* Chỉ số 4: Trình độ hiện tại */}
        <div className="card-hub p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
              Trình độ hiện tại
            </span>
            <Trophy className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white truncate">
            {currentLevel.badge}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            Trọng tâm:{' '}
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
              Chặng {stats.dominantStageId}
            </span>{' '}
            ({currentLevel.short})
          </p>
        </div>
      </section>

      {/* HÀNG 3: Lưới tiến trình chuyên đề */}
      <section className="card-hub p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Bản đồ tiến trình <span className="font-mono text-[#2563EB] dark:text-blue-400">{totalLessons}</span> chuyên đề
            </h2>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
              Di chuột vào từng ô để xem chi tiết, nhấn trực tiếp vào ô để mở bài học ngay lập tức.
            </p>
          </div>

          {/* Chú thích màu sắc */}
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-3 h-3 rounded bg-slate-100 dark:bg-[#0B1120] border border-slate-300 dark:border-white/20 inline-block" />
              Chưa học
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <span className="w-3 h-3 rounded bg-amber-100 dark:bg-amber-500/30 border border-amber-400/60 inline-block" />
              Đang học
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#10B981] dark:text-emerald-400">
              <span className="w-3 h-3 rounded bg-emerald-100 dark:bg-emerald-500/30 border border-emerald-500/50 inline-block" />
              Hoàn thành
            </span>
          </div>
        </div>

        {/* 5 Nhóm theo 5 Chặng */}
        <div className="space-y-4">
          {stats.stageStats.map((stage) => (
            <div
              key={stage.id}
              className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#0B1120]/60 p-4 space-y-3"
            >
              {/* Header từng Chặng + thanh tiến độ nhỏ riêng */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/20 text-[#2563EB] dark:text-blue-300 border border-blue-200/70 dark:border-blue-500/30">
                    CHẶNG {stage.id}
                  </span>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                    {stage.name.replace(/^Chặng \d+:\s*/, '')}
                  </h3>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-24 h-1.5 rounded-full bg-white dark:bg-[#131C2E] border border-slate-200/70 dark:border-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                      style={{ width: `${stage.percent}%` }}
                    />
                  </div>
                  <span className="font-mono tabular-nums text-xs font-medium text-slate-500 dark:text-slate-300 w-11 text-right">
                    {stage.completed}/{stage.lessons.length}
                  </span>
                </div>
              </div>

              {/* Lưới các ô bài học của Chặng */}
              <div className="flex flex-wrap gap-2">
                {stage.lessons.map((lesson) => {
                  const status = progressMap[lesson.id] || 'not_started';
                  let tileClasses =
                    'bg-white dark:bg-[#131C2E] border-[1.5px] border-slate-200/90 dark:border-white/[0.12] text-slate-600 dark:text-slate-300 hover:border-[#2563EB] dark:hover:border-blue-400 hover:text-[#2563EB] dark:hover:text-blue-300';
                  let statusLabel = 'Chưa học';

                  if (status === 'completed') {
                    tileClasses =
                      'bg-emerald-50 dark:bg-emerald-500/20 border-[1.5px] border-emerald-400/70 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-500/30';
                    statusLabel = 'Hoàn thành';
                  } else if (status === 'in_progress') {
                    tileClasses =
                      'bg-amber-50 dark:bg-amber-500/20 border-[1.5px] border-amber-400/80 dark:border-amber-500/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-500/30';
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
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl font-mono text-xs font-semibold flex items-center justify-center transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer ${tileClasses}`}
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
