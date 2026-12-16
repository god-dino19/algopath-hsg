// Kho dữ liệu Single Source of Truth — Cẩm nang Phản xạ & Thư viện Code Mẫu (40 Dạng — 4 Cấp thi HSG THPT)

export const PERSONAL_TEMPLATE = `#include <bits/stdc++.h>
using namespace std;

using ll  = long long;
using ull = unsigned long long;
using ld  = long double;
using pii = pair<int, int>;
using pll = pair<ll, ll>;

#define TASK      "CODE"
#define all(x)    (x).begin(), (x).end()
#define rall(x)   (x).rbegin(), (x).rend()
#define sz(x)     (int)(x).size()
#define pb        push_back
#define fi        first
#define se        second
#define MASK(i)   (1LL << (i))
#define BIT(x, i) (((x) >> (i)) & 1LL)

const int MAXN = 2e5 + 5;
const ll  MOD  = 1e9 + 7;
const ll  INF  = 1e18;
const int dx[] = {-1, 0, 1, 0};
const int dy[] = {0, 1, 0, -1};

template<class T> bool ckmin(T &a, const T &b) { return b < a ? a = b, 1 : 0; }
template<class T> bool ckmax(T &a, const T &b) { return a < b ? a = b, 1 : 0; }

ll getLCM(ll a, ll b) {
    if (a == 0 || b == 0) return 0;
    ll g = std::gcd(llabs(a), llabs(b));
    return (llabs(a) / g) * llabs(b);
}

ll binPow(ll a, ll b, ll mod = MOD) {
    ll res = 1 % mod;
    a = (a % mod + mod) % mod; // An toàn cả khi a < 0 (yêu cầu 1 <= mod <= 2e9)
    while (b > 0) {
        if (b & 1) res = (res * a) % mod;
        a = (a * a) % mod;
        b >>= 1;
    }
    return res;
}

void solve() {
    
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(nullptr);

    if (FILE *f = fopen(TASK ".INP", "r")) {
        fclose(f);
        freopen(TASK ".INP", "r", stdin);
        freopen(TASK ".OUT", "w", stdout);
    }

    int t = 1;
    // cin >> t;
    while (t--) {
        solve();
    }
    return 0;
}`;

export const HSG_TIERS = [
  { id: 'school', label: '🟢 Cấp Trường', shortLabel: 'Cấp Trường' },
  { id: 'cluster', label: '🔵 Cấp Cụm', shortLabel: 'Cấp Cụm' },
  { id: 'city', label: '🟣 Cấp Thành phố / Tỉnh', shortLabel: 'Cấp Thành phố / Tỉnh' },
  { id: 'national', label: '🔴 Cấp Quốc gia (VOI)', shortLabel: 'Cấp Quốc gia (VOI)' },
];

export const COMPLEXITY_MAP = [
  {
    limit: 'N ≤ 10…12',
    bigO: 'O(N!)',
    algos: 'Sinh hoán vị (next_permutation), Quay lui vét cạn toàn phần',
  },
  {
    limit: 'N ≤ 20…22',
    bigO: 'O(2ⁿ) · N',
    algos: 'Bitmask, Bitmask DP (MASK/BIT), Quay lui cắt nhánh',
  },
  {
    limit: 'N ≤ 40',
    bigO: 'O(2^(N/2))',
    algos: 'Meet in the Middle (Chia đôi tập)',
  },
  {
    limit: 'N ≤ 500',
    bigO: 'O(N³)',
    algos: 'Floyd-Warshall, Interval DP, Nhân ma trận nhỏ',
  },
  {
    limit: 'N ≤ 3000…5000',
    bigO: 'O(N²)',
    algos: 'DP 2D / Lưới / Knapsack / LCS, duyệt cặp (i, j)',
  },
  {
    limit: 'N ≤ 10⁵…2·10⁵',
    bigO: 'O(N log N)',
    algos: 'Sort, Binary Search, Dijkstra, DSU, BIT, Segment Tree, LIS',
  },
  {
    limit: 'N ≤ 10⁶…5·10⁶',
    bigO: 'O(N) / O(N log log N)',
    algos: 'Sàng nguyên tố, Prefix Sum, Two Pointers, Mono Stack/Deque, BFS/DFS, KMP/Z',
  },
  {
    limit: 'N ≤ 10⁹…10¹⁸',
    bigO: 'O(√N) / O(log N) / O(1)',
    algos: 'Công thức toán học, Chặt nhị phân đáp án, binPow, Nhân ma trận, Digit DP',
  },
];

export const CHEATSHEET_CATEGORIES = [
  { id: 'math', label: '1. Số học & Tổ hợp' },
  { id: 'array_search', label: '2. Mảng, Nén & Tìm kiếm' },
  { id: 'greedy_two_pointers', label: '3. Hai con trỏ, Tham lam & Vét cạn' },
  { id: 'monotonic', label: '4. Stack & Deque đơn điệu' },
  { id: 'dp', label: '5. Quy hoạch động (DP)' },
  { id: 'graph_tree', label: '6. Đồ thị & Cây' },
  { id: 'ds', label: '7. Cấu trúc dữ liệu đoạn' },
  { id: 'string_geo', label: '8. Xâu & Hình học 2D' },
];

