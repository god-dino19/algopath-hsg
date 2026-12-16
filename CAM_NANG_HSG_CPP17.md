# CẨM NANG PHẢN XẠ & THƯ VIỆN CODE MẪU C++17 (HSG THPT / VOI / THEMIS)

> Sinh tự động từ `src/data/cheatsheet.js` (**Single Source of Truth** — đồng bộ 100% với Phòng Lab trên AlgoPath HSG).

---

## PHẦN 1: PERSONAL TEMPLATE C++17 CHUẨN PHÒNG THI (`sol.cpp`)

```cpp
#include <bits/stdc++.h>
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
}
```

### Giải thích nhanh & Cách học thuộc trong 5 phút (4 cụm Active Recall)
1. **Cụm 1 — Kiểu & Macro (`ll/ull/ld/pii/pll`, `all/rall/sz/pb/fi/se`, `MASK/BIT`):**
   - `ll`: mặc định chống tràn `10^9 * 10^9`; `ull`: hash tự tràn `2^64`; `ld`: hình học/chặt nhị phân số thực; `pii/pll`: Dijkstra, tham lam, nén tọa độ.
   - `sz(x)`: ép `size_t` về `int` để né bẫy `v.size() - 1` biến thành `1.8e19` khi vector rỗng.
   - `MASK(i)` dùng `1LL` tránh tràn khi `i >= 31`; `BIT(x, i)` bọc ngoặc kép tránh lỗi ưu tiên `&` yếu hơn `==`.
2. **Cụm 2 — Hằng số & Lưới (`MAXN`, `MOD`, `INF`, `dx[]`, `dy[]`):**
   - `MAXN = 2e5 + 5` (dư `+5` né lỗi 1-based), `MOD = 1e9 + 7`, `INF = 1e18` (tránh tràn `INF + INF` trong Floyd/Dijkstra như `LLONG_MAX`), `dx[]/dy[]` cho BFS/DFS lưới 4 hướng.
3. **Cụm 3 — Hàm an toàn (`ckmin/ckmax`, `getLCM`, `binPow`):**
   - `ckmin`/`ckmax` rút gọn DP & Dijkstra còn 1 dòng; `getLCM` dùng `std::gcd(llabs(a), llabs(b))` chia trước nhân sau; `binPow` chuẩn hóa `(a % mod + mod) % mod` an toàn cả khi `a < 0`.
4. **Cụm 4 — Cơ chế I/O tự động (`#define TASK` + `if (FILE *f = fopen(...))`):**
   - Đóng `fclose(f)` an toàn trên cả MinGW 32-bit và 64-bit trước khi gọi `freopen`. Có `TASK.INP` (Themis) thì tự đọc/ghi file; không có (VNOJ/CSES/CPPro) thì tự chạy bàn phím.

---

## PHẦN 2: BẢNG PHẢN XẠ CHỐT THUẬT TOÁN THEO GIỚI HẠN N (30 GIÂY)

| Giới hạn N | Độ phức tạp mục tiêu | Thuật toán tương ứng |
| :--- | :--- | :--- |
| N ≤ 10…12 | `O(N!)` | Sinh hoán vị (next_permutation), Quay lui vét cạn toàn phần |
| N ≤ 20…22 | `O(2ⁿ) · N` | Bitmask, Bitmask DP (MASK/BIT), Quay lui cắt nhánh |
| N ≤ 40 | `O(2^(N/2))` | Meet in the Middle (Chia đôi tập) |
| N ≤ 500 | `O(N³)` | Floyd-Warshall, Interval DP, Nhân ma trận nhỏ |
| N ≤ 3000…5000 | `O(N²)` | DP 2D / Lưới / Knapsack / LCS, duyệt cặp (i, j) |
| N ≤ 10⁵…2·10⁵ | `O(N log N)` | Sort, Binary Search, Dijkstra, DSU, BIT, Segment Tree, LIS |
| N ≤ 10⁶…5·10⁶ | `O(N) / O(N log log N)` | Sàng nguyên tố, Prefix Sum, Two Pointers, Mono Stack/Deque, BFS/DFS, KMP/Z |
| N ≤ 10⁹…10¹⁸ | `O(√N) / O(log N) / O(1)` | Công thức toán học, Chặt nhị phân đáp án, binPow, Nhân ma trận, Digit DP |

---

## PHẦN 3: THƯ VIỆN 40 DẠNG BÀI CHUẨN 4 CẤP THI HSG THPT

### 1. Số học & Tổ hợp

#### 1. Sàng nguyên tố + Sàng SPF & Phân tích thừa số O(log X) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Kiểm tra nguyên tố nhiều số hoặc phân tích thừa số cho Q ≤ 10⁵ truy vấn với Aᵢ ≤ 10⁶…10⁷.
- **Độ phức tạp:** `Thời gian: O(M log log M) dựng, O(log X) phân tích | Bộ nhớ: O(M)`
- **Cách gọi trong `solve()`:** Gọi sieveSPF(1000000); đầu solve(), sau đó gọi factorize(x) để lấy danh sách {p, số mũ}.
- **Bẫy 0 điểm Themis:**
  - Chạy vòng lặp i * i ≤ x cho mỗi truy vấn khiến 10⁵ truy vấn bị TLE.
  - Viết i * i ≤ limit bằng int gây tràn số nếu limit lớn → phải viết 1LL * i * i <= limit.
  - Quên xử lý x ≤ 1 trước khi kiểm tra spf[x] == x.

```cpp
int spf[1000005];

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

vector<pii> factorize(int x) {
    vector<pii> res;
    while (x > 1) {
        int p = spf[x], cnt = 0;
        while (x % p == 0) { x /= p; cnt++; }
        res.pb({p, cnt});
    }
    return res;
}
```

#### 2. Đếm ước, Tổng ước & Kiểm tra nguyên tố O(√N) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Đề cho một vài số N ≤ 10¹²…10¹⁴ và hỏi kiểm tra nguyên tố, đếm số ước hoặc tính tổng các ước.
- **Độ phức tạp:** `Thời gian: O(√N) | Bộ nhớ: O(1)`
- **Cách gọi trong `solve()`:** Gọi isPrime(n) hoặc getDivisorStats(n) trả về {số ước, tổng ước}.
- **Bẫy 0 điểm Themis:**
  - Khi n là số chính phương (i * i == n), cộng cả i và n / i sẽ bị đếm trùng 2 lần.
  - Dùng int i cho i * i ≤ n khi n > 2·10⁹ gây tràn số âm → luôn dùng ll i.
  - Quên trường hợp n < 2 (0 và 1 không phải số nguyên tố).

```cpp
bool isPrime(ll n) {
    if (n < 2) return false;
    if (n == 2 || n == 3) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;
    for (ll i = 5; i * i <= n; i += 6) {
        if (n % i == 0 || n % (i + 2) == 0) return false;
    }
    return true;
}

pll getDivisorStats(ll n) {
    ll cnt = 0, sum = 0;
    for (ll i = 1; i * i <= n; i++) {
        if (n % i == 0) {
            cnt++; sum += i;
            if (i != n / i) { cnt++; sum += n / i; }
        }
    }
    return {cnt, sum}; // {so uoc, tong uoc}
}
```

#### 3. Nghịch đảo Modulo & Tổ hợp C(n, k) mod MOD 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Đếm số cách chọn K phần tử, đi trên lưới, chia kẹo Euler với N ≤ 2·10⁵ và kết quả lấy dư 10⁹ + 7.
- **Độ phức tạp:** `Thời gian: O(N + log MOD) chuẩn bị, O(1) mỗi C(n, k) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Gọi initComb(n); đầu solve() (tận dụng binPow trong Template), rồi gọi nCr(n, k).
- **Bẫy 0 điểm Themis:**
  - Chia trực tiếp (a / b) % MOD là sai hoàn toàn → phải nhân với binPow(b, MOD - 2).
  - Không kiểm tra r < 0 || r > n trả về 0 gây truy cập âm mảng fact/invFact.
  - Nhân 3 số fact[n] * invFact[r] * invFact[n - r] cùng lúc không % MOD ở giữa gây tràn long long.

```cpp
ll fact[MAXN], invFact[MAXN];

void initComb(int n) {
    fact[0] = invFact[0] = 1;
    for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i % MOD;
    invFact[n] = binPow(fact[n], MOD - 2);
    for (int i = n - 1; i >= 1; i--) invFact[i] = invFact[i + 1] * (i + 1) % MOD;
}

