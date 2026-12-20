#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m, k; if (!(cin >> n >> m >> k)) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v; cin >> u >> v;
        adj[u].push_back(v); adj[v].push_back(u);
    }
    for (int i = 1; i <= n; ++i) {
        sort(adj[i].begin(), adj[i].end());
        adj[i].erase(unique(adj[i].begin(), adj[i].end()), adj[i].end());
    }
    auto key = [&](int a, int b, int c) { return (1LL * a * (n + 1) + b) * (n + 1) + c; };
    unordered_set<long long> bad;
    bad.reserve(k * 2 + 16);
    for (int i = 0; i < k; ++i) { int a, b, c; cin >> a >> b >> c; bad.insert(key(a, b, c)); }
    map<pair<int, int>, int> dist;
    queue<pair<int, int>> q;
    dist[{0, 1}] = 0; q.push({0, 1});
    while (!q.empty()) {
        auto [p, u] = q.front(); q.pop();
        int d = dist[{p, u}];
        if (u == n) { cout << d << '\n'; return 0; }
        for (int v : adj[u]) {
            if (p != 0 && bad.count(key(p, u, v))) continue;
            if (!dist.count({u, v})) {
                dist[{u, v}] = d + 1;
                q.push({u, v});
            }
        }
    }
    cout << -1 << '\n';
    return 0;
}
