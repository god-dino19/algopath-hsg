export type TestPreset =
  | 'array'
  | 'permutation'
  | 'queries'
  | 'matrix'
  | 'string'
  | 'graph'
  | 'tree'
  | 'dsl';

export type StrengthProfile = 'edge' | 'brute' | 'adversarial' | 'max';

export interface GeneratorConfig {
  preset: TestPreset;
  profile: StrengthProfile;
  seed: number;
  // Common dimensions
  t: number;
  includeT: boolean;
  n: number;
  m: number;
  q: number;
  minVal: number;
  maxVal: number;
  // Array options
  sorted: 'none' | 'asc' | 'desc';
  distinct: boolean;
  // Queries options
  queryType: 'range_lr' | 'update_query' | 'point_val';
  // Matrix options
  matrixMode: 'numeric' | 'maze';
  wallPct: number;
  // String options
  alphabet: 'lower' | 'upper' | 'digits' | 'binary' | 'custom';
  customChars: string;
  stringPattern: 'random' | 'palindrome' | 'anti_kmp' | 'periodic';
  // Graph / Tree options
  directed: boolean;
  weighted: boolean;
  minWeight: number;
  maxWeight: number;
  connected: boolean;
  allowMultiEdge: boolean;
  allowSelfLoop: boolean;
  oneIndexed: boolean;
  graphShape: 'random' | 'tree' | 'star' | 'path' | 'dense';
  treeShape: 'random' | 'path' | 'star' | 'binary' | 'skewed';
  // Custom DSL
  dslScript: string;
}

export interface GeneratedTestOutput {
  text: string;
  previewText: string;
  byteSize: number;
  lineCount: number;
  truncated: boolean;
  summary: string;
  seedUsed: number;
}

export interface ProblemHintResult {
  preset: TestPreset;
  bounds: {
    t?: number;
    n?: number;
    m?: number;
    q?: number;
    minVal?: number;
    maxVal?: number;
  };
  detectedSummary: string;
  hints: string[];
}

export interface StressKitBundle {
  genCpp: string;
  bruteCpp: string;
  stressPs1: string;
  stressSh: string;
}

export const MAX_PREVIEW_BYTES = 500_000; // 500 KB UI freeze guard
const MAX_GENERATION_ELEMENTS = 200_000; // Safe upper cap in browser memory

export const DEFAULT_DSL_SCRIPT = `# Custom Format DSL (hỗ trợ biến & lệnh sinh dữ liệu)
T=1
N=8
Q=4
print N Q
arr N 1 50
queries Q 1 N`;

export function createDefaultGeneratorConfig(): GeneratorConfig {
  return {
    preset: 'array',
    profile: 'brute',
    seed: 202605,
    t: 1,
    includeT: false,
    n: 10,
    m: 12,
    q: 5,
    minVal: 1,
    maxVal: 100,
    sorted: 'none',
    distinct: false,
    queryType: 'range_lr',
    matrixMode: 'numeric',
    wallPct: 28,
    alphabet: 'lower',
    customChars: 'abc',
    stringPattern: 'random',
    directed: false,
    weighted: false,
    minWeight: 1,
    maxWeight: 100,
    connected: true,
    allowMultiEdge: false,
    allowSelfLoop: false,
    oneIndexed: true,
    graphShape: 'random',
    treeShape: 'random',
    dslScript: DEFAULT_DSL_SCRIPT,
  };
}

/**
 * Deterministic mulberry32 PRNG.
 */
export function createSeededRng(seedInput: number) {
  let a = (Math.floor(Number(seedInput) || 1) >>> 0) || 1;
  const next = (): number => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (lo: number, hi: number): number => {
    const low = Math.ceil(Math.min(lo, hi));
    const high = Math.floor(Math.max(lo, hi));
    if (low >= high) return low;
    return low + Math.floor(next() * (high - low + 1));
  };

  const pick = <T,>(arr: readonly T[]): T => arr[int(0, arr.length - 1)];

  const shuffle = <T,>(arr: T[]): T[] => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = int(0, i);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  return { next, int, pick, shuffle };
}

function clampInt(val: number, lo: number, hi: number): number {
  if (!Number.isFinite(val)) return lo;
  return Math.max(lo, Math.min(hi, Math.round(val)));
}

