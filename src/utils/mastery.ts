export type MasteryState = 'unlearned' | 'review' | 'mastered';
export type LegacyLessonStatus = 'not_started' | 'in_progress' | 'completed';

export const MASTERY_STORAGE_KEY = 'algopath_mastery_v1';
export const CPPRO_MASTERY_STORAGE_KEY = 'algopath_cppro_mastery_v1';
export const CPPRO_NOTES_STORAGE_KEY = 'algopath_cppro_notes_v1';
export const CODE_DRAFTS_STORAGE_KEY = 'algopath_code_drafts_v1';
export const RUNNER_CONFIG_STORAGE_KEY = 'algopath_runner_config_v1';

export interface CpproMasteryEntry {
  status: MasteryState;
  updatedAt: string;
  examIds: number[];
  title?: string;
  problemCode?: string;
}

export interface RemoteRunnerConfig {
  endpointUrl: string;
  headerName: string;
  headerValue: string;
  timeoutMs: number;
}

export interface RemoteRunRequest {
  code: string;
  input: string;
  problemCode?: string;
}

export interface RemoteRunResponse {
  ok: boolean;
  verdict: 'OK' | 'CE' | 'TLE' | 'RTE' | 'ERR';
  stdout: string;
  stderr: string;
  compileOutput: string;
  runtimeMs: number | null;
  errorMessage?: string;
}

export const MASTERY_OPTIONS: Array<{
  id: MasteryState;
  legacyId: LegacyLessonStatus;
  label: string;
  shortLabel: string;
}> = [
  { id: 'unlearned', legacyId: 'not_started', label: 'Chưa học', shortLabel: 'Chưa học' },
  { id: 'review', legacyId: 'in_progress', label: 'Chưa chắc chắn', shortLabel: 'Cần ôn' },
  { id: 'mastered', legacyId: 'completed', label: 'Hoàn thành', shortLabel: 'Hoàn thành' },
];

export function lessonStatusToMastery(status: string | undefined | null): MasteryState {
  if (status === 'completed' || status === 'mastered') return 'mastered';
  if (status === 'in_progress' || status === 'review') return 'review';
  return 'unlearned';
}

export function masteryToLessonStatus(mastery: MasteryState | string): LegacyLessonStatus {
  if (mastery === 'mastered' || mastery === 'completed') return 'completed';
  if (mastery === 'review' || mastery === 'in_progress') return 'in_progress';
  return 'not_started';
}

export function getMasteryLabel(state: MasteryState | LegacyLessonStatus | undefined): string {
  const m = lessonStatusToMastery(state);
  if (m === 'mastered') return 'Hoàn thành';
  if (m === 'review') return 'Chưa chắc chắn';
  return 'Chưa học';
}

/**
 * Safe localStorage migration for lesson 3-state mastery (`algopath_mastery_v1`),
 * reading legacy `algopath_progress_v1` without losing completed or in-progress records.
 */
export function loadMigratedLessonMastery(
  legacyProgressMap: Record<string, string> = {},
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): Record<string, MasteryState> {
  const merged: Record<string, MasteryState> = {};

  for (const [id, st] of Object.entries(legacyProgressMap || {})) {
    const mapped = lessonStatusToMastery(st);
    if (mapped !== 'unlearned') merged[id] = mapped;
  }

  if (!storage) return merged;
  try {
    const raw = storage.getItem(MASTERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [id, st] of Object.entries(parsed)) {
          const mapped = lessonStatusToMastery(String(st));
          merged[id] = mapped;
        }
      }
    }
  } catch {
    // Ignore corrupt storage
  }
  return merged;
}

export function saveLessonMasteryMap(
  progressMap: Record<string, string>,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    const out: Record<string, MasteryState> = {};
    for (const [id, st] of Object.entries(progressMap || {})) {
      out[id] = lessonStatusToMastery(st);
    }
    storage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(out));
    return true;
  } catch {
    return false;
  }
}

/**
 * Safe migration for CPPro 3-state mastery (`algopath_cppro_mastery_v1`),
 * automatically importing existing `algopath_cppro_solved_v1` entries as `mastered`.
 */
