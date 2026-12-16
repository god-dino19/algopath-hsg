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
  Compass,
  BookOpen,
  Search,
  AlertTriangle,
  Flame,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import {
  EXAM_LEVELS,
  COMPLEXITY_MAP,
  CHEATSHEET_CATEGORIES,
  CHEATSHEET_ITEMS,
  THEMIS_TRAPS_GROUPS,
  THEMIS_CHECKLIST,
} from '../data/cheatsheet';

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

const LEVEL_BADGE = {
  'Cấp Trường': 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
  'Cấp Cụm': 'bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-500/30',
  'Cấp Thành phố / Tỉnh': 'bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
  'Cấp Quốc gia (VOI)': 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30',
};

export function LabTools() {
  // 4 Tab chính: 'cheatsheet' (mặc định), 'template', 'checker', 'traps'
  const [activeTool, setActiveTool] = useState('cheatsheet');

  // --- Tab 1: Cẩm nang 40 Dạng bài & Code mẫu ---
  const [showReflex, setShowReflex] = useState(true);
  const [cheatQuery, setCheatQuery] = useState('');
  const [cheatCat, setCheatCat] = useState('all');
  const [cheatLevel, setCheatLevel] = useState('all');
  const [onlyCore20, setOnlyCore20] = useState(false);
  const [expandedCards, setExpandedCards] = useState(() =>
    Object.fromEntries(CHEATSHEET_ITEMS.slice(0, 2).map((item) => [item.id, true]))
  );

  // --- Tab 4: Mẹo & Bẫy + Checklist ---
  const [checkedIds, setCheckedIds] = useState([]);

  const filteredCheats = useMemo(() => {
    const q = cheatQuery.trim().toLowerCase();
    return CHEATSHEET_ITEMS.filter((item) => {
      if (onlyCore20 && !item.isCore20) return false;
      if (cheatCat !== 'all' && item.category !== cheatCat) return false;
      if (cheatLevel !== 'all' && item.level !== cheatLevel) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.recognition.toLowerCase().includes(q) ||
        item.usage.toLowerCase().includes(q) ||
        item.traps.some((t) => t.toLowerCase().includes(q)) ||
        item.complexity.toLowerCase().includes(q)
      );
    });
  }, [cheatQuery, cheatCat, cheatLevel, onlyCore20]);

  const toggleCard = (id) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAllFiltered = (open) => {
    const next = { ...expandedCards };
    for (const item of filteredCheats) next[item.id] = open;
    setExpandedCards(next);
  };

  const toggleChecklist = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // --- Tab 2: Trình Tạo Template C++17 Themis ---
  const [tplName, setTplName] = useState('CODE');
  const [useFastIO, setUseFastIO] = useState(true);
  const [useMultiTest, setUseMultiTest] = useState(false);
  const [useConstants, setUseConstants] = useState(true);
  const [useHelpers, setUseHelpers] = useState(true);
  const [showTplExplain, setShowTplExplain] = useState(false);
  const [selectedSnippets, setSelectedSnippets] = useState([]);
  const [snippetFilter, setSnippetFilter] = useState('');

  const toggleSnippet = (id) => {
    setSelectedSnippets((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredSnippetPicker = useMemo(() => {
    const q = snippetFilter.trim().toLowerCase();
    if (!q) return CHEATSHEET_ITEMS;
    return CHEATSHEET_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [snippetFilter]);

  const templateCode = useMemo(() => {
    const cleanName = sanitizeIdent(tplName, 'CODE');
    const lines = [
      '#include <bits/stdc++.h>',
      'using namespace std;',
      '',
      'using ll  = long long;',
      'using ull = unsigned long long;',
      'using ld  = long double;',
      'using pii = pair<int, int>;',
      'using pll = pair<ll, ll>;',
      '',
      `#define TASK      "${cleanName}"`,
      '#define all(x)    (x).begin(), (x).end()',
      '#define rall(x)   (x).rbegin(), (x).rend()',
      '#define sz(x)     (int)(x).size()',
      '#define pb        push_back',
      '#define fi        first',
      '#define se        second',
      '#define MASK(i)   (1LL << (i))',
      '#define BIT(x, i) (((x) >> (i)) & 1LL)',
      '',
    ];

    if (useConstants) {
      lines.push('const int MAXN = 2e5 + 5;');
      lines.push('const ll  MOD  = 1e9 + 7;');
      lines.push('const ll  INF  = 1e18;');
      lines.push('const int dx[] = {-1, 0, 1, 0};');
      lines.push('const int dy[] = {0, 1, 0, -1};');
      lines.push('');
    }

    if (useHelpers) {
      lines.push('template<class T> bool ckmin(T &a, const T &b) { return b < a ? a = b, 1 : 0; }');
      lines.push('template<class T> bool ckmax(T &a, const T &b) { return a < b ? a = b, 1 : 0; }');
      lines.push('');
      lines.push('ll getLCM(ll a, ll b) {');
      lines.push('    if (a == 0 || b == 0) return 0;');
      lines.push('    ll g = std::gcd(llabs(a), llabs(b));');
      lines.push('    return (llabs(a) / g) * llabs(b);');
      lines.push('}');
      lines.push('');
      lines.push(`ll binPow(ll a, ll b, ll mod = ${useConstants ? 'MOD' : '1000000007LL'}) {`);
      lines.push('    ll res = 1 % mod;');
      lines.push('    a = (a % mod + mod) % mod; // An toàn cả khi a < 0 (yêu cầu 1 <= mod <= 2e9)');
      lines.push('    while (b > 0) {');
      lines.push('        if (b & 1) res = (res * a) % mod;');
      lines.push('        a = (a * a) % mod;');
      lines.push('        b >>= 1;');
      lines.push('    }');
      lines.push('    return res;');
      lines.push('}');
      lines.push('');
    }

    const activeSnippets = CHEATSHEET_ITEMS.filter((s) =>
      selectedSnippets.includes(s.id)
    );
    for (const snip of activeSnippets) {
      lines.push(`// === ${snip.title} ===`);
      lines.push(snip.code);
      lines.push('');
    }

    lines.push('void solve() {');
    lines.push('    ');
    lines.push('}');
    lines.push('');
    lines.push('int main() {');

    if (useFastIO) {
      lines.push('    ios_base::sync_with_stdio(false);');
      lines.push('    cin.tie(nullptr);');
      lines.push('');
    }

    lines.push('    if (FILE *f = fopen(TASK ".INP", "r")) {');
    lines.push('        fclose(f);');
    lines.push('        freopen(TASK ".INP", "r", stdin);');
    lines.push('        freopen(TASK ".OUT", "w", stdout);');
    lines.push('    }');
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
  }, [tplName, useFastIO, useMultiTest, useConstants, useHelpers, selectedSnippets]);

  const bruteTemplateCode = useMemo(
    () => templateCode.replace('freopen(TASK ".OUT", "w", stdout);', 'freopen(TASK ".ANS", "w", stdout);'),
    [templateCode]
  );

  // --- Tab 3: Stress Testing (gen.cpp + checker.cpp) ---
  const [checkerName, setCheckerName] = useState('TEST');
  const [numTests, setNumTests] = useState(100);
  const [timeLimitMs, setTimeLimitMs] = useState(1000);
  const [osType, setOsType] = useState('windows');

  const [genArray, setGenArray] = useState(true);
  const [arrN, setArrN] = useState(10);
  const [arrL, setArrL] = useState(-10);
  const [arrR, setArrR] = useState(10);
  const [arrPreset, setArrPreset] = useState('random');

  const [genPerm, setGenPerm] = useState(false);
  const [genTree, setGenTree] = useState(false);
  const [treeType, setTreeType] = useState('0');
  const [genGraph, setGenGraph] = useState(false);
  const [genString, setGenString] = useState(false);
  const [strAlphabet, setStrAlphabet] = useState('ab');
  const [genQueries, setGenQueries] = useState(false);
  const [queryCount, setQueryCount] = useState(5);
  const [genMatrix, setGenMatrix] = useState(false);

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
          ? `for (int i = 0; i < sz(a); i++) a[i] = (i & 1 ? -1 : 1) * Rand(1, max(1LL, abs(${maxVal}LL))); // Preset: Xen kẽ âm dương`
          : '// Preset: Ngẫu nhiên phân phối đều';
      calls.push(`    // 1. Sinh mảng N phần tử trong [${minVal}, ${maxVal}]
    int n = Rand(1, ${nVal});
    vector<ll> a = genArray(n, ${minVal}, ${maxVal});
    ${presetCode}
    cout << n << '\\n';
    for (int i = 0; i < n; i++) cout << a[i] << " \\n"[i == n - 1];`);
    }
    if (genPerm) {
      calls.push(`    // 2. Sinh hoán vị ngẫu nhiên 1..N
    int nPerm = Rand(1, ${nVal});
    vector<int> perm = genPermutation(nPerm);
    cout << nPerm << '\\n';
    for (int i = 0; i < nPerm; i++) cout << perm[i] << " \\n"[i == nPerm - 1];`);
    }
    if (genTree) {
      calls.push(`    // 3. Sinh cây N đỉnh (type: 0=Ngẫu nhiên, 1=Đường thẳng sâu, 2=Hình sao)
    int nTree = Rand(2, ${Math.max(2, nVal)});
    vector<pii> treeEdges = genTree(nTree, ${treeType});
    cout << nTree << '\\n';
    for (auto [u, v] : treeEdges) cout << u << ' ' << v << '\\n';`);
    }
    if (genGraph) {
      calls.push(`    // 4. Sinh đồ thị vô hướng liên thông N đỉnh M cạnh
    int nG = Rand(2, ${Math.max(2, nVal)});
    ll maxEdges = 1LL * nG * (nG - 1) / 2;
    int mG = Rand(nG - 1, (int)min(maxEdges, 2LL * nG));
    vector<pii> graphEdges = genConnectedGraph(nG, mG);
    cout << nG << ' ' << mG << '\\n';
    for (auto [u, v] : graphEdges) cout << u << ' ' << v << '\\n';`);
    }
    if (genString) {
      const hiChar = strAlphabet === 'ab' ? "'b'" : "'z'";
      calls.push(`    // 5. Sinh xâu ký tự độ dài N trên ['a', ${hiChar}]
    int len = Rand(1, ${nVal});
    string s = genString(len, 'a', ${hiChar});
    cout << s << '\\n';`);
    }
    if (genQueries) {
      calls.push(`    // 6. Sinh Q truy vấn đoạn [L, R] (1 <= L <= R <= N)
    int nBound = ${genArray ? 'n' : nVal};
    int q = Rand(1, ${qVal});
    vector<pii> queries = genQueries(q, nBound);
    cout << q << '\\n';
    for (auto [l, r] : queries) cout << l << ' ' << r << '\\n';`);
    }
    if (genMatrix) {
      calls.push(`    // 7. Sinh ma trận R x C
    int rows = Rand(1, ${Math.min(10, nVal)}), cols = Rand(1, ${Math.min(10, nVal)});
    cout << rows << ' ' << cols << '\\n';
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            cout << Rand(${minVal}, ${maxVal}) << " \\n"[j == cols];`);
    }
    if (calls.length === 0) {
      calls.push(`    cout << Rand(1, 100) << '\\n';`);
    }

    return `#include <bits/stdc++.h>
using namespace std;

using ll  = long long;
using pii = pair<int, int>;

#define TASK   "${name}"
#define all(x) (x).begin(), (x).end()
#define sz(x)  (int)(x).size()
#define pb     push_back

mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());

ll Rand(ll L, ll R) {
    return uniform_int_distribution<ll>(L, R)(rng);
}

vector<ll> genArray(int n, ll L, ll R) {
    vector<ll> a(n);
    for (int i = 0; i < n; i++) a[i] = Rand(L, R);
    return a;
}

vector<int> genPermutation(int n) {
    vector<int> p(n);
    iota(all(p), 1);
    shuffle(all(p), rng);
    return p;
}

string genString(int n, char l = 'a', char r = 'z') {
    string s(n, ' ');
    for (int i = 0; i < n; i++) s[i] = (char)Rand(l, r);
    return s;
}

// type: 0 = ngẫu nhiên | 1 = đường thẳng sâu | 2 = hình sao
vector<pii> genTree(int n, int type = 0) {
    vector<pii> edges;
    vector<int> p = genPermutation(n);
    for (int i = 2; i <= n; i++) {
        int par = 1;
        if (type == 0) par = Rand(1, i - 1);
        else if (type == 1) par = i - 1;
        else if (type == 2) par = 1;
        edges.pb({p[par - 1], p[i - 1]});
    }
    shuffle(all(edges), rng);
    return edges;
}

vector<pii> genConnectedGraph(int n, int m) {
    m = max(m, n - 1);
    set<pii> used;
    vector<pii> edges = genTree(n, 0);
    for (auto &[u, v] : edges) {
        if (u > v) swap(u, v);
        used.insert({u, v});
    }
    while (sz(edges) < m) {
        int u = Rand(1, n), v = Rand(1, n);
        if (u == v) continue;
        if (u > v) swap(u, v);
        if (!used.count({u, v})) {
            used.insert({u, v});
            edges.pb({u, v});
        }
    }
    shuffle(all(edges), rng);
    return edges;
}

vector<pii> genQueries(int q, int n) {
    vector<pii> qs;
    for (int i = 0; i < q; i++) {
        int l = Rand(1, n), r = Rand(1, n);
        if (l > r) swap(l, r);
        qs.pb({l, r});
    }
    return qs;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(nullptr);
    freopen(TASK ".INP", "w", stdout);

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
      ? 'fc /w " TASK ".OUT " TASK ".ANS > nul'
      : 'diff -w " TASK ".OUT " TASK ".ANS > /dev/null';

    return `#include <bits/stdc++.h>
using namespace std;

#define TASK "${name}"
const int NUM_TESTS = ${tests};
const double TIME_LIMIT = ${tlSec};

int main() {
    cout << "Dang bien dich gen.cpp, sol.cpp, brute.cpp...\\n";
    if (system("g++ -O2 -std=c++17 gen.cpp -o ${isWin ? 'gen.exe' : 'gen'}") != 0 ||
        system("g++ -O2 -std=c++17 sol.cpp -o ${isWin ? 'sol.exe' : 'sol'}") != 0 ||
        system("g++ -O2 -std=c++17 brute.cpp -o ${isWin ? 'brute.exe' : 'brute'}") != 0) {
        cout << "[LOI BIEN DICH] Kiem tra lai cu phap!\\n";
        return 0;
    }

    for (int iTest = 1; iTest <= NUM_TESTS; iTest++) {
        system("${genExec}");

        auto t1 = chrono::high_resolution_clock::now();
        int exitSol = system("${solExec}");
        auto t2 = chrono::high_resolution_clock::now();
        double elapsed = chrono::duration<double>(t2 - t1).count();

        if (exitSol != 0) {
            cout << "Test " << iTest << ": [RTE] Code toi uu bi crash!\\n";
            return 0;
        }
        if (elapsed > TIME_LIMIT) {
            cout << "Test " << iTest << ": [TLE] Vuot thoi gian ("
                 << fixed << setprecision(3) << elapsed << "s)!\\n";
            return 0;
        }

        system("${bruteExec}");

        if (system("${diffCmd}") != 0) {
            cout << "Test " << iTest << ": [WA] SAI KET QUA! ("
                 << fixed << setprecision(3) << elapsed << "s)\\n";
            cout << "-> Mo file " TASK ".INP, " TASK ".OUT, " TASK ".ANS de debug.\\n";
            return 0;
        }

        cout << "Test " << iTest << ": [AC] (" << fixed << setprecision(3) << elapsed << "s)\\n";
    }

    cout << "\\n>>> TUYET VOI! Vuot qua toan bo " << NUM_TESTS << " test <<<\\n";
    return 0;
}`;
  }, [checkerName, numTests, timeLimitMs, osType]);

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
                Phòng Lab Thực Chiến HSG THPT &amp; VOI
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Cẩm nang 40 dạng bài 4 cấp thi, trình tạo Personal Template C++17, bộ Stress Testing{' '}
                <code className="font-mono text-xs bg-slate-100 dark:bg-[#1B263B] px-1.5 py-0.5 rounded">
                  gen + checker
                </code>{' '}
                và Checklist 15 phút cuối Themis.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-amber-50 dark:bg-[#D97706]/15 border border-amber-300 dark:border-[#D97706]/40 text-amber-800 dark:text-[#FCD34D] px-3 py-1 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            C++17 Themis Ready
          </span>
        </div>

        {/* 4 Tab rõ ràng */}
        <div
          role="tablist"
          aria-label="Chọn công cụ Phòng Lab"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-[#1B263B] border border-slate-200 dark:border-white/[0.08]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'cheatsheet'}
            onClick={() => setActiveTool('cheatsheet')}
            className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'cheatsheet'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Cẩm nang 40 Dạng bài</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'template'}
            onClick={() => setActiveTool('template')}
            className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'template'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <FileCode2 className="w-4 h-4 shrink-0" />
            <span>Template C++17 Themis</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'checker'}
            onClick={() => setActiveTool('checker')}
            className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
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
            aria-selected={activeTool === 'traps'}
            onClick={() => setActiveTool('traps')}
            className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTool === 'traps'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131C2E]'
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Bẫy Themis &amp; Checklist</span>
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* TAB 1: CẨM NANG 40 DẠNG BÀI & CODE MẪU */}
      {/* ===================================================================== */}
      {activeTool === 'cheatsheet' ? (
        <div className="space-y-6">
          {/* Bảng Phản Xạ Theo Giới Hạn N */}
          <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                  Bảng Phản Xạ Chốt Thuật Toán Theo Giới Hạn N (30 giây)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Đọc giới hạn N trong đề → Chốt ngay độ phức tạp mục tiêu để tránh chọn sai hướng.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReflex((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition cursor-pointer shrink-0"
              >
                {showReflex ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>{showReflex ? 'Thu gọn' : 'Mở rộng'}</span>
              </button>
            </div>

            {showReflex && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                {COMPLEXITY_MAP.map((row) => (
                  <div
                    key={row.limit}
                    className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                        {row.limit}
                      </span>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-300">
                        {row.bigO}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                      {row.algos}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Tìm kiếm + Bộ lọc 4 Cấp thi + 8 Nhóm + Tủ 20/20 */}
          <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cheatQuery}
                  onChange={(e) => setCheatQuery(e.target.value)}
                  placeholder="Tìm dạng bài, dấu hiệu đề bài, bẫy 0 điểm (VD: SPF, nCr, lưới, 10⁹, BIT, Dijkstra)..."
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] pl-10 pr-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyCore20((v) => !v)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold border transition cursor-pointer shrink-0 ${
                  onlyCore20
                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                    : 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30 hover:bg-amber-100'
                }`}
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Chỉ hiện Tủ 20/20 (Trường &amp; Cụm)</span>
              </button>
            </div>

            {/* Bộ lọc 4 Cấp thi HSG THPT */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                Cấp thi:
              </span>
              <button
                type="button"
                onClick={() => setCheatLevel('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition cursor-pointer ${
                  cheatLevel === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]'
                }`}
              >
                Tất cả 4 cấp
              </button>
              {EXAM_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setCheatLevel(lvl)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition cursor-pointer ${
                    cheatLevel === lvl
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {/* Bộ lọc 8 Chuyên đề */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCheatCat('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  cheatCat === 'all'
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                    : 'bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300'
                }`}
              >
                Tất cả ({CHEATSHEET_ITEMS.length})
              </button>
              {CHEATSHEET_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCheatCat(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    cheatCat === cat.id
                      ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                      : 'bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs">
              <span className="font-bold text-slate-500 dark:text-slate-400">
                Đang hiển thị{' '}
                <span className="font-mono text-[#2563EB] dark:text-blue-400">{filteredCheats.length}</span> /{' '}
                {CHEATSHEET_ITEMS.length} dạng bài
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => expandAllFiltered(true)}
                  className="font-bold text-[#2563EB] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Mở tất cả code
                </button>
                <span className="text-slate-300 dark:text-slate-600">|</span>
                <button
                  type="button"
                  onClick={() => expandAllFiltered(false)}
                  className="font-bold text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
                >
                  Thu gọn tất cả
                </button>
              </div>
            </div>
          </section>

          {/* Danh sách 40 thẻ dạng bài */}
          <div className="space-y-4">
            {filteredCheats.length === 0 ? (
              <div className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Không tìm thấy dạng bài nào khớp với bộ lọc hiện tại.
              </div>
            ) : (
              filteredCheats.map((item) => {
                const isOpen = !!expandedCards[item.id];
                return (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCard(item.id)}
                      className="w-full p-5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition cursor-pointer"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {item.title}
                          </h3>
                          {item.isCore20 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30">
                              <Flame className="w-3 h-3" />
                              Tủ 20/20
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          <strong className="text-[#2563EB] dark:text-blue-400">Nhận diện 30s:</strong>{' '}
                          {item.recognition}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg border ${
                            LEVEL_BADGE[item.level] || ''
                          }`}
                        >
                          {item.level}
                        </span>
                        <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300">
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 dark:border-white/[0.06]">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs pt-3">
                          <div className="rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/60 dark:bg-blue-500/10 p-3.5 space-y-2">
                            <div>
                              <span className="font-extrabold text-[#2563EB] dark:text-blue-300 uppercase tracking-wider text-[11px]">
                                Độ phức tạp:
                              </span>
                              <div className="font-mono font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                                {item.complexity}
                              </div>
                            </div>
                            <div>
                              <span className="font-extrabold text-[#2563EB] dark:text-blue-300 uppercase tracking-wider text-[11px]">
                                Cách gọi trong void solve():
                              </span>
                              <p className="text-slate-700 dark:text-slate-200 leading-relaxed mt-0.5">
                                {item.usage}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-500/10 p-3.5 space-y-1.5">
                            <div className="font-extrabold text-rose-700 dark:text-rose-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Bẫy 0 điểm Themis cần tránh
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-rose-950/90 dark:text-rose-100/90 leading-relaxed">
                              {item.traps.map((trap, idx) => (
                                <li key={idx}>{trap}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <CodeBlock
                          title={`${item.id}.cpp — Đặt phía trên void solve() (Personal Template C++17)`}
                          language="cpp"
                          code={item.code}
                        />
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      ) : activeTool === 'template' ? (
        /* ===================================================================== */
        /* TAB 2: TRÌNH TẠO TEMPLATE C++17 THEMIS */
        /* ===================================================================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              Tùy chỉnh Personal Template C++17
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Tên bài Themis (<code className="font-mono">#define TASK</code> — tự bỏ qua nếu không có <code className="font-mono">.INP</code>)
              </label>
              <input
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="VD: CODE, BAI1"
                className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Tùy chọn khung chương trình
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer">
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

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useMultiTest}
                  onChange={(e) => setUseMultiTest(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Vòng lặp Multi-test (<code className="font-mono text-xs">while (t--)</code>)
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useConstants}
                  onChange={(e) => setUseConstants(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Hằng số chuẩn (<code className="font-mono text-xs">MAXN, MOD, INF, dx/dy</code>)
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useHelpers}
                  onChange={(e) => setUseHelpers(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Hàm tiện ích (<code className="font-mono text-xs">ckmin/ckmax, getLCM, binPow</code>)
                </span>
              </label>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Chèn hàm/struct từ 40 dạng bài
                </span>
                <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-blue-400">
                  Đã chọn {selectedSnippets.length}
                </span>
              </div>

              <input
                type="text"
                value={snippetFilter}
                onChange={(e) => setSnippetFilter(e.target.value)}
                placeholder="Lọc nhanh (VD: DSU, BIT, Dijkstra, nCr)..."
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
              />

              <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                {filteredSnippetPicker.map((snip) => {
                  const active = selectedSnippets.includes(snip.id);
                  return (
                    <button
                      key={snip.id}
                      type="button"
                      onClick={() => toggleSnippet(snip.id)}
                      className={`w-full flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-500/15 border-[#2563EB] text-slate-900 dark:text-white'
                          : 'bg-slate-50/80 dark:bg-[#0B1120]/70 border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#131C2E]'
                      }`}
                    >
                      {active ? (
                        <CheckSquare className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-snug">{snip.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{snip.level}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] p-2.5 shadow-sm">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 px-1.5">
                Tải file đồng bộ Stress Testing
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadCppFile('sol.cpp', templateCode)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] hover:bg-slate-900 hover:text-white px-3 py-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải sol.cpp</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadCppFile('brute.cpp', bruteTemplateCode)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] hover:bg-slate-900 hover:text-white px-3 py-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải brute.cpp (.ANS)</span>
                </button>
              </div>
            </div>

            <CodeBlock
              title={`${sanitizeIdent(tplName, 'CODE')}.cpp — Personal Template C++17`}
              language="cpp"
              code={templateCode}
            />

            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#131C2E] p-4 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <button
                type="button"
                onClick={() => setShowTplExplain((v) => !v)}
                className="w-full flex items-center justify-between font-extrabold text-slate-900 dark:text-white cursor-pointer"
              >
                <span>Giải thích nhanh từng dòng Macro &amp; Hàm trong Template</span>
                {showTplExplain ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showTplExplain && (
                <ul className="list-disc pl-4 space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                  <li>
                    <code className="font-mono">ll / ull / ld / pii / pll</code>: <code className="font-mono">ll</code> chống tràn <code className="font-mono">10⁹ · 10⁹</code>; <code className="font-mono">ull</code> cho Hash <code className="font-mono">2⁶⁴</code>; <code className="font-mono">ld</code> cho hình học; <code className="font-mono">pii/pll</code> cho Dijkstra &amp; tham lam.
                  </li>
                  <li>
                    <code className="font-mono">sz(x)</code>: Ép <code className="font-mono">size_t</code> sang <code className="font-mono">int</code> để né bẫy <code className="font-mono">v.size() - 1</code> tràn thành <code className="font-mono">1.8·10¹⁹</code> lúc vector rỗng.
                  </li>
                  <li>
                    <code className="font-mono">MASK(i), BIT(x, i)</code>: Dùng <code className="font-mono">1LL</code> tránh tràn khi <code className="font-mono">i ≥ 31</code> và bọc ngoặc né lỗi ưu tiên toán tử <code className="font-mono">&amp;</code>.
                  </li>
                  <li>
                    <code className="font-mono">INF = 1e18</code>: Cộng <code className="font-mono">INF + INF</code> trong Floyd/Dijkstra vẫn nhỏ hơn <code className="font-mono">9e18</code> (không bị tràn âm như <code className="font-mono">LLONG_MAX</code>).
                  </li>
                  <li>
                    <code className="font-mono">getLCM / binPow</code>: Dùng <code className="font-mono">std::gcd(llabs(a), llabs(b))</code> chia trước nhân sau; <code className="font-mono">binPow</code> chuẩn hóa <code className="font-mono">(a % mod + mod) % mod</code> an toàn cả khi <code className="font-mono">a &lt; 0</code>.
                  </li>
                  <li>
                    <code className="font-mono">if (FILE *f = fopen(...))</code>: Đóng <code className="font-mono">fclose(f)</code> an toàn trên cả MinGW 32-bit và 64-bit trước khi gọi <code className="font-mono">freopen</code>.
                  </li>
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : activeTool === 'checker' ? (
        /* ===================================================================== */
        /* TAB 3: BỘ STRESS TESTING CHUẨN 2 FILE (gen.cpp + checker.cpp) */
        /* ===================================================================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                Cấu hình Stress Testing
              </h2>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300">
                mt19937_64
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Tên bài (<code className="font-mono">#define TASK</code>)
                </label>
                <input
                  type="text"
                  value={checkerName}
                  onChange={(e) => setCheckerName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Số lượng test
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={numTests}
                  onChange={(e) => setNumTests(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Time Limit (ms)
                </label>
                <input
                  type="number"
                  min={50}
                  step={50}
                  value={timeLimitMs}
                  onChange={(e) => setTimeLimitMs(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-mono text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Hệ điều hành
                </label>
                <select
                  value={osType}
                  onChange={(e) => setOsType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="windows">Windows (fc /w)</option>
                  <option value="unix">Linux / macOS (diff -w)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Chọn cấu trúc dữ liệu sinh trong gen.cpp
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genArray}
                    onChange={(e) => setGenArray(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB] rounded"
                  />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Mảng N phần tử <code className="font-mono text-xs">[L, R]</code>
                  </span>
                </label>

                {genArray && (
                  <div className="grid grid-cols-3 gap-2 pl-6">
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 mb-0.5">N tối đa</span>
                      <input
                        type="number"
                        min={1}
                        value={arrN}
                        onChange={(e) => setArrN(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 mb-0.5">Min (L)</span>
                      <input
                        type="number"
                        value={arrL}
                        onChange={(e) => setArrL(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 mb-0.5">Max (R)</span>
                      <input
                        type="number"
                        value={arrR}
                        onChange={(e) => setArrR(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                      />
                    </div>
                    <div className="col-span-3">
                      <select
                        value={arrPreset}
                        onChange={(e) => setArrPreset(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <option value="random">Ngẫu nhiên phân phối đều</option>
                        <option value="inc">Mảng tăng dần</option>
                        <option value="dec">Mảng giảm dần</option>
                        <option value="equal">Toàn số bằng nhau</option>
                        <option value="alt">Xen kẽ âm dương</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={genPerm}
                  onChange={(e) => setGenPerm(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Hoán vị <code className="font-mono text-xs">1..N</code>
                </span>
              </label>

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
                      className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="0">Cây ngẫu nhiên (type = 0)</option>
                      <option value="1">Cây đường thẳng sâu (type = 1)</option>
                      <option value="2">Cây hình sao (type = 2)</option>
                    </select>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={genGraph}
                  onChange={(e) => setGenGraph(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Đồ thị vô hướng liên thông
                </span>
              </label>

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
                      className="w-full rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="ab">&apos;a&apos;..&apos;b&apos; (ép trùng lặp KMP/Hash)</option>
                      <option value="az">&apos;a&apos;..&apos;z&apos; (26 ký tự)</option>
                    </select>
                  </div>
                )}
              </div>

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
                    <input
                      type="number"
                      min={1}
                      value={queryCount}
                      onChange={(e) => setQueryCount(e.target.value)}
                      className="w-28 rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-2 py-1 font-mono text-xs font-bold"
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={genMatrix}
                  onChange={(e) => setGenMatrix(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB] rounded"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Ma trận R × C</span>
              </label>
            </div>
          </section>

          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  File 1: gen.cpp (Thư viện sinh test chuẩn — không lệch phân phối)
                </span>
                <button
                  type="button"
                  onClick={() => downloadCppFile('gen.cpp', genCode)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] hover:bg-slate-900 hover:text-white px-3 py-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải gen.cpp</span>
                </button>
              </div>
              <CodeBlock
                title={`gen.cpp — Sinh ${sanitizeIdent(checkerName, 'TEST')}.INP`}
                language="cpp"
                code={genCode}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  File 2: checker.cpp (Tự biên dịch, đo thời gian &amp; bắt WA / TLE / RTE)
                </span>
                <button
                  type="button"
                  onClick={() => downloadCppFile('checker.cpp', checkerCode)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] hover:bg-slate-900 hover:text-white px-3 py-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải checker.cpp</span>
                </button>
              </div>
              <CodeBlock
                title={`checker.cpp — Chấm tự động ${sanitizeIdent(checkerName, 'TEST')}`}
                language="cpp"
                code={checkerCode}
              />
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#131C2E] p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <div className="font-extrabold text-slate-900 dark:text-white">
                Quy trình Stress Test 2 bước trong phòng thi (<code className="font-mono">C:\StressTest</code>)
              </div>
              <p>
                <strong>Bước 1 — Bắt lỗi logic ([WA]):</strong> Để <code className="font-mono">N</code> nhỏ (<code className="font-mono">1..8</code>), giá trị hẹp (<code className="font-mono">[-5, 5]</code>). Chạy <code className="font-mono">checker.cpp</code>; hễ báo <code className="font-mono">[WA]</code>, mở <code className="font-mono">{sanitizeIdent(checkerName, 'TEST')}.INP</code> tính tay tìm bug trong 1 phút.
              </p>
              <p>
                <strong>Bước 2 — Ép hiệu năng ([TLE] / RTE):</strong> Sau khi AC 100 test nhỏ, tăng <code className="font-mono">N</code> lên tối đa (cây <code className="font-mono">type = 1</code>), comment phần chạy <code className="font-mono">brute</code> và đối chiếu trong <code className="font-mono">checker.cpp</code> để đo thời gian thực tế.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* ===================================================================== */
        /* TAB 4: MẸO & BẪY THEMIS + CHECKLIST 15 PHÚT CUỐI */
        /* ===================================================================== */
        <div className="space-y-6">
          {/* 4 Nhóm Mẹo & Bẫy Themis */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {THEMIS_TRAPS_GROUPS.map((grp) => (
              <div
                key={grp.id}
                className="bg-white dark:bg-[#131C2E] rounded-2xl border border-rose-200 dark:border-rose-500/30 shadow-sm p-5 space-y-3"
              >
                <h2 className="text-sm font-extrabold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{grp.title}</span>
                </h2>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {grp.items.map((it, i) => (
                    <li key={i}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {/* Checklist 15 Phút Cuối Giờ Phòng Thi Themis */}
          <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Checklist 15 Phút Cuối Giờ Phòng Thi Themis
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tick rà soát đủ 8 mục sinh tử trước khi đóng bài nộp lên máy chấm.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-extrabold text-[#2563EB] dark:text-blue-400">
                  {checkedIds.length}/{THEMIS_CHECKLIST.length} đã kiểm tra
                </span>
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-2.5 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1B263B] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {THEMIS_CHECKLIST.map((chk) => {
                const done = checkedIds.includes(chk.id);
                return (
                  <button
                    key={chk.id}
                    type="button"
                    onClick={() => toggleChecklist(chk.id)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                      done
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30'
                        : 'bg-slate-50/80 dark:bg-[#0B1120]/70 border-slate-200 dark:border-white/[0.08] hover:bg-white dark:hover:bg-[#131C2E]'
                    }`}
                  >
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-extrabold leading-snug ${
                          done
                            ? 'line-through text-emerald-800 dark:text-emerald-300'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {chk.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {chk.detail}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default LabTools;
