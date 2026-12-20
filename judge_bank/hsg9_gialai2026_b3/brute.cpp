#include <bits/stdc++.h>
using namespace std;
using Big = vector<uint32_t>;
const uint32_t BASE = 1000000000U;
void add_big(Big& a, const Big& b) {
    uint64_t carry = 0;
    size_t n = max(a.size(), b.size());
    if (a.size() < n) a.resize(n, 0);
    for (size_t i = 0; i < n || carry; ++i) {
        if (i == a.size()) a.push_back(0);
        uint64_t cur = carry + a[i] + (i < b.size() ? b[i] : 0);
        a[i] = (uint32_t)(cur % BASE);
        carry = cur / BASE;
    }
}
void print_big(const Big& a) {
    if (a.empty()) { cout << "0\n"; return; }
    cout << a.back();
    for (int i = (int)a.size() - 2; i >= 0; --i) cout << setw(9) << setfill('0') << a[i];
    cout << '\n';
}
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int m, n; if (!(cin >> m >> n)) return 0;
    vector<string> g(m);
    for (int i = 0; i < m; ++i) cin >> g[i];
    vector<vector<Big>> dp(m, vector<Big>(n));
    if (g[0][0] == '0') dp[0][0] = {1};
    for (int i = 0; i < m; ++i)
        for (int j = 0; j < n; ++j) {
            if (g[i][j] == '1') { dp[i][j].clear(); continue; }
            if (i > 0) add_big(dp[i][j], dp[i - 1][j]);
            if (j > 0) add_big(dp[i][j], dp[i][j - 1]);
        }
    print_big(dp[m - 1][n - 1]);
    return 0;
}