export function loadCpproMasteryMap(
  legacySolvedMap: Record<string, { solvedAt?: string; examIds?: number[] }> = {},
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): Record<string, CpproMasteryEntry> {
  const merged: Record<string, CpproMasteryEntry> = {};

  for (const [slug, entry] of Object.entries(legacySolvedMap || {})) {
    if (!slug) continue;
    merged[slug] = {
      status: 'mastered',
      updatedAt: typeof entry?.solvedAt === 'string' ? entry.solvedAt : '',
      examIds: Array.isArray(entry?.examIds) ? entry.examIds : [],
    };
  }

  if (!storage) return merged;
  try {
    const raw = storage.getItem(CPPRO_MASTERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [slug, val] of Object.entries(parsed)) {
          if (!slug || !val || typeof val !== 'object') continue;
          const v = val as Record<string, unknown>;
          const status = lessonStatusToMastery(String(v.status || ''));
          if (status === 'unlearned') {
            delete merged[slug];
          } else {
            merged[slug] = {
              status,
              updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : '',
              examIds: Array.isArray(v.examIds)
                ? v.examIds.filter((id): id is number => typeof id === 'number')
                : [],
              title: typeof v.title === 'string' ? v.title : undefined,
              problemCode: typeof v.problemCode === 'string' ? v.problemCode : undefined,
            };
          }
        }
      }
    }
  } catch {
    // Ignore storage error
  }
  return merged;
}

