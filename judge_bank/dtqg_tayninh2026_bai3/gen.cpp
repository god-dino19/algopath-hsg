#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(3, 12) : rnd(200, 500));
    vector<pair<int, int>> edges;
    vector<vector<int>> adj(n + 1);
    set<pair<int, int>> used;
    for (int i = 2; i <= n; ++i) {
        int u = (int)rnd(1, i - 1);
        edges.push_back({u, i}); used.insert({min(u, i), max(u, i)});
        adj[u].push_back(i); adj[i].push_back(u);
    }
    int extra = (int)rnd(0, n);
    for (int t = 0; t < extra; ++t) {
        int u = (int)rnd(1, n), v = (int)rnd(1, n);
        if (u == v || used.count({min(u, v), max(u, v)})) continue;
        edges.push_back({u, v}); used.insert({min(u, v), max(u, v)});
        adj[u].push_back(v); adj[v].push_back(u);
    }
    set<tuple<int, int, int>> forb;
    int target_k = (int)rnd(0, min(20, n));
    for (int t = 0; t < target_k * 3 && (int)forb.size() < target_k; ++t) {
        int b = (int)rnd(1, n);
        if (adj[b].size() < 2) continue;
        int x = adj[b][(int)rnd(0, (int)adj[b].size() - 1)];
        int c = adj[b][(int)rnd(0, (int)adj[b].size() - 1)];
        if (x != c) forb.emplace(x, b, c);
    }
    cout << n << ' ' << edges.size() << ' ' << forb.size() << '\n';
    for (auto [u, v] : edges) cout << u << ' ' << v << '\n';
    for (auto [x, b, c] : forb) cout << x << ' ' << b << ' ' << c << '\n';
    return 0;
}
