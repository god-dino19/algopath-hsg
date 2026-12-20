#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 30) : rnd(50000, 100000));
    int p = (int)rnd(1, n), q = (int)rnd(p, n);
    int c = effective_corner(a, 3);
    if (c == 1) p = q = 1;
    if (c == 2) { p = 1; q = n; }
    long long mv = (a.sub == 1) ? 50 : 1000000000LL;
    cout << n << '\n' << p << ' ' << q << '\n';
    for (int i = 0; i < n; ++i) {
        long long v = (c == 3) ? -rnd(1, mv) : rnd(-mv, mv);
        cout << v << (i + 1 == n ? '\n' : ' ');
    }
    return 0;
}
