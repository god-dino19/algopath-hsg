import { useMemo, useState } from 'react';
import {
  Trophy,
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  Lightbulb,
  Layers,
  Code2,
} from 'lucide-react';
import {
  CURRICULUM,
  EXAM_TRACKS,
  THT_TIPS_LESSONS,
  getTrackLessonIds,
} from '../data/curriculum';

const STATUS_BADGE = {
  completed: {
    label: 'Hoàn thành',
    className: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'Đang học',
    className: 'bg-amber-50 dark:bg-[#D97706]/15 text-amber-700 dark:text-[#FBBF24] border-amber-200 dark:border-[#D97706]/35',
    Icon: Clock,
  },
  not_started: {
    label: 'Chưa học',
    className: 'bg-slate-100 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]',
    Icon: Circle,
  },
};

export default function TinHocTre({ progressMap = {}, onOpenLesson }) {
  const [selectedTrack, setSelectedTrack] = useState(() => {
    try {
      const saved = window.localStorage.getItem('algopath_tht_track');
      return saved === 'C2' || saved === 'C1' ? saved : 'C2';
    } catch {
      return 'C2';
    }
  });

  const handleSelectTrack = (trackId) => {
    setSelectedTrack(trackId);
    try {
      window.localStorage.setItem('algopath_tht_track', trackId);
    } catch {
      // ignore
    }
  };

  const currentTrack = useMemo(
    () => EXAM_TRACKS.find((t) => t.id === selectedTrack) || EXAM_TRACKS[0],
    [selectedTrack]
  );

  const lessonMap = useMemo(() => {
    const map = new Map();
    for (const item of CURRICULUM) {
      map.set(item.id, item);
    }
    return map;
  }, []);

  const trackStats = useMemo(() => {
    const ids = getTrackLessonIds(currentTrack.id);
    const total = ids.length + THT_TIPS_LESSONS.length;
    const completed =
      ids.filter((id) => progressMap[id] === 'completed').length +
      THT_TIPS_LESSONS.filter((l) => progressMap[l.id] === 'completed').length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [currentTrack.id, progressMap]);

  return (
    <div className="space-y-6 pb-12">
      {/* Banner & Bộ chọn Đa bảng Tin học trẻ */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1E3A8A] text-white p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 border border-amber-300/35 px-3 py-1 text-xs font-bold text-amber-200">
              <Trophy className="w-3.5 h-3.5" />
              <span>Cẩm nang &amp; Lộ trình Ôn thi THPT (Tin học trẻ &amp; HSG)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Đấu trường THPT{' '}
              <span className="text-amber-300 font-mono">(Bảng C2 • C1 &amp; HSG)</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Không gian ôn thi dành riêng cho học sinh THPT: chọn bảng thi mục tiêu (Không Chuyên C2 hoặc Chuyên/HSG C1),
              nắm trọn bộ 6 bài Mẹo &amp; Chiến thuật phòng thi rồi đi theo lộ trình 3 giai đoạn.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 min-w-[220px] space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
              Tiến độ {currentTrack.label}
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-2xl font-extrabold text-white">
                {trackStats.percent}%
              </span>
              <span className="font-mono text-xs text-slate-200">
                {trackStats.completed} / {trackStats.total} bài
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{ width: `${trackStats.percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Tab chọn 2 bảng THPT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {EXAM_TRACKS.map((track) => {
            const active = track.id === currentTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleSelectTrack(track.id)}
                className={`text-left rounded-xl p-4 border transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 border-white shadow-md'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-sm sm:text-base">{track.label}</span>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-blue-100 text-[#2563EB]'
                        : 'bg-white/15 text-amber-200'
                    }`}
                  >
                    {track.badge}
                  </span>
                </div>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    active ? 'text-slate-600' : 'text-slate-200/90'
                  }`}
                >
                  {track.description}
                </p>
                <div
                  className={`mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold ${
                    active ? 'text-[#2563EB]' : 'text-amber-300'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{track.language}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* PHẦN 1: KHO MẸO THỰC CHIẾN & CHIẾN THUẬT PHÒNG THI (6 BÀI TỰ HỌC) */}
      <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              Kho Mẹo Thực Chiến &amp; Chiến Thuật Phòng Thi (6 Chuyên đề tự học)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Tổng hợp toàn bộ bí kíp nhận dạng bài toán, quy đổi N → Big-O, ước lượng RAM, cày Subtask và 20+ bẫy C++ phòng thi.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 self-start rounded-full bg-amber-50 dark:bg-[#D97706]/15 border border-amber-200 dark:border-[#D97706]/35 px-3 py-1 text-xs font-bold text-amber-800 dark:text-[#FBBF24]">
            <Sparkles className="w-3.5 h-3.5" />
            Khuyên học trước khi cày đề
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {THT_TIPS_LESSONS.map((lesson) => {
            const st = progressMap[lesson.id] || 'not_started';
            const meta = STATUS_BADGE[st] || STATUS_BADGE.not_started;
            const StatusIcon = meta.Icon;

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson && onOpenLesson(lesson.id)}
                className="group text-left rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B1120]/60 hover:border-[#2563EB] dark:hover:border-blue-400 p-4 transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-500/20 text-[#2563EB] dark:text-blue-300">
                      Mẹo {lesson.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${meta.className}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {meta.label}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
                    {lesson.title}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-white/[0.06]">
                  <span>⏱ {lesson.estimatedTime}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#2563EB] dark:text-blue-400">
                    Mở bài học <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* PHẦN 2: LỘ TRÌNH 3 GIAI ĐOẠN THEO BẢNG ĐANG CHỌN */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Layers className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Lộ trình 3 giai đoạn cho {currentTrack.label}
          </h2>
        </div>

        <div className="space-y-4">
          {currentTrack.stages.map((stage) => {
            const lessons = stage.ids.map((id) => lessonMap.get(id)).filter(Boolean);
            const doneCount = lessons.filter((l) => progressMap[l.id] === 'completed').length;

            return (
              <div
                key={stage.title}
                className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {stage.title}
                  </h3>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1B263B] text-slate-700 dark:text-slate-200">
                    {doneCount}/{lessons.length} bài
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {lessons.map((lesson) => {
                    const st = progressMap[lesson.id] || 'not_started';
                    const meta = STATUS_BADGE[st] || STATUS_BADGE.not_started;
                    const StatusIcon = meta.Icon;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onOpenLesson && onOpenLesson(lesson.id)}
                        className="group flex items-center justify-between gap-3 text-left rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B1120]/60 hover:border-[#2563EB] px-3.5 py-2.5 transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 shrink-0">
                            {lesson.id}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 truncate group-hover:text-[#2563EB] dark:group-hover:text-blue-400">
                            {lesson.title}
                          </span>
                        </div>
                        <StatusIcon
                          className={`w-4 h-4 shrink-0 ${
                            st === 'completed'
                              ? 'text-emerald-600'
                              : st === 'in_progress'
                                ? 'text-amber-500'
                                : 'text-slate-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