ll nCr(int n, int r) {
    if (r < 0 || r > n) return 0;
    return fact[n] * invFact[r] % MOD * invFact[n - r] % MOD;
}
```

#### 4. Euclid mở rộng (Extended GCD — Giải ax + by = gcd(a, b))
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Giải phương trình nghiệm nguyên ax + by = c, hoặc tìm nghịch đảo modulo khi M không phải số nguyên tố.
- **Độ phức tạp:** `Thời gian: O(log(min(a, b))) | Bộ nhớ: O(1)`
- **Cách gọi trong `solve()`:** Gọi ll x, y, g = extGCD(a, b, x, y); nếu c % g == 0 thì nghiệm là (x * (c / g), y * (c / g)).
- **Bẫy 0 điểm Themis:**
  - Quên kiểm tra c % g != 0 (vô nghiệm) trước khi nhân nghiệm với c / g.
  - Tràn long long khi nhân x * (c / g) nếu c lớn → phải rút gọn bước nhảy theo b / g.
  - Nhầm dấu khi a hoặc b âm.

```cpp
ll extGCD(ll a, ll b, ll &x, ll &y) {
    if (b == 0) { x = 1; y = 0; return a; }
    ll x1, y1;
    ll g = extGCD(b, a % b, x1, y1);
    x = y1;
    y = x1 - (a / b) * y1;
    return g;
}
```

#### 5. Nhân Ma trận giải Truy hồi tuyến tính (N ≤ 10¹⁸)
- **Cấp thi:** Cấp Quốc gia (VOI)
- **Dấu hiệu nhận diện (30s):** Tính F_N của dãy truy hồi tuyến tính bậc K (K ≤ 50, Fibonacci, lát gạch, đếm đường đi độ dài N) với N ≤ 10¹⁸.
- **Độ phức tạp:** `Thời gian: O(K³ log N) | Bộ nhớ: O(K²)`
- **Cách gọi trong `solve()`:** Khởi tạo Matrix T(k); điền ma trận chuyển, tính T = matPow(T, n - 1); rồi nhân với vector cơ sở.
- **Bẫy 0 điểm Themis:**
  - Quên dùng ma trận đơn vị (ident = true) khi khởi tạo res trong matPow.
  - Tràn long long khi cộng dồn nhiều tích → phải % MOD ngay trong vòng lặp j.
  - Sai số mũ n vs n - 1 (lệch 1 bước chuyển trạng thái).

```cpp
struct Matrix {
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
}
```

### 2. Mảng, Nén & Tìm kiếm

#### 6. Mảng đánh dấu tần suất + Dịch trục OFFSET xử lý số âm 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Đếm số cặp (i, j) có a[i] + a[j] = K hoặc kiểm tra xuất hiện với |Aᵢ| ≤ 10⁶ (có số âm).
- **Độ phức tạp:** `Thời gian: O(N) | Bộ nhớ: O(MAXVAL)`
- **Cách gọi trong `solve()`:** Gọi countPairsWithSum(a, target) dùng mảng cntFreq[x + OFFSET] và tự reset sạch sau khi dùng.
- **Bẫy 0 điểm Themis:**
  - Truy cập trực tiếp cnt[x] khi x < 0 gây Runtime Error (chỉ số âm).
  - Quên kiểm tra |need| ≤ OFFSET trước khi đọc cntFreq[need + OFFSET].
  - Dùng unordered_map<ll, int> dễ bị hack test gây TLE.

```cpp
const int OFFSET = 1000000;
int cntFreq[2000005];

ll countPairsWithSum(const vector<int> &a, int target) {
    ll ans = 0;
    for (int x : a) {
        int need = target - x;
        if (abs(need) <= OFFSET) ans += cntFreq[need + OFFSET];
        cntFreq[x + OFFSET]++;
    }
    for (int x : a) cntFreq[x + OFFSET] = 0; // Reset sach cho multi-test
    return ans;
}
```

#### 7. Mảng cộng dồn 1D/2D & Mảng hiệu 1D (Cập nhật đoạn O(1)) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Nhiều truy vấn hỏi tổng đoạn [L, R] / hình chữ nhật (x₁, y₁)..(x₂, y₂), hoặc cộng +X lên đoạn [L, R] rồi mới in mảng.
- **Độ phức tạp:** `Thời gian: O(N) / O(R·C) chuẩn bị, O(1) mỗi thao tác | Bộ nhớ: O(N) / O(R·C)`
- **Cách gọi trong `solve()`:** Dùng chỉ số 1-based; gọi buildPref1D, addRangeDiff (size n + 2), hoặc getRect2D.
- **Bẫy 0 điểm Themis:**
  - Quên dùng kiểu ll cho mảng cộng dồn (tổng 10⁵ số 10⁹ vượt 2·10⁹).
  - Mảng hiệu 1D quên chừa kích thước N + 2 khi cập nhật diff[r + 1] -= val.
  - Cộng dồn 2D quên cộng lại phần giao pref[x1 - 1][y1 - 1].

```cpp
vector<ll> buildPref1D(const vector<ll> &a) { // a 1-based
    vector<ll> pref(sz(a), 0);
    for (int i = 1; i < sz(a); i++) pref[i] = pref[i - 1] + a[i];
    return pref;
}

void addRangeDiff(vector<ll> &diff, int l, int r, ll val) { // diff size n + 2
    diff[l] += val;
    diff[r + 1] -= val;
}

ll getRect2D(const vector<vector<ll>> &pref, int x1, int y1, int x2, int y2) {
    return pref[x2][y2] - pref[x1 - 1][y2] - pref[x2][y1 - 1] + pref[x1 - 1][y1 - 1];
}
```

#### 8. Cộng dồn chia dư (Đếm đoạn con tổng chia hết cho K / bằng S) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Mảng N ≤ 2·10⁵ (có thể chứa số âm), đếm số đoạn con liên tiếp có tổng bằng S hoặc chia hết cho K.
- **Độ phức tạp:** `Thời gian: O(N) / O(N log N) | Bộ nhớ: O(K) / O(N)`
- **Cách gọi trong `solve()`:** Gọi countSubarraysDivK(a, k) cho tổng chia hết K, dùng ((pref % k) + k) % k chuẩn hóa số âm.
- **Bẫy 0 điểm Themis:**
  - Quên khởi tạo cnt[0] = 1 nên bỏ sót mọi đoạn con bắt đầu từ vị trí 1.
  - Viết pref % k khi pref < 0 ra số âm gây truy cập ngoài mảng.
  - Quên dùng ll cho biến đếm ans (số đoạn tới N*(N+1)/2 ~ 2·10¹⁰).

```cpp
ll countSubarraysDivK(const vector<ll> &a, int k) {
    vector<ll> cnt(k, 0);
    cnt[0] = 1;
    ll pref = 0, ans = 0;
    for (ll x : a) {
        pref += x;
        int rem = (int)(((pref % k) + k) % k);
        ans += cnt[rem]++;
    }
    return ans;
}
```

#### 9. Nén tọa độ (Đưa Aᵢ ≤ 10⁹ về 1…N) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Giá trị lên tới ±10⁹ nhưng N ≤ 2·10⁵ và bài toán chỉ quan tâm thứ tự lớn/bé hoặc cần làm chỉ số cho BIT.
- **Độ phức tạp:** `Thời gian: O(N log N) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Gọi vector<int> b = compress(a); trả về mảng giá trị trong [1..K] giữ nguyên thứ tự tương đối.
- **Bẫy 0 điểm Themis:**
  - Quên sort(all(vals)) trước khi gọi unique(all(vals)).
  - Quên +1 nếu dùng kết quả cho Fenwick Tree (BIT 1-based).
  - Chỉ nén mảng A mà quên nén thêm giá trị trong các truy vấn Q.

```cpp
vector<int> compress(const vector<ll> &a) {
    vector<ll> vals = a;
    sort(all(vals));
    vals.erase(unique(all(vals)), vals.end());
    vector<int> res(sz(a));
    for (int i = 0; i < sz(a); i++) {
        res[i] = (int)(lower_bound(all(vals), a[i]) - vals.begin()) + 1;
    }
    return res;
}
```

