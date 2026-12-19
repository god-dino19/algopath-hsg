import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Download,
  FolderOpen,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
  Zap,
} from 'lucide-react';
import { compareOutputs } from '../../utils/diffChecker';
import {
  diagnoseFromQuickVerdict,
  diagnoseFromReport,
  getWeakSpotSummary,
  loadCoachHistory,
  recordCoachOutcome,
} from '../../utils/judgeCoach';
import {
  checkLocalFileStatus,
  checkLocalJudgeHealth,
  executeRemoteCpp,
  executeSubtaskJudge,
  loadRunnerConfig,
} from '../../utils/mastery';
import { downloadTextFile } from '../../utils/subtaskBuilder';

const DIFF_MODES = [
  { id: 'ignore_ws', label: 'Themis / OI (Bỏ khoảng trắng thừa)' },
  { id: 'exact', label: 'Exact (Khớp từng byte)' },
  { id: 'float_1e6', label: 'Số thực (Sai số 1e-6)' },
  { id: 'float_1e9', label: 'Số thực (Sai số 1e-9)' },
];

const QUICK_VERDICTS = [
  { id: 'AC', label: 'AC', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300' },
  { id: 'TLE_LARGE', label: 'TLE Sub lớn', cls: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300' },
  { id: 'WA_SMALL', label: 'WA Sub nhỏ', cls: 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-300' },
  { id: 'RTE', label: 'RTE', cls: 'border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-950/30 dark:text-orange-300' },
];

const LOCAL_FILE_PATH_KEY = 'algopath_local_cpp_path_v1';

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
  problemCode = 'TASK',
  problemArchetype = '',
  testCases,
  activeTestId,
  onSelectTestId,
  onAddTest,
  onUpdateTest,
  onDeleteTest,
  onOpenSettings,
  onOpenLesson,
  onBuildTaskSpec,
  onDownloadTaskJson,
  ioMode = { mode: 'stdio', fileName: '' },
  onChangeIoMode,
  sourceMode = 'inline',
  onChangeSourceMode,
}) {
  const reportFileRef = useRef(null);
  const [diffMode, setDiffMode] = useState('ignore_ws');
  const [running, setRunning] = useState(false);
  const [runningSubtasks, setRunningSubtasks] = useState(false);
  const [runResults, setRunResults] = useState({});
  const [subtaskResult, setSubtaskResult] = useState(null);
  const [quickDiagnosis, setQuickDiagnosis] = useState(null);
  const [endpointBanner, setEndpointBanner] = useState('');

  // Local Bridge status & Direct Local File Path
  const [bridgeHealth, setBridgeHealth] = useState({ checked: false, ok: false, gppAvailable: false, gppVersion: '' });
  const [localFilePath, setLocalFilePath] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_FILE_PATH_KEY) || 'C:\\CP\\main.cpp';
    } catch {
      return 'C:\\CP\\main.cpp';
    }
  });
  const [fileWatchInfo, setFileWatchInfo] = useState(null);
  const [coachHistory, setCoachHistory] = useState(() => loadCoachHistory());

  const cleanCode =
    String(problemCode || 'TASK')
      .replace(/[^A-Za-z0-9_]/g, '')
      .toUpperCase() || 'TASK';

  const refreshBridgeHealth = useCallback(async () => {
    const cfg = loadRunnerConfig();
    const health = await checkLocalJudgeHealth(cfg);
    setBridgeHealth({
      checked: true,
      ok: health.ok,
      gppAvailable: health.gppAvailable,
      gppVersion: health.gppVersion,
    });
  }, []);

  useEffect(() => {
    let active = true;
    const cfg = loadRunnerConfig();
    checkLocalJudgeHealth(cfg).then((health) => {
      if (!active) return;
      setBridgeHealth({
        checked: true,
        ok: health.ok,
        gppAvailable: health.gppAvailable,
        gppVersion: health.gppVersion,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const refreshLocalFileWatch = useCallback(async (pathVal) => {
    const cfg = loadRunnerConfig();
    const res = await checkLocalFileStatus(cfg, pathVal);
    setFileWatchInfo(res);
  }, []);

  const handleSaveLocalPath = (val) => {
    setLocalFilePath(val);
    try {
      localStorage.setItem(LOCAL_FILE_PATH_KEY, val);
    } catch {
      // Ignore storage error
    }
  };

  const activeTest =
    testCases.find((t) => t.id === activeTestId) || testCases[0] || null;
  const activeResult = activeTest ? runResults[activeTest.id] || null : null;

  const autoDiagnosis = useMemo(() => {
    if (!subtaskResult) return null;
    const maxBoundN = (subtaskResult.subtasks || []).reduce(
      (acc, s) => Math.max(acc, Number(s.boundN) || 0),
      0
    );
    return diagnoseFromReport(subtaskResult, {
      problemId: cleanCode,
      archetypeId: problemArchetype,
      maxBoundN,
    });
  }, [subtaskResult, cleanCode, problemArchetype]);

  const activeDiagnosis = autoDiagnosis || quickDiagnosis;
  const weakSpots = useMemo(() => getWeakSpotSummary(coachHistory), [coachHistory]);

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
    setEndpointBanner('');
    setRunning(true);
    try {
      for (const tc of targets) {
        const res = await executeRemoteCpp(freshConfig, {
          code,
          input: tc.input || '',
          problemCode: cleanCode,
        });

        if (res.verdict === 'ERR') {
          setEndpointBanner(res.errorMessage || 'Chưa kết nối được Local Bridge.');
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
              modeLabel: 'Local C++17',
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
            modeLabel: 'Local C++17',
          },
        }));
      }
    } finally {
      setRunning(false);
    }
  };

  const handleRunSubtaskJudge = async (forceRegen = false) => {
    if (!onBuildTaskSpec) return;
    const freshConfig = loadRunnerConfig();
    setEndpointBanner('');
    setRunningSubtasks(true);
    setQuickDiagnosis(null);

    try {
      const taskSpec = onBuildTaskSpec(diffMode);
      const payload = {
        problemId: taskSpec.problemId,
        comparator: taskSpec.comparator,
        ioMode: taskSpec.ioMode,
        seed: taskSpec.seed,
        subtasks: taskSpec.subtasks,
        samples: taskSpec.samples,
        genCpp: taskSpec.genCpp,
        bruteCpp: taskSpec.bruteCpp || '',
        checkerCpp: taskSpec.checkerCpp || '',
        forceRegen,
        ...(sourceMode === 'local_file'
          ? { localFilePath: localFilePath.trim() }
          : { sourceCode: code }),
      };

      if (sourceMode === 'local_file') {
        refreshLocalFileWatch(localFilePath);
      }

      const res = await executeSubtaskJudge(freshConfig, payload);
      setSubtaskResult(res);

      if (!res.ok && res.error) {
        setEndpointBanner(res.error);
      } else {
        const diag = diagnoseFromReport(res, {
          problemId: cleanCode,
          archetypeId: problemArchetype,
        });
        if (diag) {
          setCoachHistory(
            recordCoachOutcome({
              problemId: cleanCode,
              score: Number(res.verified_score || 0),
              verdict: String(res.verdict || 'ERR'),
              weakSignals: diag.signals,
              source: 'local',
            })
          );
        }
      }
    } finally {
      setRunningSubtasks(false);
      refreshBridgeHealth();
    }
  };

  const handleImportReportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setSubtaskResult(parsed);
      setQuickDiagnosis(null);
      setEndpointBanner('');
      const diag = diagnoseFromReport(parsed, {
        problemId: cleanCode,
        archetypeId: problemArchetype,
      });
      if (diag) {
        setCoachHistory(
          recordCoachOutcome({
            problemId: cleanCode,
            score: Number(parsed.verified_score || 0),
            verdict: String(parsed.verdict || 'ERR'),
            weakSignals: diag.signals,
            source: 'local',
          })
        );
      }
    } catch {
      setEndpointBanner('File report.json không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  const handleQuickLog = (quickId) => {
    const diag = diagnoseFromQuickVerdict(quickId, {
      problemId: cleanCode,
      archetypeId: problemArchetype,
      maxBoundN: 100_000,
    });
    setSubtaskResult(null);
    setQuickDiagnosis(diag);
    setCoachHistory(
      recordCoachOutcome({
        problemId: cleanCode,
        score: quickId === 'AC' ? 100 : 0,
        verdict: quickId === 'AC' ? 'AC' : quickId.split('_')[0],
        weakSignals: diag.signals,
        source: 'quick',
      })
    );
  };

  const bridgePill = !bridgeHealth.checked
    ? { cls: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E]', text: 'Local Bridge: Đang kiểm tra...' }
    : bridgeHealth.ok && bridgeHealth.gppAvailable
      ? { cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300', text: 'Local Bridge: Đang bật · g++ sẵn sàng' }
      : bridgeHealth.ok
        ? { cls: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300', text: 'Local Bridge: Đang bật · Thiếu g++' }
        : { cls: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E]', text: 'Chưa bật — mở tools/start_judge.bat' };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
      {/* Top Local Bridge Status + Source Mode + Themis Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-[#30363D]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            data-testid="local-bridge-pill"
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${bridgePill.cls}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                bridgeHealth.ok && bridgeHealth.gppAvailable
                  ? 'bg-emerald-500'
                  : bridgeHealth.ok
                    ? 'bg-amber-500'
                    : 'bg-slate-400'
              }`}
            />
            <span>{bridgePill.text}</span>
          </span>
          <button
            type="button"
            onClick={refreshBridgeHealth}
            title="Kiểm tra lại Local Bridge"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:text-blue-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onChangeSourceMode && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold dark:border-[#30363D] dark:bg-[#0D1117]">
              <button
                type="button"
                onClick={() => onChangeSourceMode('local_file')}
                className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                  sourceMode === 'local_file'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-[#161B22] dark:text-[#58A6FF]'
                    : 'text-slate-600 dark:text-[#8B949E]'
                }`}
              >
                File trên máy
              </button>
              <button
                type="button"
                onClick={() => onChangeSourceMode('inline')}
                className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                  sourceMode === 'inline'
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-[#161B22] dark:text-[#58A6FF]'
                    : 'text-slate-600 dark:text-[#8B949E]'
                }`}
              >
                Dán code trực tiếp
              </button>
            </div>
          )}

          {onChangeIoMode && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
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
              <span>Themis ({ioMode.fileName || cleanCode}.INP)</span>
            </label>
          )}
        </div>
      </div>

      {/* Direct Local File Input Bar (No Copy-Paste Friction!) */}
      {sourceMode === 'local_file' && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/50 p-2.5 dark:border-blue-500/30 dark:bg-blue-950/20">
          <FolderOpen className="h-4 w-4 shrink-0 text-blue-600 dark:text-[#58A6FF]" />
          <input
            type="text"
            value={localFilePath}
            onChange={(e) => handleSaveLocalPath(e.target.value)}
            placeholder="VD: C:\CP\main.cpp"
            className="min-w-[200px] flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
          />
          <button
            type="button"
            onClick={() => refreshLocalFileWatch(localFilePath)}
            className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]"
          >
            Kiểm tra file
          </button>
          {fileWatchInfo && (
            <span className="w-full font-mono text-[11px] text-slate-600 dark:text-[#8B949E]">
              {fileWatchInfo.exists
                ? `Đã tìm thấy (${(fileWatchInfo.sizeBytes / 1024).toFixed(1)} KB · lưu lúc ${new Date(fileWatchInfo.mtimeMs).toLocaleTimeString('vi-VN')})`
                : fileWatchInfo.error || 'Chưa tìm thấy file.'}
            </span>
          )}
        </div>
      )}

      {/* Primary Local Judge & Fallback Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {onBuildTaskSpec && (
          <>
            <button
              type="button"
              onClick={() => handleRunSubtaskJudge(false)}
              disabled={runningSubtasks || running}
              data-testid="run-subtask-judge-btn"
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>
                {runningSubtasks
                  ? 'Đang chấm Subtask...'
                  : sourceMode === 'local_file'
                    ? 'Chấm file đang lưu'
                    : 'Chấm Subtask (Local Bridge)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleRunSubtaskJudge(true)}
              disabled={runningSubtasks || running}
              title="Xóa cache test cục bộ và sinh lại từ gen.cpp"
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Tạo lại test (xóa cache)</span>
            </button>
          </>
        )}

        {onDownloadTaskJson && (
          <button
            type="button"
            onClick={() => onDownloadTaskJson(diffMode)}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
          >
            <Download className="h-3 w-3" />
            <span>Tải task.json</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => reportFileRef.current?.click()}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
        >
          <Upload className="h-3 w-3" />
          <span>Nạp report.json</span>
        </button>
        <input
          ref={reportFileRef}
          type="file"
          accept="application/json"
          onChange={handleImportReportJson}
          className="hidden"
        />
      </div>

      {/* Mode 2: Quick OJ Verdict Logger (Works with NO Local Bridge!) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-slate-50/70 px-3 py-2 dark:border-[#30363D] dark:bg-[#0D1117]">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
          <Zap className="h-3.5 w-3.5 text-amber-500" />
          <span>Nộp trên OJ (cppro / VNOI / CSES)? Ghi nhanh kết quả để nhận chẩn đoán:</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_VERDICTS.map((qv) => (
            <button
              key={qv.id}
              type="button"
              data-testid={`quick-verdict-${qv.id}`}
              onClick={() => handleQuickLog(qv.id)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold transition-colors ${qv.cls}`}
            >
              {qv.label}
            </button>
          ))}
        </div>
      </div>

      {/* Endpoint Diagnostic Banner */}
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
              <span>Cài đặt Bridge</span>
            </button>
          )}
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
                Verified: {subtaskResult.verified_score}/{subtaskResult.total_points}đ
              </span>
              {subtaskResult.perf_only_score > 0 && (
                <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                  · Perf-Only: {subtaskResult.perf_only_score}đ
                </span>
              )}
              {typeof subtaskResult.cacheHit === 'boolean' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/30 dark:text-[#58A6FF]">
                  <Database className="h-3 w-3" />
                  <span>{subtaskResult.cacheHit ? 'Cache Hit (nhanh)' : 'Đã sinh & cache'}</span>
                </span>
              )}
            </div>

            {subtaskResult.hack && (
              <button
                type="button"
                onClick={() =>
                  downloadTextFile('hack.inp', subtaskResult.hack.hackPreview || subtaskResult.hack.input || '')
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Tải hack.inp ({subtaskResult.hack.test_name})</span>
              </button>
            )}
          </div>

          {(subtaskResult.compilerError || subtaskResult.compile_output) && (
            <pre className="algo-scroll overflow-x-auto rounded-lg border border-purple-200 bg-purple-50/70 p-2.5 font-mono text-xs text-purple-900 dark:border-purple-500/30 dark:bg-purple-950/30 dark:text-purple-200">
              {subtaskResult.compilerError || subtaskResult.compile_output}
            </pre>
          )}

          {subtaskResult.guide && (
            <pre className="algo-scroll overflow-x-auto rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 font-mono text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
              {subtaskResult.guide}
            </pre>
          )}

          {Array.isArray(subtaskResult.subtasks) && subtaskResult.subtasks.length > 0 && (
            <div className="space-y-2">
              {subtaskResult.subtasks.map((sub) => {
                const tl = Number(sub.timeLimitMs) || 1000;
                const pct = Math.min(100, Math.round(((Number(sub.max_runtime_ms) || 0) / tl) * 100));
                return (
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
                          {sub.passed_tests}/{sub.total_tests} · {sub.max_runtime_ms}/{tl}ms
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

                    {/* Runtime vs TL bar */}
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0D1117]">
                      <div
                        className={`h-full rounded-full ${
                          sub.verdict === 'TLE' || pct >= 90
                            ? 'bg-rose-500'
                            : pct >= 60
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {subtaskResult.hack && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-[#30363D] dark:bg-[#161B22]">
                <div className="font-mono text-[10px] font-bold text-slate-600 uppercase dark:text-[#8B949E]">
                  hack.inp ({subtaskResult.hack.test_name})
                </div>
                <pre className="mt-1 max-h-24 overflow-auto font-mono text-[11px] text-slate-900 dark:text-[#E6EDF3]">
                  {subtaskResult.hack.hackPreview || subtaskResult.hack.input || '(Rỗng)'}
                </pre>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2 dark:border-emerald-500/30 dark:bg-emerald-950/20">
                <div className="font-mono text-[10px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                  Expected
                </div>
                <pre className="mt-1 max-h-24 overflow-auto font-mono text-[11px] text-slate-900 dark:text-[#E6EDF3]">
                  {subtaskResult.hack.expected || '(Không có / xem stderr)'}
                </pre>
              </div>
              <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-2 dark:border-rose-500/30 dark:bg-rose-950/20">
                <div className="font-mono text-[10px] font-bold text-rose-700 uppercase dark:text-rose-400">
                  Actual ({subtaskResult.hack.verdict})
                </div>
                <pre className="mt-1 max-h-24 overflow-auto font-mono text-[11px] text-slate-900 dark:text-[#E6EDF3]">
                  {subtaskResult.hack.actual || subtaskResult.hack.note || '(Rỗng)'}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2-Mode Subtask Diagnostic Coach Panel */}
      {activeDiagnosis && (
        <div
          data-testid="diagnostic-coach-card"
          className={`space-y-2 rounded-xl border p-3 text-xs ${
            activeDiagnosis.severity === 'success'
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/20 dark:text-emerald-100'
              : activeDiagnosis.severity === 'warning'
                ? 'border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/20 dark:text-amber-100'
                : activeDiagnosis.severity === 'danger'
                  ? 'border-rose-200 bg-rose-50/70 text-rose-950 dark:border-rose-500/30 dark:bg-rose-950/20 dark:text-rose-100'
                  : 'border-blue-200 bg-blue-50/70 text-blue-950 dark:border-blue-500/30 dark:bg-blue-950/20 dark:text-blue-100'
          }`}
        >
          <div className="flex items-start gap-2">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="font-bold">{activeDiagnosis.headline}</div>
              <p className="mt-0.5 leading-relaxed opacity-90">{activeDiagnosis.summary}</p>
            </div>
          </div>

          <ul className="list-disc space-y-1 pl-5 leading-relaxed opacity-90">
            {activeDiagnosis.checklist.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>

          {activeDiagnosis.recommendedLessons.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-current/10 pt-2">
              <span className="inline-flex items-center gap-1 font-semibold opacity-80">
                <BookOpen className="h-3.5 w-3.5" />
                Bài nên ôn ngay:
              </span>
              {activeDiagnosis.recommendedLessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onOpenLesson?.(lesson.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-current/25 bg-white/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-900 hover:bg-white dark:bg-[#0D1117]/80 dark:text-[#E6EDF3]"
                >
                  <span>Bài {lesson.id}</span>
                  <span className="font-sans font-normal opacity-80">· {lesson.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Weak-Spot Tracker Strip */}
      {weakSpots.length > 0 && (
        <div
          data-testid="weak-spot-strip"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11px] dark:border-[#30363D] dark:bg-[#0D1117]"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-slate-700 dark:text-[#C9D1D9]">
              Điểm yếu lặp lại & Bài nên ôn tiếp:
            </span>
            {weakSpots.map((ws) => (
              <span
                key={ws.signal}
                className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200"
              >
                <span>{ws.label}</span>
                <span className="font-mono font-bold">({ws.count}x)</span>
                {ws.lessons[0] && onOpenLesson && (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(ws.lessons[0].id)}
                    className="ml-1 cursor-pointer underline hover:text-blue-600 dark:hover:text-[#58A6FF]"
                  >
                    Bài {ws.lessons[0].id}
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sample / Offline Diff Checker Section */}
      <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-[#30363D]">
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
                  className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-[#58A6FF] dark:bg-blue-950/40 dark:text-[#58A6FF]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]'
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
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-600 hover:border-blue-500 hover:text-blue-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm test</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Chế độ so sánh kết quả Themis"
              value={diffMode}
              onChange={(e) => setDiffMode(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              {DIFF_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleCheckOfflineDiff(activeTest)}
              disabled={!activeTest}
              data-testid="check-offline-diff-btn"
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-[#2563EB]"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>So sánh Diff</span>
            </button>

            {sourceMode === 'inline' && (
              <button
                type="button"
                onClick={() => activeTest && handleRunRemote([activeTest])}
                disabled={running || !activeTest}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              >
                <Play className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{running ? 'Đang chạy...' : 'Chạy 1 test'}</span>
              </button>
            )}

            {activeTest && testCases.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteTest(activeTest.id)}
                aria-label="Xóa test đang chọn"
                className="inline-flex min-h-[32px] cursor-pointer items-center rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-[#8B949E]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {activeTest && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
                Input
              </label>
              <textarea
                rows={4}
                value={activeTest.input}
                onChange={(e) => onUpdateTest(activeTest.id, { input: e.target.value })}
                placeholder="Nhập test mẫu..."
                className="algo-scroll w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
                Expected Output
              </label>
              <textarea
                rows={4}
                value={activeTest.expected}
                onChange={(e) => onUpdateTest(activeTest.id, { expected: e.target.value })}
                placeholder="Đáp án chuẩn..."
                className="algo-scroll w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
                Actual Output
              </label>
              <textarea
                rows={4}
                value={activeTest.actual}
                onChange={(e) => onUpdateTest(activeTest.id, { actual: e.target.value })}
                placeholder="Dán output chạy từ máy cục bộ..."
                className="algo-scroll w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              />
            </div>
          </div>
        )}

        {activeResult && (
          <div
            data-testid="test-verdict-box"
            className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/80 p-2.5 dark:border-[#30363D] dark:bg-[#0D1117]"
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
              <pre className="algo-scroll overflow-x-auto rounded-lg border border-purple-200 bg-purple-50/70 p-2 font-mono text-xs text-purple-900 dark:border-purple-500/30 dark:bg-purple-950/30 dark:text-purple-200">
                {activeResult.compileOutput}
              </pre>
            )}

            {activeResult.stderr && (
              <pre className="algo-scroll overflow-x-auto rounded-lg border border-rose-200 bg-rose-50/70 p-2 font-mono text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-200">
                {activeResult.stderr}
              </pre>
            )}

            {activeResult.diff?.firstDiff && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2 dark:border-emerald-500/30 dark:bg-emerald-950/20">
                  <div className="font-mono text-[10px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                    Expected (Dòng {activeResult.diff.firstDiff.line})
                  </div>
                  <pre className="mt-1 overflow-x-auto font-mono text-xs text-slate-900 dark:text-[#E6EDF3]">
                    {activeResult.diff.firstDiff.expected}
                  </pre>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-2 dark:border-rose-500/30 dark:bg-rose-950/20">
                  <div className="font-mono text-[10px] font-bold text-rose-700 uppercase dark:text-rose-400">
                    Actual (Dòng {activeResult.diff.firstDiff.line})
                  </div>
                  <pre className="mt-1 overflow-x-auto font-mono text-xs text-slate-900 dark:text-[#E6EDF3]">
                    {activeResult.diff.firstDiff.actual}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
