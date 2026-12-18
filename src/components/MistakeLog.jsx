import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

const MISTAKE_TYPES = ['WA', 'TLE', 'MLE', 'RTE', 'CE', 'Logic'];

export default function MistakeLog({ mistakes = [], onAddMistake, onDeleteMistake }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('WA');
  const [lessonId, setLessonId] = useState('');
  const [detail, setDetail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Vui lòng nhập tiêu đề lỗi sai.');
      return;
    }
    setError('');
    onAddMistake?.({
      title: title.trim(),
      type,
      lessonId: lessonId.trim(),
      detail: detail.trim(),
    });
    setTitle('');
    setLessonId('');
    setDetail('');
  };

  return (
    <div className="space-y-4">
      <div className="algo-card p-5 sm:p-6">
        <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
          Post-Contest Review
        </div>
        <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-[#E6EDF3]">
          Sổ tay lỗi sai phòng thi
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#8B949E]">
          Ghi chép lại các bẫy tràn số, TLE, MLE hoặc sai biên mảng để không lặp lại khi thi HSG.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label
              htmlFor="mistake-title"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
            >
              Tên lỗi / Bài gặp lỗi
            </label>
            <input
              id="mistake-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Quên dùng long long khi tính Prefix Sum"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:placeholder:text-[#8B949E] dark:focus:border-[#58A6FF]"
            />
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor="mistake-type"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
            >
              Loại lỗi
            </label>
            <select
              id="mistake-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:focus:border-[#58A6FF]"
            >
              {MISTAKE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor="mistake-lesson"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
            >
              Mã bài (tùy chọn)
            </label>
            <input
              id="mistake-lesson"
              type="text"
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              placeholder="VD: 2-2, voi2026_b1"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:placeholder:text-[#8B949E] dark:focus:border-[#58A6FF]"
            />
          </div>
          <div className="sm:col-span-12">
            <label
              htmlFor="mistake-detail"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
            >
              Nguyên nhân & Cách khắc phục
            </label>
            <textarea
              id="mistake-detail"
              rows={2}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Ghi ngắn gọn cách tránh lỗi này lần sau..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:placeholder:text-[#8B949E] dark:focus:border-[#58A6FF]"
            />
          </div>
          {error && (
            <div className="text-xs font-semibold text-rose-600 sm:col-span-12 dark:text-rose-400">
              {error}
            </div>
          )}
          <div className="sm:col-span-12">
            <button
              type="submit"
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm vào sổ tay</span>
            </button>
          </div>
        </form>
      </div>

      <div className="algo-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-[#30363D] dark:bg-[#0D1117]">
          <span className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
            Nhật ký lỗi đã ghi
          </span>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
            {mistakes.length} mục
          </span>
        </div>

        {mistakes.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-[#8B949E]">
            Chưa có lỗi sai nào được ghi lại. Hãy ghi chú mỗi lần bị WA hoặc TLE để tiến bộ nhanh hơn.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/80 dark:divide-[#30363D]">
            {mistakes.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 p-4 sm:px-6">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                      {item.type || 'WA'}
                    </span>
                    {item.lessonId && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-[#30363D]">
                          ·
                        </span>
                        <span className="font-mono text-slate-600 dark:text-[#C9D1D9]">
                          {item.lessonId}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-[#E6EDF3]">
                    {item.title}
                  </div>
                  {item.detail && (
                    <p className="text-sm text-slate-600 dark:text-[#8B949E]">{item.detail}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteMistake?.(item.id)}
                  aria-label={`Xóa ghi chú ${item.title}`}
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
