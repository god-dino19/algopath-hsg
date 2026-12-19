export const COACH_HISTORY_STORAGE_KEY = 'algopath_judge_coach_history_v1';

export type QuickVerdictKey = 'AC' | 'TLE_LARGE' | 'WA_SMALL' | 'RTE';

export type WeakSignalId =
  | 'complexity_tle'
  | 'overflow_or_edge_wa'
  | 'rte_bounds_stack'
  | 'compile_syntax'
  | 'unverified_perf';

export interface LessonLink {
  id: string;
  title: string;
}

export interface CoachDiagnosis {
  headline: string;
  severity: 'success' | 'info' | 'warning' | 'danger';
  summary: string;
  checklist: string[];
  signals: WeakSignalId[];
  recommendedLessons: LessonLink[];
  translatedCe?: string;
}

export interface ProblemCoachRecord {
  problemId: string;
  bestScore: number;
  lastVerdict: string;
  weakSignals: WeakSignalId[];
  timestamp: string;
  source: 'local' | 'quick';
}

export interface WeakSpotSummaryItem {
  signal: WeakSignalId;
  label: string;
  count: number;
  lessons: LessonLink[];
}

export interface CoachContext {
  problemId?: string;
  archetypeId?: string;
  maxBoundN?: number;
}

export interface CompactJudgeReport {
  ok?: boolean;
  verdict?: string;
  problemId?: string;
  cacheHit?: boolean;
  specHash?: string;
  verified_score?: number;
  perf_only_score?: number;
  total_points?: number;
  compilerError?: string;
  compile_output?: string;
  error?: string;
  guide?: string;
  subtasks?: Array<{
    id: string;
    name: string;
    points: number;
    boundN?: number;
    timeLimitMs?: number;
    requested_mode?: string;
    effective_mode?: string;
    verdict: string;
    max_runtime_ms: number;
    passed_tests: number;
    total_tests: number;
    tests?: Array<{
      name: string;
      verdict: string;
      runtime_ms: number;
      first_diff?: { line: number; expected: string; actual: string; reason: string } | null;
      note?: string;
    }>;
  }>;
  hack?: {
    subtask_id?: string;
    subtask_name?: string;
    test_name?: string;
    verdict?: string;
    runtime_ms?: number;
    boundN?: number;
    hackPreview?: string;
    input?: string;
    expected?: string;
    actual?: string;
    note?: string;
    savedDir?: string;
  } | null;
}

const LESSON_CATALOG: Record<string, string> = {
  '0-2': 'Kiểu dữ liệu (int, long long) & Bẫy tràn số',
  '0-3': 'Fast I/O & Đọc/ghi file .INP/.OUT (Themis)',
  '0-4': 'Toán tử số học, Chia dư số âm & Bit cơ bản',
  '1-1': 'Mảng 1 chiều tĩnh toàn cục & chỉ số 1-based',
  '1-6': 'Đánh giá Big-O (10^8 phép tính/s) & RAM',
  '1-7': 'STL vector, lỗi size()-1 & sort O(N log N)',
  '2-1': 'Sàng nguyên tố Eratosthenes & Sàng SPF',
  '2-2': 'Mảng cộng dồn (Prefix Sum) & Mảng hiệu',
  '2-5': 'Tìm kiếm nhị phân (lower_bound / upper_bound)',
  '2-6': 'Chặt nhị phân trên đáp án (MinMax/MaxMin)',
  '2-7': 'Hai con trỏ (Two Pointers) & Cửa sổ trượt',
  '2-8': 'Tham lam (Greedy) & Exchange Argument',
  '2-9': 'Đệ quy, Quay lui & Bitmask O(2^N)',
  '3-1': 'Ngăn xếp đơn điệu & Hàng đợi đơn điệu',
  '3-2': 'Quy hoạch động 1D & QHĐ trên lưới',
  '3-3': 'QHĐ Balo (Knapsack), LIS O(N log N) & LCS',
  '3-4': 'Đồ thị: DFS, BFS lưới & 0-1 BFS',
  '3-6': 'Đường đi ngắn nhất (Dijkstra / Floyd)',
  '3-7': 'DSU & Cây khung nhỏ nhất (Kruskal)',
  '3-8': 'Số học Modulo & Tổ hợp nâng cao',
  '3-9': 'Rolling Hash & So khớp xâu KMP',
  '3-11': 'Fenwick Tree (BIT) & Đếm nghịch thế',
  '3-12': 'Segment Tree & Lazy Propagation',
  '3-14': 'Stress Testing & Tự sinh test bắt lỗi',
  '4-1': 'LCA & Binary Lifting trên cây',
  '4-3': 'Quy hoạch động trên cây (Tree DP)',
  '4-5': 'Digit DP & Tối ưu hóa QHĐ (CHT / Deque)',
};

