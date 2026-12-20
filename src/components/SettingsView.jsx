import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Play,
  RotateCcw,
  Server,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  checkLocalJudgeHealth,
  executeRemoteCpp,
  loadRunnerConfig,
  resetRunnerConfig,
  saveRunnerConfig,
} from '../utils/mastery';

export default function SettingsView({ onExport, onImport, onReset }) {
  const fileRef = useRef(null);
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importMode, setImportMode] = useState('merge'); // 'merge' | 'replace'

  // Remote C++17 Runner Config state
  const [runnerConfig, setRunnerConfig] = useState(() => loadRunnerConfig());
  const [showHeaderSecret, setShowHeaderSecret] = useState(false);
  const [runnerMessage, setRunnerMessage] = useState(null); // { ok: boolean, text: string }
  const [testingRunner, setTestingRunner] = useState(false);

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

  const handleSaveRunner = (e) => {
    e.preventDefault();
    const cleaned = {
      endpointUrl: runnerConfig.endpointUrl.trim(),
      headerName: runnerConfig.headerName.trim(),
      headerValue: runnerConfig.headerValue.trim(),
      timeoutMs: Math.max(1000, Math.min(30000, Number(runnerConfig.timeoutMs) || 8000)),
    };
    setRunnerConfig(cleaned);
    saveRunnerConfig(cleaned);
    setRunnerMessage({
      ok: true,
      text: cleaned.endpointUrl
        ? 'Đã lưu cấu hình Remote C++17 Judge Endpoint vào trình duyệt.'
        : 'Đã xóa Endpoint URL — Test Studio sẽ chạy ở chế độ Offline Themis Diff Checker.',
    });
  };

  const handleResetRunner = () => {
    const empty = resetRunnerConfig();
    setRunnerConfig(empty);
    setRunnerMessage({
      ok: true,
      text: 'Đã đặt lại Endpoint về mặc định Local Judge (http://127.0.0.1:8787).',
    });
  };

  const handleTestRunner = async () => {
    if (!runnerConfig.endpointUrl.trim()) {
      setRunnerMessage({
        ok: false,
        text: 'Vui lòng nhập Endpoint URL trước khi kiểm tra kết nối.',
      });
      return;
    }
    setTestingRunner(true);
    setRunnerMessage(null);

    const health = await checkLocalJudgeHealth(runnerConfig);
    if (health.ok) {
      setTestingRunner(false);
      if (health.gppAvailable) {
        setRunnerMessage({
          ok: true,
          text: `Local Judge đang chạy! Phát hiện ${health.gppVersion} (${health.gppPath}).`,
        });
      } else {
        setRunnerMessage({
          ok: false,
          text: 'Local Judge đang chạy nhưng máy chưa có trình biên dịch g++ (MinGW/WinLibs). Hãy cài WinLibs (GCC/MinGW-w64) rồi mở lại Local Judge.',
        });
      }
      return;
    }

    const probeCode = '#include <iostream>\nint main(){ std::cout << 42; return 0; }\n';
    const res = await executeRemoteCpp(runnerConfig, {
      code: probeCode,
      input: '',
      problemCode: 'PROBE',
    });
    setTestingRunner(false);

    if (res.ok && res.stdout.trim() === '42') {
      setRunnerMessage({
        ok: true,
        text: `Kết nối thành công! Endpoint biên dịch & chạy C++17 trả về "42"${
          res.runtimeMs !== null ? ` trong ${res.runtimeMs} ms` : ''
        }.`,
      });
    } else if (res.ok) {
      setRunnerMessage({
        ok: true,
        text: `Endpoint phản hồi (stdout: "${res.stdout.trim().slice(0, 40)}").`,
      });
    } else {
      setRunnerMessage({
        ok: false,
        text: health.errorMessage || res.errorMessage || res.compileOutput || res.stderr || 'Không thể kết nối Endpoint.',
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Section 1: Configurable Remote C++17 Judge Endpoint */}
      <section className="algo-card space-y-5 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/30 dark:text-[#58A6FF]">
            <Server className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
              Test & Stress-Test Studio · Remote C++17 Runner
            </div>
            <h1 className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-[#E6EDF3]">
              Cấu hình Remote C++17 Judge Endpoint (tùy chọn)
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#8B949E]">
              Ứng dụng chạy hoàn toàn tĩnh (không có compiler C++ tích hợp trên trình duyệt). Mặc định Test Studio hoạt động 100% offline với bộ chấm diff Themis, sinh test mạnh và xuất kit stress test. Nếu bạn tự host một C++17 sandbox (Judge0, Piston tự dựng, hoặc server nội bộ), hãy cấu hình endpoint tại đây để biên dịch & chạy trực tiếp.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 font-mono text-[11px] leading-relaxed text-slate-600 dark:border-[#30363D] dark:bg-[#0D1117]/80 dark:text-[#8B949E]">
          <div className="font-bold text-slate-800 dark:text-[#E6EDF3]">
            Chế độ Local Companion Bridge (1-Click trên Windows · chạy thẳng với Vercel HTTPS):
          </div>
          <div className="mt-1">
            1. Nhấp đúp <code>tools/start_judge.bat</code> (có thể tạo Shortcut ra Desktop, không cần mở VS Code hay chạy <code>npm run dev</code>).
          </div>
          <div>
            2. Mở thẳng <code>https://algopath-hsg.vercel.app</code> trên Chrome / Edge / Cốc Cốc — Local Bridge đã bật sẵn CORS +{' '}
            <code>Access-Control-Allow-Private-Network: true</code>, lưu dữ liệu siêu nhẹ tại <code>C:\CP_Data\</code> (chỉ lưu seed + tự giới hạn 200 MB). Khi mất mạng, chạy <code>tools\start_judge.bat --offline</code> và mở <code>http://127.0.0.1:8787/app/</code>.
          </div>
        </div>

        <form onSubmit={handleSaveRunner} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="runner-endpoint-url"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
              >
                Endpoint URL (HTTPS hoặc http://localhost:...)
              </label>
              <input
                id="runner-endpoint-url"
                type="url"
                value={runnerConfig.endpointUrl}
                onChange={(e) =>
                  setRunnerConfig((prev) => ({ ...prev, endpointUrl: e.target.value }))
                }
                placeholder="http://127.0.0.1:8787"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              />
            </div>

            <div>
              <label
                htmlFor="runner-header-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
              >
                Tên Header xác thực (tùy chọn)
              </label>
              <input
                id="runner-header-name"
                type="text"
                value={runnerConfig.headerName}
                onChange={(e) =>
                  setRunnerConfig((prev) => ({ ...prev, headerName: e.target.value }))
                }
                placeholder="Authorization hoặc X-API-Key"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              />
            </div>

            <div>
              <label
                htmlFor="runner-header-val"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
              >
                Giá trị Header (lưu cục bộ trên trình duyệt)
              </label>
              <div className="relative">
                <input
                  id="runner-header-val"
                  type={showHeaderSecret ? 'text' : 'password'}
                  value={runnerConfig.headerValue}
                  onChange={(e) =>
                    setRunnerConfig((prev) => ({ ...prev, headerValue: e.target.value }))
                  }
                  placeholder="Bearer ..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-10 pl-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
                />
                <button
                  type="button"
                  onClick={() => setShowHeaderSecret((v) => !v)}
                  aria-label={showHeaderSecret ? 'Ẩn giá trị header' : 'Hiện giá trị header'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]"
                >
                  {showHeaderSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="runner-timeout"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]"
              >
                Timeout mỗi lần chạy (ms)
              </label>
              <input
                id="runner-timeout"
                type="number"
                min={1000}
                max={30000}
                step={500}
                value={runnerConfig.timeoutMs}
                onChange={(e) =>
                  setRunnerConfig((prev) => ({ ...prev, timeoutMs: Number(e.target.value) }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-[#58A6FF] dark:text-[#0D1117] dark:hover:bg-blue-400"
            >
              <span>Lưu cấu hình Endpoint</span>
            </button>

            <button
              type="button"
              onClick={handleTestRunner}
              disabled={testingRunner}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
            >
              {testingRunner ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span>Kiểm tra kết nối Local Judge</span>
            </button>

            <button
              type="button"
              onClick={handleResetRunner}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#8B949E] dark:hover:bg-[#21262D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Xóa Endpoint</span>
            </button>
          </div>
        </form>

        {runnerMessage && (
          <div
            className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              runnerMessage.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300'
            }`}
          >
            {runnerMessage.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{runnerMessage.text}</span>
          </div>
        )}
      </section>

      {/* Section 2: Local Storage Backup & Restore */}
      <section className="algo-card space-y-5 p-5 sm:p-6">
        <div>
          <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
            Local Storage & Backup
          </div>
          <h2 className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-[#E6EDF3]">
            Sao lưu & Khôi phục dữ liệu học tập
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#8B949E]">
            Xuất trọn bộ tiến độ 3 trạng thái (52 bài học & 990 bài CPPro), ghi chú từng bài, kết quả Themis Quiz, 349 bài tập theo tuần, Sổ tay lỗi sai và Checklist phòng thi thành 1 tệp JSON duy nhất.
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
