#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 1; i < n; ++i) { int u, v; cin >> u >> v; adj[u].push_back(v); adj[v].push_back(u); }
    const int LG = 18;
    vector<vector<int>> up(LG, vector<int>(n + 1, 0));
    vector<int> depth(n + 1, 0), order; order.reserve(n);
    queue<int> q; q.push(1);
    while (!q.empty()) {
        int u = q.front(); q.pop(); order.push_back(u);
        for (int v : adj[u]) if (v != up[0][u]) {
            up[0][v] = u; depth[v] = depth[u] + 1; q.push(v);
        }
    }
    for (int k = 1; k < LG; ++k)
        for (int i = 1; i <= n; ++i) up[k][i] = up[k - 1][up[k - 1][i]];
    auto lca = [&](int u, int v) {
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int k = 0; k < LG; ++k) if (diff & (1 << k)) u = up[k][u];
        if (u == v) return u;
        for (int k = LG - 1; k >= 0; --k)
            if (up[k][u] != up[k][v]) { u = up[k][u]; v = up[k][v]; }
        return up[0][u];
    };
    vector<long long> cnt(n + 1, 0);
    for (int i = 1; i < n; ++i) {
        int w = lca(i, i + 1);
        cnt[i]++; cnt[i + 1]++; cnt[w]--;
        if (up[0][w]) cnt[up[0][w]]--;
    }
    for (int i = n - 1; i >= 0; --i) {
        int u = order[i];
        if (up[0][u]) cnt[up[0][u]] += cnt[u];
    }
    for (int i = 1; i <= n; ++i) cout << cnt[i] << '\n';
    return 0;
}