export const CHEATSHEET_ITEMS = [
  // ============================================================================
  // 🟢 CẤP TRƯỜNG (tier: "school", 10 dạng)
  // ============================================================================
  {
    id: 'divisors-prime-sqrt',
    category: 'math',
    tier: 'school',
    isCore20: true,
    title: '1. Đếm ước, Tổng ước & Kiểm tra nguyên tố O(√N)',
    recognition: 'Đề cho một vài số N ≤ 10¹²…10¹⁴ và hỏi kiểm tra nguyên tố, đếm số ước hoặc tính tổng các ước.',
    complexity: 'Thời gian: O(√N) | Bộ nhớ: O(1)',
    usage: 'Gọi isPrime(n) để kiểm tra nguyên tố, hoặc getDivisorStats(n) trả về {số ước, tổng ước}.',
    traps: [
      'Khi n là số chính phương (i == n / i), cộng cả i và n / i sẽ bị đếm trùng 2 lần.',
      'Viết i * i <= n dễ tràn số khi n lớn → luôn viết i <= n / i.',
      'Quên chặn if (n <= 0) return {0, 0}; hoặc quên n < 2 không phải số nguyên tố.',
    ],
    code: `bool isPrime(ll n) {
    if (n < 2) return false;
    if (n == 2 || n == 3) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;
    for (ll i = 5; i <= n / i; i += 6) {
        if (n % i == 0 || n % (i + 2) == 0) return false;
    }
    return true;
}

pll getDivisorStats(ll n) {
    if (n <= 0) return {0, 0};
    ll cnt = 0, sum = 0;
    for (ll i = 1; i <= n / i; i++) {
        if (n % i == 0) {
            cnt++; sum += i;
            if (i != n / i) { cnt++; sum += n / i; }
        }
    }
    return {cnt, sum};
}`,
  },
  {
    id: 'sieve-spf',
    category: 'math',
    tier: 'school',
    isCore20: true,
    title: '2. Sàng nguyên tố + Sàng SPF & Phân tích thừa số O(log X)',
    recognition: 'Kiểm tra nguyên tố nhiều số hoặc phân tích thừa số cho Q ≤ 10⁵ truy vấn với Aᵢ ≤ 10⁶.',
    complexity: 'Thời gian: O(M log log M) dựng, O(log X) phân tích | Bộ nhớ: O(M)',
    usage: 'Gọi sieveSPF(1000000); 1 lần duy nhất trong main() trước while (t--), sau đó gọi isPrimeSPF(x) hoặc factorize(x) trong solve().',
    traps: [
      'Chạy vòng lặp đến √x trong mỗi truy vấn khiến 10⁵ truy vấn bị TLE.',
      'Kiểm tra số nguyên tố qua SPF phải viết (x >= 2 && spf[x] == x), tránh quên x < 2.',
      'Gọi sieveSPF(1000000) lặp lại bên trong while (t--) gây TLE.',
    ],
    code: `int spf[1000005];

void sieveSPF(int limit) {
    iota(spf, spf + limit + 1, 0);
    spf[0] = spf[1] = 0;
    for (int i = 2; 1LL * i * i <= limit; i++) {
        if (spf[i] == i) {
            for (int j = i * i; j <= limit; j += i) {
                if (spf[j] == j) spf[j] = i;
            }
        }
    }
}

bool isPrimeSPF(int x) {
    return x >= 2 && spf[x] == x;
}

vector<pii> factorize(int x) {
    vector<pii> res;
    while (x > 1) {
        int p = spf[x], cnt = 0;
        while (x % p == 0) { x /= p; cnt++; }
        res.pb({p, cnt});
    }
    return res;
}`,
  },
  {
    id: 'freq-offset',
    category: 'array_search',
    tier: 'school',
    isCore20: true,
    title: '3. Mảng đánh dấu tần suất + Dịch trục OFFSET xử lý số âm',
    recognition: 'Đếm số cặp (i, j) có a[i] + a[j] = target với |Aᵢ| ≤ 10⁶ (có chứa số âm).',
    complexity: 'Thời gian: O(N) | Bộ nhớ: O(OFFSET)',
    usage: 'Gọi countPairsWithSum(a, target); (hàm tự dùng cntFreq[x + OFFSET] và tự reset sạch cuối hàm).',
    traps: [
      'Truy cập trực tiếp cntFreq[x] khi x < 0 gây Runtime Error (chỉ số âm).',
      'Quên kiểm tra need >= -OFFSET && need <= OFFSET và x >= -OFFSET && x <= OFFSET trước khi truy cập.',
      'Quên reset cntFreq[x + OFFSET] = 0 cuối hàm làm test sau bị dính dữ liệu test trước.',
    ],
    code: `const int OFFSET = 1000000;
int cntFreq[2000005];

ll countPairsWithSum(const vector<ll> &a, ll target) {
    ll ans = 0;
    for (ll x : a) {
        ll need = target - x;
        if (need >= -OFFSET && need <= OFFSET) ans += cntFreq[need + OFFSET];
        if (x >= -OFFSET && x <= OFFSET) cntFreq[x + OFFSET]++;
    }
    for (ll x : a) {
        if (x >= -OFFSET && x <= OFFSET) cntFreq[x + OFFSET] = 0;
    }
    return ans;
}`,
  },
  {
    id: 'prefix-diff-1d-2d',
    category: 'array_search',
    tier: 'school',
    isCore20: true,
    title: '4. Mảng cộng dồn 1D/2D & Mảng hiệu 1D (Cập nhật đoạn O(1))',
    recognition: 'Truy vấn tổng đoạn [l, r], tổng hình chữ nhật (x₁, y₁)..(x₂, y₂), hoặc cộng +val lên đoạn [l, r] nhiều lần.',
    complexity: 'Thời gian: O(N) / O(R·C) chuẩn bị, O(1) truy vấn | Bộ nhớ: O(N) / O(R·C)',
    usage: 'Dùng chỉ số 1-based với 6 hàm: buildPref1D, getSum1D, addRangeDiff, buildFromDiff, buildPref2D, getRect2D.',
    traps: [
      'Quên chặn l > r hoặc x1 > x2 || y1 > y2 trả về 0 gây truy cập âm hoặc kết quả sai.',
      'Mảng hiệu diff cần kích thước n + 2 để addRangeDiff cập nhật diff[r + 1] -= val không tràn biên.',
      'Cộng dồn 2D quên cộng bù phần giao pref[x1 - 1][y1 - 1].',
    ],
    code: `vector<ll> buildPref1D(const vector<ll> &a) { // a 1-based
    vector<ll> pref(sz(a), 0);
    for (int i = 1; i < sz(a); i++) pref[i] = pref[i - 1] + a[i];
    return pref;
}

ll getSum1D(const vector<ll> &pref, int l, int r) {
    if (l > r) return 0;
    return pref[r] - pref[l - 1];
}

void addRangeDiff(vector<ll> &diff, int l, int r, ll val) { // diff size n + 2
    if (l > r) return;
    diff[l] += val;
    diff[r + 1] -= val;
}

vector<ll> buildFromDiff(int n, const vector<ll> &diff) {
    vector<ll> res(n + 1, 0);
    for (int i = 1; i <= n; i++) res[i] = res[i - 1] + diff[i];
    return res;
}

vector<vector<ll>> buildPref2D(int R, int C, const vector<vector<ll>> &a) { // 1-based
    vector<vector<ll>> pref(R + 1, vector<ll>(C + 1, 0));
    for (int i = 1; i <= R; i++)
        for (int j = 1; j <= C; j++)
            pref[i][j] = a[i][j] + pref[i - 1][j] + pref[i][j - 1] - pref[i - 1][j - 1];
    return pref;
}

ll getRect2D(const vector<vector<ll>> &pref, int x1, int y1, int x2, int y2) {
    if (x1 > x2 || y1 > y2) return 0;
    return pref[x2][y2] - pref[x1 - 1][y2] - pref[x2][y1 - 1] + pref[x1 - 1][y1 - 1];
}`,
  },
  {
    id: 'string-getline-bigmod',
    category: 'string_geo',
    tier: 'school',
    isCore20: true,
    title: '5. Xử lý Xâu (getline, stringstream) & Chia dư số cực lớn bigMod',
    recognition: 'Tách từ trên một dòng có nhiều khoảng trắng, hoặc tính S mod m với S có tới 10⁵ chữ số (có thể âm).',
    complexity: 'Thời gian: O(|S|) | Bộ nhớ: O(|S|)',
    usage: 'Gọi splitWords(line) để tách từ, hoặc bigMod(s, m) để tính s mod m luôn nằm trong [0, m - 1].',
    traps: [
      'Quên viết cin >> ws; giữa cin >> n và getline(cin, line) làm getline đọc phải dòng trống thừa.',
      'Không xử lý dấu \'-\' ở đầu chuỗi s trong bigMod khiến kết quả âm hoặc đọc nhầm ký tự \'-\'.',
      'Khi s âm và phần dư res != 0, quên đổi thành (m - res) % m.',
    ],
    code: `vector<string> splitWords(const string &line) {
    stringstream ss(line);
    vector<string> words;
    string w;
    while (ss >> w) words.pb(w);
    return words;
}

ll bigMod(const string &s, ll m) {
    if (s.empty() || m <= 0) return 0;
    bool neg = (s[0] == '-');
    int start = (s[0] == '-' || s[0] == '+') ? 1 : 0;
    ll res = 0;
    for (int i = start; i < sz(s); i++) {
        if (s[i] >= '0' && s[i] <= '9') {
            res = (res * 10 + (s[i] - '0')) % m;
        }
    }
    if (neg && res != 0) return (m - res) % m;
    return res;
}`,
  },
  {
    id: 'stl-combo-lb-multiset',
    category: 'array_search',
    tier: 'school',
    isCore20: true,
    title: '6. Combo STL ăn điểm nhanh (lower_bound/upper_bound & multiset)',
    recognition: 'Đếm nhanh số phần tử trong đoạn giá trị [L, R] trên mảng đã sort, hoặc xóa đúng 1 phần tử trong multiset.',
    complexity: 'Thời gian: O(log N) | Bộ nhớ: O(1)',
    usage: 'Gọi countInRange(a, L, R) (với a đã sort tăng dần) và eraseOne(ms, x) để xóa đúng 1 bản sao của x.',
    traps: [
      'Gọi ms.erase(x) trực tiếp sẽ xóa SẠCH mọi phần tử có giá trị x → phải dùng ms.find(x).',
      'Quên kiểm tra it != ms.end() trước khi gọi ms.erase(it) gây Runtime Error.',
      'Quên chặn if (L > R) return 0; trong countInRange.',
    ],
    code: `int countInRange(const vector<ll> &a, ll L, ll R) { // a da sort tang dan
    if (L > R || a.empty()) return 0;
    auto itR = upper_bound(all(a), R);
    auto itL = lower_bound(all(a), L);
    return (int)(itR - itL);
}

bool eraseOne(multiset<ll> &ms, ll x) {
    auto it = ms.find(x);
    if (it == ms.end()) return false;
    ms.erase(it);
    return true;
}`,
  },
  {
    id: 'kadane-max-subarray',
    category: 'dp',
    tier: 'school',
    isCore20: true,
    title: '7. Thuật toán Kadane — Tổng đoạn con liên tiếp lớn nhất O(N)',
    recognition: 'Tìm tổng lớn nhất của một đoạn con liên tiếp khác rỗng trong mảng N ≤ 2·10⁵ (có thể toàn số âm).',
    complexity: 'Thời gian: O(N) | Bộ nhớ: O(1)',
    usage: 'Gọi maxSubarraySum(a) với mảng 0-based (trả về 0 nếu mảng rỗng).',
    traps: [
      'Khởi tạo cur = best = 0 khiến mảng toàn số âm trả về 0 sai (phải khởi tạo cur = best = a[0]).',
      'Quên chặn if (a.empty()) return 0; trước khi đọc a[0].',
      'Dùng kiểu int khi tổng đoạn vượt 2·10⁹.',
    ],
    code: `ll maxSubarraySum(const vector<ll> &a) {
    if (a.empty()) return 0;
    ll cur = a[0], best = a[0];
    for (int i = 1; i < sz(a); i++) {
        cur = max(a[i], cur + a[i]);
        ckmax(best, cur);
    }
    return best;
}`,
  },
  {
    id: 'greedy-struct-cmp',
    category: 'greedy_two_pointers',
    tier: 'school',
    isCore20: true,
    title: '8. Tham lam + Hàm cmp cho struct (Nhân chéo nguyên)',
    recognition: 'Sắp xếp công việc theo tỷ lệ Wᵢ / Tᵢ (Exchange Argument) hoặc đa tiêu chí với struct.',
    complexity: 'Thời gian: O(N log N) | Bộ nhớ: O(N)',
    usage: 'Định nghĩa struct Job, gọi sort(all(jobs), cmpRatio); để sắp xếp giảm dần theo w / t an toàn tuyệt đối.',
    traps: [
      'Dùng <= hoặc >= trong cmpRatio gây Segmentation Fault (vi phạm Strict Weak Ordering).',
      'Dùng __int128 trần không bọc #ifdef __SIZEOF_INT128__ sẽ lỗi biên dịch trên MinGW 32-bit.',
      'Chia double (1.0 * a.w / a.t) gây sai số dẫn đến WA.',
    ],
    code: `struct Job {
    ll w, t;
    int id;
};

bool cmpRatio(const Job &a, const Job &b) {
#ifdef __SIZEOF_INT128__
    __int128 lhs = (__int128)a.w * b.t;
    __int128 rhs = (__int128)b.w * a.t;
#else
    ll lhs = a.w * b.t;
    ll rhs = b.w * a.t;
#endif
    if (lhs != rhs) return lhs > rhs;
    return a.id < b.id;
}`,
  },
  {
    id: 'next-permutation-brute',
    category: 'greedy_two_pointers',
    tier: 'school',
    isCore20: true,
    title: '9. Sinh hoán vị next_permutation — Vét Subtask N ≤ 10',
    recognition: 'N ≤ 10 (Subtask 1/2), cần thử mọi thứ tự hoán vị của 1..N để ăn chắc điểm hoặc làm brute.cpp.',
    complexity: 'Thời gian: O(N! · N) | Bộ nhớ: O(N)',
    usage: 'Gọi brutePermutations(n) (chặn n <= 0 trả về 0), tùy biến hàm đánh giá bên trong vòng do { ... } while.',
    traps: [
      'Quên sắp xếp tăng dần (hoặc iota(all(p), 1)) trước khi gọi next_permutation làm sót cấu hình.',
      'Dùng while (next_permutation(...)) thay vì do { ... } while làm bỏ qua hoán vị đầu tiên.',
      'Chạy khi n > 11 gây TLE (12! ≈ 4.79·10⁸).',
    ],
    code: `ll brutePermutations(int n) {
    if (n <= 0) return 0;
    vector<int> p(n);
    iota(all(p), 1);
    ll best = -INF;
    do {
        ll score = 0;
        for (int i = 0; i < n; i++) score += 1LL * (i + 1) * p[i];
        ckmax(best, score);
    } while (next_permutation(all(p)));
    return best;
}`,
  },
  {
    id: 'bitmask-backtrack-subtask',
    category: 'greedy_two_pointers',
    tier: 'school',
    isCore20: true,
    title: '10. Vét cạn Bitmask O(2ⁿ) & Quay lui cắt nhánh',
    recognition: 'N ≤ 20, chọn tập con có tổng ≤ limit lớn nhất để ăn Subtask nhỏ hoặc làm code trâu.',
    complexity: 'Thời gian: O(2ⁿ · N) | Bộ nhớ: O(1) / O(N)',
    usage: 'Gọi bestSubsetSum(a, limit) cho bitmask, hoặc backtrackSubset(0, 0, limit, a, best) với ll best = -INF;.',
    traps: [
      'Khởi tạo best = 0 làm sai khi limit < 0 hoặc toàn bộ tập hợp đều có tổng âm.',
      'Dùng (1 << i) thay vì MASK(i) gây tràn int khi i ≥ 31.',
      'Không cắt nhánh sớm khi tất cả phần tử dương vượt limit làm quay lui bị TLE.',
    ],
    code: `ll bestSubsetSum(const vector<ll> &a, ll limit) {
    int n = sz(a);
    ll best = -INF;
    for (int mask = 0; mask < MASK(n); mask++) {
        ll sum = 0;
        for (int i = 0; i < n; i++) {
            if (BIT(mask, i)) sum += a[i];
        }
        if (sum <= limit) ckmax(best, sum);
    }
    return best;
}

void backtrackSubset(int idx, ll curSum, ll limit, const vector<ll> &a, ll &best) {
    if (idx == sz(a)) {
        if (curSum <= limit) ckmax(best, curSum);
        return;
    }
    backtrackSubset(idx + 1, curSum, limit, a, best);
    backtrackSubset(idx + 1, curSum + a[idx], limit, a, best);
}`,
  },

  // ============================================================================
  // 🔵 CẤP CỤM (tier: "cluster", 11 dạng)
  // ============================================================================
  {
    id: 'combinatorics-ncr',
    category: 'math',
    tier: 'cluster',
    isCore20: true,
    title: '11. Nghịch đảo Modulo & Tổ hợp C(n, k) mod MOD',
    recognition: 'Đếm số cách chọn K phần tử, đi trên lưới, chia kẹo Euler với N < MOD và MOD nguyên tố (10⁹ + 7).',
    complexity: 'Thời gian: O(N + log MOD) dựng, O(1) mỗi C(n, r) | Bộ nhớ: O(N)',
    usage: 'Gọi initComb(MAXN - 1); 1 lần duy nhất trong main() trước while (t--) (yêu cầu MOD nguyên tố và n < MOD), rồi gọi nCr(n, r).',
    traps: [
      'Áp dụng Fermat nhỏ khi MOD không phải số nguyên tố hoặc n ≥ MOD (fact[MOD] % MOD == 0).',
      'Quên kiểm tra r < 0 || r > n trả về 0 gây truy cập âm mảng.',
      'Nhân fact[n] * invFact[r] * invFact[n - r] không % MOD ở giữa gây tràn long long.',
    ],
    code: `ll fact[MAXN], invFact[MAXN];

void initComb(int n) {
    fact[0] = invFact[0] = 1;
    for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i % MOD;
    invFact[n] = binPow(fact[n], MOD - 2);
    for (int i = n - 1; i >= 1; i--) invFact[i] = invFact[i + 1] * (i + 1) % MOD;
}

ll nCr(int n, int r) {
    if (r < 0 || r > n) return 0;
    return fact[n] * invFact[r] % MOD * invFact[n - r] % MOD;
}`,
  },
  {
    id: 'coordinate-compression',
    category: 'array_search',
    tier: 'cluster',
    isCore20: true,
    title: '12. Nén tọa độ compress (Đưa Aᵢ ≤ 10⁹ về 1…K)',
    recognition: 'Giá trị lên tới ±10⁹ nhưng N ≤ 2·10⁵ và cần dùng giá trị làm chỉ số mảng đếm hoặc Fenwick Tree (BIT).',
    complexity: 'Thời gian: O(N log N) | Bộ nhớ: O(N)',
    usage: 'Gọi vector<int> b = compress(a); trả về mảng mới có giá trị trong [1..K] giữ nguyên thứ tự lớn/bé.',
    traps: [
      'Quên sort(all(vals)) trước khi gọi unique(all(vals)).',
      'Quên +1 khi dùng kết quả làm chỉ số cho BIT (1-based).',
      'Chỉ nén mảng A mà quên gộp thêm giá trị của truy vấn Q vào trước khi nén.',
    ],
    code: `vector<int> compress(const vector<ll> &a) {
    vector<ll> vals = a;
    sort(all(vals));
    vals.erase(unique(all(vals)), vals.end());
    vector<int> res(sz(a));
    for (int i = 0; i < sz(a); i++) {
        res[i] = (int)(lower_bound(all(vals), a[i]) - vals.begin()) + 1;
    }
    return res;
}`,
  },
  {
    id: 'binary-search-answer',
    category: 'array_search',
    tier: 'cluster',
    isCore20: true,
    title: '13. Chặt nhị phân trên đáp án & Chặt nhị phân số thực 100 bước',
    recognition: 'Tìm "LỚN NHẤT của giá trị nhỏ nhất", "NHỎ NHẤT của giá trị lớn nhất", hoặc bài hình học/vận tốc sai số 10⁻⁶.',
    complexity: 'Thời gian: O(N log(MaxVal)) / O(100·N) | Bộ nhớ: O(1)',
    usage: 'Cài checkAns(mid) / checkReal(mid), rồi gọi findMinAns(lo, hi), findMaxAns(lo, hi) hoặc bsReal(lo, hi).',
    traps: [
      'Viết mid = (lo + hi) / 2 bị tràn số khi lo + hi > 2⁶³ - 1 → phải viết lo + (hi - lo) / 2.',
      'Chặt nhị phân số thực dùng while (hi - lo > 1e-9) dễ lặp vô tận → lặp cố định 100 bước với lo + (hi - lo) / 2.0L.',
      'Khởi tạo ans = -1 để nhận biết trường hợp không có đáp án thỏa mãn.',
    ],
    code: `bool checkAns(ll mid) {
    return mid >= 0; // Thay bang dieu kien kiem tra theo de bai
}

ll findMinAns(ll lo, ll hi) {
    ll ans = -1;
    while (lo <= hi) {
        ll mid = lo + (hi - lo) / 2;
        if (checkAns(mid)) { ans = mid; hi = mid - 1; }
        else lo = mid + 1;
    }
    return ans;
}

ll findMaxAns(ll lo, ll hi) {
    ll ans = -1;
    while (lo <= hi) {
        ll mid = lo + (hi - lo) / 2;
        if (checkAns(mid)) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return ans;
}

bool checkReal(ld mid) {
    return mid >= 0.0L; // Thay bang dieu kien so thuc theo de bai
}

ld bsReal(ld lo, ld hi) {
    for (int step = 0; step < 100; step++) {
        ld mid = lo + (hi - lo) / 2.0L;
        if (checkReal(mid)) hi = mid;
        else lo = mid;
    }
    return lo + (hi - lo) / 2.0L;
}`,
  },
  {
    id: 'two-pointers',
    category: 'greedy_two_pointers',
    tier: 'cluster',
    isCore20: true,
    title: '14. Hai con trỏ / Cửa sổ trượt (Sliding Window)',
    recognition: 'Đếm số đoạn con hoặc tìm độ dài đoạn con dài nhất có tổng ≤ S trên mảng SỐ KHÔNG ÂM (Aᵢ ≥ 0).',
    complexity: 'Thời gian: O(N) | Bộ nhớ: O(1)',
    usage: 'Gọi countSubarraysAtMostS(a, S) hoặc longestSubarrayAtMostS(a, S) với mảng 0-based.',
    traps: [
      'Áp dụng Two Pointers khi mảng có số âm (tính đơn điệu bị phá vỡ -> phải dùng Prefix Sum + BIT).',
      'Quên dùng ll cho sum và ans (số đoạn lên tới 2·10¹⁰).',
      'Quên điều kiện l <= r trong vòng while (l <= r && sum > S) khi S < 0.',
    ],
    code: `ll countSubarraysAtMostS(const vector<ll> &a, ll S) {
    ll sum = 0, ans = 0;
    int l = 0;
    for (int r = 0; r < sz(a); r++) {
        sum += a[r];
        while (l <= r && sum > S) {
            sum -= a[l];
            l++;
        }
        ans += (r - l + 1);
    }
    return ans;
}

int longestSubarrayAtMostS(const vector<ll> &a, ll S) {
    ll sum = 0;
    int l = 0, best = 0;
    for (int r = 0; r < sz(a); r++) {
        sum += a[r];
        while (l <= r && sum > S) {
            sum -= a[l];
            l++;
        }
        ckmax(best, r - l + 1);
    }
    return best;
}`,
  },
  {
    id: 'dp-1d-2d-grid',
    category: 'dp',
    tier: 'cluster',
    isCore20: true,
    title: '15. DP 1D cơ bản & DP Lưới 2D (Đếm đường đi)',
    recognition: 'Robot đi từ (1, 1) đến (R, C) chỉ đi phải/xuống tránh ô \'#\', đếm số cách mod MOD.',
    complexity: 'Thời gian: O(R · C) | Bộ nhớ: O(R · C)',
    usage: 'Gọi countGridPaths(R, C, grid) với grid 0-based (kích thước R dòng × C cột).',
    traps: [
      'Quên chặn if (R <= 0 || C <= 0 || grid[0][0] == \'#\') return 0;.',
      'Quên chia dư % MOD ở mỗi bước cộng khiến tổng vượt giới hạn long long.',
      'Khởi tạo dp[0][1] = 1 làm nhầm khi ô (1, 1) là vật cản.',
    ],
    code: `ll countGridPaths(int R, int C, const vector<string> &grid) {
    if (R <= 0 || C <= 0 || grid[0][0] == '#') return 0;
    vector<vector<ll>> dp(R + 1, vector<ll>(C + 1, 0));
    dp[1][1] = 1;
    for (int i = 1; i <= R; i++) {
        for (int j = 1; j <= C; j++) {
            if ((i == 1 && j == 1) || grid[i - 1][j - 1] == '#') continue;
            dp[i][j] = (dp[i - 1][j] + dp[i][j - 1]) % MOD;
        }
    }
    return dp[R][C];
}`,
  },
  {
    id: 'dp-knapsack',
    category: 'dp',
    tier: 'cluster',
    isCore20: true,
    title: '16. DP Cái túi 0/1 & Cái túi vô hạn (Mảng 1D)',
    recognition: 'Chọn tập vật tổng trọng lượng ≤ W để tổng giá trị lớn nhất (0/1 → duyệt ngược; vô hạn → duyệt xuôi).',
    complexity: 'Thời gian: O(N · W) | Bộ nhớ: O(W)',
    usage: 'Gọi knapsack01(w, v, W) hoặc knapsackUnbounded(w, v, W).',
    traps: [
      'Cái túi 0/1 duyệt xuôi khiến 1 vật bị lấy nhiều lần; Cái túi vô hạn gặp w[i] <= 0 sẽ lặp vô tận nếu không chặn.',
      'Nếu đề yêu cầu tổng trọng lượng ĐÚNG BẰNG W (thay vì ≤ W): phải khởi tạo dp = -INF, dp[0] = 0.',
      'Quên chặn if (W < 0) return 0; hoặc bỏ qua w[i] > W.',
    ],
    code: `ll knapsack01(const vector<int> &w, const vector<ll> &v, int W) {
    if (W < 0) return 0;
    vector<ll> dp(W + 1, 0);
    for (int i = 0; i < sz(w); i++) {
        if (w[i] < 0 || w[i] > W) continue;
        for (int j = W; j >= w[i]; j--) {
            ckmax(dp[j], dp[j - w[i]] + v[i]);
        }
    }
    return dp[W];
}

ll knapsackUnbounded(const vector<int> &w, const vector<ll> &v, int W) {
    if (W < 0) return 0;
    vector<ll> dp(W + 1, 0);
    for (int i = 0; i < sz(w); i++) {
        if (w[i] <= 0 || w[i] > W) continue;
        for (int j = w[i]; j <= W; j++) {
            ckmax(dp[j], dp[j - w[i]] + v[i]);
        }
    }
    return dp[W];
}`,
  },
  {
    id: 'dp-lis-nlogn',
    category: 'dp',
    tier: 'cluster',
    isCore20: true,
    title: '17. Dãy con tăng dài nhất (LIS) O(N log N) + Truy vết',
    recognition: 'Tìm độ dài hoặc in ra dãy con tăng dài nhất với N ≤ 2·10⁵ (DP O(N²) sẽ bị TLE).',
    complexity: 'Thời gian: O(N log N) | Bộ nhớ: O(N)',
    usage: 'Gọi getLIS(a) trả về vector các phần tử thuộc dãy con tăng ngặt dài nhất.',
    traps: [
      'Lấy trực tiếp mảng tail làm đáp án LIS là SAI (tail chỉ giữ giá trị kết thúc nhỏ nhất).',
      'Dùng lower_bound cho tăng NGẶT (<), còn KHÔNG GIẢM (≤) phải đổi thành upper_bound.',
      'Quên chặn if (n == 0) return {}; hoặc quên reverse(all(lis)).',
    ],
    code: `vector<ll> getLIS(const vector<ll> &a) {
    int n = sz(a);
    if (n == 0) return {};
    vector<ll> tail;
    vector<int> tailIdx, par(n, -1);
    for (int i = 0; i < n; i++) {
        int pos = (int)(lower_bound(all(tail), a[i]) - tail.begin());
        if (pos == sz(tail)) { tail.pb(a[i]); tailIdx.pb(i); }
        else { tail[pos] = a[i]; tailIdx[pos] = i; }
        if (pos > 0) par[i] = tailIdx[pos - 1];
    }
    vector<ll> lis;
    for (int cur = tailIdx.back(); cur != -1; cur = par[cur]) lis.pb(a[cur]);
    reverse(all(lis));
    return lis;
}`,
  },
  {
    id: 'dp-lcs',
    category: 'dp',
    tier: 'cluster',
    isCore20: true,
    title: '18. Xâu con chung dài nhất (LCS) & Truy vết xâu',
    recognition: 'Cho 2 xâu S, T (|S|, |T| ≤ 3000), tìm độ dài hoặc in ra xâu con chung dài nhất.',
    complexity: 'Thời gian: O(|S| · |T|) | Bộ nhớ: O(|S| · |T|)',
    usage: 'Gọi getLCS(s, t) trả về xâu con chung dài nhất của s và t.',
    traps: [
      'Lệch chỉ số 0-based của string với 1-based của bảng dp (nhớ so sánh s[i - 1] == t[j - 1]).',
      'Quên reverse(all(res)) khi truy vết ngược từ (n, m) về (0, 0).',
      'Nếu |S|·|T| lên tới 10⁷ và chỉ hỏi độ dài → dùng mảng lăn 1D tránh MLE.',
    ],
    code: `string getLCS(const string &s, const string &t) {
    int n = sz(s), m = sz(t);
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    string res;
    int i = n, j = m;
    while (i > 0 && j > 0) {
        if (s[i - 1] == t[j - 1]) { res.pb(s[i - 1]); i--; j--; }
        else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
        else j--;
    }
    reverse(all(res));
    return res;
}`,
  },
  {
    id: 'dfs-bfs-adj',
    category: 'graph_tree',
    tier: 'cluster',
    isCore20: true,
    title: '19. DFS / BFS danh sách kề (Thành phần liên thông & Đường ngắn nhất)',
    recognition: 'Đếm thành phần liên thông, kiểm tra 2 đỉnh nối được tới nhau, hoặc đường đi ít cạnh nhất không trọng số.',
    complexity: 'Thời gian: O(V + E) | Bộ nhớ: O(V + E)',
    usage: 'Đẩy cạnh vào adjG[u].pb(v), gọi dfsComp(u) cho các đỉnh !visG[u], hoặc gọi bfsShortest(n, start).',
    traps: [
      'Quên reset adjG[1..n] và visG[1..n] giữa các bộ test trong while (t--).',
      'Đánh dấu visited lúc pop khỏi queue thay vì lúc push vào queue (gây push trùng TLE/MLE).',
      'Chặn if (n <= 0 || start < 1 || start > n) trong bfsShortest để tránh RTE.',
    ],
    code: `vector<int> adjG[MAXN];
bool visG[MAXN];

void dfsComp(int u) {
    visG[u] = true;
    for (int v : adjG[u]) {
        if (!visG[v]) dfsComp(v);
    }
}

vector<int> bfsShortest(int n, int start) {
    if (n <= 0 || start < 1 || start > n) return {};
    vector<int> dist(n + 1, -1);
    queue<int> q;
    dist[start] = 0;
    q.push(start);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adjG[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist;
}`,
  },
  {
    id: 'bfs-grid-multisource',
    category: 'graph_tree',
    tier: 'cluster',
    isCore20: true,
    title: '20. BFS Lưới 2D (dx[], dy[]) & BFS Đa nguồn',
    recognition: 'Thoát mê cung, lửa cháy lan từ nhiều điểm xuất phát cùng lúc đến mọi ô trên bảng R × C.',
    complexity: 'Thời gian: O(R · C) | Bộ nhớ: O(R · C)',
    usage: 'Đưa các tọa độ {sx, sy} vào sources rồi gọi bfsMultiSourceGrid(R, C, grid, sources).',
    traps: [
      'Chạy BFS riêng cho từng nguồn gây TLE O(K · R · C) → đẩy tất cả nguồn hợp lệ vào cùng 1 queue.',
      'Nguồn nằm ngoài biên, trùng ô \'#\', hoặc trùng tọa độ nhau nếu không lọc sẽ gây RTE / sai dist.',
      'Quên kiểm tra 0 ≤ nx < R && 0 ≤ ny < C trước khi truy cập grid[nx][ny].',
    ],
    code: `vector<vector<int>> bfsMultiSourceGrid(int R, int C, const vector<string> &grid, const vector<pii> &sources) {
    if (R <= 0 || C <= 0) return {};
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pii> q;
    for (auto [sx, sy] : sources) {
        if (sx < 0 || sx >= R || sy < 0 || sy >= C) continue;
        if (grid[sx][sy] == '#' || dist[sx][sy] != -1) continue;
        dist[sx][sy] = 0;
        q.push({sx, sy});
    }
    while (!q.empty()) {
        auto [x, y] = q.front(); q.pop();
        for (int dir = 0; dir < 4; dir++) {
            int nx = x + dx[dir], ny = y + dy[dir];
            if (nx < 0 || nx >= R || ny < 0 || ny >= C) continue;
            if (grid[nx][ny] == '#' || dist[nx][ny] != -1) continue;
            dist[nx][ny] = dist[x][y] + 1;
            q.push({nx, ny});
        }
    }
    return dist;
}`,
  },
  {
    id: 'dijkstra-minheap',
    category: 'graph_tree',
    tier: 'cluster',
    isCore20: true,
    title: '21. Dijkstra Min-Heap (if (d > dist[u]) continue; + ckmin)',
    recognition: 'Đường đi ngắn nhất từ 1 đỉnh trên đồ thị có trọng số KHÔNG ÂM (w ≥ 0).',
    complexity: 'Thời gian: O((V + E) log V) | Bộ nhớ: O(V + E)',
    usage: 'Lưu cạnh {v, w} vào adjW[u].pb({v, w}); rồi gọi dijkstra(n, start) trả về dist[1..n].',
    traps: [
      'Quên dòng if (d > dist[u]) continue; khiến đỉnh bị duyệt lại nhiều lần gây TLE.',
      'Dùng priority_queue mặc định (Max-Heap) mà thiếu greater<pll>.',
      'Khai báo dist kiểu int hoặc quên reset adjW[1..n] giữa các test.',
    ],
    code: `vector<pll> adjW[MAXN]; // {dinh ke, trong so}

vector<ll> dijkstra(int n, int start) {
    if (n <= 0 || start < 1 || start > n) return {};
    vector<ll> dist(n + 1, INF);
    priority_queue<pll, vector<pll>, greater<pll>> pq;
    dist[start] = 0;
    pq.push({0, start});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adjW[u]) {
            if (ckmin(dist[v], dist[u] + w)) {
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
  },

  // ============================================================================
  // 🟣 CẤP THÀNH PHỐ / TỈNH (tier: "city", 12 dạng)
  // ============================================================================
  {
    id: 'meet-in-the-middle',
    category: 'greedy_two_pointers',
    tier: 'city',
    isCore20: false,
    title: '22. Meet in the Middle (N ≤ 40)',
    recognition: 'N ≤ 40, chọn tập con có tổng ≤ S lớn nhất (S ≤ 10¹⁵, có thể có số âm nên không DP cái túi được).',
    complexity: 'Thời gian: O(2^(N/2) · (N/2)) | Bộ nhớ: O(2^(N/2))',
    usage: 'Gọi mitmMaxSum(a, S) chia đôi mảng thành 2 nửa, sort nửa phải rồi chặt nhị phân bằng upper_bound.',
    traps: [
      'Dùng std::map để lưu 2²⁰ trạng thái gây TLE và MLE → phải dùng vector<ll> + sort + upper_bound.',
      'Viết if (x > S) continue; hoặc khởi tạo ans = 0 sẽ sai khi mảng có số âm (bù trừ nhau <= S).',
      'Không có phần tử rỗng sẽ sai nếu ans = -INF không cho phép tập rỗng.',
    ],
    code: `vector<ll> genHalfSums(const vector<ll> &a, int l, int r) {
    int len = r - l;
    vector<ll> sums;
    sums.reserve(MASK(len));
    for (int mask = 0; mask < MASK(len); mask++) {
        ll s = 0;
        for (int i = 0; i < len; i++) if (BIT(mask, i)) s += a[l + i];
        sums.pb(s);
    }
    return sums;
}

ll mitmMaxSum(const vector<ll> &a, ll S) {
    int mid = sz(a) / 2;
    vector<ll> L = genHalfSums(a, 0, mid);
    vector<ll> R = genHalfSums(a, mid, sz(a));
    sort(all(R));
    ll ans = -INF;
    for (ll x : L) {
        auto it = upper_bound(all(R), S - x);
        if (it != R.begin()) ckmax(ans, x + *prev(it));
    }
    return ans;
}`,
  },
  {
    id: 'monotonic-stack',
    category: 'monotonic',
    tier: 'city',
    isCore20: false,
    title: '23. Monotonic Stack (Gần nhất trái/phải & Histogram)',
    recognition: 'Tìm phần tử nhỏ/lớn hơn gần nhất bên trái/phải, hoặc diện tích hình chữ nhật lớn nhất (Histogram).',
    complexity: 'Thời gian: O(N) | Bộ nhớ: O(N)',
    usage: 'Gọi maxHistogramArea(n, h) với h 1-based (size n + 1).',
    traps: [
      'Gọi st.top() khi chưa kiểm tra !st.empty() gây Runtime Error.',
      'Chiều rộng đoạn [L[i] + 1 .. R[i] - 1] là R[i] - L[i] - 1 (rất dễ nhầm thành R[i] - L[i]).',
      'Quên chặn if (n <= 0) return 0;.',
    ],
    code: `ll maxHistogramArea(int n, const vector<ll> &h) { // h 1-based
    if (n <= 0) return 0;
    vector<int> L(n + 1, 0), R(n + 1, n + 1);
    stack<int> st;
    for (int i = 1; i <= n; i++) {
        while (!st.empty() && h[st.top()] >= h[i]) st.pop();
        L[i] = st.empty() ? 0 : st.top();
        st.push(i);
    }
    while (!st.empty()) st.pop();
    for (int i = n; i >= 1; i--) {
        while (!st.empty() && h[st.top()] >= h[i]) st.pop();
        R[i] = st.empty() ? n + 1 : st.top();
        st.push(i);
    }
    ll ans = 0;
    for (int i = 1; i <= n; i++) ckmax(ans, h[i] * (R[i] - L[i] - 1));
    return ans;
}`,
  },
  {
    id: 'monotonic-deque',
    category: 'monotonic',
    tier: 'city',
    isCore20: false,
    title: '24. Monotonic Deque (Min/Max cửa sổ độ dài K)',
    recognition: 'Tìm Min hoặc Max của mọi cửa sổ độ dài K trượt trên mảng N ≤ 10⁶.',
    complexity: 'Thời gian: O(N) | Bộ nhớ: O(K)',
    usage: 'Gọi slidingWindowMin(a, k) trả về mảng min của từng cửa sổ (0-based).',
    traps: [
      'Lưu giá trị a[i] vào deque thay vì CHỈ SỐ i nên không biết khi nào phần tử đầu trượt ra ngoài.',
      'Quên chặn if (k <= 0 || k > sz(a)) return {};.',
      'In kết quả trước khi cửa sổ đủ K phần tử (phải đợi i >= k - 1).',
    ],
    code: `vector<ll> slidingWindowMin(const vector<ll> &a, int k) {
    if (k <= 0 || k > sz(a)) return {};
    deque<int> dq; // Luu chi so
    vector<ll> res;
    for (int i = 0; i < sz(a); i++) {
        while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();
        dq.pb(i);
        if (i >= k - 1) res.pb(a[dq.front()]);
    }
    return res;
}`,
  },
  {
    id: 'dp-interval',
    category: 'dp',
    tier: 'city',
    isCore20: false,
    title: '25. DP Đoạn (Interval DP — Lặp theo độ dài len tăng dần)',
    recognition: 'Gộp 2 đống sỏi kề nhau, nhân dãy ma trận, cắt thanh gỗ với N ≤ 500.',
    complexity: 'Thời gian: O(N³) | Bộ nhớ: O(N²)',
    usage: 'Gọi minMergeStones(n, a) (a 1-based) trả về tổng chi phí gộp nhỏ nhất.',
    traps: [
      'Lặp l từ 1..n thay vì lặp độ dài len tăng dần khiến trạng thái con chưa được tính.',
      'Quên chặn if (n <= 1) return 0; hoặc quên đặt dp[i][i] = 0.',
      'Dùng int thay vì ll khi chi phí cộng dồn vượt 2·10⁹.',
    ],
    code: `ll minMergeStones(int n, const vector<ll> &a) { // a 1-based
    if (n <= 1) return 0;
    vector<ll> pref(n + 1, 0);
    for (int i = 1; i <= n; i++) pref[i] = pref[i - 1] + a[i];
    vector<vector<ll>> dp(n + 1, vector<ll>(n + 1, INF));
    for (int i = 1; i <= n; i++) dp[i][i] = 0;
    for (int len = 2; len <= n; len++) {
        for (int l = 1; l + len - 1 <= n; l++) {
            int r = l + len - 1;
            ll sumLR = pref[r] - pref[l - 1];
            for (int k = l; k < r; k++) {
                ckmin(dp[l][r], dp[l][k] + dp[k + 1][r] + sumLR);
            }
        }
    }
    return dp[1][n];
}`,
  },
  {
    id: 'dp-bitmask',
    category: 'dp',
    tier: 'city',
    isCore20: false,
    title: '26. DP Trạng thái (Bitmask DP — N ≤ 20)',
    recognition: 'N ≤ 20, bài toán người du lịch (TSP), phân công N việc cho N người.',
    complexity: 'Thời gian: O(N² · 2ⁿ) | Bộ nhớ: O(N · 2ⁿ)',
    usage: 'Gọi tspBitmask(n, cost) (trải phẳng mảng 1 chiều dp[mask * n + u] tối ưu cache & RAM).',
    traps: [
      'Dùng vector<vector<ll>> tốn thêm 2²⁰ header vector gây MLE → trải phẳng 1D dp(MASK(n) * n, INF).',
      'Quên kiểm tra dp[mask * n + u] < INF trước khi cộng cost[u][0] hoặc cost[u][v].',
      'Quên chặn if (n <= 0) return 0;.',
    ],
    code: `ll tspBitmask(int n, const vector<vector<ll>> &cost) {
    if (n <= 0) return 0;
    int totalMask = (int)MASK(n);
    vector<ll> dp(totalMask * n, INF);
    dp[1 * n + 0] = 0; // mask = MASK(0) = 1, u = 0
    for (int mask = 1; mask < totalMask; mask++) {
        for (int u = 0; u < n; u++) {
            ll cur = dp[mask * n + u];
            if (!BIT(mask, u) || cur >= INF) continue;
            for (int v = 0; v < n; v++) {
                if (BIT(mask, v) || cost[u][v] >= INF) continue;
                int nmask = mask | (int)MASK(v);
                ckmin(dp[nmask * n + v], cur + cost[u][v]);
            }
        }
    }
    ll ans = INF;
    int full = totalMask - 1;
    for (int u = 0; u < n; u++) {
        if (dp[full * n + u] < INF && cost[u][0] < INF) {
            ckmin(ans, dp[full * n + u] + cost[u][0]);
        }
    }
    return ans;
}`,
  },
  {
    id: 'floyd-warshall',
    category: 'graph_tree',
    tier: 'city',
    isCore20: false,
    title: '27. Floyd-Warshall (N ≤ 500, vòng k ngoài cùng)',
    recognition: 'N ≤ 500, tìm đường đi ngắn nhất giữa MỌI cặp đỉnh (u, v).',
    complexity: 'Thời gian: O(N³) | Bộ nhớ: O(N²)',
    usage: 'Khởi tạo d[i][i] = 0, d[u][v] = min(d[u][v], w) cho mọi cạnh, rồi gọi floydWarshall(n, d).',
    traps: [
      'Đặt vòng k vào trong (i -> j -> k) thay vì k ở ngoài cùng làm sai kết quả.',
      'Dùng LLONG_MAX làm INF gây tràn âm khi cộng d[i][k] + d[k][j] (INF = 10¹⁸ thì an toàn).',
      'Quên kiểm tra d[i][k] < INF && d[k][j] < INF khi có cạnh âm.',
    ],
    code: `void floydWarshall(int n, vector<vector<ll>> &d) {
    for (int k = 1; k <= n; k++) {
        for (int i = 1; i <= n; i++) {
            if (d[i][k] >= INF) continue;
            for (int j = 1; j <= n; j++) {
                if (d[k][j] < INF) ckmin(d[i][j], d[i][k] + d[k][j]);
            }
        }
    }
}`,
  },
  {
    id: 'dsu-kruskal',
    category: 'graph_tree',
    tier: 'city',
    isCore20: false,
    title: '28. struct DSU & Cây khung nhỏ nhất Kruskal',
    recognition: 'Gộp tập hợp động, kiểm tra chu trình, tìm cây khung nhỏ nhất (MST) với M cạnh.',
    complexity: 'Thời gian: O(M log M) | Bộ nhớ: O(N + M)',
    usage: 'Dùng struct DSU (dùng mảng compSz, không trùng macro sz) hoặc gọi kruskalMST(n, edges).',
    traps: [
      'Đặt tên biến thành viên là sz sẽ đụng macro #define sz(x) gây lỗi biên dịch.',
      'Quên kiểm tra used == n - 1 để trả về -1 khi đồ thị không liên thông.',
      'Quên chặn if (n <= 0) return -1; hoặc if (n == 1) return 0;.',
    ],
    code: `struct DSU {
    vector<int> p, compSz;
    DSU(int n = 0) { init(n); }
    void init(int n) {
        p.resize(n + 1);
        compSz.assign(n + 1, 1);
        iota(all(p), 0);
    }
    int find(int v) { return p[v] == v ? v : p[v] = find(p[v]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (compSz[a] < compSz[b]) swap(a, b);
        p[b] = a; compSz[a] += compSz[b];
        return true;
    }
};

struct Edge { int u, v; ll w; };

ll kruskalMST(int n, vector<Edge> &edges) {
    if (n <= 0) return -1;
    if (n == 1) return 0;
    sort(all(edges), [](const Edge &a, const Edge &b) { return a.w < b.w; });
    DSU dsu(n);
    ll total = 0; int used = 0;
    for (const auto &e : edges) {
        if (dsu.unite(e.u, e.v)) {
            total += e.w;
            if (++used == n - 1) break;
        }
    }
    return used == n - 1 ? total : -1;
}`,
  },
  {
    id: 'topo-sort-kahn',
    category: 'graph_tree',
    tier: 'city',
    isCore20: false,
    title: '29. Sắp xếp Topo (Kahn BFS — Phát hiện chu trình có hướng)',
    recognition: 'Xếp thứ tự công việc có điều kiện u làm trước v, hoặc phát hiện chu trình trên đồ thị có hướng.',
    complexity: 'Thời gian: O(V + E) | Bộ nhớ: O(V + E)',
    usage: 'Gọi topoSort(n, adj), nếu sz(order) < n thì đồ thị có chu trình.',
    traps: [
      'Nhầm lẫn bậc vào (in-degree) với bậc ra khi đếm indeg.',
      'Đề yêu cầu thứ tự từ điển nhỏ nhất nhưng dùng queue thường thay vì priority_queue Min-Heap.',
      'Quên chặn if (n <= 0) return {};.',
    ],
    code: `vector<int> topoSort(int n, const vector<vector<int>> &adj) {
    if (n <= 0) return {};
    vector<int> indeg(n + 1, 0);
    for (int u = 1; u <= n; u++)
        for (int v : adj[u]) indeg[v]++;
    queue<int> q;
    for (int i = 1; i <= n; i++) if (indeg[i] == 0) q.push(i);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.pb(u);
        for (int v : adj[u]) {
            if (--indeg[v] == 0) q.push(v);
        }
    }
    return order; // Neu sz(order) < n => Co chu trinh
}`,
  },
  {
    id: 'sparse-table',
    category: 'ds',
    tier: 'city',
    isCore20: false,
    title: '30. Sparse Table (RMQ Min/Max/GCD tĩnh O(1))',
    recognition: 'Mảng tĩnh (không cập nhật), hỏi Min/Max/GCD trên đoạn [l, r] tới 10⁶ lần.',
    complexity: 'Thời gian: O(N log N) dựng, O(1) mỗi truy vấn | Bộ nhớ: O(N log N)',
    usage: 'Khai báo SparseTable sp(a); (a 1-based), rồi gọi sp.queryMin(l, r).',
    traps: [
      'Chỉ dùng O(1) cho phép toán lũy đẳng (Min, Max, GCD) — KHÔNG dùng O(1) cho Tổng.',
      'Quên chặn if (n <= 0) return; trong constructor và if (l > r || n <= 0) return INF; trong queryMin.',
      'Quên ép (int)MASK(k) hoặc tính sai độ dài đoạn r - l + 1.',
    ],
    code: `struct SparseTable {
    int n;
    vector<int> lg;
    vector<vector<ll>> st;
    SparseTable(const vector<ll> &a) { // a 1-based
        n = sz(a) - 1;
        if (n <= 0) return;
        lg.assign(n + 1, 0);
        for (int i = 2; i <= n; i++) lg[i] = lg[i >> 1] + 1;
        int K = lg[n] + 1;
        st.assign(K, vector<ll>(n + 1));
        for (int i = 1; i <= n; i++) st[0][i] = a[i];
        for (int k = 1; k < K; k++)
            for (int i = 1; i + MASK(k) - 1 <= n; i++)
                st[k][i] = min(st[k - 1][i], st[k - 1][i + MASK(k - 1)]);
    }
    ll queryMin(int l, int r) const {
        if (l > r || n <= 0) return INF;
        int k = lg[r - l + 1];
        return min(st[k][l], st[k][r - MASK(k) + 1]);
    }
};`,
  },
  {
    id: 'fenwick-bit',
    category: 'ds',
    tier: 'city',
    isCore20: false,
    title: '31. struct BIT (Fenwick Tree 1-based)',
    recognition: 'Cập nhật cộng tại 1 điểm + truy vấn tổng đoạn [l, r], đếm nghịch thế.',
    complexity: 'Thời gian: O(log N) | Bộ nhớ: O(N)',
    usage: 'Khai báo BIT bit(n); dùng bit.add(idx, delta) và bit.rangeSum(l, r) (1-based).',
    traps: [
      'Truyền idx <= 0 vào add(idx, delta) khiến vòng lặp idx += idx & -idx chạy vô tận.',
      'Quên chặn if (l > r) return 0; trong rangeSum.',
      'Dùng BIT khi giá trị lớn tới 10⁹ mà chưa Nén tọa độ.',
    ],
    code: `struct BIT {
    int n;
    vector<ll> bit;
    BIT(int _n = 0) : n(max(0, _n)), bit(max(0, _n) + 1, 0) {}
    void add(int idx, ll delta) {
        if (idx <= 0) return;
        for (; idx <= n; idx += idx & -idx) bit[idx] += delta;
    }
    ll sum(int idx) const {
        ll res = 0;
        for (; idx > 0; idx -= idx & -idx) res += bit[idx];
        return res;
    }
    ll rangeSum(int l, int r) const {
        if (l > r) return 0;
        return sum(r) - sum(l - 1);
    }
};`,
  },
  {
    id: 'segment-tree-lazy',
    category: 'ds',
    tier: 'city',
    isCore20: false,
    title: '32. struct SegTree + Lazy Propagation',
    recognition: 'Vừa cập nhật đoạn [u, v] vừa truy vấn tổng/min/max trên đoạn [u, v] với Q ≤ 2·10⁵.',
    complexity: 'Thời gian: O(log N) mỗi thao tác | Bộ nhớ: O(4N)',
    usage: 'Khai báo SegTree st(n); gọi st.build(1, 1, n, a), st.update(1, 1, n, u, v, val), st.query(1, 1, n, u, v).',
    traps: [
      'Nếu nâng cấp lên cập nhật GÁN (assign) bằng 0 thì không được dùng if (!lazy[id]) mà phải thêm mảng bool hasLazy[].',
      'Quên gọi push(id, l, r) trong query làm đọc phải giá trị chưa đẩy xuống con.',
      'Quên chặn if (u > v || v < l || r < u) trong update và query.',
    ],
    code: `struct SegTree {
    int n;
    vector<ll> st, lazy;
    SegTree(int _n = 0) : n(max(0, _n)), st(4 * max(0, _n) + 5, 0), lazy(4 * max(0, _n) + 5, 0) {}

    void push(int id, int l, int r) {
        if (!lazy[id]) return;
        int mid = (l + r) >> 1;
        st[id << 1] += lazy[id] * (mid - l + 1);
        lazy[id << 1] += lazy[id];
        st[id << 1 | 1] += lazy[id] * (r - mid);
        lazy[id << 1 | 1] += lazy[id];
        lazy[id] = 0;
    }
    void build(int id, int l, int r, const vector<ll> &a) {
        if (l > r) return;
        if (l == r) { st[id] = a[l]; return; }
        int mid = (l + r) >> 1;
        build(id << 1, l, mid, a);
        build(id << 1 | 1, mid + 1, r, a);
        st[id] = st[id << 1] + st[id << 1 | 1];
    }
    void update(int id, int l, int r, int u, int v, ll val) {
        if (u > v || v < l || r < u) return;
        if (u <= l && r <= v) {
            st[id] += val * (r - l + 1);
            lazy[id] += val;
            return;
        }
        push(id, l, r);
        int mid = (l + r) >> 1;
        update(id << 1, l, mid, u, v, val);
        update(id << 1 | 1, mid + 1, r, u, v, val);
        st[id] = st[id << 1] + st[id << 1 | 1];
    }
    ll query(int id, int l, int r, int u, int v) {
        if (u > v || v < l || r < u) return 0;
        if (u <= l && r <= v) return st[id];
        push(id, l, r);
        int mid = (l + r) >> 1;
        return query(id << 1, l, mid, u, v) + query(id << 1 | 1, mid + 1, r, u, v);
    }
};`,
  },
  {
    id: 'rolling-hash-kmp-z',
    category: 'string_geo',
    tier: 'city',
    isCore20: false,
    title: '33. Double Rolling Hash, KMP (kmpPrefix) & Z-Function (zFunction)',
    recognition: 'So sánh 2 xâu con trong O(1), tìm kiếm xâu mẫu P trong T, đếm chu kỳ / xâu đối xứng.',
    complexity: 'Thời gian: O(|S| + |T|) | Bộ nhớ: O(|S| + |T|)',
    usage: 'Dùng RollingHash rh(s); gọi rh.get(l, r) (1-based), hoặc gọi kmpPrefix(s) / zFunction(s).',
    traps: [
      'Dùng Single Hash dễ bị sinh test đụng độ (collision) → dùng Double Hash (MOD1, MOD2).',
      'Không ép (unsigned char)s[i - 1] khi xâu có ký tự mở rộng dễ bị giá trị âm.',
      'Quên chặn if (l > r) return {0, 0}; trong get(l, r).',
    ],
    code: `struct RollingHash {
    static const ll MOD1 = 1000000007LL;
    static const ll MOD2 = 1000000009LL;
    static const ll BASE = 311;
    vector<ll> h1, p1, h2, p2;
    RollingHash(const string &s) {
        int n = sz(s);
        h1.assign(n + 1, 0); p1.assign(n + 1, 1);
        h2.assign(n + 1, 0); p2.assign(n + 1, 1);
        for (int i = 1; i <= n; i++) {
            ll c = (unsigned char)s[i - 1];
            p1[i] = p1[i - 1] * BASE % MOD1;
            h1[i] = (h1[i - 1] * BASE + c) % MOD1;
            p2[i] = p2[i - 1] * BASE % MOD2;
            h2[i] = (h2[i - 1] * BASE + c) % MOD2;
        }
    }
    pll get(int l, int r) const { // 1-based
        if (l > r) return {0, 0};
        ll v1 = (h1[r] - h1[l - 1] * p1[r - l + 1] % MOD1 + MOD1) % MOD1;
        ll v2 = (h2[r] - h2[l - 1] * p2[r - l + 1] % MOD2 + MOD2) % MOD2;
        return {v1, v2};
    }
};

vector<int> kmpPrefix(const string &s) {
    int n = sz(s);
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}

vector<int> zFunction(const string &s) {
    int n = sz(s);
    vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i <= r) z[i] = min(r - i + 1, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }
    }
    return z;
}`,
  },

  // ============================================================================
  // 🔴 CẤP QUỐC GIA — VOI (tier: "national", 7 dạng)
  // ============================================================================
  {
    id: 'matrix-exponentiation',
    category: 'math',
    tier: 'national',
    isCore20: false,
    title: '34. Nhân Ma trận giải Truy hồi tuyến tính (N ≤ 10¹⁸)',
    recognition: 'Tính F_N của dãy truy hồi tuyến tính bậc K (K ≤ 50, Fibonacci, lát gạch, đếm đường đi độ dài N) với N ≤ 10¹⁸.',
    complexity: 'Thời gian: O(K³ log N) | Bộ nhớ: O(K²)',
    usage: 'Khởi tạo Matrix T(k); điền ma trận chuyển, tính T = matPow(T, n - 1); rồi nhân với vector cơ sở.',
    traps: [
      'Quên dùng ma trận đơn vị (ident = true) khi khởi tạo res trong matPow.',
      'Tràn long long khi cộng dồn nhiều tích → phải % MOD ngay trong vòng lặp j.',
      'Sai số mũ n vs n - 1 (lệch 1 bước chuyển trạng thái).',
    ],
    code: `struct Matrix {
    int n;
    vector<vector<ll>> m;
    Matrix(int _n = 0, bool ident = false) : n(_n), m(_n, vector<ll>(_n, 0)) {
        if (ident) for (int i = 0; i < n; i++) m[i][i] = 1;
    }
    Matrix operator*(const Matrix &o) const {
        Matrix res(n);
        for (int i = 0; i < n; i++)
            for (int k = 0; k < n; k++) if (m[i][k])
                for (int j = 0; j < n; j++)
                    res.m[i][j] = (res.m[i][j] + m[i][k] * o.m[k][j]) % MOD;
        return res;
    }
};