const ARCHETYPE_LESSONS: Record<string, string[]> = {
  prefix_diff: ['2-2', '1-6'],
  two_pointers: ['2-7', '2-2'],
  binary_search_basic: ['2-5', '1-7'],
  binary_search_answer: ['2-6', '2-5'],
  greedy_sort_interval: ['2-8', '1-7'],
  nt_prime_sieve: ['2-1', '1-6'],
  nt_div_gcd: ['2-1', '0-2'],
  nt_mod_pow: ['3-8', '0-4'],
  dp_basic: ['3-2', '3-1'],
  dp_knapsack: ['3-3', '3-2'],
  dp_lis_lcs_str: ['3-3', '2-5'],
  dp_grid_interval_matrix: ['3-2', '4-5'],
  dp_counting_digit: ['4-5', '3-8'],
  dp_tree: ['4-3', '4-1'],
  dp_opt: ['4-5', '3-1'],
  graph_traversal: ['3-4', '1-1'],
  graph_shortest_path: ['3-6', '3-4'],
  graph_mst: ['3-7', '3-6'],
  ds_dsu: ['3-7', '3-4'],
  ds_bit_compress: ['3-11', '2-5'],
  ds_segtree_sparse: ['3-12', '3-11'],
  ds_mono_stack_deque: ['3-1', '2-7'],
  string_adv: ['3-9', '2-5'],
  tree_lca_tour: ['4-1', '4-3'],
};

function pickLessons(ids: string[]): LessonLink[] {
  const unique: LessonLink[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id) || !LESSON_CATALOG[id]) continue;
    seen.add(id);
    unique.push({ id, title: LESSON_CATALOG[id] });
    if (unique.length >= 2) break;
  }
  return unique;
}

/**
 * Translates the first key g++ compiler error line into crisp Vietnamese.
 */
export function translateGppError(rawError: string): string {
  const text = String(rawError || '');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const errLine = lines.find((l) => /\berror:/i.test(l)) || lines[0] || '';

  if (/was not declared in this scope/i.test(errLine)) {
    const m = errLine.match(/'([^']+)' was not declared/);
    return `Biến hoặc hàm \`${m?.[1] || '?'}\` chưa được khai báo (kiểm tra lỗi chính tả, thiếu #include hoặc khai báo nằm sai phạm vi ngoặc {}).`;
  }
  if (/expected ['"]?;['"]?/i.test(errLine)) {
    return 'Thiếu dấu chấm phẩy `;` ở cuối câu lệnh (thường nằm ngay dòng phía trên dòng báo lỗi).';
  }
  if (/expected ['"]?\}['"]?|expected ['"]?\)['"]?/i.test(errLine)) {
    return 'Thiếu dấu đóng ngoặc `}` hoặc `)` — kiểm tra lại cặp ngoặc của vòng for / if / hàm.';
  }
  if (/no matching function for call to/i.test(errLine)) {
    return 'Gọi hàm sai kiểu hoặc sai số lượng tham số (ví dụ: `max(int, long long)` phải viết `max<long long>(a, b)`).';
  }
  if (/redeclaration of|redefinition of/i.test(errLine)) {
    return 'Khai báo trùng tên biến hoặc hàm trong cùng một phạm vi.';
  }
  if (/bits\/stdc\+\+\.h: No such file/i.test(errLine)) {
    return 'Không tìm thấy `<bits/stdc++.h>` (trình biên dịch không phải GCC/MinGW chuẩn).';
  }
  if (/invalid types .* for array subscript/i.test(errLine)) {
    return 'Dùng toán tử `[i]` trên biến không phải mảng/vector (hoặc trùng tên biến với tên mảng).';
  }
  if (/cannot convert|invalid conversion/i.test(errLine)) {
    return 'Ép kiểu không hợp lệ giữa hai kiểu dữ liệu (ví dụ gán chuỗi/con trỏ vào biến nguyên).';
  }
  return errLine
    ? `Lỗi biên dịch g++ đầu tiên: ${errLine.slice(0, 180)}`
    : 'Mã nguồn có lỗi cú pháp C++17. Xem chi tiết thông báo g++ bên dưới.';
}