function getEffectiveDimensions(cfg: GeneratorConfig) {
  const baseN = clampInt(cfg.n, 1, MAX_GENERATION_ELEMENTS);
  const baseM = clampInt(cfg.m, 0, MAX_GENERATION_ELEMENTS);
  const baseQ = clampInt(cfg.q, 1, MAX_GENERATION_ELEMENTS);
  const baseT = cfg.includeT ? clampInt(cfg.t, 1, 50) : 1;
  const lo = Math.min(cfg.minVal, cfg.maxVal);
  const hi = Math.max(cfg.minVal, cfg.maxVal);

  if (cfg.profile === 'edge') {
    return {
      t: cfg.includeT ? 1 : 1,
      n: cfg.preset === 'matrix' ? 2 : cfg.preset === 'tree' || cfg.preset === 'graph' ? 2 : 1,
      m: cfg.preset === 'matrix' ? 2 : cfg.preset === 'graph' ? 1 : 1,
      q: 1,
      lo,
      hi,
    };
  }

  if (cfg.profile === 'brute') {
    return {
      t: cfg.includeT ? clampInt(baseT, 1, 5) : 1,
      n: clampInt(baseN, 2, cfg.preset === 'matrix' ? 8 : 15),
      m: clampInt(baseM, 1, cfg.preset === 'matrix' ? 8 : 25),
      q: clampInt(baseQ, 1, 10),
      lo: clampInt(lo, -100, 100),
      hi: clampInt(hi, -100, 100),
    };
  }

  if (cfg.profile === 'adversarial') {
    const advN = cfg.preset === 'matrix' ? clampInt(baseN, 4, 25) : clampInt(baseN, 8, 5000);
    return {
      t: cfg.includeT ? clampInt(baseT, 1, 10) : 1,
      n: advN,
      m:
        cfg.preset === 'matrix'
          ? clampInt(baseM, 4, 25)
          : clampInt(Math.max(baseM, advN - 1), 1, 20000),
      q: clampInt(Math.max(baseQ, 10), 1, 5000),
      lo,
      hi,
    };
  }

  // 'max' profile: stress size up to configured bounds (within browser safety cap)
  const maxN =
    cfg.preset === 'matrix'
      ? clampInt(Math.max(baseN, 120), 2, 400)
      : clampInt(Math.max(baseN, 100_000), 1, MAX_GENERATION_ELEMENTS);
  const maxM =
    cfg.preset === 'matrix'
      ? clampInt(Math.max(baseM, 120), 2, 400)
      : clampInt(Math.max(baseM, 100_000), 0, MAX_GENERATION_ELEMENTS);
  const maxQ = clampInt(Math.max(baseQ, 100_000), 1, MAX_GENERATION_ELEMENTS);

  return {
    t: cfg.includeT ? clampInt(baseT, 1, 5) : 1,
    n: maxN,
    m: maxM,
    q: maxQ,
    lo,
    hi,
  };
}