Matrix matPow(Matrix a, ll b) {
    Matrix res(a.n, true);
    while (b > 0) {
        if (b & 1) res = res * a;
        a = a * a;
        b >>= 1;
    }
    return res;
}`,
  },
  {
    id: 'dp-tree-rerooting',
    category: 'dp',
    tier: 'national',
    isCore20: false,
    title: '35. DP trên Cây (Tree DP & Rerooting chuyển gốc O(1))',
    recognition: 'Tính tổng khoảng cách từ MỌI đỉnh đến tất cả các đỉnh khác trên cây (N ≤ 2·10⁵).',
    complexity: 'Thời gian: O(N) | Bộ nhớ: O(N)',
    usage: 'Khai báo TreeReroot tr(n); thêm cạnh tr.addEdge(u, v); rồi gọi tr.solve(1);, đọc kết quả tại tr.ans[u].',
    traps: [
      'Quên gán ans[root] = downSum[root] trước khi gọi dfsReroot.',
      'Quên trừ subSz[v] và cộng (n - subSz[v]) khi chuyển gốc từ u sang v.',
      'Dùng int cho tổng khoảng cách trên cây đường thẳng N = 2·10⁵ gây tràn số.',
    ],
    code: `struct TreeReroot {
    int n;
    vector<vector<int>> g;
    vector<ll> subSz, downSum, ans;

    TreeReroot(int _n = 0) : n(max(0, _n)), g(max(0, _n) + 1), subSz(max(0, _n) + 1, 0), downSum(max(0, _n) + 1, 0), ans(max(0, _n) + 1, 0) {}

    void addEdge(int u, int v) {
        g[u].pb(v); g[v].pb(u);
    }
    void dfsDown(int u, int p) {
        subSz[u] = 1; downSum[u] = 0;
        for (int v : g[u]) if (v != p) {
            dfsDown(v, u);
            subSz[u] += subSz[v];
            downSum[u] += downSum[v] + subSz[v];
        }
    }
    void dfsReroot(int u, int p) {
        for (int v : g[u]) if (v != p) {
            ans[v] = ans[u] - subSz[v] + (n - subSz[v]);
            dfsReroot(v, u);
        }
    }
    void solve(int root = 1) {
        if (n <= 0) return;
        dfsDown(root, 0);
        ans[root] = downSum[root];
        dfsReroot(root, 0);
    }
};`,
  },
  {
    id: 'dp-digit',
    category: 'dp',
    tier: 'national',
    isCore20: false,
    title: '36. Digit DP (Đếm số thỏa điều kiện trong đoạn [L, R])',
    recognition: 'Đếm số lượng số trong đoạn [L, R] (R ≤ 10¹⁸) có tổng chữ số chia hết cho modD.',
    complexity: 'Thời gian: O(Số chữ số · modD · 10) | Bộ nhớ: O(Số chữ số · modD)',
    usage: 'Khai báo DigitDP ddp(modD); rồi gọi ddp.countRange(L, R); (tự tính (countUpTo(R) - countUpTo(L - 1) + MOD) % MOD).',
    traps: [
      'Lưu memo khi tight == true làm sai kết quả dùng chung giữa các cận khác nhau.',
      'Quên chặn if (L > R || modD <= 0) return 0; hoặc quên xử lý L == 0.',
      'Quên cộng + MOD trước khi % MOD ở phép trừ countUpTo(R) - countUpTo(L - 1).',
    ],
    code: `struct DigitDP {
    int modD;
    string numStr;
    vector<vector<ll>> memo;

    DigitDP(int _modD = 1) : modD(_modD) {}

    ll dfs(int pos, int rem, bool tight) {
        if (pos == sz(numStr)) return (rem == 0);
        if (!tight && memo[pos][rem] != -1) return memo[pos][rem];
        int lim = tight ? (numStr[pos] - '0') : 9;
        ll res = 0;
        for (int d = 0; d <= lim; d++) {
            res = (res + dfs(pos + 1, (rem + d) % modD, tight && (d == lim))) % MOD;
        }
        if (!tight) memo[pos][rem] = res;
        return res;
    }

    ll countUpTo(ll x) {
        if (x < 0 || modD <= 0) return 0;
        numStr = to_string(x);
        memo.assign(sz(numStr) + 1, vector<ll>(modD, -1));
        return dfs(0, 0, true);
    }

    ll countRange(ll L, ll R) {
        if (L > R || modD <= 0) return 0;
        ll sub = (L > 0) ? countUpTo(L - 1) : 0;
        return (countUpTo(R) - sub + MOD) % MOD;
    }
};`,
  },
  {
    id: 'tarjan-scc-bridges',
    category: 'graph_tree',
    tier: 'national',
    isCore20: false,
    title: '37. Tarjan tìm Khớp, Cầu (hỗ trợ đa cạnh) & SCC',
    recognition: 'Đếm cầu/khớp trên đồ thị vô hướng có thể có đa cạnh, hoặc nén đồ thị có hướng thành DAG (SCC).',
    complexity: 'Thời gian: O(V + E) | Bộ nhớ: O(V + E)',
    usage: 'Dùng TarjanBridgeArticulation cho Khớp/Cầu vô hướng, hoặc TarjanSCC cho thành phần liên thông mạnh có hướng.',
    traps: [
      'Tìm cầu trên đồ thị vô hướng CÓ ĐA CẠNH mà kiểm tra v == parent là sai → phải dùng edgeId.',
      'Điều kiện Khớp ở gốc (children >= 2) khác với đỉnh thường (low[v] >= tin[u]), còn Cầu là low[v] > tin[u].',
      'Quên kiểm tra onStack[v] khi cập nhật low[u] = min(low[u], tin[v]) trong TarjanSCC.',
    ],
    code: `struct TarjanBridgeArticulation {
    int n, timer = 0, edgeCnt = 0;
    vector<vector<pii>> g;
    vector<int> tin, low;
    vector<bool> isArtic;
    vector<pii> bridges;

    TarjanBridgeArticulation(int _n = 0) : n(max(0, _n)), g(max(0, _n) + 1), tin(max(0, _n) + 1, 0), low(max(0, _n) + 1, 0), isArtic(max(0, _n) + 1, false) {}

    void addEdge(int u, int v) {
        ++edgeCnt;
        g[u].pb({v, edgeCnt});
        g[v].pb({u, edgeCnt});
    }
    void dfs(int u, int pEdgeId) {
        tin[u] = low[u] = ++timer;
        int children = 0;
        for (auto [v, id] : g[u]) {
            if (id == pEdgeId) continue;
            if (tin[v]) {
                ckmin(low[u], tin[v]);
            } else {
                children++;
                dfs(v, id);
                ckmin(low[u], low[v]);
                if (low[v] > tin[u]) bridges.pb({u, v});
                if (pEdgeId != -1 && low[v] >= tin[u]) isArtic[u] = true;
            }
        }
        if (pEdgeId == -1 && children >= 2) isArtic[u] = true;
    }
    void run() {
        for (int i = 1; i <= n; i++) if (!tin[i]) dfs(i, -1);
    }
};

