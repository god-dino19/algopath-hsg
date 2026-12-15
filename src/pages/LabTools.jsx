import { useMemo, useState } from 'react';
import {
  FlaskConical,
  Terminal,
  FileCode2,
  CheckSquare,
  Square,
  Cpu,
  Sparkles,
  Download,
  Gauge,
  Compass,
  Timer,
} from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import {
  ComplexityMemoryEstimator,
  PatternFinder,
  VirtualExamRoom,
} from '../components/LabPracticeTools';

const ALGO_SNIPPETS = [
  {
    id: 'dsu',
    label: 'DSU (Disjoint Set Union)',
    desc: 'Path Compression + Union by Size',
    code: `// --- DSU (Disjoint Set Union) ---
struct DSU {
    vector<int> parent, sz;
    DSU(int n = 0) { init(n); }
    void init(int n) {
        parent.resize(n + 1);
        sz.assign(n + 1, 1);
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int v) {
        return parent[v] == v ? v : parent[v] = find(parent[v]);
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};`,
  },
  {
    id: 'dijkstra',
    label: 'Dijkstra Min-Heap',
    desc: 'Đường đi ngắn nhất O((V + E) log V)',
    code: `// --- Dijkstra Min-Heap ---
vector<long long> dijkstra(int n, int start, const vector<vector<pair<int, int>>>& adj) {
    const long long DIJ_INF = 1e18;
    vector<long long> dist(n + 1, DIJ_INF);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;
    dist[start] = 0;
    pq.push({0, start});
    while (!pq.empty()) {
        auto top = pq.top(); pq.pop();
        long long d = top.first;
        int u = top.second;
        if (d > dist[u]) continue;
        for (const auto& edge : adj[u]) {
            int v = edge.first, w = edge.second;
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
  },
  {
    id: 'bit',
    label: 'Fenwick Tree (BIT)',
    desc: 'Cập nhật điểm & tổng tiền tố O(log N)',
    code: `// --- Fenwick Tree (Binary Indexed Tree) ---
struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n = 0) : n(n), bit(n + 1, 0) {}
    void add(int idx, long long delta) {
        for (; idx <= n; idx += idx & -idx) bit[idx] += delta;
    }
    long long sum(int idx) const {
        long long res = 0;
        for (; idx > 0; idx -= idx & -idx) res += bit[idx];
        return res;
    }
    long long rangeSum(int l, int r) const {
        return sum(r) - sum(l - 1);
    }
};`,
  },
  {
    id: 'segtree',
    label: 'Segment Tree',
    desc: 'Build, cập nhật điểm & truy vấn đoạn',
    code: `// --- Segment Tree (Tổng đoạn) ---
struct SegTree {
    int n;
    vector<long long> st;
    SegTree(int n = 0) : n(n), st(4 * n + 5, 0) {}
    void build(int id, int l, int r, const vector<long long>& a) {
        if (l == r) { st[id] = a[l]; return; }
        int mid = (l + r) >> 1;
        build(id << 1, l, mid, a);
        build(id << 1 | 1, mid + 1, r, a);
        st[id] = st[id << 1] + st[id << 1 | 1];
    }
    void update(int id, int l, int r, int pos, long long val) {
        if (l == r) { st[id] = val; return; }
        int mid = (l + r) >> 1;
        if (pos <= mid) update(id << 1, l, mid, pos, val);
        else update(id << 1 | 1, mid + 1, r, pos, val);
        st[id] = st[id << 1] + st[id << 1 | 1];
    }
    long long query(int id, int l, int r, int u, int v) const {
        if (v < l || r < u) return 0;
        if (u <= l && r <= v) return st[id];
        int mid = (l + r) >> 1;
        return query(id << 1, l, mid, u, v) + query(id << 1 | 1, mid + 1, r, u, v);
    }
};`,
  },
  {
    id: 'comb',
    label: 'Lũy thừa nhị phân + nCr',
    desc: 'binpow & tổ hợp chập K modulo 1e9+7',
    code: `// --- Lũy thừa nhị phân & Tổ hợp nCr mod P ---
