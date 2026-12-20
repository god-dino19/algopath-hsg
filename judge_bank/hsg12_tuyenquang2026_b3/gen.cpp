#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(3, 30) : rnd(100, 500));
    int p = (effective_corner(a, 3) == 1) ? 1 : (effective_corner(a, 3) == 2 ? n / 3 : (int)rnd(1, n / 3));
    long long mv = (a.sub == 1) ? 50 : 1000000000LL;
    cout << n << ' ' << p << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(-mv, mv) << (i + 1 == n ? '\n' : ' ');
    return 0;
}
