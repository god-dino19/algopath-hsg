import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Database,
  Eye,
  FolderOpen,
  HardDrive,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  diagnoseFromQuickVerdict,
  diagnoseFromReport,
  getWeakSpotSummary,
  loadCoachHistory,
  recordCoachOutcome,
} from '../../utils/judgeCoach';
import { ARCHETYPE_LIST_14, buildGenBrutePrompt } from '../../utils/judgeSpecsClient';
import {
  checkLocalJudgeHealth,
  clearBridgeCache,
  exportBridgeThemis,
  fetchBridgeProblemPack,
  fetchBridgeStorage,
  fetchBridgeWatchStatus,
  loadRunnerConfig,
  openLocalDataFile,
  pickLocalCppFile,
  replayBridgeSeed,
  runStandaloneJudge,
  saveBridgeProblemPack,
  startBridgeWatch,
  stopBridgeWatch,
} from '../../utils/mastery';
import CodeEditorPanel from './CodeEditorPanel';

const LOCAL_FILE_PATH_KEY = 'algopath_local_cpp_path_v1';

const QUICK_VERDICTS = [
  { id: 'AC', label: 'AC', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300' },
  { id: 'TLE_LARGE', label: 'TLE Sub lớn', cls: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300' },
  { id: 'WA_SMALL', label: 'WA Sub nhỏ', cls: 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-300' },
  { id: 'RTE', label: 'RTE', cls: 'border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-950/30 dark:text-orange-300' },
];

const RUN_MODES = [
  { id: 'quick', label: 'Chạy nhanh', desc: 'Sample + Sub cơ bản' },
  { id: 'stress', label: 'Stress 50 test', desc: 'Đọ brute tìm hack.inp' },
  { id: 'full', label: 'Full Subtask + Góc cạnh', desc: 'Đủ Sub + biên cực đại' },
];

function VerdictPill({ verdict, ms }) {
  if (!verdict) return null;
  const map = {
    AC: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300',
    'PERF OK': 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300',
    WA: 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300',
    TLE: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300',
    MLE: 'border-fuchsia-300 bg-fuchsia-50 text-fuchsia-800 dark:border-fuchsia-500/40 dark:bg-fuchsia-950/40 dark:text-fuchsia-300',
    RTE: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-500/40 dark:bg-orange-950/40 dark:text-orange-300',
    CE: 'border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-500/40 dark:bg-purple-950/40 dark:text-purple-300',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
        map[verdict] || 'border-slate-300 bg-slate-100 text-slate-700 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
      }`}
    >
      {verdict === 'AC' ? <CheckCircle2 className="h-3.5 w-3.5" /> : verdict === 'PERF OK' ? <Sparkles className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
      <span>{verdict}</span>
      {typeof ms === 'number' && <span className="opacity-75">· {ms} ms</span>}
    </span>
  );
}

function adaptReportForCoach(report) {
  if (!report) return null;
  const subtasks = Array.isArray(report.subtasks)
    ? report.subtasks.map((s) => ({
        id: String(s.id),
        name: s.name || `Sub${s.id}`,
        points: Number(s.points || 0),
        timeLimitMs: Number(s.timeLimitMs || report.timeLimitMs || 1000),
        requested_mode: s.hasOracle ? 'oracle' : 'perf_only',
        effective_mode: s.hasOracle ? 'oracle' : 'perf_only',
        verdict: s.verdict || 'ERR',
        max_runtime_ms: Number(s.maxTimeMs || 0),
        passed_tests: Number(s.passedTests || 0),
        total_tests: Number(s.totalTests || 0),
      }))
    : [];
  return {
    ok: report.ok,
    verdict: report.verdict,
    problemId: report.problemId,
    verified_score: Number(report.verifiedScore ?? 0),
    perf_only_score: Number(report.perfScore ?? 0),
    total_points: Number(report.totalPoints ?? 100),
    compilerError: report.compilerError || '',
    subtasks,
    hack: report.firstFailure
      ? {
          subtask_name: report.firstFailure.testName,
          test_name: report.firstFailure.testName,
          verdict: report.firstFailure.verdict,
          runtime_ms: report.firstFailure.timeMs,
          hackPreview: report.firstFailure.inputPreview,
          input: report.firstFailure.inputPreview,
          expected: report.firstFailure.expectedPreview,
          actual: report.firstFailure.actualPreview,
          note: report.firstFailure.detail,
        }
      : null,
  };
}

export default function TestStudio({
  draftKey = 'lab-sandbox',
  problemSlug = '',
  problemCode = 'TASK',
  problemArchetype = '',
  judgeSpec = null,
  statementMd = '',
  samples = [],
  onOpenSettings,
  onOpenLesson,
}) {
  const effectivePid = problemSlug || problemCode || 'TASK';

  // Bridge & storage status
  const [bridge, setBridge] = useState({
    checked: false,
    ok: false,
    gppAvailable: false,
    gppVersion: '',
    cacheMb: 0,
    maxCacheMb: 200,
    bankCount: 0,
    localCount: 0,
  });

  // Pack metadata from Local Bridge (local_tests > judge_bank > archetype)
  const [packInfo, setPackInfo] = useState({
    source: 'none',
    hasBrute: false,
    hasChecker: false,
    genCode: '',
    bruteCode: '',
    checkerCode: '',
    archetype: problemArchetype || judgeSpec?.archetype || 'custom_template',
  });

  // Step 1: Source & Lightweight Options
  const [sourceMode, setSourceMode] = useState('local_file'); // 'local_file' | 'inline'
  const [code, setCode] = useState('');
  const [localFilePath, setLocalFilePath] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_FILE_PATH_KEY) || 'C:\\CP_Data\\my_code\\template.cpp';
    } catch {
      return 'C:\\CP_Data\\my_code\\template.cpp';
    }
  });
  const [watchActive, setWatchActive] = useState(false);
  const [seedOnly, setSeedOnly] = useState(true);
  const [useFreopen, setUseFreopen] = useState(() => judgeSpec?.ioMode === 'freopen');
  const [ioFileBase, setIoFileBase] = useState(() => (judgeSpec?.inputFile || '').split('.')[0] || '');

  // Step 2: Run Mode
  const [runMode, setRunMode] = useState('quick'); // 'quick' | 'stress' | 'full'
  const [running, setRunning] = useState(false);
  const [statusToast, setStatusToast] = useState(null); // { ok: boolean, text: string }

  // Step 3: Results & Coach
  const [report, setReport] = useState(null);
  const [replayResult, setReplayResult] = useState(null);
  const [quickDiag, setQuickDiag] = useState(null);
  const [coachHistory, setCoachHistory] = useState(() => loadCoachHistory());
  const [copiedKey, setCopiedKey] = useState('');

  // Advanced drawer controls
  const [cornerFlags, setCornerFlags] = useState({ minMax: true, overflow: true, deepTree: true });
  const [savingPack, setSavingPack] = useState(false);
  const watchRevRef = useRef(0);

  // Sync ioMode defaults when switching problem
  useEffect(() => {
    setUseFreopen(judgeSpec?.ioMode === 'freopen');
    setIoFileBase((judgeSpec?.inputFile || '').split('.')[0] || '');
    setReport(null);
    setReplayResult(null);
    setQuickDiag(null);
  }, [effectivePid, judgeSpec?.ioMode, judgeSpec?.inputFile]);

  const refreshHealthAndStorage = useCallback(async () => {
    const cfg = loadRunnerConfig();
    const h = await checkLocalJudgeHealth(cfg);
    setBridge({
      checked: true,
      ok: h.ok,
      gppAvailable: h.gppAvailable,
      gppVersion: h.gppVersion,
      cacheMb: h.cacheMb ?? 0,
      maxCacheMb: h.maxCacheMb ?? 200,
      bankCount: h.bankCount ?? 0,
      localCount: h.localCount ?? 0,
    });
    if (h.ok) {
      const pack = await fetchBridgeProblemPack(cfg, effectivePid);
      if (pack?.ok) {
        setPackInfo({
          source: String(pack.source || 'none'),
          hasBrute: Boolean(pack.hasBrute),
          hasChecker: Boolean(pack.hasChecker),
          genCode: String(pack.genCode || ''),
          bruteCode: String(pack.bruteCode || ''),
          checkerCode: String(pack.checkerCode || ''),
          archetype: String(pack.meta?.archetype || judgeSpec?.archetype || 'custom_template'),
        });
      }
    }
  }, [effectivePid, judgeSpec?.archetype]);

  useEffect(() => {
    refreshHealthAndStorage();
  }, [refreshHealthAndStorage]);

  const updateLocalPath = (nextPath) => {
    setLocalFilePath(nextPath);
    try {
      localStorage.setItem(LOCAL_FILE_PATH_KEY, nextPath);
    } catch {
      // ignore storage quota
    }
  };

  const buildJudgePayload = useCallback(() => {
    const cleanBase = ioFileBase.trim() || String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase();
    return {
      problemId: effectivePid,
      ...(sourceMode === 'local_file' ? { localFilePath } : { sourceCode: code }),
      mode: runMode,
      stressRounds: runMode === 'stress' ? 50 : 15,
      seedOnly,
      ioMode: useFreopen ? 'freopen' : 'stdio',
      inputFile: useFreopen ? judgeSpec?.inputFile || `${cleanBase}.INP` : '',
      outputFile: useFreopen ? judgeSpec?.outputFile || `${cleanBase}.OUT` : '',
      timeLimitMs: judgeSpec?.timeLimitMs || 1000,
      memoryLimitMb: judgeSpec?.memoryLimitMb || 256,
      checkerMode: judgeSpec?.checkerMode || 'token',
      archetype: packInfo.archetype || judgeSpec?.archetype || 'custom_template',
      samples: samples.map((s) => ({
        input: String(s.input ?? s.in ?? ''),
        expected: String(s.expected ?? s.output ?? s.out ?? ''),
      })),
      ...(packInfo.genCode.trim() ? { genCode: packInfo.genCode } : {}),
      ...(packInfo.bruteCode.trim() ? { bruteCode: packInfo.bruteCode } : {}),
      ...(packInfo.checkerCode.trim() ? { checkerCode: packInfo.checkerCode } : {}),
    };
  }, [
    effectivePid,
    sourceMode,
    localFilePath,
    code,
    runMode,
    seedOnly,
    useFreopen,
    ioFileBase,
    problemCode,
    judgeSpec,
    packInfo,
    samples,
  ]);

  const applyReportResult = useCallback(
    (res) => {
      setReport(res);
      setQuickDiag(null);
      if (res?.ok && res.verdict) {
        const adapted = adaptReportForCoach(res);
        const diag = diagnoseFromReport(adapted, {
          problemId: effectivePid,
          archetypeId: packInfo.archetype || problemArchetype,
        });
        const nextHist = recordCoachOutcome(
          effectivePid,
          Number(res.verifiedScore ?? 0),
          res.verdict,
          diag.signals,
          'local'
        );
        setCoachHistory(nextHist);
      }
      fetchBridgeStorage(loadRunnerConfig()).then((st) => {
        if (st?.ok) {
          setBridge((prev) => ({
            ...prev,
            cacheMb: st.cacheMb ?? prev.cacheMb,
            maxCacheMb: st.maxCacheMb ?? prev.maxCacheMb,
          }));
        }
      });
    },
    [effectivePid, packInfo.archetype, problemArchetype]
  );

  // Watch Mode polling loop (Ctrl+S auto-rejudge)
  useEffect(() => {
    if (!watchActive) return undefined;
    const timer = setInterval(async () => {
      const st = await fetchBridgeWatchStatus(loadRunnerConfig());
      if (!st?.ok || !st.active) return;
      if (typeof st.revision === 'number' && st.revision > watchRevRef.current && st.lastReport) {
        watchRevRef.current = st.revision;
        applyReportResult(st.lastReport);
        setStatusToast({ ok: true, text: `Auto-Judge (Ctrl+S): ${st.lastReport.verdict} (${st.lastReport.elapsedMs || 0} ms)` });
      }
    }, 1200);
    return () => clearInterval(timer);
  }, [watchActive, applyReportResult]);

  const handlePickCpp = async () => {
    const res = await pickLocalCppFile(loadRunnerConfig());
    if (res?.ok && !res.cancelled && res.path) {
      updateLocalPath(res.path);
      setSourceMode('local_file');
      setStatusToast({ ok: true, text: `Đã chọn file: ${res.path}` });
    } else if (!res?.ok && res?.error) {
      setStatusToast({ ok: false, text: res.error });
    }
  };

  const handleToggleWatch = async () => {
    const cfg = loadRunnerConfig();
    if (watchActive) {
      await stopBridgeWatch(cfg);
      setWatchActive(false);
      setStatusToast({ ok: true, text: 'Đã tắt chế độ Tự chấm khi Ctrl+S.' });
      return;
    }
    const payload = { ...buildJudgePayload(), localFilePath };
    const res = await startBridgeWatch(cfg, payload);
    if (res?.ok && res.active) {
      watchRevRef.current = res.revision || 0;
      setWatchActive(true);
      setSourceMode('local_file');
      setStatusToast({ ok: true, text: `Đang theo dõi ${res.filePath} — nhấn Ctrl+S trong IDE để tự chấm!` });
    } else {
      setStatusToast({ ok: false, text: res?.error || 'Không bật được Watch Mode.' });
    }
  };

  const handleJudgeNow = async () => {
    setRunning(true);
    setStatusToast(null);
    setReplayResult(null);
    try {
      const res = await runStandaloneJudge(loadRunnerConfig(), buildJudgePayload());
      applyReportResult(res);
      if (!res?.ok) {
        setStatusToast({ ok: false, text: res?.error || res?.compilerError || 'Chấm thất bại.' });
      }
    } finally {
      setRunning(false);
    }
  };

  const handleReplaySeed = async () => {
    const fail = report?.firstFailure;
    if (!fail?.seed) return;
    setStatusToast({ ok: true, text: `Đang tái tạo test từ seed=${fail.seed}...` });
    const res = await replayBridgeSeed(loadRunnerConfig(), {
      problemId: effectivePid,
      seed: fail.seed,
      subtaskId: fail.subtaskId || 1,
      ...(sourceMode === 'local_file' ? { localFilePath } : { sourceCode: code }),
    });
    if (res?.ok) {
      setReplayResult(res);
      setStatusToast({ ok: true, text: `Đã tái tạo chuẩn xác test seed=${fail.seed} vào hack.inp.` });
    } else {
      setStatusToast({ ok: false, text: res?.error || 'Không tái tạo được seed.' });
    }
  };

  const handleClearCache = async () => {
    const res = await clearBridgeCache(loadRunnerConfig());
    if (res?.ok) {
      setBridge((prev) => ({ ...prev, cacheMb: res.storage?.cacheMb ?? 0 }));
      setStatusToast({ ok: true, text: 'Đã dọn sạch cache tạm & file biên dịch cũ.' });
    } else {
      setStatusToast({ ok: false, text: res?.error || 'Chưa kết nối Local Bridge.' });
    }
  };

  const handleExportThemis = async () => {
    setStatusToast({ ok: true, text: 'Đang sinh gói test Themis (.zip)...' });
    const res = await exportBridgeThemis(loadRunnerConfig(), {
      problemId: effectivePid,
      zip: true,
      testsPerSub: 3,
      genCode: packInfo.genCode,
      bruteCode: packInfo.bruteCode,
    });
    if (res?.ok) {
      setStatusToast({
        ok: true,
        text: `Đã xuất ${res.testCount} test Themis (.zip) tại: ${res.exportPath}`,
      });
    } else {
      setStatusToast({ ok: false, text: res?.error || 'Không xuất được gói Themis.' });
    }
  };

  const handleSaveLocalPack = async () => {
    setSavingPack(true);
    try {
      const res = await saveBridgeProblemPack(loadRunnerConfig(), {
        problemId: effectivePid,
        genCode: packInfo.genCode,
        bruteCode: packInfo.bruteCode,
        checkerCode: packInfo.checkerCode,
        meta: {
          archetype: packInfo.archetype,
          ioMode: useFreopen ? 'freopen' : 'stdio',
          inputFile: useFreopen ? `${ioFileBase || problemCode}.INP` : '',
          outputFile: useFreopen ? `${ioFileBase || problemCode}.OUT` : '',
          cornerFlags,
        },
      });
      if (res?.ok) {
        setPackInfo((prev) => ({ ...prev, source: 'local', hasBrute: Boolean(prev.bruteCode.trim()) }));
        setStatusToast({ ok: true, text: `Đã lưu vĩnh viễn vào ${res.savedDir}` });
      } else {
        setStatusToast({ ok: false, text: res?.error || 'Không lưu được bộ test.' });
      }
    } finally {
      setSavingPack(false);
    }
  };

  const copyText = async (key, txt) => {
    try {
      await navigator.clipboard.writeText(txt || '');
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // ignore
    }
  };

  const handleQuickVerdict = (vk) => {
    const diag = diagnoseFromQuickVerdict(vk, {
      problemId: effectivePid,
      archetypeId: packInfo.archetype || problemArchetype,
    });
    setQuickDiag(diag);
    const score = vk === 'AC' ? 100 : 0;
    const nextHist = recordCoachOutcome(effectivePid, score, vk, diag.signals, 'quick');
    setCoachHistory(nextHist);
  };

  // Tier status badge
  const tierStatus = useMemo(() => {
    if (packInfo.hasBrute || packInfo.source === 'bank' || (packInfo.source === 'local' && packInfo.bruteCode.trim())) {
      return {
        dot: 'bg-emerald-500',
        cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300',
        label: 'Đủ bộ test độc lập (Sample + gen + brute)',
      };
    }
    if (samples.length > 0) {
      return {
        dot: 'bg-amber-500',
        cls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-300',
        label: 'Sample + Sinh tự động (Đo TLE/RTE)',
      };
    }
    return {
      dot: 'bg-slate-400',
      cls: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]',
      label: 'Cần kiểm tra format',
    };
  }, [packInfo, samples.length]);

  const activeDiagnosis = useMemo(() => {
    if (quickDiag) return quickDiag;
    if (report?.ok) {
      return diagnoseFromReport(adaptReportForCoach(report), {
        problemId: effectivePid,
        archetypeId: packInfo.archetype || problemArchetype,
      });
    }
    return null;
  }, [quickDiag, report, effectivePid, packInfo.archetype, problemArchetype]);

  const weakSpots = useMemo(() => getWeakSpotSummary(coachHistory), [coachHistory]);

  return (
    <div data-testid="test-studio" className="space-y-3">
      {/* Top Status Strip: Standalone Tier + Bridge + Storage */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${tierStatus.cls}`}>
            <span className={`h-2 w-2 rounded-full ${tierStatus.dot}`} />
            <span>{tierStatus.label}</span>
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold ${
                bridge.ok && bridge.gppAvailable
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-300'
              }`}
            >
              <Database className="h-3 w-3" />
              <span>
                {!bridge.checked
                  ? 'Đang kiểm tra Bridge...'
                  : bridge.ok && bridge.gppAvailable
                    ? 'Local Bridge: Sẵn sàng · g++ OK'
                    : bridge.ok
                      ? 'Thiếu g++'
                      : 'Chưa bật — mở tools/start_judge.bat'}
              </span>
            </span>

            <button
              type="button"
              onClick={refreshHealthAndStorage}
              title="Kiểm tra lại Local Bridge"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                title="Cài đặt Local Bridge"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Storage & Themis Export Compact Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs dark:border-[#30363D]">
          <span
            data-testid="cache-pill"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-600 tabular-nums dark:text-[#8B949E]"
          >
            <HardDrive className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
            <span>
              Cache: {bridge.cacheMb} / {bridge.maxCacheMb} MB
            </span>
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleClearCache}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              <Trash2 className="h-3 w-3" />
              <span>Dọn sạch ngay</span>
            </button>
            <button
              type="button"
              onClick={handleExportThemis}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-950/30 dark:text-[#58A6FF]"
            >
              <Archive className="h-3 w-3" />
              <span>Xuất gói Themis (.zip)</span>
            </button>
          </div>
        </div>
      </div>

      {/* BƯỚC 1: Nguồn Code + Watch Mode + Seed-Only */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-[11px] font-bold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
            Bước 1 · Chọn mã nguồn C++17
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-[#30363D] dark:bg-[#0D1117]">
            <button
              type="button"
              onClick={() => setSourceMode('local_file')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold ${
                sourceMode === 'local_file'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#161B22] dark:text-[#58A6FF]'
                  : 'text-slate-600 dark:text-[#8B949E]'
              }`}
            >
              File .cpp trên máy
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('inline')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold ${
                sourceMode === 'inline'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#161B22] dark:text-[#58A6FF]'
                  : 'text-slate-600 dark:text-[#8B949E]'
              }`}
            >
              Dán code
            </button>
          </div>
        </div>

        {sourceMode === 'local_file' ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={localFilePath}
              onChange={(e) => updateLocalPath(e.target.value)}
              placeholder="C:\CP_Data\my_code\main.cpp"
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
            />
            <button
              type="button"
              onClick={handlePickCpp}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-950/30 dark:text-[#58A6FF]"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Chọn file .cpp trên máy</span>
            </button>
          </div>
        ) : (
          <CodeEditorPanel
            draftKey={draftKey}
            problemCode={problemCode}
            value={code}
            onChange={setCode}
          />
        )}

        {/* Lightweight toggles: Watch Ctrl+S, Seed-Only, Themis freopen */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleToggleWatch}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              watchActive
                ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{watchActive ? 'Đang bật: Tự chấm khi Ctrl+S' : 'Tự chấm khi Ctrl+S'}</span>
          </button>

          <label
            data-testid="seed-only-toggle"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
          >
            <input
              type="checkbox"
              checked={seedOnly}
              onChange={(e) => setSeedOnly(e.target.checked)}
              className="h-3.5 w-3.5 accent-blue-600"
            />
            <span>Chế độ siêu nhẹ (chỉ lưu seed)</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
            <input
              type="checkbox"
              checked={useFreopen}
              onChange={(e) => setUseFreopen(e.target.checked)}
              className="h-3.5 w-3.5 accent-blue-600"
            />
            <span>Themis freopen</span>
            {useFreopen && (
              <input
                type="text"
                value={ioFileBase}
                onChange={(e) => setIoFileBase(e.target.value)}
                placeholder={problemCode}
                className="w-20 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-[#30363D] dark:bg-[#161B22]"
              />
            )}
          </label>
        </div>
      </div>

      {/* BƯỚC 2: Chế độ chạy & Nút Chấm Ngay */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="font-mono text-[11px] font-bold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
          Bước 2 · Chọn chế độ &amp; Chấm ngay
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {RUN_MODES.map((m) => {
            const active = runMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setRunMode(m.id)}
                className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:border-[#58A6FF] dark:bg-blue-950/30'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117]'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">{m.label}</div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-[#8B949E]">{m.desc}</div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleJudgeNow}
          disabled={running}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-blue-700 disabled:opacity-60 dark:bg-[#2563EB] dark:hover:bg-blue-500"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          <span>{running ? 'Đang biên dịch & chấm C++17...' : 'Chấm ngay'}</span>
        </button>

        {statusToast && (
          <div
            className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
              statusToast.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300'
            }`}
          >
            {statusToast.text}
          </div>
        )}
      </div>

      {/* BƯỚC 3: Kết quả Sample Gate, Subtask Matrix, Hack & Coach */}
      {report && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-[11px] font-bold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
              Bước 3 · Kết quả chấm độc lập
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <VerdictPill verdict={report.verdict} ms={report.elapsedMs} />
              <span className="font-mono text-xs font-bold text-slate-700 tabular-nums dark:text-[#E6EDF3]">
                {report.verifiedScore ?? 0}/{report.totalPoints ?? 100} đ
                {report.perfScore > 0 ? ` (+${report.perfScore} Perf)` : ''}
              </span>
            </div>
          </div>

          {report.compilerError && (
            <pre className="algo-scroll max-h-44 overflow-auto rounded-lg border border-purple-200 bg-purple-50 p-2.5 font-mono text-[11px] text-purple-900 dark:border-purple-500/30 dark:bg-purple-950/30 dark:text-purple-200">
              {report.compilerError}
            </pre>
          )}

          {/* Sample Gate Strip */}
          {report.sampleGate && report.sampleGate.total > 0 && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 dark:border-[#30363D] dark:bg-[#0D1117]">
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-800 dark:text-[#E6EDF3]">
                <span>Sample Gate</span>
                <span className="font-mono tabular-nums">
                  {report.sampleGate.passed}/{report.sampleGate.total} PASS
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {report.sampleGate.results.map((sr) => (
                  <VerdictPill key={sr.index} verdict={`S#${sr.index} ${sr.verdict}`} ms={sr.timeMs} />
                ))}
              </div>
            </div>
          )}

          {/* Subtask Matrix */}
          {Array.isArray(report.subtasks) && report.subtasks.length > 0 && (
            <div className="space-y-1.5">
              {report.subtasks.map((st) => (
                <div
                  key={st.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs dark:border-[#30363D] dark:bg-[#0D1117]/70"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-[#E6EDF3]">{st.name}</div>
                    <div className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-[#8B949E]">
                      {st.passedTests}/{st.totalTests} test · max {st.maxTimeMs} / {st.timeLimitMs} ms · seed={st.seed}
                    </div>
                  </div>
                  <VerdictPill verdict={st.verdict} />
                </div>
              ))}
            </div>
          )}

          {/* First Failure & Hack Actions */}
          {report.firstFailure && (
            <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50/60 p-3 dark:border-rose-500/30 dark:bg-rose-950/20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-rose-800 dark:text-rose-300">
                  Test lỗi đầu tiên: {report.firstFailure.testName} ({report.firstFailure.verdict})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyText('hack', report.firstFailure.inputPreview)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-300 bg-white px-2 py-1 text-[11px] font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-[#0D1117] dark:text-rose-300"
                  >
                    {copiedKey === 'hack' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>Copy hack.inp</span>
                  </button>
                  {report.firstFailure.hackInputPath && (
                    <button
                      type="button"
                      onClick={() => openLocalDataFile(loadRunnerConfig(), report.firstFailure.hackInputPath)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
                    >
                      <FolderOpen className="h-3 w-3" />
                      <span>Mở hack.inp</span>
                    </button>
                  )}
                  {report.firstFailure.seed && (
                    <button
                      type="button"
                      onClick={handleReplaySeed}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-300 bg-white px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 dark:border-blue-500/40 dark:bg-[#0D1117] dark:text-[#58A6FF]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Tái tạo test từ seed</span>
                    </button>
                  )}
                </div>
              </div>
              {report.firstFailure.detail && (
                <div className="text-xs text-rose-700 dark:text-rose-300">{report.firstFailure.detail}</div>
              )}
              <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                <pre className="algo-scroll max-h-32 overflow-auto rounded border border-slate-200 bg-white p-2 font-mono text-[11px] dark:border-[#30363D] dark:bg-[#0D1117]">
                  <span className="mb-1 block font-bold text-slate-500">hack.inp</span>
                  {replayResult?.inputPreview || report.firstFailure.inputPreview}
                </pre>
                <pre className="algo-scroll max-h-32 overflow-auto rounded border border-slate-200 bg-white p-2 font-mono text-[11px] dark:border-[#30363D] dark:bg-[#0D1117]">
                  <span className="mb-1 block font-bold text-emerald-600">Expected</span>
                  {replayResult?.expectedPreview || report.firstFailure.expectedPreview}
                </pre>
                <pre className="algo-scroll max-h-32 overflow-auto rounded border border-slate-200 bg-white p-2 font-mono text-[11px] dark:border-[#30363D] dark:bg-[#0D1117]">
                  <span className="mb-1 block font-bold text-rose-600">Actual</span>
                  {replayResult?.actualPreview || report.firstFailure.actualPreview}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Judge Coach Diagnosis + Weak-Spot Links */}
      {activeDiagnosis && (
        <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 dark:border-blue-500/30 dark:bg-blue-950/20">
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800 dark:text-[#58A6FF]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{activeDiagnosis.headline}</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-[#C9D1D9]">{activeDiagnosis.summary}</p>
          {activeDiagnosis.checklist?.length > 0 && (
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-[#C9D1D9]">
              {activeDiagnosis.checklist.slice(0, 4).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
          {activeDiagnosis.recommendedLessons?.length > 0 && onOpenLesson && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeDiagnosis.recommendedLessons.map((ls) => (
                <button
                  key={ls.id}
                  type="button"
                  onClick={() => onOpenLesson(ls.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-300 bg-white px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-500/40 dark:bg-[#0D1117] dark:text-[#58A6FF]"
                >
                  <BookOpen className="h-3 w-3" />
                  <span>Bài {ls.id}: {ls.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {weakSpots.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#30363D] dark:bg-[#0D1117]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          <span className="font-semibold text-slate-700 dark:text-[#C9D1D9]">Điểm yếu lặp lại:</span>
          {weakSpots.slice(0, 2).map((ws) => (
            <span
              key={ws.signal}
              className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
            >
              {ws.label} ({ws.count})
            </span>
          ))}
        </div>
      )}

      {/* Collapsible Advanced Drawer: 14 Archetypes + Custom gen/brute/checker + Prompt Copy */}
      <details
        data-testid="advanced-drawer"
        className="group rounded-xl border border-slate-200 bg-white dark:border-[#30363D] dark:bg-[#161B22]"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between px-3.5 py-2.5 text-xs font-bold text-slate-800 dark:text-[#E6EDF3]">
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
            <span>Tùy chỉnh gen.cpp / brute.cpp / checker.cpp / Archetype</span>
          </span>
          <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>

        <div className="space-y-3 border-t border-slate-200 p-3.5 dark:border-[#30363D]">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-slate-700 dark:text-[#C9D1D9]">14 Archetype sinh test</span>
              <select
                value={packInfo.archetype}
                onChange={(e) => setPackInfo((p) => ({ ...p, archetype: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-[#30363D] dark:bg-[#0D1117]"
              >
                {ARCHETYPE_LIST_14.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-end gap-2">
              <button
                type="button"
                onClick={() => copyText('prompt', buildGenBrutePrompt(effectivePid, statementMd, judgeSpec))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-950/30 dark:text-[#58A6FF]"
              >
                {copiedKey === 'prompt' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'prompt' ? 'Đã chép Prompt' : 'Copy Prompt tạo gen+brute'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-slate-700 dark:text-[#C9D1D9]">
            {[
              ['minMax', 'Biên N=1 / N=max'],
              ['overflow', 'Bẫy tràn 64-bit (10^9 / 10^18)'],
              ['deepTree', 'Cây đường thẳng sâu (anti-stack)'],
            ].map(([k, lbl]) => (
              <label key={k} className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(cornerFlags[k])}
                  onChange={(e) => setCornerFlags((prev) => ({ ...prev, [k]: e.target.checked }))}
                  className="accent-blue-600"
                />
                <span>{lbl}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <label className="space-y-1 text-xs">
              <span className="font-mono font-semibold text-slate-700 dark:text-[#C9D1D9]">gen.cpp</span>
              <textarea
                rows={5}
                value={packInfo.genCode}
                onChange={(e) => setPackInfo((p) => ({ ...p, genCode: e.target.value }))}
                placeholder="// Bộ sinh test C++17 (dùng #include &quot;gen_common.hpp&quot;)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] dark:border-[#30363D] dark:bg-[#0D1117]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-mono font-semibold text-slate-700 dark:text-[#C9D1D9]">brute.cpp (Đáp án chuẩn / vét cạn)</span>
              <textarea
                rows={5}
                value={packInfo.bruteCode}
                onChange={(e) => setPackInfo((p) => ({ ...p, bruteCode: e.target.value }))}
                placeholder="// Dán lời giải vét cạn chuẩn để chấm Stress Test & tạo đáp án Themis"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] dark:border-[#30363D] dark:bg-[#0D1117]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-mono font-semibold text-slate-700 dark:text-[#C9D1D9]">checker.cpp (Tùy chọn — nhiều đáp án đúng)</span>
              <textarea
                rows={3}
                value={packInfo.checkerCode}
                onChange={(e) => setPackInfo((p) => ({ ...p, checkerCode: e.target.value }))}
                placeholder="// Optional custom checker(input, output, ref)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] dark:border-[#30363D] dark:bg-[#0D1117]"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleSaveLocalPack}
            disabled={savingPack}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{savingPack ? 'Đang lưu...' : 'Lưu vĩnh viễn vào C:\\CP_Data\\local_tests'}</span>
          </button>
        </div>
      </details>

      {/* Secondary Collapsed External OJ Logger */}
      <details className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-[#30363D] dark:bg-[#0D1117]/60">
        <summary className="cursor-pointer list-none px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-[#8B949E]">
          Tùy chọn: Ghi tay kết quả chấm bên ngoài
        </summary>
        <div className="flex flex-wrap gap-2 border-t border-slate-200 px-3.5 py-2.5 dark:border-[#30363D]">
          {QUICK_VERDICTS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => handleQuickVerdict(v.id)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold ${v.cls}`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