#### 10. Chặt nhị phân trên đáp án & Chặt nhị phân số thực (100 bước) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Tìm "LỚN NHẤT của giá trị nhỏ nhất", "NHỎ NHẤT của giá trị lớn nhất", hoặc bài hình học/vận tốc sai số 10⁻⁶.
- **Độ phức tạp:** `Thời gian: O(N log(MaxVal)) / O(100·N) | Bộ nhớ: O(1)`
- **Cách gọi trong `solve()`:** Cài hàm checkAns(mid) đơn điệu, rồi gọi findMinAns(lo, hi) hoặc findMaxAns(lo, hi) hoặc bsReal(lo, hi).
- **Bẫy 0 điểm Themis:**
  - Viết mid = (lo + hi) / 2 bị tràn số khi lo + hi > 2⁶³ - 1 → phải viết lo + (hi - lo) / 2.
  - Chặt nhị phân số thực dùng while (hi - lo > 1e-9) dễ lặp vô tận → lặp cố định 100 bước là an toàn tuyệt đối.
  - Đặt cận hi quá nhỏ (ví dụ 10⁹ thay vì 10¹⁸).

```cpp
bool checkAns(ll mid) {
    return true; // Cai dat dieu kien kiem tra theo de bai
}

ll findMinAns(ll lo, ll hi) {
    ll ans = hi;
    while (lo <= hi) {
        ll mid = lo + (hi - lo) / 2;
        if (checkAns(mid)) { ans = mid; hi = mid - 1; }
        else lo = mid + 1;
    }
    return ans;
}

ll findMaxAns(ll lo, ll hi) {
    ll ans = lo;
    while (lo <= hi) {
        ll mid = lo + (hi - lo) / 2;
        if (checkAns(mid)) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return ans;
}

ld bsReal(ld lo, ld hi) {
    for (int step = 0; step < 100; step++) {
        ld mid = (lo + hi) / 2.0;
        if (mid >= 0) hi = mid; // Thay bang checkReal(mid)
        else lo = mid;
    }
    return (lo + hi) / 2.0;
}
```

### 3. Hai con trỏ, Tham lam & Vét cạn

#### 11. Hai con trỏ / Cửa sổ trượt (Đoạn con tổng ≤ S) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Tìm đoạn con dài nhất hoặc đếm số đoạn con liên tiếp có tổng ≤ S trên mảng SỐ DƯƠNG (Aᵢ ≥ 0).
- **Độ phức tạp:** `Thời gian: O(N) | Bộ nhớ: O(1)`
- **Cách gọi trong `solve()`:** Gọi countSubarraysAtMostS(a, S) với mảng 0-based.
- **Bẫy 0 điểm Themis:**
  - Áp dụng Two Pointers khi mảng có số âm (tính đơn điệu bị phá vỡ -> phải dùng Prefix Sum + nén/BIT).
  - Quên dùng ll cho sum và ans (số đoạn lên tới 2·10¹⁰).
  - Lệch chỉ số r - l + 1 khi cửa sổ rỗng (khi l > r).

```cpp
ll countSubarraysAtMostS(const vector<ll> &a, ll S) {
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
```

#### 12. Tham lam + Hàm cmp cho struct (Nhân chéo chống sai số) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Chọn lịch họp không giao nhau, sắp xếp công việc theo tỷ lệ Wᵢ / Tᵢ (Exchange Argument).
- **Độ phức tạp:** `Thời gian: O(N log N) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Định nghĩa struct Job, gọi sort(all(jobs), cmpRatio); để sắp xếp giảm dần theo w/t bằng tích chéo nguyên.
- **Bẫy 0 điểm Themis:**
  - Dùng ≤ hoặc ≥ trong hàm cmp của std::sort gây Segmentation Fault (vi phạm Strict Weak Ordering).
  - Chia double (1.0 * a.w / a.t) gây sai số làm WA → luôn nhân chéo a.w * b.t > b.w * a.t.
  - Quên dùng const Job &a, const Job &b khiến std::sort copy thừa gây chậm.

```cpp
struct Job {
    ll w, t;
    int id;
};

bool cmpRatio(const Job &a, const Job &b) {
    // So sanh a.w / a.t > b.w / b.t bang tich cheo nguyen (khong dung <=)
    ll lhs = a.w * b.t;
    ll rhs = b.w * a.t;
    if (lhs != rhs) return lhs > rhs;
    return a.id < b.id;
}
```

#### 13. Gộp đoạn & Chọn lịch không giao nhau (Interval Greedy) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Cho N đoạn [Lᵢ, Rᵢ], gộp các đoạn giao nhau hoặc chọn tối đa đoạn không giao nhau.
- **Độ phức tạp:** `Thời gian: O(N log N) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Gọi mergeIntervals(segs) để gộp đoạn, hoặc maxNonOverlapping(segs) (sort theo R tăng dần).
- **Bẫy 0 điểm Themis:**
  - Chọn lịch không giao nhau lại sort theo L tăng dần thay vì R tăng dần (sai ngay khi có đoạn dài bao trùm).
  - Nhầm lẫn điều kiện chạm biên (R₁ == L₂ có tính giao nhau hay không tùy đề).
  - Quên kiểm tra segs.empty() trước khi lấy segs[0].

```cpp
vector<pll> mergeIntervals(vector<pll> segs) {
    if (segs.empty()) return {};
    sort(all(segs));
    vector<pll> res = {segs[0]};
    for (int i = 1; i < sz(segs); i++) {
        if (segs[i].fi <= res.back().se) ckmax(res.back().se, segs[i].se);
        else res.pb(segs[i]);
    }
    return res;
}

int maxNonOverlapping(vector<pll> segs) {
    sort(all(segs), [](const pll &a, const pll &b) {
        return a.se != b.se ? a.se < b.se : a.fi < b.fi;
    });
    int cnt = 0; ll lastR = -INF;
    for (auto [l, r] : segs) {
        if (l >= lastR) { cnt++; lastR = r; }
    }
    return cnt;
}
```

#### 14. Vét cạn Bitmask O(2ⁿ) & Quay lui cắt nhánh (Ăn Subtask) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** N ≤ 20 (Subtask 1/2 hoặc bài nhỏ), thử mọi cách chọn tập con hoặc phân chia thành 2 nhóm.
- **Độ phức tạp:** `Thời gian: O(2ⁿ · N) | Bộ nhớ: O(1) hoặc O(N)`
- **Cách gọi trong `solve()`:** Dùng bestSubsetSum(a, limit) để duyệt 2ⁿ tập con bằng MASK/BIT ăn chắc Subtask nhỏ.
- **Bẫy 0 điểm Themis:**
  - Dùng (1 << i) thay vì MASK(i) gây tràn int khi i ≥ 31.
  - Viết (mask >> i) & 1 == 1 không bọc ngoặc (== ưu tiên cao hơn &) → luôn dùng BIT(mask, i).
  - Không cắt nhánh sớm (curSum > limit) khiến quay lui N = 22 bị TLE.

```cpp
ll bestSubsetSum(const vector<ll> &a, ll limit) {
    int n = sz(a);
    ll best = 0;
    for (int mask = 0; mask < MASK(n); mask++) {
        ll sum = 0;
        for (int i = 0; i < n; i++) {
            if (BIT(mask, i)) sum += a[i];
        }
        if (sum <= limit) ckmax(best, sum);
    }
    return best;
}
```

#### 15. Meet in the Middle (N ≤ 40, vector + sort + upper_bound)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** N ≤ 40, cần chọn tập con có tổng ≤ S hoặc bằng S (S ≤ 10¹⁵ nên không thể DP cái túi).
- **Độ phức tạp:** `Thời gian: O(2^(N/2) · (N/2)) | Bộ nhớ: O(2^(N/2))`
- **Cách gọi trong `solve()`:** Gọi mitmMaxSum(a, S) chia đôi mảng thành 2 nửa, sort nửa phải rồi chặt nhị phân tìm cặp.
- **Bẫy 0 điểm Themis:**
  - Dùng std::map để lưu 2²⁰ trạng thái gây TLE và MLE → phải dùng vector<ll> + sort + upper_bound.
  - Quên trường hợp tập con rỗng (tổng = 0) trong cả hai nửa.
  - Sinh cả hai nửa vượt quá 2·10⁶ phần tử không cần thiết gây MLE.

```cpp
vector<ll> genHalfSums(const vector<ll> &a, int l, int r) {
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
    ll ans = 0;
    for (ll x : L) {
        if (x > S) continue;
        auto it = upper_bound(all(R), S - x);
        if (it != R.begin()) ckmax(ans, x + *prev(it));
    }
    return ans;
}
```

### 4. Stack & Deque đơn điệu

