#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 12LL, 500LL, min(args.max_n, 100000LL));
    int c = effective_corner(args, 5);
    int n = (int)max(2LL, max_n);

    vector<int> p(n);
    iota(p.begin(), p.end(), 1);
    shuffle(p.begin(), p.end(), g_rng);

    set<pair<int, int>> used;
    vector<pair<int, int>> edges;
    auto add = [&](int u, int v) {
        if (u == v) return;
        if (u > v) swap(u, v);
        if (used.insert({u, v}).second) edges.push_back({u, v});
    };

    if (c == 1) { // chain
        for (int i = 1; i < n; ++i) add(p[i - 1], p[i]);
    } else if (c == 2) { // star
        for (int i = 1; i < n; ++i) add(p[0], p[i]);
    } else if (c == 3) { // cycle
        for (int i = 0; i < n; ++i) add(p[i], p[(i + 1) % n]);
    } else if (c == 4) { // disconnected 2 components
        int half = max(1, n / 2);
        for (int i = 1; i < half; ++i) add(p[rnd(0, i - 1)], p[i]);
        for (int i = half + 1; i < n; ++i) add(p[rnd(half, i - 1)], p[i]);
    } else { // connected random / bipartite
        for (int i = 1; i < n; ++i) add(p[rnd(0, i - 1)], p[i]);
        long long max_e = 1LL * n * (n - 1) / 2;
        int target = (int)min(max_e, 2LL * n);
        int guard = 0;
        while ((int)edges.size() < target && guard < target * 10) {
            guard++;
            int u = (int)rnd(1, n), v = (int)rnd(1, n);
            if (c == 5 && (u % 2 == v % 2)) continue;
            add(u, v);
        }
    }

    cout << n << ' ' << edges.size() << '\n';
    for (auto [u, v] : edges) cout << u << ' ' << v << '\n';
    return 0;
}