struct TarjanSCC {
    int n, timer = 0, sccCnt = 0;
    vector<vector<int>> g;
    vector<int> tin, low, compId;
    vector<bool> onStack;
    stack<int> st;

    TarjanSCC(int _n = 0) : n(max(0, _n)), g(max(0, _n) + 1), tin(max(0, _n) + 1, 0), low(max(0, _n) + 1, 0), compId(max(0, _n) + 1, 0), onStack(max(0, _n) + 1, false) {}

    void addEdge(int u, int v) { g[u].pb(v); }
    void dfs(int u) {
        tin[u] = low[u] = ++timer;
        st.push(u); onStack[u] = true;
        for (int v : g[u]) {
            if (!tin[v]) { dfs(v); ckmin(low[u], low[v]); }
            else if (onStack[v]) ckmin(low[u], tin[v]);
        }
        if (low[u] == tin[u]) {
            sccCnt++;
            while (true) {
                int v = st.top(); st.pop();
                onStack[v] = false; compId[v] = sccCnt;
                if (v == u) break;
            }
        }
    }
    void run() {
        for (int i = 1; i <= n; i++) if (!tin[i]) dfs(i);
    }
};`,
  },
  {
    id: 'lca-binary-lifting',
    category: 'graph_tree',
    tier: 'national',
    isCore20: false,
    title: '38. LCA bằng Binary Lifting & distOnTree',
    recognition: 'Nhiều truy vấn hỏi tổ tiên chung gần nhất hoặc khoảng cách dist(u, v) trên cây N ≤ 2·10⁵.',
    complexity: 'Thời gian: O(N log N) dựng, O(log N) mỗi truy vấn | Bộ nhớ: O(N log N)',
    usage: 'Khai báo LCA lca(n); thêm cạnh lca.addEdge(u, v); gọi lca.build(1); rồi gọi lca.getLCA(u, v) và lca.distOnTree(u, v).',
    traps: [
      'Quên kiểm tra if (u == v) return u; sau khi cân bằng độ sâu.',
      'Chọn LOG quá nhỏ (LOG = 20 phủ tới 2²⁰ > 10⁶ đỉnh).',
      'Quên đặt up[root][0] = 0 hoặc depthT[root] = 0 khi build.',
    ],
    code: `struct LCA {
    static const int LOG = 20;
    int n;
    vector<vector<int>> g, up;
    vector<int> depthT;

    LCA(int _n = 0) : n(max(0, _n)), g(max(0, _n) + 1), up(max(0, _n) + 1, vector<int>(LOG, 0)), depthT(max(0, _n) + 1, 0) {}

    void addEdge(int u, int v) { g[u].pb(v); g[v].pb(u); }

    void dfs(int u, int p) {
        up[u][0] = p;
        for (int j = 1; j < LOG; j++) up[u][j] = up[up[u][j - 1]][j - 1];
        for (int v : g[u]) if (v != p) {
            depthT[v] = depthT[u] + 1;
            dfs(v, u);
        }
    }
    void build(int root = 1) {
        if (n <= 0) return;
        depthT[root] = 0;
        dfs(root, 0);
    }
    int getLCA(int u, int v) const {
        if (depthT[u] < depthT[v]) swap(u, v);
        int diff = depthT[u] - depthT[v];
        for (int j = 0; j < LOG; j++) if (BIT(diff, j)) u = up[u][j];
        if (u == v) return u;
        for (int j = LOG - 1; j >= 0; j--) {
            if (up[u][j] != up[v][j]) { u = up[u][j]; v = up[v][j]; }
        }
        return up[u][0];
    }
    int distOnTree(int u, int v) const {
        return depthT[u] + depthT[v] - 2 * depthT[getLCA(u, v)];
    }
};`,
  },
  {
    id: 'binary-trie-xor',
    category: 'string_geo',
    tier: 'national',
    isCore20: false,
    title: '39. Binary Trie (Tìm Max XOR đoạn con)',
    recognition: 'Tìm 2 phần tử hoặc đoạn con [L, R] có tổng XOR lớn nhất trong mảng Aᵢ ≤ 10⁹.',
    complexity: 'Thời gian: O(N · 31) | Bộ nhớ: O(N · 31)',
    usage: 'Khai báo BinaryTrie trie; luôn gọi trie.insert(0); trước khi duyệt prefix XOR và gọi trie.maxXor(prefXor).',
    traps: [
      'Quên gọi trie.insert(0) ban đầu khiến bỏ sót các đoạn con bắt đầu từ vị trí 1 ([1..r]).',
      'Không kiểm tra nhánh rỗng trước khi maxXor có thể truy cập tr[-1] gây Runtime Error.',
      'Duyệt bit từ 0 lên 30 thay vì từ 30 xuống 0 (bit cao nhất quyết định độ lớn XOR).',
    ],
    code: `struct BinaryTrie {
    struct Node { int nxt[2] = {-1, -1}; };
    vector<Node> tr;
    BinaryTrie() { tr.pb(Node()); }

    void insert(int x) {
        int u = 0;
        for (int b = 30; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (tr[u].nxt[bit] == -1) {
                tr[u].nxt[bit] = sz(tr);
                tr.pb(Node());
            }
            u = tr[u].nxt[bit];
        }
    }
    int maxXor(int x) const {
        if (tr[0].nxt[0] == -1 && tr[0].nxt[1] == -1) return 0; // Trie rong
        int u = 0, res = 0;
        for (int b = 30; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (tr[u].nxt[bit ^ 1] != -1) {
                res |= (1 << b);
                u = tr[u].nxt[bit ^ 1];
            } else if (tr[u].nxt[bit] != -1) {
                u = tr[u].nxt[bit];
            } else {
                break;
            }
        }
        return res;
    }
};`,
  },
  {
    id: 'geometry-2d',
    category: 'string_geo',
    tier: 'national',
    isCore20: false,
    title: '40. Hình học 2D cơ bản (struct Point, cross, ccw, 2S nguyên)',
    recognition: 'Kiểm tra 3 điểm thẳng hàng, rẽ trái/phải (CCW), tính diện tích đa giác, bao lồi (Convex Hull).',
    complexity: 'Thời gian: O(N) / O(N log N) | Bộ nhớ: O(N)',
    usage: 'Dùng ccw(A, B, C) kiểm tra hướng quay A→B→C, và polygonArea2(pts) trả về 2 × Diện tích nguyên.',
    traps: [
      'Đa giác < 3 đỉnh không tạo thành diện tích → phải chặn if (n < 3) return 0;.',
      'Dùng double tính diện tích sớm gây sai số dấu phẩy động → giữ 2 * S dạng nguyên.',
      'Dùng __int128 trần không bọc #ifdef __SIZEOF_INT128__ sẽ lỗi biên dịch trên MinGW 32-bit.',
    ],
    code: `struct Point {
    ll x, y;
    Point operator-(const Point &o) const { return {x - o.x, y - o.y}; }
};

