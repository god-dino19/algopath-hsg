import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Layers,
  Play,
  Plus,
  Settings,
  Trash2,
  XCircle,
} from 'lucide-react';
import { compareOutputs } from '../../utils/diffChecker';
import {
  executeRemoteCpp,
  executeSubtaskJudge,
  loadRunnerConfig,
} from '../../utils/mastery';
import { downloadTextFile } from '../../utils/zipBuilder';

const DIFF_MODES = [
  { id: 'ignore_ws', label: 'Themis / OI (Bỏ khoảng trắng thừa)' },
  { id: 'exact', label: 'Exact (Khớp từng byte)' },
  { id: 'float_1e6', label: 'Số thực (Sai số 1e-6)' },
  { id: 'float_1e9', label: 'Số thực (Sai số 1e-9)' },
];

function VerdictBadge({ verdict, runtimeMs }) {
  if (!verdict) return null;
  const styles = {
    AC: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300',
    'PERF OK': 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300',
    WA: 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300',
    TLE: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300',
    RTE: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-500/40 dark:bg-orange-950/40 dark:text-orange-300',
    CE: 'border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-500/40 dark:bg-purple-950/40 dark:text-purple-300',
    ERR: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
        styles[verdict] || styles.ERR
      }`}
    >
      {verdict === 'AC' ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <XCircle className="h-3.5 w-3.5" />
      )}
      <span>{verdict}</span>
      {typeof runtimeMs === 'number' && <span className="opacity-75">· {runtimeMs} ms</span>}
    </span>
  );
}

export default function TestRunnerPanel({
  code,
  bruteCode = '',
  checkerCode = '',
  problemCode = 'TASK',
  testCases,
  activeTestId,
  onSelectTestId,
  onAddTest,
  onUpdateTest,
  onDeleteTest,
  onOpenSettings,
  onPrepareSubtasks,
  onDownloadSubtaskZip,
}) {
  const [diffMode, setDiffMode] = useState('ignore_ws');
  const [running, setRunning] = useState(false);
  const [runningSubtasks, setRunningSubtasks] = useState(false);
  const [runResults, setRunResults] = useState({});
  const [subtaskResult, setSubtaskResult] = useState(null);
  const [endpointBanner, setEndpointBanner] = useState('');

  const runnerConfig = useMemo(() => loadRunnerConfig(), []);
  const hasRemoteEndpoint = Boolean(runnerConfig.endpointUrl);

  const activeTest =
    testCases.find((t) => t.id === activeTestId) || testCases[0] || null;
  const activeResult = activeTest ? runResults[activeTest.id] || null : null;

  // 100% offline Themis output diff check (works with pasted actual output or remote stdout)
  const handleCheckOfflineDiff = (targetCase = activeTest) => {
    if (!targetCase) return;
    setEndpointBanner('');
    const diff = compareOutputs(targetCase.expected || '', targetCase.actual || '', diffMode);
    setRunResults((prev) => ({
      ...prev,
      [targetCase.id]: {
        verdict: diff.verdict,
        diff,
        runtimeMs: null,
        compileOutput: '',
        stderr: '',
        modeLabel: 'Chấm Offline (Paste-Output)',
      },
    }));
  };

  const handleRunRemote = async (targets) => {
    const freshConfig = loadRunnerConfig();
    if (!freshConfig.endpointUrl) {
      setEndpointBanner(
        'Chưa cấu hình C++17 Remote Judge Endpoint. Bạn có thể cấu hình URL biên dịch trong Cài đặt, hoặc chạy code trên Dev-C++/VS Code rồi dán Output vào ô Actual Output để chấm diff offline ngay bên dưới.'
      );
      return;
    }

    setEndpointBanner('');
    setRunning(true);
    try {
      for (const tc of targets) {
        const res = await executeRemoteCpp(freshConfig, {
          code,
          input: tc.input || '',
          problemCode,
        });

        if (res.verdict === 'ERR') {
          setEndpointBanner(res.errorMessage || 'Không thể kết nối máy chủ biên dịch.');
          setRunResults((prev) => ({
            ...prev,
            [tc.id]: {
              verdict: 'ERR',
              runtimeMs: res.runtimeMs,
              compileOutput: res.compileOutput,
              stderr: res.errorMessage || res.stderr,
              diff: null,
              modeLabel: 'Remote Judge',
            },
          }));
          break;
        }

        if (!res.ok) {
          setRunResults((prev) => ({
            ...prev,
            [tc.id]: {
              verdict: res.verdict,
              runtimeMs: res.runtimeMs,
              compileOutput: res.compileOutput,
              stderr: res.stderr,
              diff: null,
              modeLabel: 'Remote Judge',
            },
          }));
          continue;
        }

        onUpdateTest(tc.id, { actual: res.stdout });
        const diff = tc.expected?.trim()
          ? compareOutputs(tc.expected, res.stdout, diffMode)
          : null;
        setRunResults((prev) => ({
          ...prev,
          [tc.id]: {
            verdict: diff ? diff.verdict : 'AC',
            runtimeMs: res.runtimeMs,
            compileOutput: res.compileOutput,
            stderr: res.stderr,
            diff,
            modeLabel: 'Remote C++17',
          },
        }));
      }
    } finally {
      setRunning(false);
    }
  };

  const handleRunSubtaskJudge = async () => {
    if (!onPrepareSubtasks) return;
    const freshConfig = loadRunnerConfig();
    setEndpointBanner('');
    setRunningSubtasks(true);
    setSubtaskResult(null);
    try {
      const materialized = onPrepareSubtasks();
      const compareArg = diffMode === 'ignore_ws' ? 'tokens' : diffMode;
      const res = await executeSubtaskJudge(freshConfig, {
        main_cpp: code,
        brute_cpp: bruteCode,
        checker_cpp: checkerCode,
        compare_mode: compareArg,
        stop_on_fail: false,
        subtasks: materialized,
      });
      setSubtaskResult(res);
      if (!res.ok && res.error) {
        setEndpointBanner(res.error);
      } else if (res.verdict === 'ERR' && res.hack?.note) {
        setEndpointBanner(res.hack.note);
      }
    } finally {
      setRunningSubtasks(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {testCases.map((tc, idx) => {
            const isActive = activeTest?.id === tc.id;
            const res = runResults[tc.id];
            return (
              <button
                key={tc.id}
                type="button"
                onClick={() => onSelectTestId(tc.id)}
                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-[#58A6FF] dark:bg-blue-950/40 dark:text-[#58A6FF]'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
                }`}
              >
                <span>{tc.name || `Test #${idx + 1}`}</span>
                {res?.verdict && (
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      res.verdict === 'AC'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {res.verdict}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onAddTest()}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-blue-500 hover:text-blue-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E] dark:hover:border-[#58A6FF] dark:hover:text-[#58A6FF]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm test</span>
          </button>
        </div>

        <select
          aria-label="Chế độ so sánh kết quả Themis"
          value={diffMode}
          onChange={(e) => setDiffMode(e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
        >
          {DIFF_MODES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleCheckOfflineDiff(activeTest)}
          disabled={!activeTest}
          data-testid="check-offline-diff-btn"
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-[#2563EB] dark:hover:bg-blue-500"
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          <span>So sánh Output (Offline Themis)</span>
        </button>

        <button
          type="button"
          onClick={() => activeTest && handleRunRemote([activeTest])}
          disabled={running || !activeTest}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:hover:bg-[#21262D]"
        >
          <Play className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{running ? 'Đang chạy...' : hasRemoteEndpoint ? 'Chạy C++17 (Remote)' : 'Chạy C++17 (Cần Endpoint)'}</span>
        </button>

        {testCases.length > 1 && hasRemoteEndpoint && (
          <button
            type="button"
            onClick={() => handleRunRemote(testCases)}
            disabled={running}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
          >
            <span>Chạy tất cả ({testCases.length})</span>
          </button>
        )}

        {onPrepareSubtasks && (
          <button
            type="button"
            onClick={handleRunSubtaskJudge}
            disabled={runningSubtasks || running}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{runningSubtasks ? 'Đang chấm Subtask...' : 'Chấm Subtask (Local Judge)'}</span>
          </button>
        )}

        {onDownloadSubtaskZip && (
          <button
            type="button"
            onClick={() => onDownloadSubtaskZip(diffMode)}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:hover:bg-[#21262D]"
          >
            <Archive className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
            <span>Tải gói Subtask (.zip)</span>
          </button>
        )}

        {activeTest && testCases.length > 1 && (
          <button
            type="button"
            onClick={() => onDeleteTest(activeTest.id)}
            aria-label="Xóa test đang chọn"
            className="ml-auto inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-[#8B949E] dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xóa test</span>
          </button>
        )}
      </div>

      {/* Transparent Remote Runner Diagnostic Banner */}
      {endpointBanner && (
        <div className="flex flex-wrap items-start justify-between gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
          <div className="flex min-w-0 flex-1 items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="leading-relaxed">{endpointBanner}</p>
          </div>
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-[#0D1117] dark:text-amber-200"
            >
              <Settings className="h-3 w-3" />
              <span>Cấu hình Endpoint</span>
            </button>
          )}
        </div>
      )}

      {/* Active Test Case Editors */}
      {activeTest && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
              Input
            </label>
            <textarea
              rows={5}
              value={activeTest.input}
              onChange={(e) => onUpdateTest(activeTest.id, { input: e.target.value })}
              placeholder="Nhập hoặc nạp test đầu vào..."
              className="algo-scroll w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
            />
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
              Expected Output
            </label>
            <textarea
              rows={5}
              value={activeTest.expected}
              onChange={(e) => onUpdateTest(activeTest.id, { expected: e.target.value })}
              placeholder="Kết quả chuẩn (đáp án mẫu)..."
              className="algo-scroll w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
            />
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
              Actual Output (Dán tay hoặc từ Remote)
            </label>
            <textarea
              rows={5}
              value={activeTest.actual}
              onChange={(e) => onUpdateTest(activeTest.id, { actual: e.target.value })}
              placeholder="Dán output chạy từ máy cục bộ để so sánh AC/WA..."
              className="algo-scroll w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
            />
          </div>
        </div>
      )}

      {/* Subtask Scorecard from Local Judge */}
      {subtaskResult && (
        <div
          data-testid="subtask-scorecard"
          className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3 dark:border-[#30363D] dark:bg-[#0D1117]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <VerdictBadge verdict={subtaskResult.verdict} />
              <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Verified AC: {subtaskResult.verified_score}/{subtaskResult.total_points}đ
              </span>
              {subtaskResult.perf_only_score > 0 && (
                <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                  · Perf-Only (chưa có oracle): {subtaskResult.perf_only_score}/{subtaskResult.total_points}đ
                </span>
              )}
            </div>

            {subtaskResult.hack && (
              <button
                type="button"
                onClick={() => downloadTextFile('hack.inp', subtaskResult.hack.input || '')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Tải hack.inp ({subtaskResult.hack.test_name})</span>
              </button>
            )}
          </div>

          {subtaskResult.compile_output && (
            <pre className="algo-scroll overflow-x-auto rounded-lg border border-purple-200 bg-purple-50/70 p-2.5 font-mono text-xs text-purple-900 dark:border-purple-500/30 dark:bg-purple-950/30 dark:text-purple-200">
              {subtaskResult.compile_output}
            </pre>
          )}

          {subtaskResult.guide && (
            <pre className="algo-scroll overflow-x-auto rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 font-mono text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
              {subtaskResult.guide}
            </pre>
          )}

          {Array.isArray(subtaskResult.subtasks) && subtaskResult.subtasks.length > 0 && (
            <div className="space-y-2">
              {subtaskResult.subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-[#30363D] dark:bg-[#161B22]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-[#E6EDF3]">
                        {sub.name}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-[#0D1117] dark:text-[#8B949E]">
                        {sub.effective_mode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="text-slate-500 dark:text-[#8B949E]">
                        {sub.passed_tests}/{sub.total_tests} tests · {sub.max_runtime_ms} ms
                      </span>
                      <span
                        className={`font-bold ${
                          sub.verdict === 'AC'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : sub.verdict === 'PERF OK'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {sub.verdict} ({sub.verdict === 'AC' || sub.verdict === 'PERF OK' ? sub.points : 0}/{sub.points}đ)
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {sub.tests.map((tc) => (
                      <span
                        key={tc.name}
                        title={`${tc.name}: ${tc.verdict} (${tc.runtime_ms} ms)${tc.note ? ` — ${tc.note}` : ''}`}
                        className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          tc.verdict === 'AC'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300'
                            : tc.verdict === 'PERF OK'
                              ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-300'
                              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300'
                        }`}
                      >
                        <span>{tc.name}</span>
                        <span>{tc.verdict}</span>
                        <span className="opacity-70">{tc.runtime_ms}ms</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {subtaskResult.hack && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2 dark:border-emerald-500/30 dark:bg-emerald-950/20">
                <div className="font-mono text-[10px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                  Expected ({subtaskResult.hack.test_name})
                </div>
                <pre className="mt-1 max-h-24 overflow-auto font-mono text-xs text-slate-900 dark:text-[#E6EDF3]">
                  {subtaskResult.hack.expected || '(Không có / xem stderr)'}
                </pre>
              </div>
              <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-2 dark:border-rose-500/30 dark:bg-rose-950/20">
                <div className="font-mono text-[10px] font-bold text-rose-700 uppercase dark:text-rose-400">
                  Actual ({subtaskResult.hack.verdict})
                </div>
                <pre className="mt-1 max-h-24 overflow-auto font-mono text-xs text-slate-900 dark:text-[#E6EDF3]">
                  {subtaskResult.hack.actual || subtaskResult.hack.note || '(Rỗng)'}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verdict & Line-by-Line Diff Viewer */}
      {activeResult && (
        <div
          data-testid="test-verdict-box"
          className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/80 p-3 dark:border-[#30363D] dark:bg-[#0D1117]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <VerdictBadge verdict={activeResult.verdict} runtimeMs={activeResult.runtimeMs} />
              <span className="text-xs text-slate-500 dark:text-[#8B949E]">
                {activeResult.modeLabel}
              </span>
            </div>
            {activeResult.diff?.firstDiff && (
              <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400">
                {activeResult.diff.firstDiff.reason}
              </span>
            )}
          </div>

          {activeResult.compileOutput && (
            <pre className="algo-scroll overflow-x-auto rounded-lg border border-purple-200 bg-purple-50/70 p-2.5 font-mono text-xs text-purple-900 dark:border-purple-500/30 dark:bg-purple-950/30 dark:text-purple-200">
              {activeResult.compileOutput}
            </pre>
          )}

          {activeResult.stderr && (
            <pre className="algo-scroll overflow-x-auto rounded-lg border border-rose-200 bg-rose-50/70 p-2.5 font-mono text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-200">
              {activeResult.stderr}
            </pre>
          )}

          {activeResult.diff?.firstDiff && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5 dark:border-emerald-500/30 dark:bg-emerald-950/20">
                <div className="font-mono text-[10px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                  Expected (Dòng {activeResult.diff.firstDiff.line})
                </div>
                <pre className="mt-1 overflow-x-auto font-mono text-xs text-slate-900 dark:text-[#E6EDF3]">
                  {activeResult.diff.firstDiff.expected}
                </pre>
              </div>
              <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-2.5 dark:border-rose-500/30 dark:bg-rose-950/20">
                <div className="font-mono text-[10px] font-bold text-rose-700 uppercase dark:text-rose-400">
                  Actual (Dòng {activeResult.diff.firstDiff.line})
                </div>
                <pre className="mt-1 overflow-x-auto font-mono text-xs text-slate-900 dark:text-[#E6EDF3]">
                  {activeResult.diff.firstDiff.actual}
                </pre>
              </div>
            </div>
          )}

          {activeResult.diff && activeResult.diff.lineDiffs.length > 0 && (
            <div className="algo-scroll max-h-40 overflow-auto rounded-lg border border-slate-200 bg-white dark:border-[#30363D] dark:bg-[#161B22]">
              <table className="w-full border-collapse font-mono text-[11px]">
                <thead className="sticky top-0 bg-slate-100 text-slate-600 dark:bg-[#0D1117] dark:text-[#8B949E]">
                  <tr>
                    <th className="w-10 px-2 py-1 text-left">#</th>
                    <th className="px-2 py-1 text-left">Expected</th>
                    <th className="px-2 py-1 text-left">Actual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-[#30363D]">
                  {activeResult.diff.lineDiffs.map((row) => (
                    <tr
                      key={row.line}
                      className={
                        row.match
                          ? 'text-slate-700 dark:text-[#C9D1D9]'
                          : 'bg-rose-50/80 text-rose-900 dark:bg-rose-950/35 dark:text-rose-200'
                      }
                    >
                      <td className="px-2 py-1 text-slate-400 tabular-nums">{row.line}</td>
                      <td className="px-2 py-1 break-all">{row.expected}</td>
                      <td className="px-2 py-1 break-all">{row.actual}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
