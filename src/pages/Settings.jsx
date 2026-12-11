import { useRef, useState } from 'react';
import {
  Settings as SettingsIcon,
  Target,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
  HardDrive,
  ShieldAlert,
} from 'lucide-react';
import { getLocalDateString } from '../hooks/useProgress';
import { CURRICULUM } from '../data/curriculum';

const GOAL_OPTIONS = [
  { value: 1, label: '1 bài', desc: 'Khởi động nhẹ nhàng' },
  { value: 2, label: '2 bài', desc: 'Đều đặn (Khuyên dùng)' },
  { value: 3, label: '3 bài', desc: 'Tăng tốc ôn luyện' },
  { value: 4, label: '4 bài', desc: 'Cường độ cao' },
  { value: 5, label: '5 bài', desc: 'Nước rút đội tuyển' },
];

export function Settings({
  dailyGoal = 2,
  onChangeDailyGoal,
  progressMap = {},
  notesMap = {},
  mistakes = [],
  streak = 0,
  onExportData,
  onImportData,
  onResetData,
}) {
  const fileInputRef = useRef(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: string }
  const [isImporting, setIsImporting] = useState(false);

  const completedCount = Object.values(progressMap).filter(
    (s) => s === 'completed'
  ).length;
  const notesCount = Object.values(notesMap).filter((txt) =>
    Boolean(txt && txt.trim())
  ).length;

  const handleSelectGoal = (val) => {
    onChangeDailyGoal?.(val);
    setFeedback({
      type: 'success',
      message: `Đã cập nhật mục tiêu học tập thành ${val} bài/ngày.`,
    });
  };

  const handleExport = () => {
    try {
      onExportData?.();
      setFeedback({
        type: 'success',
        message: `Đã tải xuống bản sao lưu algopath-backup-${getLocalDateString()}.json thành công!`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Không thể xuất file sao lưu. Vui lòng thử lại.',
      });
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsImporting(true);
    try {
      await onImportData?.(file);
      setFeedback({
        type: 'success',
        message: `Khôi phục dữ liệu từ "${file.name}" thành công! Toàn bộ tiến độ và ghi chú đã được nạp lại.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err?.message ||
          'File backup không hợp lệ hoặc bị hỏng. Vui lòng kiểm tra lại định dạng .json.',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      'CẢNH BÁO: Bạn có chắc chắn muốn xóa toàn bộ tiến độ học tập, ghi chú cá nhân và sổ tay lỗi sai không?\n\nHành động này không thể hoàn tác nếu bạn chưa xuất file Backup (.json).'
    );
    if (!confirmed) return;

    onResetData?.();
    setFeedback({
      type: 'success',
      message: 'Đã xóa toàn bộ dữ liệu và đưa tiến độ học tập về trạng thái ban đầu.',
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      {/* Header trang Cài đặt */}
      <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-6">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Cài đặt &amp; Quản lý dữ liệu
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Tùy chỉnh nhịp độ ôn luyện hằng ngày và sao lưu toàn bộ hồ sơ học tập trên trình duyệt của bạn.
            </p>
          </div>
        </div>

        {/* Thông báo phản hồi thao tác */}
        {feedback && (
          <div
            role="status"
            className={`mt-5 rounded-xl border px-4 py-3 flex items-start gap-3 text-sm font-semibold ${
              feedback.type === 'success'
                ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/30 text-[#4ADE80]'
                : 'bg-[#DC2626]/15 border-[#DC2626]/35 text-rose-200'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-[#F43F5E] shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </section>

      {/* Khối 1: Chỉnh mục tiêu hằng ngày (dailyGoal 1-5 bài/ngày) */}
      <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Mục tiêu học tập mỗi ngày
            </h2>
          </div>
          <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 border border-blue-200 dark:border-blue-500/30">
            Hiện tại: {dailyGoal} bài/ngày
          </span>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300">
          Chọn số lượng chuyên đề bạn đặt mục tiêu hoàn thành mỗi ngày (từ{' '}
          <span className="font-mono font-bold">1</span> đến{' '}
          <span className="font-mono font-bold">5</span> bài/ngày):
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {GOAL_OPTIONS.map((opt) => {
            const active = dailyGoal === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectGoal(opt.value)}
                className={`rounded-xl p-3.5 text-left transition-all cursor-pointer border-2 ${
                  active
                    ? 'bg-[#2563EB] text-white border-slate-900  shadow-[3px_3px_0px_0px_#1E293B] -translate-y-0.5'
                    : 'bg-slate-50/80 dark:bg-[#0B1120]/70 border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 hover:border-slate-400 dark:border-white/[0.22] hover:bg-white dark:bg-[#131C2E]'
                }`}
              >
                <div className="font-mono text-lg font-extrabold">{opt.label}</div>
                <div
                  className={`text-[11px] font-medium mt-1 leading-snug ${
                    active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Khối 2: Sao lưu & Khôi phục dữ liệu */}
      <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <HardDrive className="w-5 h-5 text-[#10B981]" />
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            Sao lưu &amp; Khôi phục dữ liệu
          </h2>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Toàn bộ dữ liệu được lưu trữ 100% cục bộ trên trình duyệt (khóa{' '}
          <code className="font-mono text-xs bg-slate-100 dark:bg-[#1B263B] border border-slate-200 dark:border-white/[0.08] px-1.5 py-0.5 rounded">
            algopath_hsg_v1
          </code>
          ). Hãy xuất file JSON định kỳ để mang sang máy tính phòng đội tuyển hoặc phòng tránh mất dữ liệu khi xóa lịch sử trình duyệt.
        </p>

        {/* Tóm tắt dữ liệu đang lưu */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08] p-4">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">Đã xong</div>
            <div className="font-mono text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              {completedCount}/{CURRICULUM.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">Ghi chú</div>
            <div className="font-mono text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              {notesCount} bài
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">Lỗi đã ghi</div>
            <div className="font-mono text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              {mistakes.length} mục
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">Streak</div>
            <div className="font-mono text-lg font-extrabold text-[#F43F5E] mt-0.5">
              {streak} ngày
            </div>
          </div>
        </div>

        {/* Các nút Xuất / Nhập Backup */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-white hover:bg-blue-700 active:translate-y-0.5  px-5 py-3 text-sm font-extrabold border border-slate-200 dark:border-white/[0.1] shadow-sm transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Xuất file Backup (.json)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={isImporting}
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white dark:bg-[#131C2E] hover:bg-slate-50 dark:bg-[#0B1120] active:translate-y-0.5 text-slate-900 dark:text-white px-5 py-3 text-sm font-extrabold border border-slate-200 dark:border-white/[0.1] shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-4 h-4 text-[#10B981]" />
            {isImporting ? 'Đang kiểm tra file...' : 'Nhập file Backup (.json)'}
          </button>
        </div>
      </section>

      {/* Khối 3: Vùng nguy hiểm - Xóa toàn bộ tiến độ */}
      <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-[#DC2626]/35 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[#F43F5E] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" />
              Vùng nguy hiểm
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Đặt lại toàn bộ trạng thái {CURRICULUM.length} bài học, ghi chú cá nhân, chuỗi ngày học và sổ tay lỗi sai về mặc định.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#DC2626]/15 hover:bg-[#F43F5E] text-[#F43F5E] hover:text-slate-900 dark:text-white border-2 border-[#F43F5E] px-4 py-2.5 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Xóa toàn bộ tiến độ
          </button>
        </div>
      </section>
    </div>
  );
}

export default Settings;