ll cross(const Point &a, const Point &b) {
    return a.x * b.y - a.y * b.x;
}

ll ccw(const Point &a, const Point &b, const Point &c) {
    return cross(b - a, c - a); // >0: re trai, <0: re phai, =0: thang hang
}

ll polygonArea2(const vector<Point> &pts) {
    int n = sz(pts);
    if (n < 3) return 0;
#ifdef __SIZEOF_INT128__
    __int128 area2 = 0;
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        area2 += (__int128)pts[i].x * pts[j].y - (__int128)pts[i].y * pts[j].x;
    }
    return area2 < 0 ? (ll)(-area2) : (ll)area2;
#else
    ll area2 = 0;
    for (int i = 0; i < n; i++) {
        area2 += cross(pts[i], pts[(i + 1) % n]);
    }
    return llabs(area2);
#endif
}`,
  },
];

export const HSG_TIPS_AND_TRAPS = [
  {
    id: 'tip-io-mem',
    title: '1. I/O & Bộ nhớ Themis',
    items: [
      'Đóng FILE *f bằng fclose(f) trước khi gọi freopen để an toàn trên cả MinGW 32-bit và 64-bit.',
      'Không trộn lẫn cin/cout với scanf/printf sau khi bật ios_base::sync_with_stdio(false).',
      'Khai báo mảng lớn (> 10⁵) ở phạm vi toàn cục, không khai báo trong main() để tránh tràn Stack Windows.',
      'Dùng \'\\n\' thay cho endl ở mọi câu lệnh cout để không bị TLE khi in nhiều dòng.',
    ],
  },
  {
    id: 'tip-overflow',
    title: '2. Kiểu dữ liệu & Tràn số',
    items: [
      'Viết 1LL * a * b ở mọi phép nhân int có thể vượt 2·10⁹ trước khi gán vào long long.',
      'Dùng sz(v) - 1 thay cho v.size() - 1 (tránh tràn size_t thành 1.8·10¹⁹ khi vector rỗng).',
      'Chuẩn hóa phép chia dư số âm: ((a % m) + m) % m, và viết i <= n / i thay cho i * i <= n.',
      'Dùng INF = 1e18 (không dùng LLONG_MAX) để cộng INF + INF trong Floyd/Dijkstra không tràn âm.',
    ],
  },
  {
    id: 'tip-stl-cpp17',
    title: '3. STL & Chuẩn C++17',
    items: [
      'Hàm cmp trong std::sort tuyệt đối chỉ dùng < hoặc >, cấm dùng <= hoặc >= (vi phạm Strict Weak Ordering gây RE).',
      'Xóa đúng 1 phần tử trong multiset dùng ms.erase(ms.find(x)) (cấm gọi ms.erase(x) trực tiếp).',
      'Dùng std::gcd / std::lcm của C++17, không tự đặt tên hàm trùng gcd/lcm gây lỗi ambiguous.',
      'Không đặt tên biến trùng macro #define sz(x) (dùng compSz, subSz thay cho sz).',
    ],
  },
  {
    id: 'tip-strategy',
    title: '4. Chiến thuật phòng thi HSG',
    items: [
      'Đọc giới hạn N trong 30 giây đầu để chốt đúng Big-O (N ≤ 20 → Bitmask, N ≤ 5000 → O(N²), N ≤ 2·10⁵ → O(N log N)).',
      'Bài khó chưa ra full → cài ngay code trâu Subtask 1/2 ăn chắc điểm rồi mới tối ưu.',
      'Reset vừa đủ 1..n trong while (t--) — tuyệt đối không memset toàn mảng MAXN khi T lớn.',
      'Dành trọn 15 phút cuối để kiểm tra #define TASK, tự test biên (N = 1, số âm) và chạy Stress Test.',
    ],
  },
];

export const THEMIS_CHECKLIST = [
  {
    id: 'chk-task',
    title: 'Tên file .CPP & #define TASK "TENBAI" khớp 100% chữ HOA/thường',
    detail: 'Kiểm tra đúng tên bài trong đề, không còn để "TEST" hay "CODE", và đã bọc if (FILE *f = fopen(TASK ".INP", "r")).',
  },
  {
    id: 'chk-ll',
    title: 'Ép kiểu 1LL * a * b ở mọi phép nhân/cộng có thể vượt 2·10⁹',
    detail: 'Biến nhận là long long nhưng a * b là int vẫn bị tràn trước khi gán!',
  },
  {
    id: 'chk-global',
    title: 'Toàn bộ mảng lớn (10⁵…10⁶) đặt ở phạm vi toàn cục',
    detail: 'Khai báo mảng lớn bên trong main() hoặc solve() sẽ gây tràn Stack Windows (RTE / 0 điểm).',
  },
  {
    id: 'chk-reset',
    title: 'Reset vừa đủ 1..n (không memset toàn mảng MAXN) trong while (t--)',
    detail: 'Dữ liệu test trước dính sang test sau gây WA, còn memset MAXN trong multi-test gây TLE.',
  },
  {
    id: 'chk-newline',
    title: 'Dùng \'\\n\' thay cho endl ở mọi câu lệnh cout',
    detail: 'endl ép flush buffer liên tục gây TLE khi in nhiều dòng.',
  },
  {
    id: 'chk-sz',
    title: 'Dùng sz(v) thay cho v.size() khi trừ đi 1 (sz(v) - 1)',
    detail: 'v.size() trả về size_t (không dấu); khi vector rỗng 0 - 1 biến thành 1.8·10¹⁹.',
  },
  {
    id: 'chk-edge',
    title: 'Tự test lại các trường hợp biên (Edge Cases)',
    detail: 'N = 1, N = 2, mảng toàn số âm, số 0, toàn số bằng nhau, đồ thị không liên thông.',
  },
  {
    id: 'chk-stress',
    title: 'Chạy Stress Test với brute.cpp (nếu còn thời gian)',
    detail: 'Chạy 100 test nhỏ N ≤ 8 để bắt [WA], sau đó ép N max để đo thời gian chạy thực tế dưới Time Limit.',
  },
];

export const STRESS_GEN_CODE = `#include <bits/stdc++.h>
using namespace std;