export function saveCpproMasteryMap(
  map: Record<string, CpproMasteryEntry>,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CPPRO_MASTERY_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

export function masteryMapToLegacySolvedMap(
  masteryMap: Record<string, CpproMasteryEntry>
): Record<string, { solvedAt: string; examIds: number[] }> {
  const out: Record<string, { solvedAt: string; examIds: number[] }> = {};
  for (const [slug, entry] of Object.entries(masteryMap || {})) {
    if (entry?.status === 'mastered') {
      out[slug] = {
        solvedAt: entry.updatedAt || '',
        examIds: Array.isArray(entry.examIds) ? entry.examIds : [],
      };
    }
  }
  return out;
}

export function loadCpproNotesMap(
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): Record<string, string> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(CPPRO_NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCpproNotesMap(
  notes: Record<string, string>,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CPPRO_NOTES_STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

const MAX_DRAFTS_SAVED = 60;
const MAX_SINGLE_DRAFT_CHARS = 40_000;

export function loadCodeDraft(
  key: string,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): string | null {
  if (!storage || !key) return null;
  try {
    const raw = storage.getItem(CODE_DRAFTS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const entry = parsed?.[key];
    return typeof entry?.code === 'string' ? entry.code : null;
  } catch {
    return null;
  }
}

export function saveCodeDraft(
  key: string,
  code: string,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage || !key) return false;
  try {
    const raw = storage.getItem(CODE_DRAFTS_STORAGE_KEY);
    const parsed: Record<string, { code: string; updatedAt: number }> =
      raw && typeof JSON.parse(raw) === 'object' ? JSON.parse(raw) : {};
    parsed[key] = {
      code: String(code || '').slice(0, MAX_SINGLE_DRAFT_CHARS),
      updatedAt: Date.now(),
    };
    // Trim oldest entries if above cap to avoid quota errors
    const keys = Object.keys(parsed);
    if (keys.length > MAX_DRAFTS_SAVED) {
      keys
        .sort((a, b) => (parsed[a]?.updatedAt || 0) - (parsed[b]?.updatedAt || 0))
        .slice(0, keys.length - MAX_DRAFTS_SAVED)
        .forEach((oldKey) => {
          delete parsed[oldKey];
        });
    }
    storage.setItem(CODE_DRAFTS_STORAGE_KEY, JSON.stringify(parsed));
    return true;
  } catch {
    return false;
  }
}

export function getDefaultRunnerConfig(): RemoteRunnerConfig {
  return {
    endpointUrl: 'http://127.0.0.1:8787',
    headerName: '',
    headerValue: '',
    timeoutMs: 8000,
  };
}

export function loadRunnerConfig(
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): RemoteRunnerConfig {
  const defaults = getDefaultRunnerConfig();
  if (!storage) return defaults;
  try {
    const raw = storage.getItem(RUNNER_CONFIG_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      endpointUrl: typeof parsed?.endpointUrl === 'string' ? parsed.endpointUrl.trim() : '',
      headerName: typeof parsed?.headerName === 'string' ? parsed.headerName.trim() : '',
      headerValue: typeof parsed?.headerValue === 'string' ? parsed.headerValue : '',
      timeoutMs:
        typeof parsed?.timeoutMs === 'number' && parsed.timeoutMs >= 1000 && parsed.timeoutMs <= 30000
          ? parsed.timeoutMs
          : 8000,
    };
  } catch {
    return defaults;
  }
}

export function saveRunnerConfig(
  config: RemoteRunnerConfig,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(RUNNER_CONFIG_STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

export function resetRunnerConfig(
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): RemoteRunnerConfig {
  const defaults = getDefaultRunnerConfig();
  saveRunnerConfig(defaults, storage);
  return defaults;
}

export function buildCppStarterTemplate(problemCode = 'TASK', useFreopen = false): string {
  const clean = String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'TASK';
  const freopenBlock = useFreopen
    ? `    if (fopen("${clean}.INP", "r")) {
        freopen("${clean}.INP", "r", stdin);
        freopen("${clean}.OUT", "w", stdout);
    }\n`
    : `    // Bật freopen bên trên khi chấm Themis file ${clean}.INP / ${clean}.OUT\n`;

  return `#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
${freopenBlock}
    // Viết lời giải C++17 cho bài ${clean} tại đây

    return 0;
}
`;
}

/**
 * Transparent Remote C++17 Judge Execution Adapter.
 * Calls the user-configured HTTP endpoint (never fakes or mocks compiler output).
 * Accepts common JSON shapes (Piston / Judge0-proxy / custom `{ language, source_code, stdin }`).
 */
export async function executeRemoteCpp(
  config: RemoteRunnerConfig,
  req: RemoteRunRequest
): Promise<RemoteRunResponse> {
  const urlStr = (config.endpointUrl || '').trim();
  if (!urlStr) {
    return {
      ok: false,
      verdict: 'ERR',
      stdout: '',
      stderr: '',
      compileOutput: '',
      runtimeMs: null,
      errorMessage:
        'Chưa cấu hình C++17 Remote Judge Endpoint. Hãy vào Cài đặt để nhập URL máy chủ biên dịch hoặc dùng chế độ Chấm Output dán tay (100% offline).',
    };
  }

  let validUrl: URL;
  try {
    validUrl = new URL(urlStr);
    if (validUrl.protocol !== 'http:' && validUrl.protocol !== 'https:') {
      throw new Error('Invalid protocol');
    }
  } catch {
    return {
      ok: false,
      verdict: 'ERR',
      stdout: '',
      stderr: '',
      compileOutput: '',
      runtimeMs: null,
      errorMessage: 'URL Endpoint không hợp lệ (cần bắt đầu bằng http:// hoặc https://).',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs || 8000);
  const startedAt = performance.now();

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (config.headerName && config.headerValue) {
      headers[config.headerName] = config.headerValue;
    }

    const response = await fetch(validUrl.href, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        language: 'cpp',
        version: '17',
        source_code: req.code,
        code: req.code,
        stdin: req.input,
        input: req.input,
        files: [{ name: 'main.cpp', content: req.code }],
        problem_code: req.problemCode || 'TASK',
      }),
    });

    const elapsedMs = Math.round(performance.now() - startedAt);
    if (!response.ok) {
      return {
        ok: false,
        verdict: 'ERR',
        stdout: '',
        stderr: '',
        compileOutput: '',
        runtimeMs: elapsedMs,
        errorMessage: `Máy chủ biên dịch trả về HTTP ${response.status}. Kiểm tra lại endpoint hoặc header xác thực trong Cài đặt.`,
      };
    }

    const data = await response.json();
    const compileOutput = String(
      data?.compile?.stderr || data?.compile?.output || data?.compile_output || ''
    ).trim();
    const compileCode = data?.compile?.code;
    if ((typeof compileCode === 'number' && compileCode !== 0) || data?.status?.id === 6) {
      return {
        ok: false,
        verdict: 'CE',
        stdout: '',
        stderr: '',
        compileOutput: compileOutput || 'Lỗi biên dịch C++17 (Compilation Error).',
        runtimeMs: elapsedMs,
      };
    }

    const runCode = data?.run?.code ?? data?.exit_code ?? 0;
    const signal = data?.run?.signal || '';
    const stdout = String(data?.run?.stdout ?? data?.stdout ?? '');
    const stderr = String(data?.run?.stderr ?? data?.stderr ?? '');
    const runtimeMs =
      typeof data?.time === 'number'
        ? Math.round(data.time * 1000)
        : typeof data?.runtime_ms === 'number'
          ? data.runtime_ms
          : elapsedMs;

    if (signal === 'SIGKILL' || data?.status?.id === 5 || data?.tle === true) {
      return {
        ok: false,
        verdict: 'TLE',
        stdout,
        stderr,
        compileOutput,
        runtimeMs,
      };
    }

    if (typeof runCode === 'number' && runCode !== 0) {
      return {
        ok: false,
        verdict: 'RTE',
        stdout,
        stderr: stderr || `Exit code ${runCode}`,
        compileOutput,
        runtimeMs,
      };
    }

    return {
      ok: true,
      verdict: 'OK',
      stdout,
      stderr,
      compileOutput,
      runtimeMs,
    };
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const isLocalhost =
      validUrl.hostname === '127.0.0.1' || validUrl.hostname === 'localhost';
    return {
      ok: false,
      verdict: isAbort ? 'TLE' : 'ERR',
      stdout: '',
      stderr: '',
      compileOutput: '',
      runtimeMs: Math.round(performance.now() - startedAt),
      errorMessage: isAbort
        ? `Quá thời gian chờ (${config.timeoutMs} ms).`
        : isLocalhost
          ? 'Chưa bật Local Bridge. Hãy mở tools/start_judge.bat (hoặc chạy: python tools/local_judge.py --serve --port 8787).'
          : 'Không thể kết nối tới C++17 Remote Judge Endpoint (kiểm tra CORS / mạng / URL). Bạn vẫn có thể dùng chế độ Chấm Output dán tay offline.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export interface LocalJudgeHealth {
  ok: boolean;
  gppAvailable: boolean;
  gppVersion: string;
  gppPath: string;
  guide: string;
  dataDir?: string;
  bankCount?: number;
  localCount?: number;
  cacheMb?: number;
  maxCacheMb?: number;
  serveWeb?: boolean;
  errorMessage?: string;
}

export async function checkLocalJudgeHealth(config: RemoteRunnerConfig): Promise<LocalJudgeHealth> {
  const rawUrl = (config.endpointUrl || '').trim();
  if (!rawUrl) {
    return {
      ok: false,
      gppAvailable: false,
      gppVersion: '',
      gppPath: '',
      guide: '',
      errorMessage: 'Chưa nhập Endpoint URL.',
    };
  }
  try {
    const parsed = new URL(rawUrl);
    const healthUrl = `${parsed.origin}/health`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(config.timeoutMs || 5000, 5000));
    try {
      const res = await fetch(healthUrl, { method: 'GET', signal: controller.signal });
      if (!res.ok) {
        return {
          ok: false,
          gppAvailable: false,
          gppVersion: '',
          gppPath: '',
          guide: '',
          errorMessage: `Local Judge trả về HTTP ${res.status}`,
        };
      }
      const data = await res.json();
      return {
        ok: Boolean(data?.ok),
        gppAvailable: Boolean(data?.gpp_available),
        gppVersion: String(data?.gcc_version || data?.version || data?.gpp_version || ''),
        gppPath: String(data?.gpp_path || data?.path || ''),
        guide: String(data?.gpp_guide || data?.guide || ''),
        dataDir: String(data?.data_dir || ''),
        bankCount: Number(data?.bank_count ?? 0),
        localCount: Number(data?.local_count ?? 0),
        cacheMb: Number(data?.cache_mb ?? 0),
        maxCacheMb: Number(data?.max_cache_mb ?? 200),
        serveWeb: Boolean(data?.serve_web),
      };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return {
      ok: false,
      gppAvailable: false,
      gppVersion: '',
      gppPath: '',
      guide: '',
      errorMessage:
        'Chưa kết nối được Local Bridge (127.0.0.1:8787). Hãy nhấp đúp tools/start_judge.bat trên máy Windows rồi thử lại.',
    };
  }
}

export interface LocalFileWatchStatus {
  ok: boolean;
  exists: boolean;
  path?: string;
  mtimeMs?: number;
  sizeBytes?: number;
  error?: string;
}

export async function checkLocalFileStatus(
  config: RemoteRunnerConfig,
  localFilePath: string
): Promise<LocalFileWatchStatus> {
  const rawUrl = (config.endpointUrl || '').trim() || 'http://127.0.0.1:8787';
  const cleanedPath = localFilePath.trim();
  if (!cleanedPath) {
    return { ok: false, exists: false, error: 'Chưa nhập đường dẫn file C++.' };
  }
  try {
    const parsed = new URL(rawUrl);
    const url = `${parsed.origin}/watch-status?path=${encodeURIComponent(cleanedPath)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const res = await fetch(url, { method: 'GET', signal: controller.signal });
      if (!res.ok) return { ok: false, exists: false, error: `HTTP ${res.status}` };
      return (await res.json()) as LocalFileWatchStatus;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return { ok: false, exists: false, error: 'Chưa kết nối được Local Bridge (127.0.0.1:8787).' };
  }
}

export interface SubtaskJudgePayload {
  problemId?: string;
  sourceCode?: string;
  main_cpp?: string;
  localFilePath?: string;
  genCpp?: string;
  bruteCpp?: string;
  brute_cpp?: string;
  checkerCpp?: string;
  checker_cpp?: string;
  comparator?: string;
  compare_mode?: string;
  seed?: number;
  forceRegen?: boolean;
  ioMode?: { mode: 'stdio' | 'file'; fileName?: string };
  samples?: Array<{ name: string; input: string; expected?: string }>;
  stop_on_fail?: boolean;
  subtasks: Array<{
    id: string;
    name: string;
    points: number;
    boundN?: number;
    testCount?: number;
    profile?: string;
    mode: string;
    timeLimitMs?: number;
    time_limit_ms?: number;
    tests?: Array<{ name: string; input: string; expected?: string }>;
  }>;
}

export interface SubtaskJudgeResult {
  ok: boolean;
  verdict: string;
  problemId?: string;
  cacheHit?: boolean;
  specHash?: string;
  error?: string;
  guide?: string;
  compilerError?: string;
  compile_output?: string;
  verified_score: number;
  perf_only_score: number;
  total_points: number;
  subtasks: Array<{
    id: string;
    name: string;
    points: number;
    boundN?: number;
    timeLimitMs?: number;
    requested_mode: string;
    effective_mode: string;
    verdict: string;
    max_runtime_ms: number;
    passed_tests: number;
    total_tests: number;
    tests: Array<{
      name: string;
      verdict: string;
      runtime_ms: number;
      first_diff?: { line: number; expected: string; actual: string; reason: string } | null;
      note?: string;
    }>;
  }>;
  hack?: {
    subtask_id: string;
    subtask_name?: string;
    test_name: string;
    verdict: string;
    runtime_ms?: number;
    boundN?: number;
    hackPreview?: string;
    input: string;
    expected?: string;
    actual?: string;
    note?: string;
    savedDir?: string;
  } | null;
}

export async function executeSubtaskJudge(
  config: RemoteRunnerConfig,
  payload: SubtaskJudgePayload
): Promise<SubtaskJudgeResult> {
  const rawUrl = (config.endpointUrl || '').trim() || 'http://127.0.0.1:8787';
  let judgeUrl: string;
  try {
    const parsed = new URL(rawUrl);
    judgeUrl = `${parsed.origin}/judge`;
  } catch {
    return {
      ok: false,
      verdict: 'ERR',
      error: 'Endpoint URL không hợp lệ.',
      verified_score: 0,
      perf_only_score: 0,
      total_points: 0,
      subtasks: [],
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(config.timeoutMs || 15000, 20000));
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (config.headerName && config.headerValue) {
      headers[config.headerName] = config.headerValue;
    }
    const res = await fetch(judgeUrl, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return {
        ok: false,
        verdict: 'ERR',
        error: `Local Judge trả về HTTP ${res.status}`,
        verified_score: 0,
        perf_only_score: 0,
        total_points: 0,
        subtasks: [],
      };
    }
    return (await res.json()) as SubtaskJudgeResult;
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      verdict: 'ERR',
      error: isAbort
        ? 'Quá thời gian chờ Local Judge.'
        : 'Không kết nối được Local Bridge (http://127.0.0.1:8787). Hãy mở tools/start_judge.bat trên máy trước khi chấm.',
      verified_score: 0,
      perf_only_score: 0,
      total_points: 0,
      subtasks: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

function getBridgeOrigin(config?: RemoteRunnerConfig): string {
  const raw = (config?.endpointUrl || '').trim() || 'http://127.0.0.1:8787';
  try {
    return new URL(raw).origin;
  } catch {
    return 'http://127.0.0.1:8787';
  }
}

async function bridgeJson<T = Record<string, unknown>>(
  config: RemoteRunnerConfig | undefined,
  path: string,
  method: 'GET' | 'POST' = 'GET',
  body?: unknown,
  timeoutMs = 15000
): Promise<T> {
  const origin = getBridgeOrigin(config);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${origin}${path}`, {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
      signal: controller.signal,
    });
    return (await res.json()) as T;
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      error: isAbort
        ? 'Quá thời gian chờ Local Bridge.'
        : 'Chưa kết nối được Local Bridge (127.0.0.1:8787). Hãy mở tools/start_judge.bat.',
    } as T;
  } finally {
    clearTimeout(timer);
  }
}

export const fetchBridgeBankStatus = (config?: RemoteRunnerConfig) =>
  bridgeJson<{ ok: boolean; bankIds?: string[]; localIds?: string[]; bankCount?: number; localCount?: number }>(
    config,
    '/bank/status',
    'GET',
    undefined,
    4000
  );

export const fetchBridgeProblemPack = (config: RemoteRunnerConfig | undefined, problemId: string) =>
  bridgeJson<Record<string, unknown>>(
    config,
    `/bank/problem/${encodeURIComponent(problemId)}`,
    'GET',
    undefined,
    6000
  );

export const saveBridgeProblemPack = (
  config: RemoteRunnerConfig | undefined,
  payload: { problemId: string; genCode?: string; bruteCode?: string; checkerCode?: string; meta?: Record<string, unknown> }
) => bridgeJson<{ ok: boolean; savedDir?: string; error?: string }>(config, '/bank/save', 'POST', payload, 10000);

export const pickLocalCppFile = (config?: RemoteRunnerConfig) =>
  bridgeJson<{ ok: boolean; cancelled?: boolean; path?: string; error?: string }>(
    config,
    '/dialog/pick-cpp',
    'POST',
    {},
    120000
  );

export const startBridgeWatch = (config: RemoteRunnerConfig | undefined, payload: Record<string, unknown>) =>
  bridgeJson<{ ok: boolean; active?: boolean; filePath?: string; error?: string }>(
    config,
    '/watch/start',
    'POST',
    payload,
    6000
  );

export const stopBridgeWatch = (config?: RemoteRunnerConfig) =>
  bridgeJson<{ ok: boolean; active?: boolean }>(config, '/watch/stop', 'POST', {}, 5000);

export const fetchBridgeWatchStatus = (config?: RemoteRunnerConfig) =>
  bridgeJson<{ ok: boolean; active?: boolean; filePath?: string; revision?: number; lastReport?: Record<string, unknown> | null; lastError?: string }>(
    config,
    '/watch/status',
    'GET',
    undefined,
    4000
  );

export const runStandaloneJudge = (config: RemoteRunnerConfig | undefined, payload: Record<string, unknown>) =>
  bridgeJson<Record<string, unknown>>(config, '/judge', 'POST', payload, 90000);

export const replayBridgeSeed = (config: RemoteRunnerConfig | undefined, payload: Record<string, unknown>) =>
  bridgeJson<Record<string, unknown>>(config, '/replay-seed', 'POST', payload, 30000);

export const exportBridgeThemis = (config: RemoteRunnerConfig | undefined, payload: Record<string, unknown>) =>
  bridgeJson<{ ok: boolean; exportPath?: string; testCount?: number; sizeBytes?: number; error?: string }>(
    config,
    '/export/themis',
    'POST',
    payload,
    60000
  );

export const openLocalDataFile = (config: RemoteRunnerConfig | undefined, path: string) =>
  bridgeJson<{ ok: boolean; opened?: string; error?: string }>(config, '/open-file', 'POST', { path }, 5000);

export const fetchBridgeStorage = (config?: RemoteRunnerConfig) =>
  bridgeJson<{ ok: boolean; dataDir?: string; cacheMb?: number; maxCacheMb?: number; totalMb?: number }>(
    config,
    '/storage/status',
    'GET',
    undefined,
    4000
  );

export const clearBridgeCache = (config?: RemoteRunnerConfig) =>
  bridgeJson<{ ok: boolean; storage?: { cacheMb?: number; maxCacheMb?: number; totalMb?: number } }>(
    config,
    '/cache/clear',
    'POST',
    {},
    10000
  );