function buildTleDiagnosis(boundN: number, archetypeId?: string): CoachDiagnosis {
  const boundLabel = boundN >= 100_000 ? `N ≈ ${boundN.toLocaleString('en-US')}` : boundN > 0 ? `N ≈ ${boundN}` : 'Subtask lớn';
  const archLessons = (archetypeId && ARCHETYPE_LESSONS[archetypeId]) || [];
  const fallbackLessons = boundN >= 100_000 ? ['1-6', '2-2', '2-7', '2-6', '3-12'] : ['1-6', '3-2'];

  const checklist: string[] = [
    `Với ${boundLabel}, thuật toán O(N²) sẽ vượt 10⁸ phép tính/giây — cần hạ xuống O(N log N) hoặc O(N).`,
    'Kiểm tra xem đã bật Fast I/O (`ios::sync_with_stdio(false); cin.tie(nullptr);`) và dùng `\'\\n\'` thay cho `endl` chưa.',
    'Nếu có truy vấn đoạn / đếm cặp: cân nhắc Prefix Sum, Hai con trỏ, Chặt nhị phân, Fenwick (BIT) hoặc Segment Tree.',
    'Nếu đang dùng `std::unordered_map`: đổi sang mảng đánh dấu, `sort` + nén tọa độ, hoặc `std::map` để tránh anti-hash O(N²).',
  ];

  return {
    headline: `Nghẽn độ phức tạp ở ${boundLabel} (Sub nhỏ qua, Sub lớn TLE)`,
    severity: 'warning',
    summary: 'Logic cơ bản đã đi đúng hướng trên dữ liệu nhỏ, nhưng số phép tính tăng quá nhanh khi chạm giới hạn lớn.',
    checklist,
    signals: ['complexity_tle'],
    recommendedLessons: pickLessons([...archLessons, ...fallbackLessons]),
  };
}

function buildWaSmallDiagnosis(archetypeId?: string, note = ''): CoachDiagnosis {
  const archLessons = (archetypeId && ARCHETYPE_LESSONS[archetypeId]) || [];
  return {
    headline: 'Sai kết quả (WA) trên test nhỏ / test biên (chạy rất nhanh)',
    severity: 'danger',
    summary: note
      ? `Chệch đáp án sớm (${note}). Thường do lỗi tràn số, quên biên nhỏ hoặc reset mảng giữa nhiều test.`
      : 'Code chạy nhanh nhưng lệch đáp án ngay ở test nhỏ — ưu tiên kiểm tra tràn kiểu, biên N = 0/1 và công thức.',
    checklist: [
      'Kiểm tra tràn `int`: đổi biến tổng/tích/đáp án sang `long long` (và ép kiểu `1LL * a * b` trước khi nhân).',
      'Thử tay các biên hiểm: `N = 1`, mảng toàn số bằng nhau, số âm, giá trị `0`, hoặc đáp án không tồn tại (`-1`).',
      'Nếu bài có nhiều bộ test `T`: kiểm tra đã reset sạch mảng toàn cục / `vector` / `dp[]` trước mỗi test chưa.',
      'Nếu bài lấy dư Modulo: kiểm tra phép trừ âm `((a - b) % MOD + MOD) % MOD` và quên `% MOD` sau phép nhân.',
    ],
    signals: ['overflow_or_edge_wa'],
    recommendedLessons: pickLessons(['0-2', '3-14', ...archLessons]),
  };
}

