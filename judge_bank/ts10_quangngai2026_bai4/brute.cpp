#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m, p; if (!(cin >> n >> m >> p)) return 0;
    vector<pair<int, int>> seg(m);
    for (int i = 0; i < m; ++i) cin >> seg[i].first >> seg[i].second;
    vector<int> xs(p);
    for (int i = 0; i < p; ++i) cin >> xs[i];
    sort(xs.begin(), xs.end());
    int ans = 0;
    for (auto [l, r] : seg) {
        auto it = lower_bound(xs.begin(), xs.end(), l);
        if (it == xs.end() || *it > r) ans++;
    }
    cout << ans << '\n';
    return 0;
}