function generateArrayCase(
  cfg: GeneratorConfig,
  dims: ReturnType<typeof getEffectiveDimensions>,
  rng: ReturnType<typeof createSeededRng>
): string {
  const { n, lo, hi } = dims;
  const arr: number[] = [];

  if (cfg.profile === 'edge') {
    arr.push(hi);
  } else if (cfg.profile === 'adversarial') {
    // Mix of extremes, alternating peaks, and duplicate clusters (anti-greedy / anti-quicksort)
    for (let i = 0; i < n; i++) {
      if (cfg.distinct) {
        arr.push(lo + i);
      } else if (i % 3 === 0) {
        arr.push(hi);
      } else if (i % 3 === 1) {
        arr.push(lo);
      } else {
        arr.push(Math.floor((lo + hi) / 2));
      }
    }
  } else if (cfg.distinct && hi - lo + 1 >= n) {
    if (hi - lo + 1 <= n * 4 && hi - lo + 1 <= 250_000) {
      const pool: number[] = [];
      for (let v = lo; v <= hi; v++) pool.push(v);
      rng.shuffle(pool);
      for (let i = 0; i < n; i++) arr.push(pool[i]);
    } else {
      const used = new Set<number>();
      while (arr.length < n) {
        const v = rng.int(lo, hi);
        if (!used.has(v)) {
          used.add(v);
          arr.push(v);
        }
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      arr.push(rng.int(lo, hi));
    }
  }

  if (cfg.sorted === 'asc') {
    arr.sort((a, b) => a - b);
  } else if (cfg.sorted === 'desc') {
    arr.sort((a, b) => b - a);
  }

  return `${n}\n${arr.join(' ')}`;
}

function generatePermutationCase(
  cfg: GeneratorConfig,
  dims: ReturnType<typeof getEffectiveDimensions>,
  rng: ReturnType<typeof createSeededRng>
): string {
  const n = dims.n;
  const arr = Array.from({ length: n }, (_, i) => i + 1);
  if (cfg.profile === 'edge') {
    return `${n}\n${arr.join(' ')}`;
  }
  if (cfg.profile === 'adversarial') {
    // Sawtooth / reversed worst-case for naive monotonic & quicksort pivots
    const saw: number[] = [];
    let l = 1;
    let r = n;
    while (l <= r) {
      saw.push(r--);
      if (l <= r) saw.push(l++);
    }
    return `${n}\n${saw.join(' ')}`;
  }
  rng.shuffle(arr);
  return `${n}\n${arr.join(' ')}`;
}

function generateQueriesCase(
  cfg: GeneratorConfig,
  dims: ReturnType<typeof getEffectiveDimensions>,
  rng: ReturnType<typeof createSeededRng>
): string {
  const { n, q, lo, hi } = dims;
  const arr: number[] = [];
  for (let i = 0; i < n; i++) {
    arr.push(cfg.profile === 'adversarial' ? (i % 2 === 0 ? hi : lo) : rng.int(lo, hi));
  }

  const lines: string[] = [`${n} ${q}`, arr.join(' ')];
  for (let i = 0; i < q; i++) {
    if (cfg.queryType === 'update_query') {
      const kind = cfg.profile === 'adversarial' ? (i % 2 === 0 ? 1 : 2) : rng.int(1, 2);
      if (kind === 1) {
        const pos = cfg.profile === 'adversarial' ? (i % n) + 1 : rng.int(1, n);
        const val = cfg.profile === 'adversarial' ? hi : rng.int(lo, hi);
        lines.push(`1 ${pos} ${val}`);
      } else {
        const l = cfg.profile === 'adversarial' ? 1 : rng.int(1, n);
        const r = cfg.profile === 'adversarial' ? n : rng.int(l, n);
        lines.push(`2 ${l} ${r}`);
      }
    } else if (cfg.queryType === 'point_val') {
      const pos = rng.int(1, n);
      const val = rng.int(lo, hi);
      lines.push(`${pos} ${val}`);
    } else {
      // range_lr
      if (cfg.profile === 'adversarial') {
        const l = i % 3 === 0 ? 1 : rng.int(1, Math.max(1, Math.floor(n / 4)));
        const r = i % 3 === 0 ? n : rng.int(Math.max(l, Math.floor((3 * n) / 4)), n);
        lines.push(`${l} ${r}`);
      } else {
        const a = rng.int(1, n);
        const b = rng.int(1, n);
        lines.push(`${Math.min(a, b)} ${Math.max(a, b)}`);
      }
    }
  }
  return lines.join('\n');
}

function generateMatrixCase(
  cfg: GeneratorConfig,
  dims: ReturnType<typeof getEffectiveDimensions>,
  rng: ReturnType<typeof createSeededRng>
): string {
  const rows = clampInt(dims.n, 1, 400);
  const cols = clampInt(dims.m, 1, 400);
  const lines: string[] = [`${rows} ${cols}`];

  if (cfg.matrixMode === 'maze') {
    const wallChance = clampInt(cfg.wallPct, 0, 80) / 100;
    const grid: string[][] = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => (rng.next() < wallChance ? '#' : '.'))
    );
    if (cfg.profile === 'adversarial' && rows >= 4 && cols >= 4) {
      // Snake corridor maze forcing maximal BFS distance
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (r % 2 === 1) {
            const gapCol = (r >> 1) % 2 === 0 ? cols - 1 : 0;
            grid[r][c] = c === gapCol ? '.' : '#';
          } else {
            grid[r][c] = '.';
          }
        }
      }
    }
    grid[0][0] = 'S';
    grid[rows - 1][cols - 1] = 'E';
    for (const row of grid) lines.push(row.join(''));
    return lines.join('\n');
  }

  for (let r = 0; r < rows; r++) {
    const row: number[] = [];
    for (let c = 0; c < cols; c++) {
      row.push(
        cfg.profile === 'adversarial'
          ? (r + c) % 2 === 0
            ? dims.hi
            : dims.lo
          : rng.int(dims.lo, dims.hi)
      );
    }
    lines.push(row.join(' '));
  }
  return lines.join('\n');
}

function getAlphabetChars(cfg: GeneratorConfig): string {
  if (cfg.alphabet === 'upper') return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (cfg.alphabet === 'digits') return '0123456789';
  if (cfg.alphabet === 'binary') return '01';
  if (cfg.alphabet === 'custom') {
    const clean = cfg.customChars.replace(/\s+/g, '');
    return clean.length > 0 ? clean : 'abc';
  }
  return 'abcdefghijklmnopqrstuvwxyz';
}

function generateStringCase(
  cfg: GeneratorConfig,
  dims: ReturnType<typeof getEffectiveDimensions>,
  rng: ReturnType<typeof createSeededRng>
): string {
  const n = dims.n;
  const alpha = getAlphabetChars(cfg);
  const first = alpha[0];
  const second = alpha[Math.min(1, alpha.length - 1)];

  if (cfg.profile === 'adversarial' || cfg.stringPattern === 'anti_kmp') {
    // Classic Thue-Morse / aaa...ab anti-naive / anti-hash pattern
    if (n <= 2) return first.repeat(n);
    const body = first.repeat(Math.max(1, Math.floor(n / 2) - 1)) + second;
    let out = '';
    while (out.length < n) out += body;
    return `${n}\n${out.slice(0, n)}`;
  }

  if (cfg.stringPattern === 'palindrome') {
    const half = Math.ceil(n / 2);
    const left: string[] = [];
    for (let i = 0; i < half; i++) left.push(alpha[rng.int(0, alpha.length - 1)]);
    const right = left.slice(0, Math.floor(n / 2)).reverse();
    return `${n}\n${left.join('')}${right.join('')}`;
  }

  if (cfg.stringPattern === 'periodic') {
    const periodLen = clampInt(Math.min(5, n), 1, 8);
    let unit = '';
    for (let i = 0; i < periodLen; i++) unit += alpha[rng.int(0, alpha.length - 1)];
    let out = '';
    while (out.length < n) out += unit;
    return `${n}\n${out.slice(0, n)}`;
  }

  const chars: string[] = [];
  for (let i = 0; i < n; i++) {
    chars.push(alpha[rng.int(0, alpha.length - 1)]);
  }
  return `${n}\n${chars.join('')}`;
}

