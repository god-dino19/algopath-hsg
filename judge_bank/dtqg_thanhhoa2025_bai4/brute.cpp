#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; if (!(cin >> n >> m)) return 0;
    vector<int> p(n + 1), sz(n + 1, 1), ec(n + 1, 0), deg(n + 1, 0), bad(n + 1, 0);
    iota(p.begin(), p.end(), 0);
    function<int(int)> f = [&](int x) { return p[x] == x ? x : p[x] = f(p[x]); };
    auto is_ring = [&](int r) { return bad[r] == 0 && sz[r] >= 3 && ec[r] == sz[r]; };
    int rings = 0;
    while (m--) {
        int u, v; cin >> u >> v;
        int ru = f(u), rv = f(v);
        if (is_ring(ru)) rings--;
        if (rv != ru && is_ring(rv)) rings--;
        deg[u]++; deg[v]++;
        if (ru != rv) {
            if (sz[ru] < sz[rv]) swap(ru, rv);
            p[rv] = ru; sz[ru] += sz[rv]; ec[ru] += ec[rv] + 1; bad[ru] += bad[rv];
        } else {
            ec[ru]++;
        }
        if (deg[u] == 3) bad[ru]++;
        if (deg[v] == 3) bad[ru]++;
        if (is_ring(ru)) rings++;
        cout << rings << '\n';
    }
    return 0;
}