#### 16. Monotonic Stack (Gần nhất trái/phải & Hình chữ nhật Max)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Tìm phần tử nhỏ/lớn hơn gần nhất bên trái/phải cho mỗi vị trí, hoặc diện tích hình chữ nhật lớn nhất (Histogram).
- **Độ phức tạp:** `Thời gian: O(N) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Gọi maxHistogramArea(n, h) với h 1-based (size n + 1) để tính diện tích lớn nhất.
- **Bẫy 0 điểm Themis:**
  - Gọi st.top() khi chưa kiểm tra !st.empty() gây Runtime Error.
  - Chiều rộng đoạn [L[i] + 1 .. R[i] - 1] có độ dài R[i] - L[i] - 1 (rất dễ nhầm thành R[i] - L[i]).
  - Tràn int khi nhân h[i] * width → phải ép kiểu ll.

```cpp
ll maxHistogramArea(int n, const vector<ll> &h) { // h 1-based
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
}
```

#### 17. Monotonic Deque (Min/Max trên mọi đoạn độ dài K trong O(N))
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Tìm Min hoặc Max của mọi cửa sổ [i - K + 1 .. i] trượt trên mảng N ≤ 10⁶, hoặc tối ưu DP chuyển từ đoạn [i - K .. i - 1].
- **Độ phức tạp:** `Thời gian: O(N) | Bộ nhớ: O(K)`
- **Cách gọi trong `solve()`:** Gọi slidingWindowMin(a, k) trả về mảng min của từng cửa sổ có độ dài k (0-based).
- **Bẫy 0 điểm Themis:**
  - Lưu giá trị a[i] vào deque thay vì lưu CHỈ SỐ i nên không biết khi nào phần tử đầu trượt ra ngoài cửa sổ.
  - Quên pop_front() khi dq.front() <= i - k.
  - In kết quả ngay từ i = 0 khi cửa sổ chưa đủ K phần tử (phải đợi i ≥ k - 1).

```cpp
vector<ll> slidingWindowMin(const vector<ll> &a, int k) {
    deque<int> dq; // Luu chi so
    vector<ll> res;
    for (int i = 0; i < sz(a); i++) {
        while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();
        dq.pb(i);
        if (i >= k - 1) res.pb(a[dq.front()]);
    }
    return res;
}
```

### 5. Quy hoạch động (DP)

#### 18. DP 1D cơ bản & DP Lưới 2D (Đếm đường đi / Tổng lớn nhất) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Leo cầu thang, robot đi từ (1, 1) đến (R, C) chỉ đi phải/xuống, đếm số cách mod MOD hoặc tối ưu tổng.
- **Độ phức tạp:** `Thời gian: O(R · C) | Bộ nhớ: O(R · C)`
- **Cách gọi trong `solve()`:** Gọi countGridPaths(R, C, grid) trên lưới R × C (0-based).
- **Bẫy 0 điểm Themis:**
  - Quên kiểm tra ô vật cản (grid[0][0] == '#') ngay từ ô xuất phát.
  - Quên chia dư % MOD ở mỗi bước cộng khiến tổng vượt giới hạn long long.
  - Khởi tạo dp[0][1] = 1 làm nhầm khi ô (1, 1) bị chặn.

```cpp
ll countGridPaths(int R, int C, const vector<string> &grid) { // grid 0-based
    vector<vector<ll>> dp(R + 1, vector<ll>(C + 1, 0));
    if (grid[0][0] == '#') return 0;
    dp[1][1] = 1;
    for (int i = 1; i <= R; i++) {
        for (int j = 1; j <= C; j++) {
            if ((i == 1 && j == 1) || grid[i - 1][j - 1] == '#') continue;
            dp[i][j] = (dp[i - 1][j] + dp[i][j - 1]) % MOD;
        }
    }
    return dp[R][C];
}
```

#### 19. DP Cái túi 0/1 & Cái túi vô hạn (Tối ưu mảng 1D) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Chọn tập vật tổng trọng lượng ≤ W để tổng giá trị lớn nhất (mỗi vật 1 lần → duyệt ngược; vô hạn lần → duyệt xuôi).
- **Độ phức tạp:** `Thời gian: O(N · W) | Bộ nhớ: O(W)`
- **Cách gọi trong `solve()`:** Gọi knapsack01(w, v, W) hoặc knapsackUnbounded(w, v, W).
- **Bẫy 0 điểm Themis:**
  - Cái túi 0/1 duyệt j xuôi từ w[i] đến W khiến một vật bị chọn nhiều lần.
  - Cái túi vô hạn duyệt j ngược khiến mỗi vật chỉ được chọn 1 lần.
  - Khai báo mảng DP 2D N × W khi N = 1000, W = 10⁵ gây tràn bộ nhớ MLE.

```cpp
ll knapsack01(const vector<int> &w, const vector<ll> &v, int W) {
    vector<ll> dp(W + 1, 0);
    for (int i = 0; i < sz(w); i++) {
        for (int j = W; j >= w[i]; j--) { // Duyet NGUOC cho 0/1
            ckmax(dp[j], dp[j - w[i]] + v[i]);
        }
    }
    return dp[W];
}

ll knapsackUnbounded(const vector<int> &w, const vector<ll> &v, int W) {
    vector<ll> dp(W + 1, 0);
    for (int i = 0; i < sz(w); i++) {
        for (int j = w[i]; j <= W; j++) { // Duyet XUOI cho vo han
            ckmax(dp[j], dp[j - w[i]] + v[i]);
        }
    }
    return dp[W];
}
```

#### 20. Dãy con tăng dài nhất (LIS) O(N log N) + Truy vết 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Tìm độ dài (hoặc in ra) dãy con tăng dài nhất với N ≤ 2·10⁵ (DP O(N²) sẽ bị TLE).
- **Độ phức tạp:** `Thời gian: O(N log N) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Gọi getLIS(a) trả về vector các phần tử thuộc dãy con tăng ngặt dài nhất.
- **Bẫy 0 điểm Themis:**
  - Lấy trực tiếp mảng tail làm đáp án LIS là SAI (tail chỉ giữ phần tử cuối nhỏ nhất).
  - Dùng lower_bound cho tăng NGẶT (<), còn KHÔNG GIẢM (≤) phải đổi thành upper_bound.
  - Quên reverse(all(lis)) sau khi truy vết ngược từ cuối (và kiểm tra a.empty()).

```cpp
vector<ll> getLIS(const vector<ll> &a) {
    if (a.empty()) return {};
    int n = sz(a);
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
}
```

#### 21. Xâu con chung dài nhất (LCS) & Truy vết xâu 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Cho 2 xâu S, T (|S|, |T| ≤ 3000), tìm độ dài hoặc in ra xâu con chung (không nhất thiết liên tiếp) dài nhất.
- **Độ phức tạp:** `Thời gian: O(|S| · |T|) | Bộ nhớ: O(|S| · |T|)`
- **Cách gọi trong `solve()`:** Gọi getLCS(s, t) trả về xâu con chung dài nhất của s và t.
- **Bẫy 0 điểm Themis:**
  - Lệch chỉ số 0-based của string với 1-based của bảng dp (so sánh s[i - 1] == t[j - 1]).
  - Quên reverse(all(res)) khi truy vết ngược từ (n, m) về (0, 0).
  - Nếu |S|·|T| lên tới 10⁷ và chỉ hỏi độ dài → dùng mảng lăn 1D tránh MLE.

```cpp
string getLCS(const string &s, const string &t) {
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
}
```

#### 22. DP Đoạn (Interval DP — Lặp theo độ dài len tăng dần)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Gộp 2 đống sỏi kề nhau, nhân dãy ma trận, xóa đoạn đối xứng, cắt thanh gỗ với N ≤ 500.
- **Độ phức tạp:** `Thời gian: O(N³) | Bộ nhớ: O(N²)`
- **Cách gọi trong `solve()`:** Gọi minMergeStones(n, a) (a 1-based) để tìm tổng chi phí gộp nhỏ nhất.
- **Bẫy 0 điểm Themis:**
  - Lặp l từ 1..n, r từ l..n thay vì lặp độ dài len tăng dần khiến trạng thái con chưa được tính.
  - Khởi tạo dp[l][r] = INF khi tìm min nhưng quên đặt dp[i][i] = 0.
  - Dùng int thay vì ll khi chi phí cộng dồn vượt 2·10⁹.

```cpp
ll minMergeStones(int n, const vector<ll> &a) { // a 1-based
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
}
```

#### 23. DP Trạng thái (Bitmask DP — N ≤ 20, MASK/BIT)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** N ≤ 20, bài toán TSP (đi qua mọi đỉnh), phân công N việc cho N người, hoặc chọn tập hợp không kề nhau.
- **Độ phức tạp:** `Thời gian: O(N² · 2ⁿ) | Bộ nhớ: O(N · 2ⁿ)`
- **Cách gọi trong `solve()`:** Gọi tspBitmask(n, cost) để tìm chu trình Hamilton ngắn nhất xuất phát và quay về đỉnh 0.
- **Bẫy 0 điểm Themis:**
  - Viết 1 << i không dùng MASK(i) gây tràn hoặc lỗi ưu tiên toán tử.
  - Quên kiểm tra dp[mask][u] == INF trước khi cộng cost[u][v].
  - Khai báo bảng dp [2²⁰][20] kiểu ll tốn ~168MB RAM — chú ý giới hạn bộ nhớ 128MB/256MB.

