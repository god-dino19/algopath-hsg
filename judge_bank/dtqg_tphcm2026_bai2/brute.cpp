#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m, s, t; ll hs, ht;
    if (!(cin >> n >> m >> s >> t >> hs >> ht)) return 0;
    vector<tuple<int, int, ll>> br(m);
    vector<vector<ll>> fl(n + 1);
    fl[s].push_back(hs); fl[t].push_back(ht);
    for (int i = 0; i < m; ++i) {
        int u, v; ll c; cin >> u >> v >> c;
        br[i] = {u, v, c};
        fl[u].push_back(c); fl[v].push_back(c);
    }
    vector<int> off(n + 1, 0);
    int tot = 0;
    for (int i = 1; i <= n; ++i) {
        sort(fl[i].begin(), fl[i].end());
        fl[i].erase(unique(fl[i].begin(), fl[i].end()), fl[i].end());
        off[i] = tot;
        tot += (int)fl[i].size();
    }
    auto id_of = [&](int b, ll f) {
        return off[b] + (int)(lower_bound(fl[b].begin(), fl[b].end(), f) - fl[b].begin());
    };
    vector<vector<pair<int, ll>>> adj(tot);
    for (int i = 1; i <= n; ++i) {
        for (int j = 0; j + 1 < (int)fl[i].size(); ++j) {
            ll w = fl[i][j + 1] - fl[i][j];
            int u = off[i] + j, v = u + 1;
            adj[u].push_back({v, w}); adj[v].push_back({u, w});
        }
    }
    for (auto [u, v, c] : br) {
        int iu = id_of(u, c), iv = id_of(v, c);
        adj[iu].push_back({iv, 0}); adj[iv].push_back({iu, 0});
    }
    int st = id_of(s, hs), en = id_of(t, ht);
    const ll INF = (1LL << 62);
    vector<ll> dist(tot, INF);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    dist[st] = 0; pq.push({0, st});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        if (u == en) break;
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    cout << dist[en] << '\n';
    return 0;
}