function buildRteDiagnosis(archetypeId?: string): CoachDiagnosis {
  const archLessons = (archetypeId && ARCHETYPE_LESSONS[archetypeId]) || [];
  return {
    headline: 'Lỗi thực thi (RTE — Tràn mảng / Chia 0 / Tràn Stack)',
    severity: 'danger',
    summary: 'Chương trình dừng bất thường khi chạy test (SIGSEGV / SIGFPE / Stack Overflow).',
    checklist: [
      'Kiểm tra kích thước mảng toàn cục (khai báo `MAXN = N + 5`, tránh thiếu `+ 1` khi dùng chỉ số 1-based).',
      'Kiểm tra chỉ số âm (`a[i - 1]` khi `i = 0`) và lỗi trừ `vector.size() - 1` khi `vector` rỗng (unsigned underflow!).',
      'Kiểm tra phép chia cho `0` hoặc `% 0` (đặc biệt khi `gcd` / mẫu số có thể bằng `0`).',
      'Nếu dùng DFS đệ quy trên cây/đồ thị đường thẳng `N = 2·10⁵`: chuyển sang BFS hoặc DFS vòng lặp để tránh tràn stack.',
    ],
    signals: ['rte_bounds_stack'],
    recommendedLessons: pickLessons(['1-1', '1-7', ...archLessons]),
  };
}

/**
 * Mode 1: Auto-diagnose from Local Companion Bridge `report.json`.
 */
export function diagnoseFromReport(
  report: CompactJudgeReport | null | undefined,
  context: CoachContext = {}
): CoachDiagnosis | null {
  if (!report) return null;
  const verdict = String(report.verdict || '').toUpperCase();

  if (verdict === 'CE') {
    const rawCe = report.compilerError || report.compile_output || report.error || '';
    const translatedCe = translateGppError(rawCe);
    return {
      headline: 'Lỗi biên dịch C++17 (CE)',
      severity: 'danger',
      summary: translatedCe,
      translatedCe,
      checklist: [
        'Sửa đúng dòng báo `error:` ĐẦU TIÊN trong log `g++` (các lỗi phía sau thường là hệ quả dây chuyền).',
        'Kiểm tra tên biến, dấu `;`, cặp ngoặc `{}` và kiểu dữ liệu truyền vào hàm STL.',
      ],
      signals: ['compile_syntax'],
      recommendedLessons: pickLessons(['0-2', '0-3']),
    };
  }

  const subtasks = report.subtasks || [];
  const passedSmall = subtasks.some(
    (s) => (s.verdict === 'AC' || s.verdict === 'PERF OK') && (s.boundN || 0) <= 5000
  );
  const failedTleSub = subtasks.find((s) => s.verdict === 'TLE');
  const failedRteSub = subtasks.find((s) => s.verdict === 'RTE');
  const failedWaSub = subtasks.find((s) => s.verdict === 'WA');

  if (failedTleSub || verdict === 'TLE') {
    const boundN = failedTleSub?.boundN || report.hack?.boundN || context.maxBoundN || 100_000;
    const diag = buildTleDiagnosis(boundN, context.archetypeId);
    if (passedSmall) {
      diag.headline = `Sub nhỏ đã qua · Sub lớn (${boundN.toLocaleString('en-US')}) bị TLE`;
    }
    return diag;
  }

  if (failedRteSub || verdict === 'RTE') {
    return buildRteDiagnosis(context.archetypeId);
  }

  if (failedWaSub || verdict === 'WA') {
    return buildWaSmallDiagnosis(context.archetypeId, report.hack?.note || '');
  }

  if (verdict === 'AC' || verdict === 'PERF OK') {
    const perfOnlyPts = Number(report.perf_only_score || 0);
    const verifiedPts = Number(report.verified_score || 0);
    const totalPts = Number(report.total_points || 100);
    if (perfOnlyPts > 0) {
      return {
        headline: `Đạt ${verifiedPts}/${totalPts}đ AC xác thực · ${perfOnlyPts}đ Perf-Only`,
        severity: 'info',
        summary:
          'Các subtask có đáp án mẫu/brute đã AC, subtask lớn chạy kịp giới hạn thời gian (Perf-Only chưa có oracle đối chiếu).',
        checklist: [
          'Nếu muốn chắc chắn 100% logic ở mọi test ngẫu nhiên, hãy điền thêm `brute.cpp` ngắn để đối chiếu tự động ở Sub nhỏ.',
          'Kiểm tra lại định dạng `freopen` (nếu nộp Themis) trước khi nộp lên OJ chính thức.',
        ],
        signals: ['unverified_perf'],
        recommendedLessons: pickLessons(['3-14', '0-3']),
      };
    }
    return {
      headline: `Xuất sắc! Toàn bộ ${verifiedPts}/${totalPts}đ đều AC xác thực`,
      severity: 'success',
      summary: 'Lời giải vượt qua tất cả subtask có đối chiếu mẫu/oracle trong giới hạn thời gian.',
      checklist: [
        'Thử bấm "Tạo lại test (xóa cache)" với seed mới để kiểm tra thêm 1 lượt trước khi nộp bài.',
      ],
      signals: [],
      recommendedLessons: pickLessons((context.archetypeId && ARCHETYPE_LESSONS[context.archetypeId]) || ['3-14']),
    };
  }

  return null;
}

