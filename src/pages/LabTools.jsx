import { useMemo, useState } from 'react';
import {
  FlaskConical,
  Terminal,
  FileCode2,
  CheckSquare,
  Square,
  Cpu,
  Sparkles,
} from 'lucide-react';
import CodeBlock from '../components/CodeBlock';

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

export function LabTools() {
  const [activeTool, setActiveTool] = useState('checker');

  // --- Tab 1: Stress Testing checker.cpp ---
  const [checkerName, setCheckerName] = useState('TEST');
  const [numTests, setNumTests] = useState(100);
  const [osType, setOsType] = useState('windows');

  const [genArray, setGenArray] = useState(true);
  const [arrN, setArrN] = useState(10);
  const [arrL, setArrL] = useState(-10);
  const [arrR, setArrR] = useState(10);

  const [genPerm, setGenPerm] = useState(false);
  const [genTree, setGenTree] = useState(false);
  const [treeType, setTreeType] = useState('random'); // random | line | star
  const [genGraph, setGenGraph] = useState(false);
  const [genString, setGenString] = useState(false);
  const [strAlphabet, setStrAlphabet] = useState('ab'); // ab | az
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

  const checkerCode = useMemo(() => {
    const name = sanitizeIdent(checkerName, 'TEST');
    const tests = Math.max(1, Number(numTests) || 100);
    const nVal = Math.max(1, Number(arrN) || 10);
    const lVal = Number.isFinite(Number(arrL)) ? Number(arrL) : -10;
    const rVal = Number.isFinite(Number(arrR)) ? Number(arrR) : 10;
    const minVal = Math.min(lVal, rVal);
    const maxVal = Math.max(lVal, rVal);

    const blocks = [];

    if (genArray) {
      blocks.push(`    // 1. Sinh mảng số nguyên N phần tử trong [${minVal}, ${maxVal}]
    int n = Rand(1, ${nVal});
    inp << n << '\\n';
    for (int i = 1; i <= n; ++i) {
        inp << Rand(${minVal}, ${maxVal}) << (i == n ? '\\n' : ' ');
    }`);
    }

    if (genPerm) {
      blocks.push(`    // Sinh hoán vị ngẫu nhiên 1..N bằng iota + shuffle
    int nPerm = Rand(1, ${nVal});
    vector<int> perm(nPerm);
    iota(perm.begin(), perm.end(), 1);
    shuffle(perm.begin(), perm.end(), rng);
    inp << nPerm << '\\n';
    for (int i = 0; i < nPerm; ++i) {
        inp << perm[i] << (i + 1 == nPerm ? '\\n' : ' ');
    }`);
    }

    if (genTree) {
      let treeLoop = '';
      if (treeType === 'line') {
        treeLoop = `    // Cây đường thẳng sâu (dễ bắt lỗi tràn stack đệ quy / O(N^2))
    for (int i = 2; i <= nTree; ++i) {
        inp << i - 1 << ' ' << i << '\\n';
    }`;
      } else if (treeType === 'star') {
        treeLoop = `    // Cây hoa thị (1 đỉnh gốc nối tới tất cả các đỉnh khác)
    for (int i = 2; i <= nTree; ++i) {
        inp << 1 << ' ' << i << '\\n';
    }`;
      } else {
        treeLoop = `    // Cây ngẫu nhiên tổng quát
    for (int i = 2; i <= nTree; ++i) {
        inp << Rand(1, i - 1) << ' ' << i << '\\n';
    }`;
      }
      blocks.push(`    // Sinh cây N đỉnh
    int nTree = Rand(2, ${Math.max(2, nVal)});
    inp << nTree << '\\n';
${treeLoop}`);
    }

    if (genGraph) {
      blocks.push(`    // Sinh đồ thị vô hướng liên thông đơn (không khuyên, không đa cạnh) dùng set
    int nG = Rand(2, ${Math.max(2, nVal)});
    long long maxEdges = 1LL * nG * (nG - 1) / 2;
    int mG = Rand(nG - 1, (int)min(maxEdges, 2LL * nG));
    set<pair<int, int>> edges;
    for (int i = 2; i <= nG; ++i) {
        int p = Rand(1, i - 1);
        edges.insert({min(p, i), max(p, i)});
    }
    while ((int)edges.size() < mG) {
        int u = Rand(1, nG), v = Rand(1, nG);
        if (u != v) edges.insert({min(u, v), max(u, v)});
    }
    inp << nG << ' ' << mG << '\\n';
    for (const auto& e : edges) {
        inp << e.first << ' ' << e.second << '\\n';
    }`);
    }

    if (genString) {
      const maxChar = strAlphabet === 'ab' ? 1 : 25;
      const desc =
        strAlphabet === 'ab'
          ? "bảng chữ cái 'a'..'b' (dễ lộ test biên KMP / Hash / Palindrome)"
          : "bảng chữ cái 'a'..'z'";
      blocks.push(`    // Sinh xâu ký tự — ${desc}
    int len = Rand(1, ${nVal});
    string s(len, 'a');
    for (int i = 0; i < len; ++i) {
        s[i] = char('a' + Rand(0, ${maxChar}));
    }
    inp << s << '\\n';`);
    }

    if (genMatrix) {
      blocks.push(`    // Sinh ma trận kích thước R x C
    int rows = Rand(1, ${Math.min(10, nVal)}), cols = Rand(1, ${Math.min(10, nVal)});
    inp << rows << ' ' << cols << '\\n';
    for (int i = 1; i <= rows; ++i) {
        for (int j = 1; j <= cols; ++j) {
            inp << Rand(${minVal}, ${maxVal}) << (j == cols ? '\\n' : ' ');
        }
    }`);
    }

    if (blocks.length === 0) {
      blocks.push(`    // Chưa chọn mẫu dữ liệu nào — ví dụ sinh 1 số nguyên N
    inp << Rand(1, 100) << '\\n';`);
    }

    const runSol = osType === 'windows' ? `${name}.exe` : `./${name}`;
    const runBrute = osType === 'windows' ? `${name}_trau.exe` : `./${name}_trau`;
    const diffCmd =
      osType === 'windows'
        ? `fc /w ${name}.OUT ${name}.ANS > nul`
        : `diff -w ${name}.OUT ${name}.ANS > /dev/null`;

    return `#include <bits/stdc++.h>
using namespace std;

// Bộ sinh số ngẫu nhiên 64-bit chuẩn phòng thi (ổn định hơn rand())
mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());

long long Rand(long long l, long long r) {
    return uniform_int_distribution<long long>(l, r)(rng);
}

const string NAME = "${name}";
const int NUM_TESTS = ${tests};

void makeTest() {
    ofstream inp((NAME + ".INP").c_str());

${blocks.join('\n\n')}

    inp.close();
}

int main() {
    for (int iTest = 1; iTest <= NUM_TESTS; ++iTest) {
        makeTest();

        // Chạy lời giải tối ưu (${runSol}) và lời giải trâu (${runBrute})
        system("${runSol}");
        system("${runBrute}");

        // So sánh kết quả (bỏ qua khoảng trắng thừa giống máy chấm Themis)
        if (system("${diffCmd}") != 0) {
            cout << "Test " << iTest << ": WRONG ANSWER! (Xem file " << NAME << ".INP)\\n";
            return 0;
        }
        cout << "Test " << iTest << ": CORRECT!\\n";
    }
    cout << "=> PASSED ALL " << NUM_TESTS << " TESTS!\\n";
    return 0;
}`;
  }, [
    checkerName,
    numTests,
    osType,
    genArray,
    arrN,
    arrL,
    arrR,
    genPerm,
    genTree,
    treeType,
    genGraph,
    genString,
    strAlphabet,
    genMatrix,
  ]);

  const templateCode = useMemo(() => {
    const cleanName = sanitizeIdent(tplName, '');
    const lines = ['#include <bits/stdc++.h>', 'using namespace std;', ''];

    if (useConstants) {
      lines.push('const long long MOD = 1e9 + 7;');
      lines.push('const long long INF = 1e18;');
      lines.push('const int MAXN = 2e5 + 5;');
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
    lines.push('    // TODO: Viết lời giải bài toán tại đây');
    lines.push('}');
    lines.push('');
    lines.push('int main() {');

    if (useFastIO) {
      lines.push('    ios::sync_with_stdio(false);');
      lines.push('    cin.tie(nullptr);');
    }

    if (cleanName) {
      lines.push('');
      lines.push(`    // Đọc/ghi tệp chuẩn phòng thi Themis`);
      lines.push(`    if (fopen("${cleanName}.INP", "r")) {`);
      lines.push(`        freopen("${cleanName}.INP", "r", stdin);`);
      lines.push(`        freopen("${cleanName}.OUT", "w", stdout);`);
      lines.push('    }');
    }

    lines.push('');
    if (useMultiTest) {
      lines.push('    int T = 1;');
      lines.push('    cin >> T;');
      lines.push('    while (T--) {');
      lines.push('        solve();');
      lines.push('    }');
    } else {
      lines.push('    solve();');
    }

    lines.push('    return 0;');
    lines.push('}');

    return lines.join('\n');
  }, [tplName, useFastIO, useMultiTest, useConstants, selectedSnippets]);

  return (
    <div className="space-y-6 pb-10">
      {/* Header Phòng Lab */}
      <section className="bg-white rounded-2xl border-2 border-slate-800 shadow-[4px_4px_0px_0px_#1E293B] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center shrink-0">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Phòng Lab Sinh Test &amp; Template C++
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Công cụ thực chiến phòng thi Themis: tự động ghép code{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                  checker.cpp
                </code>{' '}
                (Stress Testing) và khuôn mẫu C++14 chuẩn sạch lỗi.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-amber-100 border border-amber-300 text-amber-900 px-3 py-1 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            C++14 Themis Ready
          </span>
        </div>

        {/* 2 Tab chính */}
        <div
          role="tablist"
          aria-label="Chọn công cụ Phòng Lab"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 rounded-xl bg-slate-100 border border-slate-200"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'checker'}
            onClick={() => setActiveTool('checker')}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'checker'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Trình Sinh Code checker.cpp (Stress Test)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'template'}
            onClick={() => setActiveTool('template')}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'template'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            <FileCode2 className="w-4 h-4" />
            <span>Trình Tạo Template C++ Phòng Thi Themis</span>
          </button>
        </div>
      </section>

      {/* TAB 1: STRESS TESTING CHECKER.CPP */}
      {activeTool === 'checker' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Cấu hình */}
          <section className="lg:col-span-5 bg-white rounded-2xl border-2 border-slate-800 shadow-[4px_4px_0px_0px_#1E293B] p-5 space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#2563EB]" />
              Cấu hình sinh test tự động
            </h2>

            {/* Tên bài + Số test */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên bài (FILE.INP/OUT)
                </label>
                <input
                  type="text"
                  value={checkerName}
                  onChange={(e) => setCheckerName(e.target.value)}
                  placeholder="TEST"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white px-3 py-2 font-mono text-sm font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số lượng test (NUM_TESTS)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={numTests}
                  onChange={(e) => setNumTests(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white px-3 py-2 font-mono text-sm font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            {/* Hệ điều hành */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Hệ điều hành (Lệnh so sánh file)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOsType('windows')}
                  className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                    osType === 'windows'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-white'
                  }`}
                >
                  Windows (fc /w)
                </button>
                <button
                  type="button"
                  onClick={() => setOsType('linux')}
                  className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                    osType === 'linux'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-white'
                  }`}
                >
                  Linux / macOS (diff -w)
                </button>
              </div>
            </div>

            {/* Loại dữ liệu cần sinh */}
            <div className="space-y-2.5 pt-1 border-t border-slate-100">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Chọn mẫu dữ liệu cần sinh
              </div>

              {/* 1. Mảng số nguyên */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genArray}
                    onChange={(e) => setGenArray(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800">
                    Mảng số nguyên (N phần tử trong [L, R])
                  </span>
                </label>
                {genArray && (
                  <div className="grid grid-cols-3 gap-2 pl-6">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500">N tối đa</span>
                      <input
                        type="number"
                        value={arrN}
                        onChange={(e) => setArrN(e.target.value)}
                        className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500">Giá trị L</span>
                      <input
                        type="number"
                        value={arrL}
                        onChange={(e) => setArrL(e.target.value)}
                        className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500">Giá trị R</span>
                      <input
                        type="number"
                        value={arrR}
                        onChange={(e) => setArrR(e.target.value)}
                        className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Hoán vị */}
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer hover:bg-white transition">
                <input
                  type="checkbox"
                  checked={genPerm}
                  onChange={(e) => setGenPerm(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800">
                  Hoán vị ngẫu nhiên 1..N (<code className="font-mono text-xs">iota + shuffle</code>)
                </span>
              </label>

              {/* 3. Cây N đỉnh */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genTree}
                    onChange={(e) => setGenTree(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800">Cây N đỉnh</span>
                </label>
                {genTree && (
                  <div className="pl-6">
                    <select
                      value={treeType}
                      onChange={(e) => setTreeType(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <option value="random">Cây ngẫu nhiên tổng quát</option>
                      <option value="line">Cây đường thẳng sâu (Line)</option>
                      <option value="star">Cây hoa thị (Star)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 4. Đồ thị liên thông */}
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer hover:bg-white transition">
                <input
                  type="checkbox"
                  checked={genGraph}
                  onChange={(e) => setGenGraph(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800">
                  Đồ thị vô hướng liên thông N đỉnh M cạnh (dùng <code className="font-mono text-xs">set</code>)
                </span>
              </label>

              {/* 5. Xâu ký tự */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genString}
                    onChange={(e) => setGenString(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800">Xâu ký tự</span>
                </label>
                {genString && (
                  <div className="pl-6">
                    <select
                      value={strAlphabet}
                      onChange={(e) => setStrAlphabet(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <option value="ab">Bảng chữ cái &apos;a&apos;..&apos;b&apos; (dễ lộ test biên)</option>
                      <option value="az">Bảng chữ cái &apos;a&apos;..&apos;z&apos; (đầy đủ 26 ký tự)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* 6. Ma trận */}
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer hover:bg-white transition">
                <input
                  type="checkbox"
                  checked={genMatrix}
                  onChange={(e) => setGenMatrix(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800">Ma trận N × M</span>
              </label>
            </div>
          </section>

          {/* Cột phải: Code kết quả */}
          <div className="lg:col-span-7">
            <CodeBlock
              title={`checker.cpp — Stress Testing (${sanitizeIdent(checkerName, 'TEST')})`}
              language="cpp"
              code={checkerCode}
            />
          </div>
        </div>
      ) : (
        /* TAB 2: THEMIS C++ TEMPLATE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Cấu hình Template */}
          <section className="lg:col-span-5 bg-white rounded-2xl border-2 border-slate-800 shadow-[4px_4px_0px_0px_#1E293B] p-5 space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-[#2563EB]" />
              Tùy chỉnh Template C++ phòng thi
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên bài Themis (để trống nếu nộp Online Judge)
              </label>
              <input
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="VD: BAI1"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white px-3 py-2 font-mono text-sm font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            {/* Các tùy chọn cơ bản */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Tùy chọn khung chương trình
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer hover:bg-white transition">
                <input
                  type="checkbox"
                  checked={useFastIO}
                  onChange={(e) => setUseFastIO(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800">
                  Bật Fast I/O (<code className="font-mono text-xs">sync_with_stdio(false)</code>)
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer hover:bg-white transition">
                <input
                  type="checkbox"
                  checked={useMultiTest}
                  onChange={(e) => setUseMultiTest(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800">
                  Vòng lặp Multi-test (<code className="font-mono text-xs">while (T--)</code>)
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer hover:bg-white transition">
                <input
                  type="checkbox"
                  checked={useConstants}
                  onChange={(e) => setUseConstants(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800">
                  Hằng số chuẩn (<code className="font-mono text-xs">MOD = 1e9+7, INF = 1e18</code>)
                </span>
              </label>
            </div>

            {/* Chèn nhanh 5 mẫu thuật toán lõi */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Chèn nhanh khuôn mẫu thuật toán (5 mẫu lõi)
                </span>
                <span className="font-mono text-xs font-bold text-[#2563EB]">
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
                          ? 'bg-blue-50/80 border-[#2563EB] text-slate-900'
                          : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-white'
                      }`}
                    >
                      {active ? (
                        <CheckSquare className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold leading-snug">{snip.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{snip.desc}</div>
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
      )}
    </div>
  );
}

export default LabTools;