function generateTreeEdges(
  n: number,
  shape: GeneratorConfig['treeShape'],
  rng: ReturnType<typeof createSeededRng>,
  profile: StrengthProfile
): Array<[number, number]> {
  const effectiveShape = profile === 'adversarial' && shape === 'random' ? 'path' : shape;
  const edges: Array<[number, number]> = [];
  if (n <= 1) return edges;

  const perm = Array.from({ length: n }, (_, i) => i + 1);
  if (profile !== 'edge') rng.shuffle(perm);

  for (let i = 1; i < n; i++) {
    let parentIdx = 0;
    if (effectiveShape === 'path') {
      parentIdx = i - 1;
    } else if (effectiveShape === 'star') {
      parentIdx = 0;
    } else if (effectiveShape === 'binary') {
      parentIdx = Math.floor((i - 1) / 2);
    } else if (effectiveShape === 'skewed') {
      parentIdx = Math.max(0, i - rng.int(1, 2));
    } else {
      parentIdx = rng.int(0, i - 1);
    }
    edges.push([perm[parentIdx], perm[i]]);
  }
  return edges;
}

function generateTreeCase(
  cfg: GeneratorConfig,
  dims: ReturnType<typeof getEffectiveDimensions>,
  rng: ReturnType<typeof createSeededRng>
): string {
  const n = Math.max(1, dims.n);
  const offset = cfg.oneIndexed ? 0 : -1;
  const edges = generateTreeEdges(n, cfg.treeShape, rng, cfg.profile);
  const lines: string[] = [`${n}`];
  for (const [u, v] of edges) {
    if (cfg.weighted) {
      const w = rng.int(cfg.minWeight, cfg.maxWeight);
      lines.push(`${u + offset} ${v + offset} ${w}`);
    } else {
      lines.push(`${u + offset} ${v + offset}`);
    }
  }
  return lines.join('\n');
}

function generateGraphCase(
  cfg: GeneratorConfig,
  dims: ReturnType<typeof getEffectiveDimensions>,
  rng: ReturnType<typeof createSeededRng>
): string {
  const n = Math.max(1, dims.n);
  const maxSimpleEdges = cfg.directed ? n * (n - 1) : Math.floor((n * (n - 1)) / 2);
  let targetM = dims.m;
  if (cfg.graphShape === 'tree' || cfg.graphShape === 'path' || cfg.graphShape === 'star') {
    targetM = Math.max(0, n - 1);
  } else if (cfg.graphShape === 'dense') {
    targetM = Math.min(MAX_GENERATION_ELEMENTS, Math.max(n - 1, Math.min(maxSimpleEdges, n * 4)));
  } else if (!cfg.allowMultiEdge) {
    targetM = Math.min(targetM, maxSimpleEdges + (cfg.allowSelfLoop ? n : 0));
  }
  if (cfg.connected && n > 1) {
    targetM = Math.max(targetM, n - 1);
  }

  const edgeSet = new Set<string>();
  const edges: Array<[number, number]> = [];
  const edgeKey = (u: number, v: number) =>
    cfg.directed ? `${u}->${v}` : u < v ? `${u}-${v}` : `${v}-${u}`;

  const addEdge = (u: number, v: number): boolean => {
    if (!cfg.allowSelfLoop && u === v) return false;
    const key = edgeKey(u, v);
    if (!cfg.allowMultiEdge && edgeSet.has(key)) return false;
    edgeSet.add(key);
    edges.push([u, v]);
    return true;
  };

  if (cfg.connected || cfg.graphShape === 'tree' || cfg.graphShape === 'star' || cfg.graphShape === 'path') {
    const treeShape =
      cfg.graphShape === 'star'
        ? 'star'
        : cfg.graphShape === 'path'
          ? 'path'
          : cfg.profile === 'adversarial'
            ? 'path'
            : 'random';
    for (const [u, v] of generateTreeEdges(n, treeShape, rng, cfg.profile)) {
      addEdge(u, v);
    }
  }

  let attempts = 0;
  const maxAttempts = Math.max(200, targetM * 8);
  while (edges.length < targetM && attempts < maxAttempts) {
    attempts += 1;
    const u = rng.int(1, n);
    const v = rng.int(1, n);
    addEdge(u, v);
  }

  const offset = cfg.oneIndexed ? 0 : -1;
  const lines: string[] = [`${n} ${edges.length}`];
  for (const [u, v] of edges) {
    if (cfg.weighted) {
      const w = rng.int(cfg.minWeight, cfg.maxWeight);
      lines.push(`${u + offset} ${v + offset} ${w}`);
    } else {
      lines.push(`${u + offset} ${v + offset}`);
    }
  }
  return lines.join('\n');
}