/**
 * Mode 2: Quick OJ Verdict Logger (works with NO Local Bridge!).
 */
export function diagnoseFromQuickVerdict(
  quickKey: QuickVerdictKey,
  context: CoachContext = {}
): CoachDiagnosis {
  if (quickKey === 'TLE_LARGE') {
    return buildTleDiagnosis(context.maxBoundN || 100_000, context.archetypeId);
  }
  if (quickKey === 'WA_SMALL') {
    return buildWaSmallDiagnosis(context.archetypeId);
  }
  if (quickKey === 'RTE') {
    return buildRteDiagnosis(context.archetypeId);
  }
  return {
    headline: 'Đã ghi nhận AC trên OJ!',
    severity: 'success',
    summary: 'Tuyệt vời — nhớ ghi chú lại ý tưởng cốt lõi hoặc bẫy vừa né được để tăng phản xạ phòng thi.',
    checklist: ['Đánh dấu hoàn thành bài này để cập nhật tiến độ luyện tập.'],
    signals: [],
    recommendedLessons: pickLessons((context.archetypeId && ARCHETYPE_LESSONS[context.archetypeId]) || ['3-14']),
  };
}

export function loadCoachHistory(storage?: Storage): Record<string, ProblemCoachRecord> {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    if (!store) return {};
    const raw = store.getItem(COACH_HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordCoachOutcome(
  params: {
    problemId: string;
    score: number;
    verdict: string;
    weakSignals: WeakSignalId[];
    source: 'local' | 'quick';
  },
  storage?: Storage
): Record<string, ProblemCoachRecord> {
  const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  const current = loadCoachHistory(store);
  const key = String(params.problemId || 'TASK').trim() || 'TASK';
  const prev = current[key];

  const mergedSignals = Array.from(
    new Set([...(prev?.weakSignals || []), ...params.weakSignals])
  ).slice(-6);

  const next: Record<string, ProblemCoachRecord> = {
    ...current,
    [key]: {
      problemId: key,
      bestScore: Math.max(prev?.bestScore || 0, Math.max(0, Math.round(params.score || 0))),
      lastVerdict: params.verdict,
      weakSignals: params.verdict === 'AC' ? params.weakSignals : mergedSignals,
      timestamp: new Date().toISOString(),
      source: params.source,
    },
  };

  try {
    store?.setItem(COACH_HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

const SIGNAL_META: Record<WeakSignalId, { label: string; lessons: string[] }> = {
  complexity_tle: { label: 'TLE Sub lớn (Độ phức tạp)', lessons: ['1-6', '2-2'] },
  overflow_or_edge_wa: { label: 'WA Sub nhỏ (Tràn số / Biên)', lessons: ['0-2', '3-14'] },
  rte_bounds_stack: { label: 'RTE (Tràn mảng / Stack)', lessons: ['1-1', '1-7'] },
  compile_syntax: { label: 'Lỗi biên dịch C++ (CE)', lessons: ['0-2', '0-3'] },
  unverified_perf: { label: 'Chưa có Brute đối chiếu', lessons: ['3-14'] },
};

export function getWeakSpotSummary(
  history: Record<string, ProblemCoachRecord>
): WeakSpotSummaryItem[] {
  const counts = new Map<WeakSignalId, number>();
  for (const rec of Object.values(history || {})) {
    for (const sig of rec.weakSignals || []) {
      if (sig === 'unverified_perf') continue;
      counts.set(sig, (counts.get(sig) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([signal, count]) => ({
      signal,
      label: SIGNAL_META[signal]?.label || signal,
      count,
      lessons: pickLessons(SIGNAL_META[signal]?.lessons || []),
    }));
}
