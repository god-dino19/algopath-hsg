#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(4, 40) : rnd(5000, 15000));
    int lim = (a.sub == 1) ? 8 : 100;
    set<pair<int, int>> used;
    vector<tuple<int, int, int>> pts;
    int guard = 0;
    while ((int)pts.size() < n && guard < n * 10) {
        guard++;
        int x = (int)rnd(-lim, lim), y = (int)rnd(-lim, lim);
        if (used.insert({x, y}).second) pts.emplace_back(x, y, (int)rnd(1, 4));
    }
    cout << pts.size() << '\n';
    for (auto [x, y, c] : pts) cout << x << ' ' << y << ' ' << c << '\n';
    return 0;
}
