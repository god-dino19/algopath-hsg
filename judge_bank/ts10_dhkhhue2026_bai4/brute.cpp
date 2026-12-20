#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; if (!(cin >> n >> m)) return 0;
    vector<long long> dp(m + 1, 0);
    for (int i = 0; i < n; ++i) {
        int w; long long v; cin >> w >> v;
        for (int s = m; s >= w; --s) dp[s] = max(dp[s], dp[s - w] + v);
    }
    cout << dp[m] << '\n';
    return 0;
}
