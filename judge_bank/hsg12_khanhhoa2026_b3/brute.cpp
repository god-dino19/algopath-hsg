#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<int> c(n); int tot = 0;
    for (int i = 0; i < n; ++i) { cin >> c[i]; tot += c[i]; }
    int lim = tot / 2;
    vector<int> dp(lim + 1, -1);
    dp[0] = 0;
    for (int x : c) {
        vector<int> ndp = dp;
        for (int d = 0; d <= lim; ++d) {
            if (dp[d] == -1) continue;
            int mx = dp[d], mn = dp[d] - d;
            if (d + x <= lim) ndp[d + x] = max(ndp[d + x], mx + x);
            int nd = abs(mx - (mn + x));
            if (nd <= lim) ndp[nd] = max(ndp[nd], max(mx, mn + x));
        }
        dp.swap(ndp);
    }
    cout << (tot - dp[0]) << '\n';
    return 0;
}
