import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  BookMarked,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { getLocalDateString } from '../hooks/useProgress';

const REVIEW_STAGE_LABELS = [
  'Mới ghi (ôn sau 1 ngày)',
  'Mốc 1 ngày',
  'Mốc 3 ngày',
  'Mốc 7 ngày',
  'Đã thuộc (14 ngày+)',
];

const ERROR_TYPES = [
  'TLE - Quá thời gian',
  'MLE - Tràn bộ nhớ',
  'WA - Sai thuật toán',
  'Tràn số (int/long long)',
  'Sai biên mảng / File I/O',
];

const ERROR_BADGE_STYLES = {
  'TLE - Quá thời gian': 'bg-amber-50 dark:bg-[#D97706]/15 text-amber-700 dark:text-[#FBBF24] border-amber-200 dark:border-[#D97706]/35',
  'MLE - Tràn bộ nhớ': 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/35',
  'WA - Sai thuật toán': 'bg-rose-50 dark:bg-[#DC2626]/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-[#DC2626]/35',
  'Tràn số (int/long long)': 'bg-amber-50 dark:bg-[#D97706]/15 text-amber-800 dark:text-[#FCD34D] border-amber-200 dark:border-[#D97706]/35',
  'Sai biên mảng / File I/O': 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/35',
};

function getItemProblem(item) {
  return item.problemName || item.title || item.problem || 'Bài tập chưa đặt tên';
}

function getItemErrorType(item) {
  return item.errorType || item.type || item.category || ERROR_TYPES[2];
}

function getItemTakeaway(item) {
  return item.takeaway || item.lessonLearned || item.lesson || item.note || '';
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return null;
  }
}

function isDueToday(item, todayStr) {
  const stage = Number(item.reviewStage || 0);
  if (stage >= 4) return false;
  if (!item.nextReviewDate) return true;
  return item.nextReviewDate <= todayStr;
}