function generateDslOutput(
  cfg: GeneratorConfig,
  rng: ReturnType<typeof createSeededRng>
): string {
  const vars: Record<string, number> = {
    T: cfg.t,
    N: cfg.n,
    M: cfg.m,
    Q: cfg.q,
    MIN: cfg.minVal,
    MAX: cfg.maxVal,
  };
  const resolveVal = (token: string, fallback = 1): number => {
    if (!token) return fallback;
    const clean = token.replace(/^\$/, '');
    if (clean in vars) return vars[clean];
    const parsed = Number(clean);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const outLines: string[] = [];
  const rawLines = String(cfg.dslScript || DEFAULT_DSL_SCRIPT)
    .replace(/\r\n/g, '\n')
    .split('\n');

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) continue;

    // Assignment: N=10 or N = 10
    const assignMatch = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(-?\d+)$/);
    if (assignMatch) {
      vars[assignMatch[1]] = Number(assignMatch[2]);
      continue;
    }

    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();

    if (cmd === 'print') {
      outLines.push(parts.slice(1).map((p) => String(resolveVal(p, 0))).join(' '));
    } else if (cmd === 'line') {
      outLines.push(
        line
          .slice(4)
          .trim()
          .replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, name) =>
            name in vars ? String(vars[name]) : `$${name}`
          )
      );
    } else if (cmd === 'perm') {
      const n = clampInt(resolveVal(parts[1], vars.N), 1, MAX_GENERATION_ELEMENTS);
      const arr = Array.from({ length: n }, (_, i) => i + 1);
      rng.shuffle(arr);
      outLines.push(arr.join(' '));
    } else if (cmd === 'arr' || cmd === 'distinct') {
      const n = clampInt(resolveVal(parts[1], vars.N), 1, MAX_GENERATION_ELEMENTS);
      const lo = resolveVal(parts[2], vars.MIN);
      const hi = resolveVal(parts[3], vars.MAX);
      const arr: number[] = [];
      if (cmd === 'distinct' && hi - lo + 1 >= n) {
        const used = new Set<number>();
        while (arr.length < n) {
          const v = rng.int(lo, hi);
          if (!used.has(v)) {
            used.add(v);
            arr.push(v);
          }
        }
      } else {
        for (let i = 0; i < n; i++) arr.push(rng.int(lo, hi));
      }
      outLines.push(arr.join(' '));
    } else if (cmd === 'queries') {
      const q = clampInt(resolveVal(parts[1], vars.Q), 1, 50_000);
      const lo = resolveVal(parts[2], 1);
      const hi = resolveVal(parts[3], vars.N);
      for (let i = 0; i < q; i++) {
        const a = rng.int(lo, hi);
        const b = rng.int(lo, hi);
        outLines.push(`${Math.min(a, b)} ${Math.max(a, b)}`);
      }
    } else if (cmd === 'str') {
      const n = clampInt(resolveVal(parts[1], vars.N), 1, MAX_GENERATION_ELEMENTS);
      const kind = (parts[2] || 'lower').toLowerCase();
      const alpha =
        kind === 'binary'
          ? '01'
          : kind === 'digits'
            ? '0123456789'
            : kind === 'upper'
              ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
              : 'abcdefghijklmnopqrstuvwxyz';
      let s = '';
      for (let i = 0; i < n; i++) s += alpha[rng.int(0, alpha.length - 1)];
      outLines.push(s);
    } else if (cmd === 'tree') {
      const n = clampInt(resolveVal(parts[1], vars.N), 1, 50_000);
      const weighted = parts[2] === 'weighted';
      const minW = resolveVal(parts[3], 1);
      const maxW = resolveVal(parts[4], 100);
      for (const [u, v] of generateTreeEdges(n, 'random', rng, cfg.profile)) {
        outLines.push(weighted ? `${u} ${v} ${rng.int(minW, maxW)}` : `${u} ${v}`);
      }
    } else if (cmd === 'matrix') {
      const rows = clampInt(resolveVal(parts[1], vars.N), 1, 200);
      const cols = clampInt(resolveVal(parts[2], vars.M), 1, 200);
      const lo = resolveVal(parts[3], 0);
      const hi = resolveVal(parts[4], 9);
      for (let r = 0; r < rows; r++) {
        const row: number[] = [];
        for (let c = 0; c < cols; c++) row.push(rng.int(lo, hi));
        outLines.push(row.join(' '));
      }
    }
  }

  return outLines.join('\n');
}

/**
 * Generate a single deterministic test case with 500 KB UI freeze guard.
 */