using ll  = long long;
using pii = pair<int, int>;

#define TASK   "TEST"
#define all(x) (x).begin(), (x).end()
#define sz(x)  (int)(x).size()
#define pb     push_back

mt19937_64 rng;

ll Rand(ll L, ll R) {
    if (L > R) swap(L, R);
    return uniform_int_distribution<ll>(L, R)(rng);
}

vector<ll> genArray(int n, ll L, ll R) {
    if (n <= 0) return {};
    vector<ll> a(n);
    for (int i = 0; i < n; i++) a[i] = Rand(L, R);
    return a;
}

vector<int> genPermutation(int n) {
    if (n <= 0) return {};
    vector<int> p(n);
    iota(all(p), 1);
    shuffle(all(p), rng);
    return p;
}

string genString(int n, char l = 'a', char r = 'z') {
    if (n <= 0) return "";
    string s(n, ' ');
    for (int i = 0; i < n; i++) s[i] = (char)Rand(l, r);
    return s;
}

// type: 0 = ngẫu nhiên | 1 = đường thẳng sâu | 2 = hình sao
vector<pii> genTree(int n, int type = 0) {
    if (n <= 1) return {};
    vector<pii> edges;
    vector<int> p = genPermutation(n);
    for (int i = 2; i <= n; i++) {
        int par = 1;
        if (type == 0) par = (int)Rand(1, i - 1);
        else if (type == 1) par = i - 1;
        else if (type == 2) par = 1;
        edges.pb({p[par - 1], p[i - 1]});
    }
    shuffle(all(edges), rng);
    return edges;
}