export default function MistakeLog({ mistakes = [], onAddMistake, onMarkReviewed, onDeleteMistake }) {
  const [problemName, setProblemName] = useState('');
  const [source, setSource] = useState('');
  const [errorType, setErrorType] = useState(ERROR_TYPES[0]);
  const [takeaway, setTakeaway] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const todayStr = getLocalDateString();

  const safeMistakes = useMemo(
    () => (Array.isArray(mistakes) ? mistakes : []),
    [mistakes]
  );

  const dueCount = useMemo(
    () => safeMistakes.filter((item) => isDueToday(item, todayStr)).length,
    [safeMistakes, todayStr]
  );

  const countsByType = useMemo(() => {
    const counts = {};
    ERROR_TYPES.forEach((t) => {
      counts[t] = 0;
    });
    safeMistakes.forEach((item) => {
      const t = getItemErrorType(item);
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }, [safeMistakes]);

  const filteredMistakes = useMemo(() => {
    if (selectedFilter === 'ALL') return safeMistakes;
    if (selectedFilter === 'DUE') return safeMistakes.filter((item) => isDueToday(item, todayStr));
    return safeMistakes.filter((item) => getItemErrorType(item) === selectedFilter);
  }, [safeMistakes, selectedFilter, todayStr]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!problemName.trim() || !takeaway.trim()) return;

    if (onAddMistake) {
      onAddMistake({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        problemName: problemName.trim(),
        source: source.trim(),
        errorType,
        takeaway: takeaway.trim(),
        createdAt: new Date().toISOString(),
      });
    }

    setProblemName('');
    setSource('');
    setTakeaway('');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 pb-16">
      {/* Header */}
      <header className="card-hub p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DC2626]/35 bg-[#DC2626]/15 text-rose-600">
              <AlertOctagon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Sổ tay lỗi sai
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Ghi chép lại các bẫy Themis, lỗi TLE/MLE/WA để tránh mắc lại trong phòng thi.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {dueCount > 0 && (
              <button
                type="button"
                onClick={() => setSelectedFilter('DUE')}
                className="rounded-xl border-[1.5px] border-amber-300 dark:border-[#D97706]/40 bg-amber-50 dark:bg-[#D97706]/15 px-3.5 py-2 text-right cursor-pointer hover:brightness-95 transition"
              >
                <p className="text-[11px] font-bold tracking-wider text-amber-800 dark:text-[#FBBF24] uppercase">
                  Cần ôn hôm nay (1-3-7-14)
                </p>
                <p className="font-mono text-xl font-extrabold text-amber-900 dark:text-amber-300">{dueCount}</p>
              </button>
            )}
            <div className="rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-2 text-right">
              <p className="text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Tổng số lỗi đã lưu
              </p>
              <p className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">{safeMistakes.length}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Form thêm lỗi mới */}
      <section className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Thêm lỗi sai mới</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="mistake-problem-name"
                className="mb-1.5 block text-xs font-bold tracking-wide text-slate-700 dark:text-slate-200 uppercase"
              >
                Tên bài
              </label>
              <input
                id="mistake-problem-name"
                type="text"
                required
                value={problemName}
                onChange={(e) => setProblemName(e.target.value)}
                placeholder="VD: QMAX, THT Bảng C2 2024 Bài 2..."
                className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:text-slate-400 focus:border-blue-500 focus:bg-white dark:bg-[#131C2E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mistake-source"
                className="mb-1.5 block text-xs font-bold tracking-wide text-slate-700 dark:text-slate-200 uppercase"
              >
                Nguồn bài (Tùy chọn)
              </label>
              <input
                id="mistake-source"
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="VD: VNOJ, LQDOJ, Codeforces, Đề tỉnh..."
                className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:text-slate-400 focus:border-blue-500 focus:bg-white dark:bg-[#131C2E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mistake-error-type"
                className="mb-1.5 block text-xs font-bold tracking-wide text-slate-700 dark:text-slate-200 uppercase"
              >
                Loại lỗi
              </label>
              <select
                id="mistake-error-type"
                value={errorType}
                onChange={(e) => setErrorType(e.target.value)}
                className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white dark:bg-[#131C2E] focus:outline-none"
              >
                {ERROR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="mistake-takeaway"
              className="mb-1.5 block text-xs font-bold tracking-wide text-slate-700 dark:text-slate-200 uppercase"
            >
              Bài học rút ra
            </label>
            <textarea
              id="mistake-takeaway"
              rows={3}
              required
              value={takeaway}
              onChange={(e) => setTakeaway(e.target.value)}
              placeholder="Tại sao bị lỗi? Lần sau cần kiểm tra điều gì trước khi nộp bài?"
              className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3.5 text-sm leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-500 dark:text-slate-400 focus:border-blue-500 focus:bg-white dark:bg-[#131C2E] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-slate-900 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white transition hover:bg-slate-800 active:scale-[0.99]"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Lưu vào Sổ tay</span>
            </button>
          </div>
        </form>
      </section>

      {/* Bộ lọc theo Loại lỗi */}
      <section className="space-y-4">
        <div className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-4 shadow-xs">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
            <Filter className="h-3.5 w-3.5" />
            <span>Lọc theo loại lỗi</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedFilter('ALL')}
              className={`inline-flex items-center gap-1.5 rounded-xl border-[1.5px] px-3 py-1.5 text-xs font-semibold transition ${
                selectedFilter === 'ALL'
                  ? 'border-slate-900 bg-slate-900 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-50 dark:bg-[#0B1120]'
              }`}
            >
              <span>Tất cả</span>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                  selectedFilter === 'ALL'
                    ? 'bg-white/90 dark:bg-[#131C2E]/90 text-slate-900 dark:text-white'
                    : 'bg-slate-100 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300'
                }`}
              >
                {safeMistakes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFilter('DUE')}
              className={`inline-flex items-center gap-1.5 rounded-xl border-[1.5px] px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedFilter === 'DUE'
                  ? 'border-amber-600 bg-amber-500 text-white'
                  : 'border-amber-200 dark:border-[#D97706]/35 bg-amber-50/80 dark:bg-[#D97706]/10 text-amber-800 dark:text-[#FBBF24]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Cần ôn hôm nay</span>
              <span className="rounded-md px-1.5 py-0.5 font-mono text-[11px] bg-white/80 dark:bg-[#131C2E]/80 text-slate-900 dark:text-white">
                {dueCount}
              </span>
            </button>

            {ERROR_TYPES.map((type) => {
              const isSelected = selectedFilter === type;
              const count = countsByType[type] || 0;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedFilter(type)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-[1.5px] px-3 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-50 dark:bg-[#0B1120]'
                  }`}
                >
                  <span>{type}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                      isSelected ? 'bg-white/90 dark:bg-[#131C2E]/90 text-slate-900 dark:text-white' : 'bg-slate-100 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Danh sách thẻ lỗi */}
        {filteredMistakes.length === 0 ? (
          <div className="rounded-[16px] border-[1.5px] border-dashed border-slate-300 dark:border-white/[0.14] bg-white/90 dark:bg-[#131C2E]/90 p-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-[#1B263B] text-slate-500 dark:text-slate-400">
              <BookMarked className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {safeMistakes.length === 0
                ? 'Chưa có lỗi sai nào được ghi lại.'
                : 'Không có lỗi sai nào thuộc bộ lọc này.'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {safeMistakes.length === 0
                ? 'Hãy thêm lỗi đầu tiên ở biểu mẫu phía trên để bắt đầu xây dựng sổ tay cá nhân.'
                : 'Thử chọn "Tất cả" để xem toàn bộ danh sách lỗi đã lưu.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMistakes.map((item, idx) => {
              const type = getItemErrorType(item);
              const badgeStyle =
                ERROR_BADGE_STYLES[type] || 'bg-slate-100 dark:bg-[#1B263B] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/[0.08]';
              const formattedDate = formatDate(item.createdAt);

              return (
                <article
                  key={item.id ?? idx}
                  className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs transition hover:border-slate-300 dark:border-white/[0.14]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-bold ${badgeStyle}`}
                        >
                          {type}
                        </span>
                        {item.source && (
                          <span className="rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                            {item.source}
                          </span>
                        )}
                        {item.lessonId && (
                          <span className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            Bài {item.lessonId}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                            isDueToday(item, todayStr)
                              ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-[#D97706]/40 dark:bg-[#D97706]/15 dark:text-[#FBBF24]'
                              : Number(item.reviewStage || 0) >= 4
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-[#0B1120] dark:text-slate-300'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          <span>
                            {REVIEW_STAGE_LABELS[Math.min(4, Number(item.reviewStage || 0))]}
                            {item.nextReviewDate && Number(item.reviewStage || 0) < 4
                              ? ` • Hẹn: ${item.nextReviewDate}`
                              : ''}
                          </span>
                        </span>
                        {formattedDate && (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{formattedDate}</span>
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                        {getItemProblem(item)}
                      </h3>

                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {getItemTakeaway(item)}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
                      {onMarkReviewed && Number(item.reviewStage || 0) < 4 && (
                        <button
                          type="button"
                          onClick={() => onMarkReviewed(item.id)}
                          title="Đánh dấu đã tự làm lại hôm nay (chuyển sang mốc ôn tiếp theo)"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-100 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Đã ôn</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteMistake && onDeleteMistake(item.id)}
                        title="Xóa ghi chép này"
                        aria-label={`Xóa lỗi ${getItemProblem(item)}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] text-slate-500 dark:text-slate-400 transition hover:border-[#DC2626]/35 hover:bg-[#DC2626]/15 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
