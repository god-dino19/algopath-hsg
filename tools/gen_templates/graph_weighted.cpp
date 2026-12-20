#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 12LL, 400LL, min(args.max_n, 100000LL));
    long long max_v = sub_bound(args.sub, 50LL, 100000LL, args.max_v);
    int c = effective_corner(args, 3);
    int n = (int)max(2LL, max_n);

    vector<tuple<int, int, long long>> edges;
    set<pair<int, int>> used;
    auto add = [&](int u, int v, long long w) {
        if (u == v) return;
        if (u > v) swap(u, v);
        if (used.insert({u, v}).second) edges.emplace_back(u, v, w);
    };

    if (c == 1) { // Dijkstra anti-greedy heavy shortcut vs light chain
        for (int i = 1; i < n; ++i) add(i, i + 1, 1);
        for (int i = 1; i + 2 <= n; i += 2) add(i, i + 2, max_v);
    } else if (c == 2) { // zero-weight edges
        for (int i = 2; i <= n; ++i) add((int)rnd(1, i - 1), i, 0);
    } else { // overflow stress or random
        long long w_lo = (c == 3) ? max(1LL, max_v / 2) : 1;
        for (int i = 2; i <= n; ++i) add((int)rnd(1, i - 1), i, rnd(w_lo, max_v));
        long long max_e = 1LL * n * (n - 1) / 2;
        int target = (int)min(max_e, 2LL * n);
        int guard = 0;
        while ((int)edges.size() < target && guard < target * 6) {
            guard++;
            add((int)rnd(1, n), (int)rnd(1, n), rnd(w_lo, max_v));
        }
    }

    cout << n << ' ' << edges.size() << '\n';
    for (auto [u, v, w] : edges) cout << u << ' ' << v << ' ' << w << '\n';
    return 0;
}