```cpp
ll tspBitmask(int n, const vector<vector<ll>> &cost) {
    vector<vector<ll>> dp(MASK(n), vector<ll>(n, INF));
    dp[MASK(0)][0] = 0;
    for (int mask = 1; mask < MASK(n); mask++) {
        for (int u = 0; u < n; u++) {
            if (!BIT(mask, u) || dp[mask][u] == INF) continue;
            for (int v = 0; v < n; v++) {
                if (BIT(mask, v)) continue;
                ckmin(dp[mask | MASK(v)][v], dp[mask][u] + cost[u][v]);
            }
        }
    }
    ll ans = INF;
    for (int u = 0; u < n; u++) {
        if (dp[MASK(n) - 1][u] < INF) ckmin(ans, dp[MASK(n) - 1][u] + cost[u][0]);
    }
    return ans;
}
```

#### 24. DP trên Cây (Tính sz[u] & Rerooting chuyển gốc O(1))
- **Cấp thi:** Cấp Quốc gia (VOI)
- **Dấu hiệu nhận diện (30s):** Tính tổng khoảng cách từ MỌI đỉnh đến tất cả các đỉnh khác trên cây (N ≤ 2·10⁵).
- **Độ phức tạp:** `Thời gian: O(N) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Chạy dfsDown(1, 0), gán ansTree[1] = downSum[1]; rồi chạy dfsReroot(1, 0, n);.
- **Bẫy 0 điểm Themis:**
  - Quên trừ subSz[v] và cộng (n - subSz[v]) khi chuyển gốc từ u sang con v.
  - Dùng int cho tổng khoảng cách trên cây đường thẳng N = 2·10⁵ (tổng tới 2·10¹⁰ -> tràn int).
  - Quên gán ansTree[1] = downSum[1] trước khi gọi dfsReroot.

```cpp
vector<int> treeG[MAXN];
ll subSz[MAXN], downSum[MAXN], ansTree[MAXN];

void dfsDown(int u, int p) {
    subSz[u] = 1;
    downSum[u] = 0;
    for (int v : treeG[u]) {
        if (v == p) continue;
        dfsDown(v, u);
        subSz[u] += subSz[v];
        downSum[u] += downSum[v] + subSz[v];
    }
}

void dfsReroot(int u, int p, int n) {
    for (int v : treeG[u]) {
        if (v == p) continue;
        ansTree[v] = ansTree[u] - subSz[v] + (n - subSz[v]);
        dfsReroot(v, u, n);
    }
}
```

#### 25. Digit DP (Đếm số thỏa điều kiện trong đoạn [L, R])
- **Cấp thi:** Cấp Quốc gia (VOI)
- **Dấu hiệu nhận diện (30s):** Đếm số lượng số trong đoạn [L, R] (R ≤ 10¹⁸) có tổng chữ số chia hết cho D / không có 2 chữ số kề giống nhau.
- **Độ phức tạp:** `Thời gian: O(Số chữ số · D · 10) | Bộ nhớ: O(Số chữ số · D)`
- **Cách gọi trong `solve()`:** Tính solveDigitDP(R, D) - solveDigitDP(L - 1, D).
- **Bẫy 0 điểm Themis:**
  - Lưu memo khi tight == true làm sai kết quả dùng chung giữa các cận khác nhau.
  - Quên xử lý leading_zero khi điều kiện phụ thuộc chữ số 0 đứng đầu.
  - Tính L - 1 bị âm khi L = 0.

```cpp
string numStr;
ll memoDigit[20][200];

ll dfsDigit(int pos, int sumDig, bool tight, int modD) {
    if (pos == sz(numStr)) return (sumDig % modD == 0);
    if (!tight && memoDigit[pos][sumDig] != -1) return memoDigit[pos][sumDig];
    int lim = tight ? (numStr[pos] - '0') : 9;
    ll res = 0;
    for (int d = 0; d <= lim; d++) {
        res = (res + dfsDigit(pos + 1, (sumDig + d) % modD, tight && (d == lim), modD)) % MOD;
    }
    if (!tight) memoDigit[pos][sumDig] = res;
    return res;
}

ll solveDigitDP(ll x, int modD) {
    if (x < 0) return 0;
    numStr = to_string(x);
    memset(memoDigit, -1, sizeof(memoDigit));
    return dfsDigit(0, 0, true, modD);
}
```

### 6. Đồ thị & Cây

#### 26. DFS / BFS danh sách kề (Thành phần liên thông & Đường ngắn nhất) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Đếm vùng liên thông, kiểm tra 2 đỉnh nối được tới nhau, hoặc đường đi ít cạnh nhất trên đồ thị không trọng số.
- **Độ phức tạp:** `Thời gian: O(V + E) | Bộ nhớ: O(V + E)`
- **Cách gọi trong `solve()`:** Đọc cạnh vào adjG[u].pb(v), gọi bfsShortest(n, start) hoặc dfsComp(u) cho các đỉnh chưa thăm.
- **Bẫy 0 điểm Themis:**
  - Quên reset visG[1..n] và adjG[1..n] giữa các bộ test trong while (t--).
  - Đánh dấu đã thăm lúc pop khỏi queue thay vì lúc push vào queue (gây push trùng TLE/MLE).
  - Nhầm đồ thị vô hướng với có hướng khi thêm cạnh.

```cpp
vector<int> adjG[MAXN];
bool visG[MAXN];

void dfsComp(int u) {
    visG[u] = true;
    for (int v : adjG[u]) {
        if (!visG[v]) dfsComp(v);
    }
}

vector<int> bfsShortest(int n, int start) {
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
}
```

#### 27. BFS Lưới 2D (dx[], dy[]) & BFS Đa nguồn 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Trường
- **Dấu hiệu nhận diện (30s):** Thoát khỏi mê cung, lửa cháy lan từ nhiều điểm cùng lúc đến mỗi ô trên bảng R × C.
- **Độ phức tạp:** `Thời gian: O(R · C) | Bộ nhớ: O(R · C)`
- **Cách gọi trong `solve()`:** Đẩy TẤT CẢ các nguồn vào vector<pii> sources, gọi bfsMultiSourceGrid(R, C, grid, sources).
- **Bẫy 0 điểm Themis:**
  - Chạy BFS riêng cho từng nguồn gây TLE O(K · R · C) → phải đẩy tất cả nguồn vào cùng 1 queue ban đầu.
  - Quên kiểm tra biên 0 ≤ nx < R && 0 ≤ ny < C trước khi truy cập grid[nx][ny].
  - Đánh dấu visited khi pop thay vì khi push gây bùng nổ bộ nhớ.

```cpp
vector<vector<int>> bfsMultiSourceGrid(int R, int C, const vector<string> &grid, const vector<pii> &sources) {
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pii> q;
    for (auto [sx, sy] : sources) {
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
}
```

#### 28. Dijkstra Min-Heap (if (d > dist[u]) continue; + ckmin) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Tìm đường đi ngắn nhất từ 1 đỉnh (hoặc nhiều đỉnh) trên đồ thị có trọng số KHÔNG ÂM (w ≥ 0).
- **Độ phức tạp:** `Thời gian: O((V + E) log V) | Bộ nhớ: O(V + E)`
- **Cách gọi trong `solve()`:** Lưu cạnh {v, w} vào vector<pll> adjW[MAXN], gọi dijkstra(n, start) trả về mảng dist[1..n].
- **Bẫy 0 điểm Themis:**
  - Quên dòng if (d > dist[u]) continue; khiến đỉnh bị duyệt lại nhiều lần gây TLE.
  - Dùng priority_queue mặc định (Max-Heap) mà không thêm greater<pll>.
  - Khai báo dist kiểu int hoặc INF = 10⁹ (tổng trọng số lên tới 10¹⁴ sẽ bị tràn).

```cpp
vector<pll> adjW[MAXN]; // {dinh ke, trong so}

vector<ll> dijkstra(int n, int start) {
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
}
```

#### 29. Đường kính Cây (2 lần BFS) & 0-1 BFS (Trọng số 0 / 1) 🔥 `[Tủ 20/20]`
- **Cấp thi:** Cấp Cụm
- **Dấu hiệu nhận diện (30s):** Tìm khoảng cách xa nhất giữa 2 đỉnh trên cây, hoặc đường đi ngắn nhất với trọng số cạnh chỉ gồm 0 và 1.
- **Độ phức tạp:** `Thời gian: O(V + E) | Bộ nhớ: O(V + E)`
- **Cách gọi trong `solve()`:** Gọi treeDiameter(n, adj) để lấy đường kính cây; gọi bfs01(n, start, adj01) với cạnh {v, 0/1}.
- **Bẫy 0 điểm Themis:**
  - 0-1 BFS dùng queue thường thay vì deque (push_front cho cạnh 0, push_back cho cạnh 1).
  - Tìm đường kính cây chỉ chạy 1 lần BFS từ đỉnh 1 thay vì 2 lần (từ 1 -> u xa nhất -> v xa u nhất).
  - Quên kiểm tra đồ thị cây có N = 1 (đường kính = 0).

```cpp
int treeDiameter(int n, const vector<vector<int>> &adj) {
    auto bfsFar = [&](int s) -> pii {
        vector<int> d(n + 1, -1);
        queue<int> q; d[s] = 0; q.push(s);
        int far = s;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            if (d[u] > d[far]) far = u;
            for (int v : adj[u]) if (d[v] == -1) { d[v] = d[u] + 1; q.push(v); }
        }
        return {far, d[far]};
    };
    int u = bfsFar(1).fi;
    return bfsFar(u).se;
}

