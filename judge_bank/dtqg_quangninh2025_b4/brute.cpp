#include <bits/stdc++.h>
using namespace std;
struct DSU {
    vector<int> p;
    DSU(int n) : p(n + 1) { iota(p.begin(), p.end(), 0); }
    int f(int x) { return p[x] == x ? x : p[x] = f(p[x]); }
    bool u(int a, int b) { a = f(a); b = f(b); if (a == b) return false; p[a] = b; return true; }
};
bool has_cycle(int n, const vector<pair<int, int>>& e, int skip) {
    DSU d(n);
    for (auto [u, v] : e) {
        if (u == skip || v == skip) continue;
        if (!d.u(u, v)) return true;
    }
    return false;
}
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int T; if (!(cin >> T)) return 0;
    while (T--) {
        int n, m; cin >> n >> m;
        vector<pair<int, int>> e(m);
        for (int i = 0; i < m; ++i) cin >> e[i].first >> e[i].second;
        if (!has_cycle(n, e, -1)) { cout << -1 << '\n'; continue; }
        int ans = -1;
        for (int u = 1; u <= n; ++u) if (!has_cycle(n, e, u)) { ans = u; break; }
        cout << ans << '\n';
    }
    return 0;
}
