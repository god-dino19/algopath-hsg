#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(2, 40) : rnd(50000, 100000));
    int c = effective_corner(a, 3);
    vector<int> p(n); iota(p.begin(), p.end(), 1); shuffle(p.begin(), p.end(), g_rng);
    cout << n << '\n';
    for (int i = 1; i < n; ++i) {
        int par = (c == 1) ? i - 1 : (c == 2 ? 0 : (int)rnd(0, i - 1));
        cout << p[par] << ' ' << p[i] << '\n';
    }
    return 0;
}