vector<int> bfs01(int n, int start, const vector<vector<pii>> &adj01) {
    vector<int> d(n + 1, 1e9);
    deque<int> dq;
    d[start] = 0; dq.push_front(start);
    while (!dq.empty()) {
        int u = dq.front(); dq.pop_front();
        for (auto [v, w] : adj01[u]) {
            if (ckmin(d[v], d[u] + w)) {
                if (w == 0) dq.push_front(v);
                else dq.push_back(v);
            }
        }
    }
    return d;
}
```

#### 30. Floyd-Warshall (N ≤ 500, vòng k ngoài cùng)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** N ≤ 500, hỏi đường đi ngắn nhất giữa MỌI cặp đỉnh (u, v) với nhiều truy vấn.
- **Độ phức tạp:** `Thời gian: O(N³) | Bộ nhớ: O(N²)`
- **Cách gọi trong `solve()`:** Khởi tạo d[i][i] = 0, d[u][v] = min(d[u][v], w) cho mọi cạnh, rồi gọi floydWarshall(n, d).
- **Bẫy 0 điểm Themis:**
  - Đặt vòng k vào trong (i -> j -> k) thay vì k ở ngoài cùng làm sai kết quả.
  - Dùng LLONG_MAX làm INF nên khi cộng d[i][k] + d[k][j] bị tràn âm (INF = 10¹⁸ thì an toàn).
  - Quên kiểm tra d[i][k] < INF && d[k][j] < INF khi đồ thị có cạnh âm.

```cpp
void floydWarshall(int n, vector<vector<ll>> &d) {
    for (int k = 1; k <= n; k++) {
        for (int i = 1; i <= n; i++) {
            if (d[i][k] == INF) continue;
            for (int j = 1; j <= n; j++) {
                if (d[k][j] < INF) ckmin(d[i][j], d[i][k] + d[k][j]);
            }
        }
    }
}
```

#### 31. struct DSU & Cây khung nhỏ nhất Kruskal
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Gộp thành phần liên thông động, kiểm tra chu trình, tìm cây khung nhỏ nhất (MST) với M cạnh.
- **Độ phức tạp:** `Thời gian: O(M log M) | Bộ nhớ: O(N + M)`
- **Cách gọi trong `solve()`:** Dùng struct DSU riêng hoặc gọi kruskalMST(n, edges) trả về tổng trọng số MST (-1 nếu không liên thông).
- **Bẫy 0 điểm Themis:**
  - Quên kiểm tra số cạnh đã nối == n - 1 để phát hiện đồ thị không liên thông.
  - Không cài Union by Size / Rank hoặc Path Compression làm DSU thoái hóa thành O(N).
  - Tổng trọng số MST vượt 2·10⁹ nhưng lại dùng int.

```cpp
struct DSU {
    vector<int> p, sz;
    DSU(int n = 0) { init(n); }
    void init(int n) {
        p.resize(n + 1);
        sz.assign(n + 1, 1);
        iota(all(p), 0);
    }
    int find(int v) { return p[v] == v ? v : p[v] = find(p[v]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a; sz[a] += sz[b];
        return true;
    }
};

struct Edge { int u, v; ll w; };

ll kruskalMST(int n, vector<Edge> &edges) {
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
}
```

#### 32. Sắp xếp Topo (Kahn BFS — Phát hiện chu trình có hướng)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Xếp thứ tự công việc có ràng buộc trước-sau (u phải làm trước v), hoặc kiểm tra đồ thị có hướng có chu trình không.
- **Độ phức tạp:** `Thời gian: O(V + E) | Bộ nhớ: O(V + E)`
- **Cách gọi trong `solve()`:** Gọi topoSort(n, adj), nếu sz(order) < n chứng tỏ đồ thị có chu trình.
- **Bẫy 0 điểm Themis:**
  - Nhầm lẫn bậc vào (in-degree) với bậc ra khi dựng đồ thị.
  - Đề yêu cầu thứ tự từ điển nhỏ nhất nhưng dùng queue thường thay vì priority_queue Min-Heap.
  - Quên kiểm tra sz(order) < n để phát hiện chu trình.

```cpp
vector<int> topoSort(int n, const vector<vector<int>> &adj) {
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
}
```

#### 33. Tarjan tìm Khớp, Cầu & Thành phần liên thông mạnh (SCC)
- **Cấp thi:** Cấp Quốc gia (VOI)
- **Dấu hiệu nhận diện (30s):** Đếm cầu/khớp trên đồ thị vô hướng, hoặc nén đồ thị có hướng thành DAG (SCC) để DP.
- **Độ phức tạp:** `Thời gian: O(V + E) | Bộ nhớ: O(V + E)`
- **Cách gọi trong `solve()`:** Gọi tarjanSCC(u) cho các đỉnh chưa thăm để gán nhãn thành phần mạnh compId[u].
- **Bẫy 0 điểm Themis:**
  - Tìm cầu trên đồ thị vô hướng CÓ ĐA CẠNH mà kiểm tra v == p là sai → phải truyền chỉ số cạnh.
  - Quên kiểm tra onStack[v] khi cập nhật low[u] = min(low[u], tin[v]) trong Tarjan SCC.
  - Không reset timerT, sccCnt, onStack khi chạy nhiều test.

```cpp
vector<int> sccAdj[MAXN];
int tin[MAXN], low[MAXN], compId[MAXN], timerT = 0, sccCnt = 0;
bool onStack[MAXN];
stack<int> stTarjan;

void tarjanSCC(int u) {
    tin[u] = low[u] = ++timerT;
    stTarjan.push(u); onStack[u] = true;
    for (int v : sccAdj[u]) {
        if (!tin[v]) {
            tarjanSCC(v);
            ckmin(low[u], low[v]);
        } else if (onStack[v]) {
            ckmin(low[u], tin[v]);
        }
    }
    if (low[u] == tin[u]) {
        sccCnt++;
        while (true) {
            int v = stTarjan.top(); stTarjan.pop();
            onStack[v] = false;
            compId[v] = sccCnt;
            if (v == u) break;
        }
    }
}
```

#### 34. LCA bằng Binary Lifting (Tính khoảng cách 2 đỉnh trên cây)
- **Cấp thi:** Cấp Quốc gia (VOI)
- **Dấu hiệu nhận diện (30s):** Nhiều truy vấn hỏi tổ tiên chung gần nhất hoặc khoảng cách dist(u, v) trên cây N ≤ 2·10⁵.
- **Độ phức tạp:** `Thời gian: O(N log N) dựng, O(log N) mỗi truy vấn | Bộ nhớ: O(N log N)`
- **Cách gọi trong `solve()`:** Gọi dfsLCA(1, 0) một lần, sau đó gọi getLCA(u, v) và distOnTree(u, v).
- **Bẫy 0 điểm Themis:**
  - Quên kiểm tra if (u == v) return u; sau khi đưa u, v về cùng độ sâu.
  - Chọn LOG quá nhỏ (2¹⁷ = 131072 < 2·10⁵ → phải chọn LOG = 20).
  - Quên đặt up[1][0] = 0 gây sai khi nhảy vượt gốc.

```cpp
const int LOG = 20;
vector<int> treeAdj[MAXN];
int up[MAXN][LOG], depthT[MAXN];

void dfsLCA(int u, int p) {
    up[u][0] = p;
    for (int j = 1; j < LOG; j++) up[u][j] = up[up[u][j - 1]][j - 1];
    for (int v : treeAdj[u]) {
        if (v == p) continue;
        depthT[v] = depthT[u] + 1;
        dfsLCA(v, u);
    }
}

int getLCA(int u, int v) {
    if (depthT[u] < depthT[v]) swap(u, v);
    int diff = depthT[u] - depthT[v];
    for (int j = 0; j < LOG; j++) if (BIT(diff, j)) u = up[u][j];
    if (u == v) return u;
    for (int j = LOG - 1; j >= 0; j--) {
        if (up[u][j] != up[v][j]) { u = up[u][j]; v = up[v][j]; }
    }
    return up[u][0];
}

int distOnTree(int u, int v) {
    return depthT[u] + depthT[v] - 2 * depthT[getLCA(u, v)];
}
```

### 7. Cấu trúc dữ liệu đoạn

#### 35. Sparse Table (RMQ Min/Max/GCD tĩnh trong O(1))
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Mảng KHÔNG thay đổi (tĩnh), nhưng có tới 10⁶ truy vấn hỏi Min / Max / GCD trên đoạn [L, R].
- **Độ phức tạp:** `Thời gian: O(N log N) dựng, O(1) mỗi truy vấn | Bộ nhớ: O(N log N)`
- **Cách gọi trong `solve()`:** Khởi tạo SparseTable st(a); (a 1-based), sau đó gọi st.queryMin(l, r) trong O(1).
- **Bẫy 0 điểm Themis:**
  - Chỉ dùng O(1) cho phép toán lũy đẳng (Min, Max, GCD, AND, OR) — KHÔNG dùng O(1) cho Tổng.
  - Tính sai log₂(r - l + 1) hoặc không tiền xử lý mảng lg[] làm mất O(1).
  - Khai báo bảng 2D kích thước lớn vượt giới hạn RAM.

```cpp
struct SparseTable {
    int n;
    vector<int> lg;
    vector<vector<ll>> st;
    SparseTable(const vector<ll> &a) { // a 1-based
        n = sz(a) - 1;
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
        int k = lg[r - l + 1];
        return min(st[k][l], st[k][r - MASK(k) + 1]);
    }
};
```

#### 36. struct BIT (Fenwick Tree 1-based: Cập nhật điểm & Tổng đoạn)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Vừa cập nhật cộng tại 1 vị trí vừa hỏi tổng đoạn [L, R], hoặc đếm cặp nghịch thế (Inversion Count).
- **Độ phức tạp:** `Thời gian: O(log N) mỗi thao tác | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Khai báo BIT bit(n); dùng bit.add(idx, delta) và bit.rangeSum(l, r) (1-based).
- **Bẫy 0 điểm Themis:**
  - Truyền idx = 0 vào add(0, delta) khiến vòng lặp idx += idx & -idx chạy vô tận gây TLE.
  - Quên dùng kiểu ll cho mảng bit[] khi tổng vượt 2·10⁹.
  - Dùng BIT khi mảng ban đầu có giá trị tới 10⁹ mà chưa Nén tọa độ.

```cpp
struct BIT {
    int n;
    vector<ll> bit;
    BIT(int _n = 0) : n(_n), bit(_n + 1, 0) {}
    void add(int idx, ll delta) {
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
};
```

#### 37. struct SegTree + Lazy Propagation (push cả update và query)
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Vừa cập nhật cộng/gán trên cả đoạn [u, v], vừa truy vấn tổng/min/max trên đoạn [u, v] với Q ≤ 2·10⁵.
- **Độ phức tạp:** `Thời gian: O(log N) mỗi thao tác | Bộ nhớ: O(4N)`
- **Cách gọi trong `solve()`:** Khai báo SegTree st(n); gọi st.build(1, 1, n, a), st.update(1, 1, n, u, v, val), st.query(1, 1, n, u, v).
- **Bẫy 0 điểm Themis:**
  - Quên gọi push(id, l, r) trong hàm query làm đọc phải dữ liệu chưa đẩy xuống con.
  - Khai báo kích thước nhỏ hơn 4 * N + 5 gây Runtime Error ở các nút lá sâu.
  - Quên nhân (r - l + 1) khi cộng lazy vào tổng đoạn st[id].

```cpp
struct SegTree {
    int n;
    vector<ll> st, lazy;
    SegTree(int _n = 0) : n(_n), st(4 * _n + 5, 0), lazy(4 * _n + 5, 0) {}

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
        if (l == r) { st[id] = a[l]; return; }
        int mid = (l + r) >> 1;
        build(id << 1, l, mid, a);
        build(id << 1 | 1, mid + 1, r, a);
        st[id] = st[id << 1] + st[id << 1 | 1];
    }
    void update(int id, int l, int r, int u, int v, ll val) {
        if (v < l || r < u) return;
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
        if (v < l || r < u) return 0;
        if (u <= l && r <= v) return st[id];
        push(id, l, r);
        int mid = (l + r) >> 1;
        return query(id << 1, l, mid, u, v) + query(id << 1 | 1, mid + 1, r, u, v);
    }
};
```

### 8. Xâu & Hình học 2D

#### 38. Rolling Hash (O(1) so sánh đoạn) & KMP / Z-Function
- **Cấp thi:** Cấp Thành phố / Tỉnh
- **Dấu hiệu nhận diện (30s):** Tìm xâu mẫu P trong xâu T, kiểm tra xâu con đối xứng, đếm xâu con phân biệt hoặc tìm chu kỳ xâu.
- **Độ phức tạp:** `Thời gian: O(|S| + |T|) | Bộ nhớ: O(|S| + |T|)`
- **Cách gọi trong `solve()`:** Dùng RollingHash rh(s); gọi rh.get(l, r) (1-based), hoặc gọi kmpPrefix(s) cho KMP.
- **Bẫy 0 điểm Themis:**
  - Rolling Hash dùng 1 modulo nhỏ hoặc base ≤ 26 dễ bị đụng độ (hash collision) ở test khó.
  - Quên + MOD trước khi % MOD khi tính hiệu (h[r] - h[l - 1] * p[len] % MOD) gây ra mã hash âm.
  - Nhầm lẫn chỉ số 0-based của string với 1-based của RollingHash.

```cpp
struct RollingHash {
    static const ll BASE = 311;
    vector<ll> h, p;
    RollingHash(const string &s) {
        int n = sz(s);
        h.assign(n + 1, 0); p.assign(n + 1, 1);
        for (int i = 1; i <= n; i++) {
            p[i] = p[i - 1] * BASE % MOD;
            h[i] = (h[i - 1] * BASE + s[i - 1]) % MOD;
        }
    }
    ll get(int l, int r) const { // 1-based [l..r]
        return (h[r] - h[l - 1] * p[r - l + 1] % MOD + MOD) % MOD;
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
```

#### 39. Binary Trie (Tìm Max XOR đoạn con — Luôn chèn 0 trước)
- **Cấp thi:** Cấp Quốc gia (VOI)
- **Dấu hiệu nhận diện (30s):** Tìm 2 phần tử hoặc đoạn con [L, R] có tổng XOR lớn nhất trong mảng Aᵢ ≤ 10⁹.
- **Độ phức tạp:** `Thời gian: O(N · 30) | Bộ nhớ: O(N · 30)`
- **Cách gọi trong `solve()`:** Khởi tạo BinaryTrie trie; gọi trie.insert(0); trước khi duyệt prefix XOR và gọi trie.maxXor(prefXor).
- **Bẫy 0 điểm Themis:**
  - Quên insert(0) ban đầu khiến bỏ sót các đoạn con bắt đầu từ vị trí 1 ([1..r]).
  - Duyệt bit từ 0 lên 29 thay vì từ 29 xuống 0 (bit cao nhất quyết định độ lớn XOR).
  - Với N = 2·10⁵, mỗi số 30 bit cần tối đa ~6·10⁶ node — cần chú ý giới hạn RAM.

```cpp
struct BinaryTrie {
    struct Node { int nxt[2] = {-1, -1}; };
    vector<Node> tr;
    BinaryTrie() { tr.pb(Node()); }

    void insert(int x) {
        int u = 0;
        for (int b = 29; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (tr[u].nxt[bit] == -1) {
                tr[u].nxt[bit] = sz(tr);
                tr.pb(Node());
            }
            u = tr[u].nxt[bit];
        }
    }
    int maxXor(int x) const {
        int u = 0, res = 0;
        for (int b = 29; b >= 0; b--) {
            int bit = (x >> b) & 1;
            if (tr[u].nxt[bit ^ 1] != -1) {
                res |= (1 << b);
                u = tr[u].nxt[bit ^ 1];
            } else {
                u = tr[u].nxt[bit];
            }
        }
        return res;
    }
};
```

#### 40. Hình học 2D cơ bản (struct Point, cross, 2S nguyên)
- **Cấp thi:** Cấp Quốc gia (VOI)
- **Dấu hiệu nhận diện (30s):** Kiểm tra 3 điểm thẳng hàng, rẽ trái/phải (CCW), tính diện tích đa giác, bao lồi (Convex Hull).
- **Độ phức tạp:** `Thời gian: O(N) / O(N log N) | Bộ nhớ: O(N)`
- **Cách gọi trong `solve()`:** Dùng ccw(A, B, C) kiểm tra hướng quay A→B→C, và polygonArea2(pts) trả về 2 × Diện tích nguyên.
- **Bẫy 0 điểm Themis:**
  - Dùng double tính diện tích sớm gây sai số dấu phẩy động → luôn giữ 2 * S dạng ll nguyên.
  - Tràn int khi nhân (b.x - a.x) * (c.y - a.y) khi tọa độ tới 10⁹.
  - Quên lấy trị tuyệt đối llabs(area2) khi tính diện tích đa giác.

```cpp
struct Point {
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
    ll area2 = 0;
    int n = sz(pts);
    for (int i = 0; i < n; i++) {
        area2 += cross(pts[i], pts[(i + 1) % n]);
    }
    return llabs(area2); // Tra ve 2 * S nguyen
}
```

---

## PHẦN 4: BỘ STRESS TESTING ĐỒNG BỘ (`gen.cpp` & `checker.cpp`)

Tạo cố định thư mục `C:\StressTest` gồm 4 file: `gen.cpp`, `sol.cpp` (`#define TASK "TEST"`), `brute.cpp` (copy từ `sol.cpp`, đổi `".OUT"` thành `".ANS"`), `checker.cpp`.

### 4.1. `gen.cpp` (Thư viện sinh test chuẩn — không lệch phân phối)

```cpp
#include <bits/stdc++.h>
using namespace std;

using ll  = long long;
using pii = pair<int, int>;

#define TASK   "TEST"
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

    int n = Rand(1, 10);
    cout << n << '\n';
    auto a = genArray(n, -10, 10);
    for (int i = 0; i < n; i++) cout << a[i] << " \n"[i == n - 1];
    return 0;
}
```

### 4.2. `checker.cpp` (Tự biên dịch, đo thời gian & bắt WA / TLE / RTE)

```cpp
#include <bits/stdc++.h>
using namespace std;

#define TASK "TEST"
const int NUM_TESTS = 100;
const double TIME_LIMIT = 1.0;

int main() {
    cout << "Dang bien dich gen.cpp, sol.cpp, brute.cpp...\n";
    if (system("g++ -O2 -std=c++17 gen.cpp -o gen.exe") != 0 ||
        system("g++ -O2 -std=c++17 sol.cpp -o sol.exe") != 0 ||
        system("g++ -O2 -std=c++17 brute.cpp -o brute.exe") != 0) {
        cout << "[LOI BIEN DICH] Kiem tra lai cu phap!\n";
        return 0;
    }

    for (int iTest = 1; iTest <= NUM_TESTS; iTest++) {
        system("gen.exe");

        auto t1 = chrono::high_resolution_clock::now();
        int exitSol = system("sol.exe");
        auto t2 = chrono::high_resolution_clock::now();
        double elapsed = chrono::duration<double>(t2 - t1).count();

        if (exitSol != 0) {
            cout << "Test " << iTest << ": [RTE] Code toi uu bi crash!\n";
            return 0;
        }
        if (elapsed > TIME_LIMIT) {
            cout << "Test " << iTest << ": [TLE] Vuot thoi gian ("
                 << fixed << setprecision(3) << elapsed << "s)!\n";
            return 0;
        }

        system("brute.exe");

        if (system("fc /w " TASK ".OUT " TASK ".ANS > nul") != 0) {
            cout << "Test " << iTest << ": [WA] SAI KET QUA! ("
                 << fixed << setprecision(3) << elapsed << "s)\n";
            cout << "-> Mo file " TASK ".INP, " TASK ".OUT, " TASK ".ANS de debug.\n";
            return 0;
        }

        cout << "Test " << iTest << ": [AC] (" << fixed << setprecision(3) << elapsed << "s)\n";
    }

    cout << "\n>>> TUYET VOI! Vuot qua toan bo " << NUM_TESTS << " test <<<\n";
    return 0;
}
```

---

## PHẦN 5: 4 NHÓM MẸO & BẪY THEMIS + CHECKLIST 15 PHÚT CUỐI

### Nhóm 1: Bẫy File I/O & Fast I/O
- Sai tên file .INP/.OUT hoặc gõ nhầm hoa/thường trong #define TASK → luôn đối chiếu từng ký tự với đề.
- Trộn lẫn cin/cout với scanf/printf sau khi bật sync_with_stdio(false) làm loạn thứ tự đọc/ghi.
- Dùng endl thay cho '\n' khi in nhiều dòng gây TLE (flush buffer liên tục).

### Nhóm 2: Bẫy Tràn số & Kiểu dữ liệu
- Phép nhân 2 số int (long long x = a * b;) bị tràn trước khi gán → phải viết 1LL * a * b.
- Dùng v.size() - 1 khi vector rỗng gây tràn số không dấu thành 1.8·10¹⁹ → luôn dùng sz(v) - 1.
- Chia dư số âm a % m ra kết quả âm → chuẩn hóa ((a % m) + m) % m.

### Nhóm 3: Bẫy Bộ nhớ, Stack & Multi-test
- Khai báo mảng lớn (> 10⁵) bên trong main() hoặc solve() gây tràn Stack Windows (RTE / 0 điểm).
- Quên reset mảng/vector giữa các test trong while (t--), hoặc memset toàn mảng MAXN gây TLE.
- Dùng unordered_map dễ bị hack collision trên test lớn → ưu tiên sort + vector hoặc mảng OFFSET.

### Nhóm 4: Bẫy Thuật toán, Biên & Comparator
- Dùng <= hoặc >= trong hàm cmp của std::sort gây Segmentation Fault (vi phạm Strict Weak Ordering).
- Dùng (1 << i) thay vì MASK(i) gây tràn bit khi i ≥ 31.
- Bỏ sót test biên: N = 1, N = 2, mảng toàn số âm, đồ thị không liên thông, đáp án = 0.

### Checklist 15 Phút Cuối Giờ Phòng Thi Themis
- [ ] **1. Tên file .CPP & #define TASK "TENBAI" khớp 100% chữ HOA/thường** — Kiểm tra đúng tên bài trong đề, không còn để "TEST" hay "CODE", và đã bọc if (FILE *f = fopen(TASK ".INP", "r")).
- [ ] **2. Ép kiểu 1LL * a * b ở mọi phép nhân/cộng có thể vượt 2·10⁹** — Biến nhận là long long nhưng a * b là int vẫn bị tràn trước khi gán!
- [ ] **3. Toàn bộ mảng lớn (10⁵…10⁶) đặt ở phạm vi toàn cục** — Khai báo mảng lớn bên trong main() hoặc solve() sẽ gây tràn Stack Windows (RTE / 0 điểm).
- [ ] **4. Reset vừa đủ 1..n (không memset toàn mảng MAXN) trong while (t--)** — Dữ liệu test trước dính sang test sau gây WA, còn memset MAXN trong multi-test gây TLE.
- [ ] **5. Dùng '\n' thay cho endl ở mọi câu lệnh cout** — endl ép flush buffer liên tục gây TLE khi in nhiều dòng.
- [ ] **6. Dùng sz(v) thay cho v.size() khi trừ đi 1 (sz(v) - 1)** — v.size() trả về size_t (không dấu); khi vector rỗng 0 - 1 biến thành 1.8·10¹⁹.
- [ ] **7. Tự test lại các trường hợp biên (Edge Cases)** — N = 1, N = 2, mảng toàn số âm, số 0, toàn số bằng nhau, đồ thị không liên thông.
- [ ] **8. Chạy Stress Test với brute.cpp (nếu còn thời gian)** — Chạy 100 test nhỏ N ≤ 8 để bắt [WA], sau đó ép N max để đo thời gian chạy thực tế dưới Time Limit.