export function generateSingleTest(cfg: GeneratorConfig, seedOverride?: number): GeneratedTestOutput {
  const seedUsed = seedOverride ?? cfg.seed;
  const rng = createSeededRng(seedUsed);
  const dims = getEffectiveDimensions(cfg);

  let text = '';
  if (cfg.preset === 'dsl') {
    text = generateDslOutput(cfg, rng);
  } else {
    const cases: string[] = [];
    for (let tc = 0; tc < dims.t; tc++) {
      if (cfg.preset === 'array') cases.push(generateArrayCase(cfg, dims, rng));
      else if (cfg.preset === 'permutation') cases.push(generatePermutationCase(cfg, dims, rng));
      else if (cfg.preset === 'queries') cases.push(generateQueriesCase(cfg, dims, rng));
      else if (cfg.preset === 'matrix') cases.push(generateMatrixCase(cfg, dims, rng));
      else if (cfg.preset === 'string') cases.push(generateStringCase(cfg, dims, rng));
      else if (cfg.preset === 'tree') cases.push(generateTreeCase(cfg, dims, rng));
      else if (cfg.preset === 'graph') cases.push(generateGraphCase(cfg, dims, rng));
    }
    text = cfg.includeT ? `${dims.t}\n${cases.join('\n')}` : cases.join('\n');
  }

  const byteSize = new TextEncoder().encode(text).length;
  const lineCount = text ? text.split('\n').length : 0;
  const truncated = byteSize > MAX_PREVIEW_BYTES;
  const previewText = truncated
    ? `${text.slice(0, 6000)}\n\n... [Đã ẩn phần còn lại để tránh treo trình duyệt — tổng dung lượng ${(byteSize / 1024).toFixed(1)} KB, bấm Tải .inp để lưu đủ]`
    : text;

  const summary = `${cfg.preset.toUpperCase()} · ${cfg.profile} · seed=${seedUsed} · ${lineCount} dòng · ${(byteSize / 1024).toFixed(1)} KB`;

  return {
    text,
    previewText,
    byteSize,
    lineCount,
    truncated,
    summary,
    seedUsed,
  };
}

/**
 * Generate 1..20 deterministic tests for batch export.
 */
export function generateBatchTests(cfg: GeneratorConfig, count: number): GeneratedTestOutput[] {
  const safeCount = clampInt(count, 1, 20);
  const results: GeneratedTestOutput[] = [];
  for (let i = 0; i < safeCount; i++) {
    results.push(generateSingleTest(cfg, cfg.seed + i));
  }
  return results;
}

function parseSciBound(raw: string): number | null {
  const clean = raw.replace(/\s+/g, '').replace(/\\cdot|\*/g, 'x');
  const sci = clean.match(/^(?:(\d+)x)?10\^\{?(\d+)\}?$/i);
  if (sci) {
    const mult = sci[1] ? Number(sci[1]) : 1;
    const exp = Number(sci[2]);
    if (exp <= 12) return mult * Math.pow(10, exp);
    return 1e9;
  }
  const plain = Number(clean.replace(/[.,_]/g, ''));
  return Number.isFinite(plain) && plain > 0 ? plain : null;
}

/**
 * Auto-Hint Parser: scans statement Markdown & first sample input to detect likely N, M, Q, T, A_i bounds
 * and suggest the closest test generator preset.
 */