const long long COMB_MOD = 1e9 + 7;
long long binpow(long long a, long long b, long long mod = COMB_MOD) {
    long long res = 1;
    a %= mod;
    while (b > 0) {
        if (b & 1) res = (res * a) % mod;
        a = (a * a) % mod;
        b >>= 1;
    }
    return res;
}
struct Comb {
    vector<long long> fact, invFact;
    Comb(int n = 0) { init(n); }
    void init(int n) {
        fact.assign(n + 1, 1);
        invFact.assign(n + 1, 1);
        for (int i = 1; i <= n; ++i) fact[i] = (fact[i - 1] * i) % COMB_MOD;
        invFact[n] = binpow(fact[n], COMB_MOD - 2);
        for (int i = n - 1; i >= 0; --i) invFact[i] = (invFact[i + 1] * (i + 1)) % COMB_MOD;
    }
    long long nCr(int n, int r) const {
        if (r < 0 || r > n) return 0;
        return fact[n] * invFact[r] % COMB_MOD * invFact[n - r] % COMB_MOD;
    }
};`,
  },
];

function sanitizeIdent(raw, fallback) {
  const cleaned = (raw || '').trim().replace(/[^A-Za-z0-9_-]/g, '');
  return cleaned || fallback;
}

function downloadCppFile(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function LabTools() {
  const [activeTool, setActiveTool] = useState('checker');

  // --- Tab 1: Stress Testing (gen.cpp + checker.cpp) ---
  const [stressTab, setStressTab] = useState('gen'); // 'gen' | 'checker'
  const [checkerName, setCheckerName] = useState('TEST');
  const [numTests, setNumTests] = useState(100);
  const [timeLimitMs, setTimeLimitMs] = useState(1000);
  const [osType, setOsType] = useState('windows');

  const [genArray, setGenArray] = useState(true);
  const [arrN, setArrN] = useState(10);
  const [arrL, setArrL] = useState(-10);
  const [arrR, setArrR] = useState(10);
  const [arrPreset, setArrPreset] = useState('random'); // random | inc | dec | equal | alt

  const [genPerm, setGenPerm] = useState(false);
  const [genTree, setGenTree] = useState(false);
  const [treeType, setTreeType] = useState('0'); // '0'=random | '1'=line | '2'=star
  const [genGraph, setGenGraph] = useState(false);
  const [genString, setGenString] = useState(false);
  const [strAlphabet, setStrAlphabet] = useState('ab'); // ab | az
  const [genQueries, setGenQueries] = useState(false);
  const [queryCount, setQueryCount] = useState(5);
  const [genMatrix, setGenMatrix] = useState(false);

  // --- Tab 2: Themis C++ Template ---
  const [tplName, setTplName] = useState('BAI1');
  const [useFastIO, setUseFastIO] = useState(true);
  const [useMultiTest, setUseMultiTest] = useState(false);
  const [useConstants, setUseConstants] = useState(true);
  const [selectedSnippets, setSelectedSnippets] = useState([]);

  const toggleSnippet = (id) => {
    setSelectedSnippets((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const genCode = useMemo(() => {
    const name = sanitizeIdent(checkerName, 'TEST');
    const nVal = Math.max(1, Number(arrN) || 10);
    const qVal = Math.max(1, Number(queryCount) || 5);
    const lVal = Number.isFinite(Number(arrL)) ? Number(arrL) : -10;
    const rVal = Number.isFinite(Number(arrR)) ? Number(arrR) : 10;
    const minVal = Math.min(lVal, rVal);
    const maxVal = Math.max(lVal, rVal);

    const calls = [];
    if (genArray) {
      const presetCode =
        arrPreset === 'inc'
          ? 'sort(all(a)); // Preset: Mảng tăng dần'
          : arrPreset === 'dec'
          ? 'sort(a.rbegin(), a.rend()); // Preset: Mảng giảm dần'
          : arrPreset === 'equal'
          ? `fill(all(a), Rand(${minVal}, ${maxVal})); // Preset: Toàn số bằng nhau`
          : arrPreset === 'alt'
          ? `for (int i = 0; i < sz(a); ++i) a[i] = (i & 1 ? -1 : 1) * Rand(1, max(1LL, abs(${maxVal}LL))); // Preset: Xen kẽ âm dương`
          : '// Preset: Ngẫu nhiên phân phối đều';
      calls.push(`    // 1. Sinh mảng N phần tử trong [${minVal}, ${maxVal}]
    int n = Rand(1, ${nVal});
    vector<ll> a = genArray(n, ${minVal}, ${maxVal});
    ${presetCode}
    cout << n << '\\n';
    for (int i = 0; i < n; ++i) cout << a[i] << (i + 1 == n ? '\\n' : ' ');`);
    }
    if (genPerm) {
      calls.push(`    // 2. Sinh hoán vị ngẫu nhiên 1..N
    int nPerm = Rand(1, ${nVal});
    vector<int> perm = genPermutation(nPerm);
    cout << nPerm << '\\n';
    for (int i = 0; i < nPerm; ++i) cout << perm[i] << (i + 1 == nPerm ? '\\n' : ' ');`);
    }
    if (genTree) {
      calls.push(`    // 3. Sinh cây N đỉnh (type: 0=Ngẫu nhiên, 1=Đường thẳng sâu, 2=Hình sao)
    int nTree = Rand(2, ${Math.max(2, nVal)});
    vector<pair<int, int>> treeEdges = genTree(nTree, ${treeType});
    cout << nTree << '\\n';
    for (auto [u, v] : treeEdges) cout << u << ' ' << v << '\\n';`);
    }
    if (genGraph) {
      calls.push(`    // 4. Sinh đồ thị vô hướng liên thông N đỉnh M cạnh
    int nG = Rand(2, ${Math.max(2, nVal)});
    ll maxEdges = 1LL * nG * (nG - 1) / 2;
    int mG = Rand(nG - 1, (int)min(maxEdges, 2LL * nG));
    vector<pair<int, int>> graphEdges = genConnectedGraph(nG, mG);
    cout << nG << ' ' << mG << '\\n';
    for (auto [u, v] : graphEdges) cout << u << ' ' << v << '\\n';`);
    }
    if (genString) {
      const hiChar = strAlphabet === 'ab' ? "'b'" : "'z'";
      calls.push(`    // 5. Sinh xâu ký tự độ dài N trên bảng chữ cái ['a', ${hiChar}]
    int len = Rand(1, ${nVal});
    string s = genString(len, 'a', ${hiChar});
    cout << s << '\\n';`);
    }
    if (genQueries) {
      calls.push(`    // 6. Sinh Q truy vấn đoạn [L, R] thỏa mãn 1 <= L <= R <= N
    int nBound = ${genArray ? 'n' : nVal};
    int q = Rand(1, ${qVal});
    vector<pair<int, int>> queries = genQueries(q, nBound);
    cout << q << '\\n';
    for (auto [l, r] : queries) cout << l << ' ' << r << '\\n';`);
    }
    if (genMatrix) {
      calls.push(`    // 7. Sinh ma trận R x C
    int rows = Rand(1, ${Math.min(10, nVal)}), cols = Rand(1, ${Math.min(10, nVal)});
    cout << rows << ' ' << cols << '\\n';
    for (int i = 1; i <= rows; ++i)
        for (int j = 1; j <= cols; ++j)
            cout << Rand(${minVal}, ${maxVal}) << (j == cols ? '\\n' : ' ');`);
    }
    if (calls.length === 0) {
      calls.push(`    cout << Rand(1, 100) << '\\n';`);
    }

    return `#include <bits/stdc++.h>
using namespace std;

using ll = long long;
using ull = unsigned long long;
using ld = long double;

#define all(x) (x).begin(), (x).end()
#define sz(x) (int)(x).size()

const string TASK = "${name}";

// Bộ sinh số ngẫu nhiên 64-bit chuẩn thi đấu
mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());

ll Rand(ll L, ll R) {
    assert(L <= R);
    return uniform_int_distribution<ll>(L, R)(rng);
}

// Sinh mảng N phần tử trong [L, R]
vector<ll> genArray(int n, ll L, ll R) {
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) a[i] = Rand(L, R);
    return a;
}

// Sinh hoán vị ngẫu nhiên 1..N bằng iota + shuffle
vector<int> genPermutation(int n) {
    vector<int> p(n);
    iota(all(p), 1);
    shuffle(all(p), rng);
    return p;
}

// Sinh xâu độ dài N có ký tự trong [l, r]
string genString(int n, char l = 'a', char r = 'z') {
    string s(n, l);
    for (int i = 0; i < n; ++i) s[i] = char(Rand(l, r));
    return s;
}

// Sinh cây N đỉnh đánh lại nhãn ngẫu nhiên
// type = 0: ngẫu nhiên | type = 1: đường thẳng sâu (ép stack/LCA) | type = 2: hình sao
vector<pair<int, int>> genTree(int n, int type = 0) {
    vector<int> perm = genPermutation(n);
    vector<pair<int, int>> edges;
    for (int i = 2; i <= n; ++i) {
        int p = (type == 1) ? (i - 1) : (type == 2 ? 1 : Rand(1, i - 1));
        int u = perm[p - 1], v = perm[i - 1];
        if (Rand(0, 1)) swap(u, v);
        edges.push_back({u, v});
    }
    shuffle(all(edges), rng);
    return edges;
}

// Sinh đồ thị vô hướng liên thông N đỉnh M cạnh (chống khuyên và đa cạnh)
vector<pair<int, int>> genConnectedGraph(int n, int m) {
    set<pair<int, int>> used;
    vector<pair<int, int>> edges;
    for (auto [u, v] : genTree(n, 0)) {
        used.insert({min(u, v), max(u, v)});
        edges.push_back({u, v});
    }
    while (sz(edges) < m) {
        int u = Rand(1, n), v = Rand(1, n);
        if (u == v) continue;
        pair<int, int> e = {min(u, v), max(u, v)};
        if (used.insert(e).second) {
            edges.push_back(Rand(0, 1) ? make_pair(u, v) : make_pair(v, u));
        }
    }
    shuffle(all(edges), rng);
    return edges;
}

// Sinh Q truy vấn đoạn [L, R] thỏa mãn 1 <= L <= R <= N
vector<pair<int, int>> genQueries(int q, int n) {
    vector<pair<int, int>> qs;
    qs.reserve(q);
    for (int i = 0; i < q; ++i) {
        int l = Rand(1, n), r = Rand(1, n);
        if (l > r) swap(l, r);
        qs.push_back({l, r});
    }
    return qs;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    freopen((TASK + ".INP").c_str(), "w", stdout);

${calls.join('\n\n')}
    return 0;
}`;
  }, [
    checkerName,
    genArray,
    arrN,
    arrL,
    arrR,
    arrPreset,
    genPerm,
    genTree,
    treeType,
    genGraph,
    genString,
    strAlphabet,
    genQueries,
    queryCount,
    genMatrix,
  ]);

  const checkerCode = useMemo(() => {
    const name = sanitizeIdent(checkerName, 'TEST');
    const tests = Math.max(1, Number(numTests) || 100);
    const tlSec = (Math.max(50, Number(timeLimitMs) || 1000) / 1000).toFixed(2);
    const isWin = osType === 'windows';

    const genExec = isWin ? 'gen.exe' : './gen';
    const solExec = isWin ? 'sol.exe' : './sol';
    const bruteExec = isWin ? 'brute.exe' : './brute';
    const diffCmd = isWin
      ? `fc /w ${name}.OUT ${name}.ANS > nul`
      : `diff -w ${name}.OUT ${name}.ANS > /dev/null`;

    return `#include <bits/stdc++.h>
using namespace std;

// QUY ƯỚC STRESS TEST:
// - sol.cpp   : const string TASK = "${name}"; -> đọc ${name}.INP, ghi ${name}.OUT
// - brute.cpp : đọc ${name}.INP, ghi ${name}.ANS

const string TASK = "${name}";
const int NUM_TESTS = ${tests};
const double TIME_LIMIT = ${tlSec};

bool compileFile(const string& src, const string& out) {
    string cmd = "g++ -O2 -std=c++17 " + src + " -o " + out;
    if (system(cmd.c_str()) != 0) {
        cerr << "[COMPILE ERROR] Khong the bien dich " << src << '\\n';
        return false;
    }
    return true;
}

int main() {
    // 1. Tự động biên dịch gen.cpp, sol.cpp (tối ưu) và brute.cpp (trâu)
    if (!compileFile("gen.cpp", "${isWin ? 'gen.exe' : 'gen'}")) return 1;
    if (!compileFile("sol.cpp", "${isWin ? 'sol.exe' : 'sol'}")) return 1;
    if (!compileFile("brute.cpp", "${isWin ? 'brute.exe' : 'brute'}")) return 1;

    cout << "Bien dich thanh cong! Bat dau chay " << NUM_TESTS << " tests...\\n";

    for (int iTest = 1; iTest <= NUM_TESTS; ++iTest) {
        // 2. Sinh dữ liệu đầu vào ra ${name}.INP
        if (system("${genExec}") != 0) {
            cout << "Test " << iTest << ": [GEN ERROR]\\n";
            return 1;
        }

        // 3. Chạy sol và đo thời gian thực tế bằng chrono::high_resolution_clock
        auto tStart = chrono::high_resolution_clock::now();
        int solExit = system("${solExec}");
        auto tEnd = chrono::high_resolution_clock::now();
        double elapsedSec = chrono::duration<double>(tEnd - tStart).count();

        if (solExit != 0) {
            cout << "Test " << iTest << ": [RTE] (Exit code = " << solExit
                 << ") - Giu nguyen " << TASK << ".INP de debug!\\n";
            return 0;
        }
        if (elapsedSec > TIME_LIMIT) {
            cout << "Test " << iTest << ": [TLE] (" << fixed << setprecision(3)
                 << elapsedSec << " s > " << TIME_LIMIT
                 << " s) - Giu nguyen " << TASK << ".INP de debug!\\n";
            return 0;
        }

        // 4. Chạy brute tạo đáp án chuẩn ${name}.ANS
        if (system("${bruteExec}") != 0) {
            cout << "Test " << iTest << ": [BRUTE RTE]\\n";
            return 1;
        }

        // 5. Đối chiếu ${name}.OUT và ${name}.ANS (bỏ qua khoảng trắng thừa)
        if (system("${diffCmd}") != 0) {
            cout << "Test " << iTest << ": [WA] (" << fixed << setprecision(3)
                 << elapsedSec << " s) - Xem file " << TASK << ".INP de debug!\\n";
            return 0;
        }

        cout << "Test " << iTest << ": [AC] (" << fixed << setprecision(3)
             << elapsedSec << " s)\\n";
    }

    cout << "=> PASSED ALL " << NUM_TESTS << " TESTS!\\n";
    return 0;
}`;
  }, [checkerName, numTests, timeLimitMs, osType]);

  const templateCode = useMemo(() => {
    const cleanName = sanitizeIdent(tplName, 'TENBAI');
    const lines = [
      '#include <bits/stdc++.h>',
      'using namespace std;',
      '',
      'using ll = long long;',
      'using ull = unsigned long long;',
      'using ld = long double;',
      '',
      '#define all(x) (x).begin(), (x).end()',
      '#define sz(x) (int)(x).size()',
      '',
    ];

    if (useConstants) {
      lines.push(`const string TASK = "${cleanName}";`);
      lines.push('const int MAXN = 2e5 + 5;');
      lines.push('const ll MOD = 1e9 + 7;');
      lines.push('const ll INF = 1e18;');
      lines.push('');
    } else {
      lines.push(`const string TASK = "${cleanName}";`);
      lines.push('');
    }

    const activeSnippets = ALGO_SNIPPETS.filter((s) =>
      selectedSnippets.includes(s.id)
    );
    for (const snip of activeSnippets) {
      lines.push(snip.code);
      lines.push('');
    }

    lines.push('void solve() {');
    lines.push('    // Logic bài toán');
    lines.push('}');
    lines.push('');
    lines.push('int main() {');

    if (useFastIO) {
      lines.push('    ios_base::sync_with_stdio(false);');
      lines.push('    cin.tie(NULL);');
    }

    lines.push('');
    lines.push('    freopen((TASK + ".INP").c_str(), "r", stdin);');
    lines.push('    freopen((TASK + ".OUT").c_str(), "w", stdout);');

    lines.push('');
    lines.push('    int t = 1;');
    if (useMultiTest) {
      lines.push('    cin >> t;');
    } else {
      lines.push('    // cin >> t;');
    }
    lines.push('    while (t--) {');
    lines.push('        solve();');
    lines.push('    }');
    lines.push('    return 0;');
    lines.push('}');
    return lines.join('\n');
  }, [tplName, useFastIO, useMultiTest, useConstants, selectedSnippets]);

  return (
    <div className="space-y-6 pb-10">
      {/* Header Phòng Lab */}
      <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Phòng Lab Sinh Test &amp; Template C++
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Công cụ thực chiến phòng thi Themis: kiến trúc 2 file tách biệt{' '}
                <code className="font-mono text-xs bg-slate-100 dark:bg-[#1B263B] px-1.5 py-0.5 rounded">
                  gen.cpp
                </code>{' '}
                +{' '}
                <code className="font-mono text-xs bg-slate-100 dark:bg-[#1B263B] px-1.5 py-0.5 rounded">
                  checker.cpp
                </code>{' '}
                (Stress Testing) và khuôn mẫu C++17 chuẩn sạch lỗi.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-amber-50 dark:bg-[#D97706]/15 border border-amber-300 dark:border-[#D97706]/40 text-amber-800 dark:text-[#FCD34D] px-3 py-1 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            C++14 Themis Ready
          </span>
        </div>

        {/* 5 Tab chính */}
        <div
          role="tablist"
          aria-label="Chọn công cụ Phòng Lab"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-[#1B263B] border border-slate-200 dark:border-white/[0.08]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'checker'}
            onClick={() => setActiveTool('checker')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'checker'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <Terminal className="w-4 h-4 shrink-0" />
            <span>Stress Testing</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'template'}
            onClick={() => setActiveTool('template')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'template'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <FileCode2 className="w-4 h-4 shrink-0" />
            <span>Template Themis</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'estimator'}
            onClick={() => setActiveTool('estimator')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'estimator'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <Gauge className="w-4 h-4 shrink-0" />
            <span>Ước lượng N & RAM</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'patterns'}
            onClick={() => setActiveTool('patterns')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'patterns'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>Nhận dạng mẫu</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'exam'}
            onClick={() => setActiveTool('exam')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'exam'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <Timer className="w-4 h-4 shrink-0" />
            <span>Phòng thi ảo</span>
          </button>
        </div>
      </section>

      {/* TAB 1: STRESS TESTING CHECKER.CPP */}
      {activeTool === 'checker' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Cấu hình */}
          <section className="lg:col-span-5 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              Cấu hình sinh test tự động
            </h2>

            {/* Tên bài + Số test + Time Limit */}
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Tên bài (.INP/OUT)
                </label>
                <input
                  type="text"
                  value={checkerName}
                  onChange={(e) => setCheckerName(e.target.value)}
                  placeholder="TEST"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] focus:bg-white dark:bg-[#131C2E] px-2.5 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Số test
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={numTests}
                  onChange={(e) => setNumTests(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] focus:bg-white dark:bg-[#131C2E] px-2.5 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  TL (ms)
                </label>
                <input
                  type="number"
                  min={50}
                  max={10000}
                  step={50}
                  value={timeLimitMs}
                  onChange={(e) => setTimeLimitMs(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] focus:bg-white dark:bg-[#131C2E] px-2.5 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            {/* Hệ điều hành */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                Hệ điều hành (Lệnh so sánh file)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOsType('windows')}
                  className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                    osType === 'windows'
                      ? 'bg-slate-900 text-slate-900 dark:text-white border-slate-900'
                      : 'bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:bg-white dark:bg-[#131C2E]'
                  }`}
                >
                  Windows (fc /w)
                </button>
                <button
                  type="button"
                  onClick={() => setOsType('linux')}
                  className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                    osType === 'linux'
                      ? 'bg-slate-900 text-slate-900 dark:text-white border-slate-900'
                      : 'bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:bg-white dark:bg-[#131C2E]'
                  }`}
                >
                  Linux / macOS (diff -w)
                </button>
              </div>
            </div>

            {/* Loại dữ liệu cần sinh */}
            <div className="space-y-2.5 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Chọn mẫu dữ liệu cần sinh
              </div>

              {/* 1. Mảng số nguyên */}
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genArray}
                    onChange={(e) => setGenArray(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Mảng số nguyên (N phần tử trong [L, R])
                  </span>
                </label>
                {genArray && (
                  <div className="space-y-2 pl-6">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">N tối đa</span>
                        <input
                          type="number"
                          value={arrN}
                          onChange={(e) => setArrN(e.target.value)}
                          className="mt-0.5 w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Giá trị L</span>
                        <input
                          type="number"
                          value={arrL}
                          onChange={(e) => setArrL(e.target.value)}
                          className="mt-0.5 w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Giá trị R</span>
                        <input
                          type="number"
                          value={arrR}
                          onChange={(e) => setArrR(e.target.value)}
                          className="mt-0.5 w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                        />
                      </div>
                    </div>
                    <select
                      value={arrPreset}
                      onChange={(e) => setArrPreset(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <option value="random">Preset: Ngẫu nhiên phân phối đều</option>
                      <option value="inc">Preset: Mảng tăng dần (test biên)</option>
                      <option value="dec">Preset: Mảng giảm dần (test biên)</option>
                      <option value="equal">Preset: Toàn số bằng nhau</option>
                      <option value="alt">Preset: Xen kẽ âm dương</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 2. Hoán vị */}
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer hover:bg-white dark:bg-[#131C2E] transition">
                <input
                  type="checkbox"
                  checked={genPerm}
                  onChange={(e) => setGenPerm(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Hoán vị ngẫu nhiên 1..N (<code className="font-mono text-xs">iota + shuffle</code>)
                </span>
              </label>

              {/* 3. Cây N đỉnh */}
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genTree}
                    onChange={(e) => setGenTree(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Cây N đỉnh</span>
                </label>
                {genTree && (
                  <div className="pl-6">
                    <select
                      value={treeType}
                      onChange={(e) => setTreeType(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <option value="0">0 = Cây ngẫu nhiên (đánh lại nhãn)</option>
                      <option value="1">1 = Cây đường thẳng sâu (ép stack/LCA)</option>
                      <option value="2">2 = Cây hình sao (ép độ bậc đỉnh)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 4. Đồ thị liên thông */}
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer hover:bg-white dark:bg-[#131C2E] transition">
                <input
                  type="checkbox"
                  checked={genGraph}
                  onChange={(e) => setGenGraph(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Đồ thị vô hướng liên thông N đỉnh M cạnh (dùng <code className="font-mono text-xs">set</code>)
                </span>
              </label>

              {/* 5. Xâu ký tự */}
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genString}
                    onChange={(e) => setGenString(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Xâu ký tự</span>
                </label>
                {genString && (
                  <div className="pl-6">
                    <select
                      value={strAlphabet}
                      onChange={(e) => setStrAlphabet(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <option value="ab">Bảng chữ cái &apos;a&apos;..&apos;b&apos; (dễ lộ test biên)</option>
                      <option value="az">Bảng chữ cái &apos;a&apos;..&apos;z&apos; (đầy đủ 26 ký tự)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 6. Truy vấn đoạn [L, R] */}
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genQueries}
                    onChange={(e) => setGenQueries(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Q truy vấn đoạn <code className="font-mono text-xs">[L, R]</code>
                  </span>
                </label>
                {genQueries && (
                  <div className="pl-6">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Số truy vấn Q tối đa</span>
                    <input
                      type="number"
                      min={1}
                      value={queryCount}
                      onChange={(e) => setQueryCount(e.target.value)}
                      className="mt-0.5 w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                    />
                  </div>
                )}
              </div>

              {/* 7. Ma trận */}
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer hover:bg-white dark:bg-[#131C2E] transition">
                <input
                  type="checkbox"
                  checked={genMatrix}
                  onChange={(e) => setGenMatrix(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Ma trận N × M</span>
              </label>
            </div>
          </section>

          {/* Cột phải: 2 Tab gen.cpp và checker.cpp */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#131C2E] rounded-2xl border-2 border-slate-300 dark:border-white/[0.14] p-2 shadow-[3px_3px_0px_0px_#1E293B]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStressTab('gen')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                    stressTab === 'gen'
                      ? 'bg-[#2563EB] text-white '
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-[#1B263B]'
                  }`}
                >
                  Tab 1: gen.cpp (Sinh test)
                </button>
                <button
                  type="button"
                  onClick={() => setStressTab('checker')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                    stressTab === 'checker'
                      ? 'bg-[#2563EB] text-white '
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-[#1B263B]'
                  }`}
                >
                  Tab 2: checker.cpp (Chấm tự động)
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  downloadCppFile(
                    stressTab === 'gen' ? 'gen.cpp' : 'checker.cpp',
                    stressTab === 'gen' ? genCode : checkerCode
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] hover:bg-slate-900 hover:text-slate-900 dark:text-white hover:border-slate-900 px-3 py-2 text-xs font-extrabold text-slate-700 dark:text-slate-200 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải {stressTab === 'gen' ? 'gen.cpp' : 'checker.cpp'}</span>
              </button>
            </div>

            {stressTab === 'gen' ? (
              <CodeBlock
                title={`gen.cpp — Thư viện sinh test (${sanitizeIdent(checkerName, 'TEST')}.INP)`}
                language="cpp"
                code={genCode}
              />
            ) : (
              <CodeBlock
                title={`checker.cpp — Biên dịch & Chấm tự động (${sanitizeIdent(checkerName, 'TEST')})`}
                language="cpp"
                code={checkerCode}
              />
            )}
          </div>
        </div>
      ) : activeTool === 'template' ? (
        /* TAB 2: THEMIS C++ TEMPLATE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Cấu hình Template */}
          <section className="lg:col-span-5 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              Tùy chỉnh Template C++ phòng thi
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Tên bài Themis (để trống nếu nộp Online Judge)
              </label>
              <input
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="VD: BAI1"
                className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] focus:bg-white dark:bg-[#131C2E] px-3 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            {/* Các tùy chọn cơ bản */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Tùy chọn khung chương trình
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer hover:bg-white dark:bg-[#131C2E] transition">
                <input
                  type="checkbox"
                  checked={useFastIO}
                  onChange={(e) => setUseFastIO(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Bật Fast I/O (<code className="font-mono text-xs">sync_with_stdio(false)</code>)
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer hover:bg-white dark:bg-[#131C2E] transition">
                <input
                  type="checkbox"
                  checked={useMultiTest}
                  onChange={(e) => setUseMultiTest(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Vòng lặp Multi-test (<code className="font-mono text-xs">while (T--)</code>)
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer hover:bg-white dark:bg-[#131C2E] transition">
                <input
                  type="checkbox"
                  checked={useConstants}
                  onChange={(e) => setUseConstants(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Hằng số chuẩn (<code className="font-mono text-xs">MOD = 1e9+7, INF = 1e18</code>)
                </span>
              </label>
            </div>

            {/* Chèn nhanh 5 mẫu thuật toán lõi */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Chèn nhanh khuôn mẫu thuật toán (5 mẫu lõi)
                </span>
                <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-blue-400">
                  {selectedSnippets.length}/5
                </span>
              </div>

              <div className="space-y-2">
                {ALGO_SNIPPETS.map((snip) => {
                  const active = selectedSnippets.includes(snip.id);
                  return (
                    <button
                      key={snip.id}
                      type="button"
                      onClick={() => toggleSnippet(snip.id)}
                      className={`w-full flex items-start gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-500/15 border-[#2563EB] text-slate-900 dark:text-white'
                          : 'bg-slate-50/80 dark:bg-[#0B1120]/70 border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-white dark:bg-[#131C2E]'
                      }`}
                    >
                      {active ? (
                        <CheckSquare className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold leading-snug">{snip.label}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{snip.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Cột phải: Code kết quả */}
          <div className="lg:col-span-7">
            <CodeBlock
              title={`${sanitizeIdent(tplName, 'solution')}.cpp — Template phòng thi Themis`}
              language="cpp"
              code={templateCode}
            />
          </div>
        </div>
      ) : activeTool === 'estimator' ? (
        <ComplexityMemoryEstimator />
      ) : activeTool === 'patterns' ? (
        <PatternFinder />
      ) : (
        <VirtualExamRoom />
      )}
    </div>
  );
}

export default LabTools;
