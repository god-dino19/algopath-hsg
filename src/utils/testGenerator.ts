export type TestPreset =
  | 'array'
  | 'permutation'
  | 'queries'
  | 'matrix'
  | 'string'
  | 'graph'
  | 'tree';

export type StrengthProfile = 'edge' | 'brute' | 'adversarial' | 'max';

export interface GeneratorConfig {
  preset: TestPreset;
  profile: StrengthProfile;
  seed: number;
  t: number;
  includeT: boolean;
  n: number;
  m: number;
  q: number;
  minVal: number;
  maxVal: number;
  sorted: 'none' | 'asc' | 'desc';
  distinct: boolean;
  queryType: 'range_lr' | 'update_query' | 'point_val';
  matrixMode: 'numeric' | 'maze';
  wallPct: number;
  alphabet: 'lower' | 'upper' | 'digits' | 'binary' | 'custom';
  customChars: string;
  stringPattern: 'random' | 'palindrome' | 'anti_kmp' | 'periodic';
  directed: boolean;
  weighted: boolean;
  minWeight: number;
  maxWeight: number;
  connected: boolean;
  oneIndexed: boolean;
  graphShape: 'random' | 'tree' | 'star' | 'path' | 'dense';
  treeShape: 'random' | 'path' | 'star' | 'binary' | 'skewed';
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
}

export function createDefaultGeneratorConfig(): GeneratorConfig {
  return {
    preset: 'array',
    profile: 'adversarial',
    seed: 202605,
    t: 1,
    includeT: false,
    n: 1000,
    m: 1000,
    q: 1000,
    minVal: 1,
    maxVal: 1_000_000,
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
    maxWeight: 1000,
    connected: true,
    oneIndexed: true,
    graphShape: 'random',
    treeShape: 'random',
  };
}

function clampInt(val: number, lo: number, hi: number): number {
  if (!Number.isFinite(val)) return lo;
  return Math.max(lo, Math.min(hi, Math.round(val)));
}

function getAlphabetChars(cfg: GeneratorConfig): string {
  if (cfg.alphabet === 'upper') return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (cfg.alphabet === 'digits') return '0123456789';
  if (cfg.alphabet === 'binary') return '01';
  if (cfg.alphabet === 'custom') {
    const clean = (cfg.customChars || '').replace(/\s+/g, '');
    return clean.length > 0 ? clean : 'abc';
  }
  return 'abcdefghijklmnopqrstuvwxyz';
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
 * and suggest the closest gen.cpp preset.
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

  let preset: TestPreset = 'array';
  if (/\b(?:cây|tree|n\s*-\s*1\s*cạnh|gốc)\b/i.test(lower)) {
    preset = 'tree';
  } else if (/\b(?:đồ thị|graph|đỉnh|cạnh|đường đi ngắn nhất|liên thông)\b/i.test(lower)) {
    preset = 'graph';
  } else if (/\b(?:ma trận|bảng kích thước|lưới|mê cung|ô vuông|n\s*(?:×|x|\\times)\s*m)\b/i.test(lower)) {
    preset = 'matrix';
  } else if (/\b(?:xâu|chuỗi|ký tự|kí tự|palindrome|substring|string)\b/i.test(lower)) {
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
  };

  const detectedSummary =
    hints.length > 0
      ? `Gợi ý dạng ${presetLabelMap[preset]} (${hints.slice(0, 4).join(', ')})`
      : `Gợi ý dạng ${presetLabelMap[preset]} theo từ khóa đề bài`;

  return { preset, bounds, detectedSummary, hints };
}

/**
 * Generates a lightweight C++17 `gen.cpp` template that accepts CLI args:
 *   ./gen <seed> [boundN]
 * Executed locally by `tools/local_judge.py` and cached on disk (zero browser memory bloat).
 */
export function generateStressKit(cfg: GeneratorConfig, problemCode = 'TASK'): StressKitBundle {
  const cleanCode = String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'TASK';
  const defaultN = clampInt(cfg.n, 2, 200_000);
  const lo = Math.min(cfg.minVal, cfg.maxVal);
  const hi = Math.max(cfg.minVal, cfg.maxVal);

  let genBody = `    int n = max(1, boundN);
    cout << n << '\\n';
    for (int i = 1; i <= n; ++i) {
        cout << rnd(${lo}, ${hi}) << (i == n ? '\\n' : ' ');
    }`;

  if (cfg.preset === 'permutation') {
    genBody = `    int n = max(1, boundN);
    vector<int> p(n);
    iota(p.begin(), p.end(), 1);
    shuffle(p.begin(), p.end(), rng);
    cout << n << '\\n';
    for (int i = 0; i < n; ++i) cout << p[i] << (i + 1 == n ? '\\n' : ' ');`;
  } else if (cfg.preset === 'queries') {
    genBody = `    int n = max(1, boundN), q = max(1, boundN);
    cout << n << ' ' << q << '\\n';
    for (int i = 1; i <= n; ++i) cout << rnd(${lo}, ${hi}) << (i == n ? '\\n' : ' ');
    for (int i = 0; i < q; ++i) {
        int l = rnd(1, n), r = rnd(l, n);
        cout << l << ' ' << r << '\\n';
    }`;
  } else if (cfg.preset === 'tree') {
    genBody = `    int n = max(2, boundN);
    cout << n << '\\n';
    vector<int> p(n);
    iota(p.begin(), p.end(), 1);
    shuffle(p.begin(), p.end(), rng);
    for (int i = 1; i < n; ++i) {
        int par = rnd(0, i - 1);
        cout << p[par] << ' ' << p[i]${cfg.weighted ? ` << ' ' << rnd(${cfg.minWeight}, ${cfg.maxWeight})` : ''} << '\\n';
    }`;
  } else if (cfg.preset === 'graph') {
    genBody = `    int n = max(2, boundN);
    long long maxE = 1LL * n * (n - 1) / 2;
    int m = (int)min<long long>(maxE, max<long long>(n - 1, 2LL * n));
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
    const alpha = getAlphabetChars(cfg).replace(/"/g, '');
    genBody = `    string alpha = "${alpha}";
    int n = max(1, boundN);
    cout << n << '\\n';
    for (int i = 0; i < n; ++i) cout << alpha[rnd(0, (int)alpha.size() - 1)];
    cout << '\\n';`;
  } else if (cfg.preset === 'matrix') {
    genBody = `    int n = max(2, min(boundN, 500)), m = n;
    cout << n << ' ' << m << '\\n';
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < m; ++j) {
            cout << rnd(${lo}, ${hi}) << (j + 1 == m ? '\\n' : ' ');
        }
    }`;
  }

  const safeSeed = Math.max(1, Math.floor(Math.abs(Number(cfg.seed) || 202605)));
  const genCpp = `// Local Judge generator for ${cleanCode} (C++17, mt19937_64)
// Usage: ./gen <seed> [boundN]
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
    int boundN = (argc > 2) ? stoi(argv[2]) : ${defaultN};
    rng.seed(seed);
${cfg.includeT ? `    int T = ${clampInt(cfg.t, 1, 20)};\n    cout << T << '\\n';\n    while (T--) {\n${genBody}\n    }` : genBody}
    return 0;
}
`;

  const bruteCpp = `// Brute-force oracle for ${cleanCode} (ưu tiên đúng 100% ở subtask nhỏ)
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // TODO: Viết lời giải vét cạn O(N^2) hoặc O(2^N) đọc stdin, ghi stdout

    return 0;
}
`;

  return { genCpp, bruteCpp };
}