vector<pii> genConnectedGraph(int n, int m) {
    if (n <= 1) return {};
    ll maxM = 1LL * n * (n - 1) / 2;
    m = (int)max((ll)n - 1, min((ll)m, maxM));
    set<pii> used;
    vector<pii> edges = genTree(n, 0);
    for (auto &[u, v] : edges) {
        if (u > v) swap(u, v);
        used.insert({u, v});
    }
    while (sz(edges) < m) {
        int u = (int)Rand(1, n), v = (int)Rand(1, n);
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
    if (q <= 0 || n <= 0) return {};
    vector<pii> qs;
    for (int i = 0; i < q; i++) {
        int l = (int)Rand(1, n), r = (int)Rand(1, n);
        if (l > r) swap(l, r);
        qs.pb({l, r});
    }
    return qs;
}

int main(int argc, char* argv[]) {
    ios_base::sync_with_stdio(false);
    cin.tie(nullptr);

    uint64_t seed = chrono::steady_clock::now().time_since_epoch().count();
    if (argc > 1) seed ^= (uint64_t)stoll(argv[1]) * 0x9e3779b97f4a7c15ULL;
    rng.seed(seed);

    freopen(TASK ".INP", "w", stdout);

    int n = (int)Rand(1, 10);
    cout << n << '\\n';
    auto a = genArray(n, -10, 10);
    for (int i = 0; i < n; i++) cout << a[i] << " \\n"[i == n - 1];
    return 0;
}`;

export function buildCheckerCode(os = 'windows', numTests = 100, timeLimit = 1.0, taskName = 'TEST') {
  const isWin = os === 'windows';
  const genExec = isWin ? 'gen.exe' : './gen';
  const solExec = isWin ? 'sol.exe' : './sol';
  const bruteExec = isWin ? 'brute.exe' : './brute';
  const diffCmd = isWin
    ? 'fc /w " TASK ".OUT " TASK ".ANS > nul'
    : 'diff -wB " TASK ".OUT " TASK ".ANS > /dev/null';
  const tlStr = Number(timeLimit).toFixed(2);

  return `#include <bits/stdc++.h>
using namespace std;

#define TASK "${taskName}"
const int NUM_TESTS = ${numTests};
const double TIME_LIMIT = ${tlStr};

int main() {
    cout << "Dang bien dich gen.cpp, sol.cpp, brute.cpp...\\n";
    if (system("g++ -O2 -std=c++17 gen.cpp -o ${isWin ? 'gen.exe' : 'gen'}") != 0 ||
        system("g++ -O2 -std=c++17 sol.cpp -o ${isWin ? 'sol.exe' : 'sol'}") != 0 ||
        system("g++ -O2 -std=c++17 brute.cpp -o ${isWin ? 'brute.exe' : 'brute'}") != 0) {
        cout << "[LOI BIEN DICH] Kiem tra lai cu phap!\\n";
        return 0;
    }

    for (int iTest = 1; iTest <= NUM_TESTS; iTest++) {
        // Xoa file cu de tranh [AC] gia neu quen doi #define TASK
        remove(TASK ".OUT");
        remove(TASK ".ANS");

        // 1. Sinh du lieu moi kem tham so iTest
        string genCmd = string("${genExec} ") + to_string(iTest);
        if (system(genCmd.c_str()) != 0) {
            cout << "Test " << iTest << ": [GEN RTE] Trinh sinh test bi loi!\\n";
            return 0;
        }

        // 2. Chay code toi uu (sol) va bam gio thuc te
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

        // 3. Chay code trau (brute)
        if (system("${bruteExec}") != 0) {
            cout << "Test " << iTest << ": [BRUTE RTE] Code trau bi crash!\\n";
            return 0;
        }

        // 4. Kiem tra ton tai ca 2 file output truoc khi doi chieu
        ifstream fOut(TASK ".OUT"), fAns(TASK ".ANS");
        if (!fOut.is_open() || !fAns.is_open()) {
            cout << "Test " << iTest << ": [LOI FILE] Kiem tra lai #define TASK \\"" TASK "\\"\\n";
            return 0;
        }
        fOut.close();
        fAns.close();

        // 5. Doi chieu ${taskName}.OUT va ${taskName}.ANS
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
}
