#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(3, 60) : rnd(100000, 300000));
    int alpha = (effective_corner(a, 3) == 1) ? 2 : (int)rnd(2, 5);
    cout << n << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(1, alpha) << (i + 1 == n ? '\n' : ' ');
    return 0;
}
