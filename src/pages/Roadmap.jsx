import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Clock,
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Circle,
  X,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { STAGES, CURRICULUM, EXAM_TRACKS, isLessonInTrack, compareLessonId } from '../data/curriculum';

const STAGE_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 0, label: 'Chặng 0' },
  { id: 1, label: 'Chặng 1' },
  { id: 2, label: 'Chặng 2' },
  { id: 3, label: 'Chặng 3' },
  { id: 4, label: 'Chặng 4' },
  { id: 5, label: 'Chặng 5 (Mẹo)' },
];

const STATUS_FILTERS = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'not_started', label: 'Chưa học' },
  { value: 'in_progress', label: 'Đang học' },
  { value: 'completed', label: 'Hoàn thành' },
];

const DIFFICULTY_FILTERS = [
  { value: 'all', label: 'Mọi độ khó' },
  { value: 'Cơ bản', label: 'Cơ bản' },
  { value: 'Trung bình', label: 'Trung bình' },
  { value: 'Nâng cao', label: 'Nâng cao' },
  { value: 'VOI', label: 'VOI' },
];

const DIFFICULTY_STYLES = {
  'Cơ bản': 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/35',
  'Trung bình': 'bg-amber-50 dark:bg-[#D97706]/15 text-amber-700 dark:text-[#FBBF24] border-amber-200 dark:border-[#D97706]/35',
  'Nâng cao': 'bg-rose-50 dark:bg-[#DC2626]/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-[#DC2626]/35',
  Khó: 'bg-rose-50 dark:bg-[#DC2626]/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-[#DC2626]/35',
  VOI: 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/35',
};

const STATUS_META = {
  not_started: {
    label: 'Chưa học',
    badgeClass: 'bg-slate-100 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]',
    codeBoxClass: 'bg-slate-50 dark:bg-[#0B1120] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-white/[0.14]',
    Icon: Circle,
  },
  in_progress: {
    label: 'Đang học',
    badgeClass: 'bg-[#D97706]/15 text-[#D97706] border-[#D97706]/35',
    codeBoxClass: 'bg-[#F59E0B] text-slate-900 dark:text-white border-amber-600',
    Icon: CircleDot,
  },
  completed: {
    label: 'Hoàn thành',
    badgeClass: 'bg-blue-50 dark:bg-blue-500/15 text-[#059669] border-blue-200 dark:border-blue-500/30',
    codeBoxClass: 'bg-[#10B981] text-slate-900 dark:text-white border-emerald-600',
    Icon: CheckCircle2,
  },
};

