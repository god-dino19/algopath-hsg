#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(2, 15) : rnd(5000, 20000));
    long long mc = (a.sub == 1) ? 50 : 1000000000LL;
    set<pair<int, int>> used;
    vector<tuple<int, int, long long>> edges;
    for (int i = 2; i <= n; ++i) {
        int u = (int)rnd(1, i - 1);
        used.insert({u, i});
        edges.emplace_back(u, i, rnd(1, mc));
    }
    int extra = (int)rnd(0, n / 2);
    for (int t = 0; t < extra; ++t) {
        int u = (int)rnd(1, n), v = (int)rnd(1, n);
        if (u == v) continue;
        if (u > v) swap(u, v);
        if (used.insert({u, v}).second) edges.emplace_back(u, v, rnd(1, mc));
    }
    int s = (int)rnd(1, n), t = (int)rnd(1, n);
    cout << n << ' ' << edges.size() << '\n' << s << ' ' << t << ' ' << rnd(1, mc) << ' ' << rnd(1, mc) << '\n';
    for (auto [u, v, c] : edges) cout << u << ' ' << v << ' ' << c << '\n';
    return 0;
}