export function parseProblemHints(statementMd = '', sampleInput = ''): ProblemHintResult {
  const text = String(statementMd || '');
  const lower = text.toLowerCase();
  const bounds: ProblemHintResult['bounds'] = {};
  const hints: string[] = [];

  const boundRegex =
    /\b([NMQKTnmqkt])\s*(?:\\leq|\\le|<=|≤)\s*((?:\d+\s*(?:\\cdot|\\times|\*|×)\s*)?10\^\{?\d+\}?|\d[\d.,]*)/g;
  for (const match of text.matchAll(boundRegex)) {
    const key = match[1].toUpperCase();
    const val = parseSciBound(match[2]);
    if (!val) continue;
    if (key === 'N' && !bounds.n) {
      bounds.n = Math.min(val, 200_000);
      hints.push(`N ≤ ${val.toLocaleString('en-US')}`);
    } else if (key === 'M' && !bounds.m) {
      bounds.m = Math.min(val, 200_000);
      hints.push(`M ≤ ${val.toLocaleString('en-US')}`);
    } else if (key === 'Q' && !bounds.q) {
      bounds.q = Math.min(val, 200_000);
      hints.push(`Q ≤ ${val.toLocaleString('en-US')}`);
    } else if (key === 'T' && !bounds.t) {
      bounds.t = Math.min(val, 20);
      hints.push(`T ≤ ${val}`);
    }
  }

  const valMatch = text.match(
    /(?:a_i|a_\{i\}|x_i|w_i)\|?\s*(?:\\leq|\\le|<=|≤)\s*((?:\d+\s*(?:\\cdot|\\times|\*|×)\s*)?10\^\{?\d+\}?|\d[\d.,]*)/i
  );
  if (valMatch) {
    const v = parseSciBound(valMatch[1]);
    if (v) {
      bounds.maxVal = Math.min(v, 1_000_000_000);
      bounds.minVal = /-\s*10\^/.test(text) ? -bounds.maxVal : 1;
      hints.push(`|A_i| ≤ ${v.toLocaleString('en-US')}`);
    }
  }

  // Detect preset from Vietnamese CP keywords + sample structure
  let preset: TestPreset = 'array';
  if (/\b(?:cây|tree|n\s*-\s*1\s*cạnh|gốc)\b/i.test(lower)) {
    preset = 'tree';
  } else if (/\b(?:đồ thị|graph|đỉnh|cạnh|đường đi ngắn nhất|liên thông)\b/i.test(lower)) {
    preset = 'graph';
  } else if (/\b(?:ma trận|bảng kích thước|lưới|mê cung|ô vuông|n\s*(?:×|x|\\times)\s*m)\b/i.test(lower)) {
    preset = 'matrix';
  } else if (/\b(?:xâu|chuỗi|ký tự|palindrome|substring|string)\b/i.test(lower)) {
    preset = 'string';
  } else if (/\b(?:hoán vị|permutation)\b/i.test(lower)) {
    preset = 'permutation';
  } else if (/\b(?:truy vấn|query|queries|đoạn\s*\[?l)\b/i.test(lower) || bounds.q) {
    preset = 'queries';
  } else if (sampleInput) {
    const sampleLines = sampleInput.trim().split('\n').filter(Boolean);
    if (sampleLines.length >= 2 && /^[a-zA-Z01#.]+$/.test(sampleLines[1].trim())) {
      preset = sampleLines.length > 3 ? 'matrix' : 'string';
    }
  }

  const presetLabelMap: Record<TestPreset, string> = {
    array: 'Mảng 1D',
    permutation: 'Hoán vị (1..N)',
    queries: 'Truy vấn / Đoạn [L, R]',
    matrix: 'Ma trận / Lưới N×M',
    string: 'Xâu ký tự',
    graph: 'Đồ thị',
    tree: 'Cây',
    dsl: 'Custom DSL',
  };

  const detectedSummary =
    hints.length > 0
      ? `Gợi ý dạng ${presetLabelMap[preset]} (${hints.slice(0, 4).join(', ')})`
      : `Gợi ý dạng ${presetLabelMap[preset]} theo từ khóa đề bài`;

  return { preset, bounds, detectedSummary, hints };
}

/**
 * Generate a ready-to-run C++17 Stress-Test Kit (gen.cpp, brute.cpp, stress.ps1, stress.sh)
 * matched to the active generator preset and bounds.
 */
export function generateStressKit(cfg: GeneratorConfig, problemCode = 'TASK'): StressKitBundle {
  const cleanCode = String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'TASK';
  const safeN = clampInt(cfg.n, 2, 100);
  const safeQ = clampInt(cfg.q, 1, 50);
  const lo = Math.min(cfg.minVal, cfg.maxVal);
  const hi = Math.max(cfg.minVal, cfg.maxVal);

  let genBody = `    int n = rnd(1, ${safeN});
    cout << n << '\\n';
    for (int i = 1; i <= n; ++i) {
        cout << rnd(${lo}, ${hi}) << (i == n ? '\\n' : ' ');
    }`;

  if (cfg.preset === 'permutation') {
    genBody = `    int n = rnd(1, ${safeN});
    vector<int> p(n);
    iota(p.begin(), p.end(), 1);
    shuffle(p.begin(), p.end(), rng);
    cout << n << '\\n';
    for (int i = 0; i < n; ++i) cout << p[i] << (i + 1 == n ? '\\n' : ' ');`;
  } else if (cfg.preset === 'queries') {
    genBody = `    int n = rnd(1, ${safeN}), q = rnd(1, ${safeQ});
    cout << n << ' ' << q << '\\n';
    for (int i = 1; i <= n; ++i) cout << rnd(${lo}, ${hi}) << (i == n ? '\\n' : ' ');
    for (int i = 0; i < q; ++i) {
        int l = rnd(1, n), r = rnd(l, n);
        cout << l << ' ' << r << '\\n';
    }`;
  } else if (cfg.preset === 'tree') {
    genBody = `    int n = rnd(2, ${safeN});
    cout << n << '\\n';
    vector<int> p(n);
    iota(p.begin(), p.end(), 1);
    shuffle(p.begin(), p.end(), rng);
    for (int i = 1; i < n; ++i) {
        int par = rnd(0, i - 1);
        cout << p[par] << ' ' << p[i]${cfg.weighted ? ` << ' ' << rnd(${cfg.minWeight}, ${cfg.maxWeight})` : ''} << '\\n';
    }`;
  } else if (cfg.preset === 'graph') {
    genBody = `    int n = rnd(2, ${safeN});
    int maxE = n * (n - 1) / 2;
    int m = rnd(n - 1, min(maxE, ${Math.max(safeN, cfg.m)}));
    set<pair<int,int>> used;
    vector<pair<int,int>> edges;
    for (int i = 2; i <= n; ++i) {
        int u = rnd(1, i - 1);
        used.insert({u, i});
        edges.push_back({u, i});
    }
    while ((int)edges.size() < m) {
        int u = rnd(1, n), v = rnd(1, n);
        if (u == v) continue;
        if (u > v) swap(u, v);
        if (used.insert({u, v}).second) edges.push_back({u, v});
    }
    cout << n << ' ' << edges.size() << '\\n';
    for (auto [u, v] : edges) cout << u << ' ' << v${cfg.weighted ? ` << ' ' << rnd(${cfg.minWeight}, ${cfg.maxWeight})` : ''} << '\\n';`;
  } else if (cfg.preset === 'string') {
    const alpha = getAlphabetChars(cfg);
    genBody = `    string alpha = "${alpha.replace(/"/g, '')}";
    int n = rnd(1, ${safeN});
    cout << n << '\\n';
    for (int i = 0; i < n; ++i) cout << alpha[rnd(0, (int)alpha.size() - 1)];
    cout << '\\n';`;
  } else if (cfg.preset === 'matrix') {
    const safeR = clampInt(cfg.n, 2, 12);
    const safeC = clampInt(cfg.m, 2, 12);
    genBody = `    int n = rnd(2, ${safeR}), m = rnd(2, ${safeC});
    cout << n << ' ' << m << '\\n';
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < m; ++j) {
            cout << rnd(${lo}, ${hi}) << (j + 1 == m ? '\\n' : ' ');
        }
    }`;
  }

  const safeSeed = Math.max(1, Math.floor(Math.abs(Number(cfg.seed) || 202605)));
  const genCpp = `// Stress-test generator for ${cleanCode} (C++17, mt19937_64)
#include <bits/stdc++.h>
using namespace std;

mt19937_64 rng;

long long rnd(long long l, long long r) {
    if (l > r) swap(l, r);
    return uniform_int_distribution<long long>(l, r)(rng);
}

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    uint64_t seed = (argc > 1) ? stoull(argv[1]) : ${safeSeed}ULL;
    rng.seed(seed);

${genBody}
    return 0;
}
`;

  const bruteCpp = `// Brute-force reference solution for ${cleanCode} (O(N^2) / O(2^N) chắc chắn đúng)
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // TODO: Viết lời giải vét cạn đơn giản, ưu tiên độ chính xác 100%
    // Đọc từ stdin, ghi ra stdout để stress.sh / stress.ps1 tự động so sánh với sol.cpp

    return 0;
}
`;

  const stressPs1 = `# PowerShell Stress-Test Runner for ${cleanCode}
# Đặt sol.cpp, brute.cpp, gen.cpp cùng thư mục rồi chạy: .\\stress.ps1
$ErrorActionPreference = "Stop"
g++ -std=c++17 -O2 -Wall -Wextra gen.cpp -o gen.exe
g++ -std=c++17 -O2 -Wall -Wextra brute.cpp -o brute.exe
g++ -std=c++17 -O2 -Wall -Wextra sol.cpp -o sol.exe

for ($i = 1; $i -le 1000; $i++) {
    .\\gen.exe $i > hack.inp
    Get-Content hack.inp | .\\brute.exe > brute.out
    Get-Content hack.inp | .\\sol.exe > sol.out
    $diff = Compare-Object (Get-Content brute.out) (Get-Content sol.out)
    if ($diff) {
        Write-Host "[WA] Sai tai test #$i! Da luu counterexample vao hack.inp" -ForegroundColor Red
        exit 1
    }
    if ($i % 50 -eq 0) {
        Write-Host "[AC] Da vuot qua $i test ngau nhien..." -ForegroundColor Green
    }
}
Write-Host "[PASS] 1000/1000 test trung khop!" -ForegroundColor Green
`;

  const stressSh = `#!/usr/bin/env bash
# Bash Stress-Test Runner for ${cleanCode} (Linux / macOS)
# Đặt sol.cpp, brute.cpp, gen.cpp cùng thư mục rồi chạy: bash stress.sh
set -e
g++ -std=c++17 -O2 -Wall -Wextra gen.cpp -o gen
g++ -std=c++17 -O2 -Wall -Wextra brute.cpp -o brute
g++ -std=c++17 -O2 -Wall -Wextra sol.cpp -o sol

for ((i=1; i<=1000; i++)); do
    ./gen "$i" > hack.inp
    ./brute < hack.inp > brute.out
    ./sol < hack.inp > sol.out
    if ! diff -w -B brute.out sol.out > /dev/null; then
        echo "[WA] Sai tai test #$i! Da luu counterexample vao hack.inp"
        diff -u brute.out sol.out | head -n 30
        exit 1
    fi
    if (( i % 50 == 0 )); then
        echo "[AC] Da vuot qua $i test ngau nhien..."
    fi
done
echo "[PASS] 1000/1000 test trung khop!"
`;

  return { genCpp, bruteCpp, stressPs1, stressSh };
}
