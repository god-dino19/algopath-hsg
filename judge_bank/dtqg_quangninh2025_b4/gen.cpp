#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int T = (a.sub == 1) ? 3 : 1;
    cout << T << '\n';
    while (T--) {
        int n = (int)((a.sub == 1) ? rnd(3, 12) : 20000);
        set<pair<int, int>> used;
        vector<pair<int, int>> edges;
        auto add = [&](int u, int v) {
            if (u == v) return;
            if (u > v) swap(u, v);
            if (used.insert({u, v}).second) edges.push_back({u, v});
        };
        for (int i = 2; i <= n; ++i) add((int)rnd(1, i - 1), i);
        int extra = (int)rnd(0, (a.sub == 1) ? 4 : 3);
        for (int i = 0; i < extra; ++i) add((int)rnd(1, n), (int)rnd(1, n));
        cout << n << ' ' << edges.size() << '\n';
        for (auto [u, v] : edges) cout << u << ' ' << v << '\n';
    }
    return 0;
}
