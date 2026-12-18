import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  Copy,
  Dices,
  Download,
  FlaskConical,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  generateBatchTests,
  generateSingleTest,
  parseProblemHints,
} from '../../utils/testGenerator';
import { downloadTextFile, downloadZipFile } from '../../utils/zipBuilder';

const PRESETS = [
  { id: 'array', label: 'Mảng 1D' },
  { id: 'permutation', label: 'Hoán vị' },
  { id: 'queries', label: 'Truy vấn [L,R]' },
  { id: 'matrix', label: 'Ma trận / Lưới' },
  { id: 'string', label: 'Xâu ký tự' },
  { id: 'graph', label: 'Đồ thị' },
  { id: 'tree', label: 'Cây' },
  { id: 'dsl', label: 'Custom DSL' },
];

const PROFILES = [
  { id: 'edge', label: 'Biên nhỏ (Edge)' },
  { id: 'brute', label: 'Ngẫu nhiên nhỏ' },
  { id: 'adversarial', label: 'Test hiểm (Hack)' },
  { id: 'max', label: 'Cực đại (Ép TLE)' },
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
  onInjectInput,
  subtasks = [],
  onChangeSubtasks,
  onResetSubtasks,
  onDownloadSubtaskZip,
}) {
  const [batchCount, setBatchCount] = useState(5);
  const [copied, setCopied] = useState(false);

  const hints = useMemo(
    () => (statementMd || sampleInput ? parseProblemHints(statementMd, sampleInput) : null),
    [statementMd, sampleInput]
  );

  const generated = useMemo(() => generateSingleTest(config), [config]);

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

  const handleCopyOutput = async () => {
    try {
      await navigator.clipboard.writeText(generated.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const cleanCode = String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'TASK';

  const handleDownloadInp = () => {
    downloadTextFile(`${cleanCode}_${config.profile}_${config.seed}.inp`, generated.text);
  };

  const handleDownloadBatchZip = () => {
    const tests = generateBatchTests(config, batchCount);
    const entries = tests.map((t, idx) => ({
      name: `${cleanCode}_test_${String(idx + 1).padStart(2, '0')}.inp`,
      content: t.text,
    }));
    downloadZipFile(`${cleanCode}_tests_${tests.length}.zip`, entries);
  };

  return (
    <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
      {/* Auto-Hint Banner */}
      {hints && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-slate-800 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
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

      {/* Preset Tabs */}
      <div className="space-y-1.5">
        <div className="font-mono text-[11px] font-semibold text-slate-500 uppercase dark:text-[#8B949E]">
          Cấu trúc dữ liệu đầu vào
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const active = config.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => patch({ preset: p.id })}
                className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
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
      </div>

      {/* 4 Strength Profiles + Seed */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="space-y-1.5 sm:col-span-8">
          <div className="font-mono text-[11px] font-semibold text-slate-500 uppercase dark:text-[#8B949E]">
            Mức độ test (Profile)
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {PROFILES.map((prof) => {
              const active = config.profile === prof.id;
              return (
                <button
                  key={prof.id}
                  type="button"
                  data-testid={`profile-${prof.id}`}
                  onClick={() => patch({ profile: prof.id })}
                  className={`min-h-[36px] cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? prof.id === 'adversarial'
                        ? 'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-500/60 dark:bg-amber-950/40 dark:text-amber-300'
                        : prof.id === 'max'
                          ? 'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500/60 dark:bg-rose-950/40 dark:text-rose-300'
                          : 'border-blue-600 bg-blue-50 text-blue-700 dark:border-[#58A6FF] dark:bg-blue-950/40 dark:text-[#58A6FF]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]'
                  }`}
                >
                  {prof.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5 sm:col-span-4">
          <label
            htmlFor="gen-seed-input"
            className="block font-mono text-[11px] font-semibold text-slate-500 uppercase dark:text-[#8B949E]"
          >
            Seed (Cố định / Tái lập)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="gen-seed-input"
              type="number"
              value={config.seed}
              onChange={(e) => patch({ seed: Number(e.target.value) || 1 })}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
            />
            <button
              type="button"
              onClick={handleRandomSeed}
              aria-label="Đổi seed ngẫu nhiên"
              title="Đổi seed ngẫu nhiên"
              className="inline-flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              <Dices className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Preset Parameters */}
      {config.preset === 'dsl' ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-slate-700 dark:text-[#C9D1D9]">
              Custom Format DSL
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-[#8B949E]">
              Lệnh: N=10, print N, perm N, arr N L R, distinct N L R, queries Q L R, str N binary, tree N, matrix N M L R
            </span>
          </div>
          <textarea
            rows={6}
            value={config.dslScript}
            onChange={(e) => patch({ dslScript: e.target.value })}
            spellCheck={false}
            className="algo-scroll w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-200/90 bg-slate-50/70 p-3 sm:grid-cols-4 dark:border-[#30363D] dark:bg-[#0D1117]">
          <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
            N (Kích thước)
            <input
              type="number"
              min={1}
              max={200000}
              value={config.n}
              onChange={(e) => patch({ n: Math.max(1, Number(e.target.value) || 1) })}
              className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
            />
          </label>

          {(config.preset === 'matrix' || config.preset === 'graph') && (
            <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
              {config.preset === 'matrix' ? 'M (Số cột)' : 'M (Số cạnh)'}
              <input
                type="number"
                min={1}
                max={200000}
                value={config.m}
                onChange={(e) => patch({ m: Math.max(1, Number(e.target.value) || 1) })}
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
              />
            </label>
          )}

          {config.preset === 'queries' && (
            <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
              Q (Số truy vấn)
              <input
                type="number"
                min={1}
                max={200000}
                value={config.q}
                onChange={(e) => patch({ q: Math.max(1, Number(e.target.value) || 1) })}
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
              />
            </label>
          )}

          {(config.preset === 'array' ||
            config.preset === 'queries' ||
            (config.preset === 'matrix' && config.matrixMode === 'numeric')) && (
            <>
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
            </>
          )}

          {config.preset === 'array' && (
            <>
              <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                Thứ tự
                <select
                  value={config.sorted}
                  onChange={(e) => patch({ sorted: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                >
                  <option value="none">Ngẫu nhiên</option>
                  <option value="asc">Tăng dần</option>
                  <option value="desc">Giảm dần</option>
                </select>
              </label>
              <label className="flex items-center gap-2 self-end pb-1 text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                <input
                  type="checkbox"
                  checked={config.distinct}
                  onChange={(e) => patch({ distinct: e.target.checked })}
                />
                <span>Phân biệt</span>
              </label>
            </>
          )}

          {config.preset === 'queries' && (
            <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
              Loại truy vấn
              <select
                value={config.queryType}
                onChange={(e) => patch({ queryType: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
              >
                <option value="range_lr">Đoạn [L, R]</option>
                <option value="update_query">1 pos val / 2 L R</option>
                <option value="point_val">Điểm (pos, val)</option>
              </select>
            </label>
          )}

          {config.preset === 'matrix' && (
            <>
              <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                Kiểu lưới
                <select
                  value={config.matrixMode}
                  onChange={(e) => patch({ matrixMode: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                >
                  <option value="numeric">Bảng số</option>
                  <option value="maze">Mê cung (. # S E)</option>
                </select>
              </label>
              {config.matrixMode === 'maze' && (
                <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                  Tỉ lệ tường (%)
                  <input
                    type="number"
                    min={0}
                    max={75}
                    value={config.wallPct}
                    onChange={(e) => patch({ wallPct: Number(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                  />
                </label>
              )}
            </>
          )}

          {config.preset === 'string' && (
            <>
              <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                Bảng chữ cái
                <select
                  value={config.alphabet}
                  onChange={(e) => patch({ alphabet: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                >
                  <option value="lower">Chữ thường (a-z)</option>
                  <option value="upper">Chữ hoa (A-Z)</option>
                  <option value="digits">Chữ số (0-9)</option>
                  <option value="binary">Nhị phân (01)</option>
                  <option value="custom">Tùy chọn</option>
                </select>
              </label>
              <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                Mẫu xâu
                <select
                  value={config.stringPattern}
                  onChange={(e) => patch({ stringPattern: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                >
                  <option value="random">Ngẫu nhiên</option>
                  <option value="palindrome">Đối xứng</option>
                  <option value="anti_kmp">Anti-KMP / Anti-Hash</option>
                  <option value="periodic">Tuần hoàn</option>
                </select>
              </label>
            </>
          )}

          {config.preset === 'tree' && (
            <>
              <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                Hình dạng cây
                <select
                  value={config.treeShape}
                  onChange={(e) => patch({ treeShape: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                >
                  <option value="random">Ngẫu nhiên</option>
                  <option value="path">Đường thẳng (Path)</option>
                  <option value="star">Hình sao (Star)</option>
                  <option value="binary">Cây nhị phân</option>
                  <option value="skewed">Lệch sâu (Skewed)</option>
                </select>
              </label>
              <label className="flex items-center gap-2 self-end pb-1 text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                <input
                  type="checkbox"
                  checked={config.weighted}
                  onChange={(e) => patch({ weighted: e.target.checked })}
                />
                <span>Có trọng số</span>
              </label>
            </>
          )}

          {config.preset === 'graph' && (
            <>
              <label className="text-xs font-medium text-slate-700 dark:text-[#C9D1D9]">
                Cấu trúc đồ thị
                <select
                  value={config.graphShape}
                  onChange={(e) => patch({ graphShape: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                >
                  <option value="random">Ngẫu nhiên</option>
                  <option value="tree">Cây</option>
                  <option value="star">Sao (Star)</option>
                  <option value="path">Đường thẳng</option>
                  <option value="dense">Dày (Dense)</option>
                </select>
              </label>
              <div className="flex flex-wrap items-center gap-3 self-end pb-1 text-xs text-slate-700 dark:text-[#C9D1D9]">
                <label className="inline-flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={config.directed}
                    onChange={(e) => patch({ directed: e.target.checked })}
                  />
                  <span>Có hướng</span>
                </label>
                <label className="inline-flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={config.weighted}
                    onChange={(e) => patch({ weighted: e.target.checked })}
                  />
                  <span>Trọng số</span>
                </label>
                <label className="inline-flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={config.connected}
                    onChange={(e) => patch({ connected: e.target.checked })}
                  />
                  <span>Liên thông</span>
                </label>
              </div>
            </>
          )}

          {/* Multi-test T toggle */}
          <div className="flex items-center gap-2 self-end pb-1 text-xs text-slate-700 dark:text-[#C9D1D9]">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={config.includeT}
                onChange={(e) => patch({ includeT: e.target.checked })}
              />
              <span>Gồm T test</span>
            </label>
            {config.includeT && (
              <input
                type="number"
                min={1}
                max={20}
                value={config.t}
                onChange={(e) => patch({ t: Math.max(1, Number(e.target.value) || 1) })}
                aria-label="Số bộ test T"
                className="w-14 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-xs dark:border-[#30363D] dark:bg-[#161B22]"
              />
            )}
          </div>
        </div>
      )}

      {/* Preview Box with >500KB Freeze Guard */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-600 tabular-nums dark:text-[#8B949E]">
            <FlaskConical className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
            <span>{generated.summary}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onInjectInput && !generated.truncated && (
              <button
                type="button"
                onClick={() => onInjectInput(generated.text, `Gen (${config.profile})`)}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-[#2563EB]"
              >
                <Send className="h-3 w-3" />
                <span>Nạp vào Test</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyOutput}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Đã chép' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadInp}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              <Download className="h-3 w-3" />
              <span>Tải .inp</span>
            </button>
          </div>
        </div>

        {generated.truncated ? (
          <div
            data-testid="freeze-guard-banner"
            className="flex flex-col gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="font-bold">
                  Đã kích hoạt bảo vệ chống treo trình duyệt (Freeze Guard &gt; 500 KB)
                </div>
                <p className="mt-0.5 leading-relaxed">
                  Test cực đại sinh ra có dung lượng{' '}
                  <span className="font-mono font-bold tabular-nums">
                    {(generated.byteSize / 1024).toFixed(1)} KB
                  </span>{' '}
                  ({generated.lineCount.toLocaleString('vi-VN')} dòng). Trình xem trước bị giới hạn để giữ mượt UI; hãy bấm nút bên dưới để tải tệp{' '}
                  <code className="font-mono">.inp</code> đầy đủ về máy.
                </p>
              </div>
            </div>
            <div>
              <button
                type="button"
                onClick={handleDownloadInp}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Tải ngay tệp .inp ({(generated.byteSize / 1024).toFixed(1)} KB)</span>
              </button>
            </div>
          </div>
        ) : (
          <pre className="algo-scroll max-h-48 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]">
            {generated.previewText}
          </pre>
        )}
      </div>

      {/* Batch Export Row (1–20 Tests -> .zip) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-[#30363D]">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#8B949E]">
          <span>Xuất hàng loạt (1–20 test):</span>
          <input
            type="number"
            min={1}
            max={20}
            value={batchCount}
            onChange={(e) => setBatchCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
            aria-label="Số lượng test xuất hàng loạt"
            className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
          />
        </div>
        <button
          type="button"
          onClick={handleDownloadBatchZip}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:hover:bg-[#21262D]"
        >
          <Archive className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
          <span>Tải bộ {batchCount} test (.zip)</span>
        </button>
      </div>

      {/* Subtask Builder & Local Judge Pack Export */}
      {onChangeSubtasks && (
        <div className="space-y-3 border-t border-slate-200 pt-3.5 dark:border-[#30363D]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[11px] font-semibold text-slate-500 uppercase dark:text-[#8B949E]">
                Cấu hình Subtask & Gói chấm Offline (.zip)
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-[#8B949E]">
                Tổng điểm:{' '}
                <span className="font-mono font-bold text-slate-900 dark:text-[#E6EDF3]">
                  {subtasks.reduce((acc, s) => acc + (Number(s.points) || 0), 0)}
                </span>{' '}
                · Subtask không có oracle/checker sẽ chấm trung thực ở mức <code className="font-mono">PERF OK</code>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {onResetSubtasks && (
                <button
                  type="button"
                  onClick={onResetSubtasks}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Gợi ý lại từ đề</span>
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
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm Subtask</span>
              </button>
              {onDownloadSubtaskZip && (
                <button
                  type="button"
                  onClick={onDownloadSubtaskZip}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>Tải gói Subtask (.zip)</span>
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
                      max={200000}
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
                      onChange={(e) => updateSub({ testCount: Math.max(1, Math.min(30, Number(e.target.value) || 1)) })}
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
    </div>
  );
}
