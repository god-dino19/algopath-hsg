import { useMemo } from 'react';
import {
  Dices,
  Download,
  FileCode2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  generateStressKit,
  parseProblemHints,
} from '../../utils/testGenerator';
import { CopyableCodeBlock } from '../MarkdownMath';

const PRESETS = [
  { id: 'array', label: 'Mảng 1D' },
  { id: 'permutation', label: 'Hoán vị' },
  { id: 'queries', label: 'Truy vấn [L,R]' },
  { id: 'matrix', label: 'Ma trận / Lưới' },
  { id: 'string', label: 'Xâu ký tự' },
  { id: 'graph', label: 'Đồ thị' },
  { id: 'tree', label: 'Cây' },
];

const SUBTASK_MODES = [
  { id: 'sample', label: 'Sample (Đáp án mẫu)' },
  { id: 'brute', label: 'Brute (Đối chiếu vét cạn)' },
  { id: 'checker', label: 'Checker (Trình chấm riêng)' },
  { id: 'perf_only', label: 'Perf-Only (Chỉ đo TLE/RTE)' },
];

export default function TestGeneratorPanel({
  config,
  onChangeConfig,
  statementMd = '',
  sampleInput = '',
  problemCode = 'TASK',
  subtasks = [],
  onChangeSubtasks,
  onResetSubtasks,
  onDownloadTaskJson,
  ioMode = { mode: 'stdio', fileName: '' },
  onChangeIoMode,
}) {
  const hints = useMemo(
    () => (statementMd || sampleInput ? parseProblemHints(statementMd, sampleInput) : null),
    [statementMd, sampleInput]
  );

  const stressKit = useMemo(
    () => generateStressKit(config, problemCode),
    [config, problemCode]
  );

  const patch = (partial) => onChangeConfig((prev) => ({ ...prev, ...partial }));

  const handleApplyHints = () => {
    if (!hints) return;
    patch({
      preset: hints.preset,
      ...(hints.bounds.n ? { n: hints.bounds.n } : {}),
      ...(hints.bounds.m ? { m: hints.bounds.m } : {}),
      ...(hints.bounds.q ? { q: hints.bounds.q } : {}),
      ...(hints.bounds.t ? { t: hints.bounds.t, includeT: true } : {}),
      ...(hints.bounds.minVal !== undefined ? { minVal: hints.bounds.minVal } : {}),
      ...(hints.bounds.maxVal !== undefined ? { maxVal: hints.bounds.maxVal } : {}),
    });
  };

  const handleRandomSeed = () => {
    patch({ seed: Math.floor(100000 + Math.random() * 899999) });
  };

  const cleanCode =
    String(problemCode || 'TASK')
      .replace(/[^A-Za-z0-9_]/g, '')
      .toUpperCase() || 'TASK';

  return (
    <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
      {/* Lightweight Architecture Banner */}
      <div className="rounded-lg border border-blue-200/80 bg-blue-50/70 px-3 py-2 text-xs text-slate-700 dark:border-blue-500/30 dark:bg-blue-950/20 dark:text-[#C9D1D9]">
        <span className="font-semibold text-blue-700 dark:text-[#58A6FF]">
          Chế độ Siêu Nhẹ (Local Disk Cache):
        </span>{' '}
        Trình duyệt chỉ giữ cấu hình Subtask & mẫu <code className="font-mono">gen.cpp</code> (&lt; 3 KB). Mọi test lớn{' '}
        <code className="font-mono">N = 10⁵</code> được biên dịch và sinh trực tiếp bằng C++17 trên máy qua Local Bridge rồi lưu cache để các lần nộp sau chỉ mất 1–2 giây.
      </div>

      {/* Auto-Hint Banner */}
      {hints && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs text-slate-800 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
          <div className="flex min-w-0 items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-[#58A6FF]" />
            <span className="truncate font-medium">{hints.detectedSummary}</span>
          </div>
          <button
            type="button"
            onClick={handleApplyHints}
            className="shrink-0 cursor-pointer rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-blue-500"
          >
            Áp dụng gợi ý
          </button>
        </div>
      )}

      {/* Preset Tabs + Seed + Value Bounds */}
      <div className="space-y-2">
        <div className="font-mono text-[11px] font-semibold text-slate-500 uppercase dark:text-[#8B949E]">
          Mẫu gen.cpp (C++17 mt19937_64)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const active = config.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => patch({ preset: p.id })}
                className={`min-h-[32px] cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#2563EB]'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-200/90 bg-slate-50/70 p-2.5 sm:grid-cols-4 dark:border-[#30363D] dark:bg-[#0D1117]">
          <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
            Seed
            <div className="mt-1 flex items-center gap-1">
              <input
                type="number"
                value={config.seed}
                onChange={(e) => patch({ seed: Number(e.target.value) || 1 })}
                className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
              />
              <button
                type="button"
                onClick={handleRandomSeed}
                title="Đổi seed ngẫu nhiên"
                className="inline-flex h-[28px] w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]"
              >
                <Dices className="h-3.5 w-3.5" />
              </button>
            </div>
          </label>

          <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
            Min giá trị
            <input
              type="number"
              value={config.minVal}
              onChange={(e) => patch({ minVal: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
            />
          </label>

          <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
            Max giá trị
            <input
              type="number"
              value={config.maxVal}
              onChange={(e) => patch({ maxVal: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
            />
          </label>

          <div className="flex flex-col justify-end gap-1 pb-0.5 text-xs text-slate-700 dark:text-[#C9D1D9]">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={config.includeT}
                onChange={(e) => patch({ includeT: e.target.checked })}
              />
              <span>Gồm T test</span>
              {config.includeT && (
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={config.t}
                  onChange={(e) => patch({ t: Math.max(1, Number(e.target.value) || 1) })}
                  className="w-12 rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-xs dark:border-[#30363D] dark:bg-[#161B22]"
                />
              )}
            </label>
            {(config.preset === 'graph' || config.preset === 'tree') && (
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={config.weighted}
                  onChange={(e) => patch({ weighted: e.target.checked })}
                />
                <span>Có trọng số</span>
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Themis File I/O Mode */}
      {onChangeIoMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-[#30363D] dark:bg-[#0D1117]">
          <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700 dark:text-[#C9D1D9]">
            <input
              type="checkbox"
              checked={ioMode.mode === 'file'}
              onChange={(e) =>
                onChangeIoMode({
                  mode: e.target.checked ? 'file' : 'stdio',
                  fileName: ioMode.fileName || cleanCode,
                })
              }
            />
            <span>Chế độ Themis (freopen .INP / .OUT)</span>
          </label>
          {ioMode.mode === 'file' && (
            <div className="flex items-center gap-1.5 font-mono">
              <input
                type="text"
                value={ioMode.fileName || cleanCode}
                onChange={(e) =>
                  onChangeIoMode({ mode: 'file', fileName: e.target.value.toUpperCase() })
                }
                placeholder={cleanCode}
                className="w-28 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
              />
              <span className="text-slate-500 dark:text-[#8B949E]">.INP / .OUT</span>
            </div>
          )}
        </div>
      )}

      {/* Subtask Spec Editor */}
      {onChangeSubtasks && (
        <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-[#30363D]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[11px] font-semibold text-slate-500 uppercase dark:text-[#8B949E]">
                Đặc tả Subtask ({subtasks.reduce((acc, s) => acc + (Number(s.points) || 0), 0)} điểm)
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-[#8B949E]">
                Subtask không có <code className="font-mono">brute.cpp</code> / <code className="font-mono">checker.cpp</code> sẽ chấm trung thực ở mức{' '}
                <code className="font-mono font-semibold">PERF OK</code>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {onResetSubtasks && (
                <button
                  type="button"
                  onClick={onResetSubtasks}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Gợi ý từ đề</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onChangeSubtasks((prev) => [
                    ...prev,
                    {
                      id: `sub${prev.length + 1}`,
                      name: `Subtask ${prev.length + 1}`,
                      points: 20,
                      boundN: config.n || 1000,
                      testCount: 5,
                      profile: 'adversarial',
                      timeLimitMs: 1000,
                      mode: 'perf_only',
                    },
                  ])
                }
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm Subtask</span>
              </button>
              {onDownloadTaskJson && (
                <button
                  type="button"
                  onClick={onDownloadTaskJson}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải task.json</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {subtasks.map((sub, idx) => {
              const updateSub = (partial) =>
                onChangeSubtasks((prev) =>
                  prev.map((item, i) => (i === idx ? { ...item, ...partial } : item))
                );
              return (
                <div
                  key={sub.id || idx}
                  className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-12 dark:border-[#30363D] dark:bg-[#0D1117]"
                >
                  <label className="col-span-2 text-[11px] font-medium text-slate-600 sm:col-span-3 dark:text-[#8B949E]">
                    Tên Subtask
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => updateSub({ name: e.target.value })}
                      className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    />
                  </label>
                  <label className="text-[11px] font-medium text-slate-600 sm:col-span-1 dark:text-[#8B949E]">
                    Điểm
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={sub.points}
                      onChange={(e) => updateSub({ points: Math.max(0, Number(e.target.value) || 0) })}
                      className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    />
                  </label>
                  <label className="text-[11px] font-medium text-slate-600 sm:col-span-2 dark:text-[#8B949E]">
                    Giới hạn N
                    <input
                      type="number"
                      min={1}
                      max={500000}
                      value={sub.boundN}
                      disabled={sub.mode === 'sample'}
                      onChange={(e) => updateSub({ boundN: Math.max(1, Number(e.target.value) || 1) })}
                      className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 disabled:opacity-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    />
                  </label>
                  <label className="text-[11px] font-medium text-slate-600 sm:col-span-1 dark:text-[#8B949E]">
                    Số test
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={sub.testCount}
                      disabled={sub.mode === 'sample'}
                      onChange={(e) =>
                        updateSub({ testCount: Math.max(1, Math.min(30, Number(e.target.value) || 1)) })
                      }
                      className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 disabled:opacity-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    />
                  </label>
                  <label className="text-[11px] font-medium text-slate-600 sm:col-span-2 dark:text-[#8B949E]">
                    TL (ms)
                    <input
                      type="number"
                      min={100}
                      max={10000}
                      step={100}
                      value={sub.timeLimitMs}
                      onChange={(e) => updateSub({ timeLimitMs: Math.max(100, Number(e.target.value) || 1000) })}
                      className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    />
                  </label>
                  <div className="col-span-2 flex items-end gap-1.5 sm:col-span-3">
                    <label className="min-w-0 flex-1 text-[11px] font-medium text-slate-600 dark:text-[#8B949E]">
                      Chế độ chấm
                      <select
                        value={sub.mode}
                        onChange={(e) => updateSub({ mode: e.target.value })}
                        className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                      >
                        {SUBTASK_MODES.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    {subtasks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onChangeSubtasks((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Xóa Subtask"
                        className="inline-flex h-[28px] w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#8B949E]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lightweight gen.cpp preview (compiled & cached locally by local_judge.py) */}
      <details className="rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 dark:border-[#30363D] dark:bg-[#0D1117]">
        <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]">
          <FileCode2 className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
          <span>Xem mẫu gen.cpp & brute.cpp sẽ gửi sang Local Bridge</span>
        </summary>
        <div className="mt-2.5 space-y-2.5">
          <CopyableCodeBlock codeText={stressKit.genCpp} language="cpp" title="gen.cpp (./gen <seed> [boundN])" />
          <CopyableCodeBlock codeText={stressKit.bruteCpp} language="cpp" title="brute.cpp (Vét cạn chuẩn)" />
        </div>
      </details>
    </div>
  );
}