export function Roadmap({ progressMap = {}, notesMap = {}, examTrack = 'all', onChangeExamTrack, onOpenLesson }) {
  const [selectedStage, setSelectedStage] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const trackLessons = useMemo(
    () => CURRICULUM.filter((lesson) => isLessonInTrack(lesson.id, examTrack)),
    [examTrack]
  );

  const filteredLessons = useMemo(() => {
    return trackLessons.filter((lesson) => {
      if (selectedStage !== 'all' && lesson.stage !== selectedStage) {
        return false;
      }

      const currentStatus = progressMap[lesson.id] || 'not_started';
      if (statusFilter !== 'all' && currentStatus !== statusFilter) {
        return false;
      }

      if (difficultyFilter !== 'all' && lesson.difficulty !== difficultyFilter) {
        return false;
      }

      if (normalizedQuery) {
        const matchTitle = lesson.title.toLowerCase().includes(normalizedQuery);
        const matchId = lesson.id.toLowerCase().includes(normalizedQuery);
        const matchDiff = lesson.difficulty.toLowerCase().includes(normalizedQuery);
        if (!matchTitle && !matchId && !matchDiff) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => compareLessonId(a.id, b.id));
  }, [trackLessons, selectedStage, statusFilter, difficultyFilter, normalizedQuery, progressMap]);

  const groupedStages = useMemo(() => {
    const targetStages =
      selectedStage === 'all'
        ? STAGES
        : STAGES.filter((s) => s.id === selectedStage);

    return targetStages
      .map((stage) => {
        const stageAllLessons = trackLessons.filter((item) => item.stage === stage.id);
        const completedInStage = stageAllLessons.filter(
          (item) => progressMap[item.id] === 'completed'
        ).length;
        const visibleLessons = filteredLessons.filter(
          (item) => item.stage === stage.id
        );

        return {
          ...stage,
          totalCount: stageAllLessons.length,
          completedCount: completedInStage,
          percent:
            stageAllLessons.length > 0
              ? Math.round((completedInStage / stageAllLessons.length) * 100)
              : 0,
          lessons: visibleLessons,
        };
      })
      .filter((group) => group.lessons.length > 0);
  }, [selectedStage, trackLessons, filteredLessons, progressMap]);

  const hasActiveFilters =
    selectedStage !== 'all' ||
    statusFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    normalizedQuery !== '';

  const resetFilters = () => {
    setSelectedStage('all');
    setSearchQuery('');
    setStatusFilter('all');
    setDifficultyFilter('all');
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Khối điều khiển chính phong cách NEO + CPPro */}
      <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-[#2563EB] dark:text-blue-400" />
              Lộ trình chi tiết <span className="font-mono text-[#2563EB] dark:text-blue-400">{trackLessons.length}</span> bài học
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Chọn bảng thi, chặng thi đấu hoặc tìm nhanh chuyên đề thuật toán bạn muốn luyện tập.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-slate-100 dark:bg-[#1B263B] border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
            Hiển thị:{' '}
            <span className="font-mono text-[#2563EB] dark:text-blue-400">{filteredLessons.length}</span> /{' '}
            <span className="font-mono">{trackLessons.length}</span> bài
          </div>
        </div>

        {/* Bộ chọn Đa bảng Tin học trẻ */}
        {onChangeExamTrack && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200/80 dark:border-blue-500/25">
            <span className="text-xs font-bold text-blue-900 dark:text-blue-200 px-1.5">
              Bảng thi mục tiêu:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {EXAM_TRACKS.map((track) => {
                const active = examTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onChangeExamTrack(track.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'bg-white/80 dark:bg-[#131C2E] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08] hover:border-blue-300'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Thanh Tab chọn Chặng */}
        <div
          role="tablist"
          aria-label="Chọn chặng học"
          className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-[#1B263B] border border-slate-200 dark:border-white/[0.08]"
        >
          {STAGE_TABS.map((tab) => {
            const isActive = selectedStage === tab.id;
            const count =
              tab.id === 'all'
                ? trackLessons.length
                : trackLessons.filter((l) => l.stage === tab.id).length;

            return (
              <button
                key={String(tab.id)}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setSelectedStage(tab.id)}
                className={`flex-1 min-w-[105px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white  shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:text-white hover:bg-white/90 dark:bg-[#131C2E]/90'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-white/90 dark:bg-[#131C2E]/90 text-slate-900 dark:text-white'
                      : 'bg-white/[0.08]/80 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hàng tìm kiếm + Bộ lọc độ khó + Bộ lọc trạng thái */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên bài học hoặc mã bài (VD: 2-2, Prefix Sum, Quy hoạch động, Dijkstra)..."
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50/80 dark:bg-[#0B1120]/70 focus:bg-white dark:bg-[#131C2E] pl-10 pr-9 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3 relative">
            <Filter className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              aria-label="Lọc theo độ khó bài học"
              className="w-full appearance-none rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50/80 dark:bg-[#0B1120]/70 focus:bg-white dark:bg-[#131C2E] pl-10 pr-8 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
            >
              {DIFFICULTY_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <Filter className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Lọc theo trạng thái bài học"
              className="w-full appearance-none rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50/80 dark:bg-[#0B1120]/70 focus:bg-white dark:bg-[#131C2E] pl-10 pr-8 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
            >
              {STATUS_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Danh sách thẻ bài học theo từng Chặng */}
      {groupedStages.length === 0 ? (
        <div className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.08] shadow-sm p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#1B263B] text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
            Không tìm thấy bài học phù hợp
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc trạng thái / chặng học để xem đầy đủ lộ trình.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] text-white hover:bg-blue-700  px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-7">
          {groupedStages.map((stage) => (
            <section key={stage.id} className="space-y-3.5">
              {/* Tiêu đề nhóm Chặng */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-900 text-slate-900 dark:text-white">
                    CHẶNG {stage.id}
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {stage.name.replace(/^Chặng \d+:\s*/, '')}
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-28 h-2 rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                      style={{ width: `${stage.percent}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                    {stage.completedCount}/{stage.totalCount} hoàn thành
                  </span>
                </div>
              </div>

              {/* Lưới các thẻ bài học */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stage.lessons.map((lesson) => {
                  const status = progressMap[lesson.id] || 'not_started';
                  const statusInfo = STATUS_META[status] || STATUS_META.not_started;
                  const StatusIcon = statusInfo.Icon;
                  const diffClass =
                    DIFFICULTY_STYLES[lesson.difficulty] ||
                    'bg-slate-100 dark:bg-[#1B263B] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/[0.08]';
                  const hasNote = Boolean(notesMap[lesson.id]?.trim());

                  return (
                    <article
                      key={lesson.id}
                      className="group bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.08] shadow-sm hover:border-slate-300 dark:border-white/[0.14] hover:shadow-[3px_3px_0px_0px_#1E293B] transition-all p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Ô mã bài */}
                        <div
                          className={`w-12 h-12 rounded-xl border-2 font-mono text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${statusInfo.codeBoxClass}`}
                        >
                          {lesson.id}
                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                          {/* Hàng nhãn độ khó + thời gian */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${diffClass}`}
                            >
                              {lesson.difficulty}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                              {lesson.estimatedTime}
                            </span>
                            {hasNote && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 border border-blue-200 dark:border-blue-500/30">
                                Có ghi chú
                              </span>
                            )}
                          </div>

                          {/* Tên bài học */}
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#2563EB] dark:text-blue-400 transition-colors leading-snug">
                            {lesson.title}
                          </h3>
                        </div>
                      </div>

                      {/* Chân thẻ: Trạng thái hiện tại + Nút Vào học */}
                      <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border ${statusInfo.badgeClass}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusInfo.label}
                        </span>

                        <button
                          type="button"
                          onClick={() => onOpenLesson?.(lesson.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] text-white hover:bg-blue-700 active:translate-y-0.5  px-4 py-2 text-xs font-extrabold transition-all cursor-pointer shadow-xs"
                        >
                          Vào học
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default Roadmap;
