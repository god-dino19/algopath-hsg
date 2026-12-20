import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';

export default function SettingsView({ onExport, onImport, onReset }) {
  const fileRef = useRef(null);
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importMode, setImportMode] = useState('merge'); // 'merge' | 'replace'

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = await onImport?.(file, importMode);
    setMessage(
      ok
        ? importMode === 'replace'
          ? 'Đã khôi phục (ghi đè) dữ liệu thành công.'
          : 'Đã gộp dữ liệu sao lưu vào tiến độ hiện tại.'
        : 'Tệp JSON không hợp lệ hoặc sai định dạng.'
    );
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Local Storage Backup & Restore */}
      <section className="algo-card space-y-5 p-5 sm:p-6">
        <div>
          <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
            Local Storage &amp; Backup
          </div>
          <h1 className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-[#E6EDF3]">
            Sao lưu &amp; Khôi phục dữ liệu học tập
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#8B949E]">
            Xuất trọn bộ tiến độ 3 trạng thái (52 bài học &amp; 990 bài CPPro), ghi chú từng bài, kết quả Themis Quiz, 349 bài tập theo tuần, Sổ tay lỗi sai và Checklist phòng thi thành 1 tệp JSON duy nhất.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExport}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-[#58A6FF] dark:text-[#0D1117] dark:hover:bg-blue-400"
          >
            <Download className="h-4 w-4" />
            <span>Xuất bản sao lưu JSON</span>
          </button>

          <select
            aria-label="Chế độ nhập sao lưu"
            value={importMode}
            onChange={(e) => setImportMode(e.target.value)}
            className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
          >
            <option value="merge">Gộp tiến độ (An toàn)</option>
            <option value="replace">Ghi đè toàn bộ</option>
          </select>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
          >
            <Upload className="h-4 w-4" />
            <span>Nhập tệp sao lưu</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Đặt lại tiến độ lộ trình</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs dark:border-rose-500/40 dark:bg-rose-950/40">
              <span className="font-semibold text-rose-700 dark:text-rose-300">Xác nhận xóa?</span>
              <button
                type="button"
                onClick={() => {
                  onReset?.();
                  setConfirmReset(false);
                  setMessage('Đã đặt lại tiến độ lộ trình.');
                }}
                className="cursor-pointer rounded-md bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-700"
              >
                Xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer rounded-md px-2 py-1 font-medium text-slate-600 hover:bg-slate-200/70 dark:text-[#C9D1D9]"
              >
                Hủy
              </button>
            </div>
          )}
        </div>

        {message && (
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{message}</p>
        )}
      </section>
    </div>
  );
}
