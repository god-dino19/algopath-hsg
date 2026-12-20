#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(3, 30) : rnd(50000, 100000));
    int target_m = (int)((a.sub == 1) ? rnd(1, min(n * (n - 1) / 2, n * 2)) : n);
    set<pair<int, int>> used;
    vector<pair<int, int>> edges;
    int guard = 0;
    while ((int)edges.size() < target_m && guard < target_m * 10) {
        guard++;
        int u = (int)rnd(1, n), v = (int)rnd(1, n);
        if (u == v) continue;
        if (u > v) swap(u, v);
        if (used.insert({u, v}).second) edges.emplace_back(u, v);
    }
    cout << n << ' ' << edges.size() << '\n';
    for (auto [u, v] : edges) cout << u << ' ' << v << '\n';
    return 0;
}
