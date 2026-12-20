#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, p; if (!(cin >> n >> p)) return 0;
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    auto ok = [&](ll d) {
        int cnt = 0;
        multiset<ll> ms;
        for (int i = 0; i < n; ++i) {
            auto it = ms.insert(a[i]);
            bool found = false;
            auto lo = it, hi = it;
            int steps = 0;
            while (lo != ms.begin() && steps < 2) { --lo; ++steps; }
            steps = 0;
            while (next(hi) != ms.end() && steps < 2) { ++hi; ++steps; }
            // Check every consecutive triple in [lo, hi]
            vector<ll> win;
            for (auto p_it = lo; ; ++p_it) { win.push_back(*p_it); if (p_it == hi) break; }
            for (int j = 0; j + 2 < (int)win.size(); ++j)
                if (win[j + 2] - win[j] <= d) { found = true; break; }
            if (found) {
                cnt++;
                ms.clear();
                if (cnt >= p) return true;
            }
        }
        return cnt >= p;
    };
    ll lo = 0, hi = 2000000000LL, ans = hi;
    while (lo <= hi) {
        ll mid = lo + (hi - lo) / 2;
        if (ok(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
    }
    cout << ans << '\n';
    return 0;
}
