#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 20) : rnd(500, 1000));
    int m = (int)((a.sub == 1) ? rnd(1, 40) : rnd(500, 1000));
    int c = effective_corner(a, 3);
    cout << n << ' ' << m << '\n';
    for (int i = 0; i < n; ++i) {
        int w = (c == 1) ? (int)rnd(m + 1, m + 10) : (c == 2 && i == 0 ? m / 2 + 1 : (int)rnd(1, 100));
        int v = (c == 2 && i == 0) ? 100 : (int)rnd(1, 1000);
        cout << w << ' ' << v << '\n';
    }
    return 0;
}
