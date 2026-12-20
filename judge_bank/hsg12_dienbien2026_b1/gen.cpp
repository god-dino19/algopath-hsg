#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int c = effective_corner(a, 3);
    long long x = (a.sub == 1) ? rnd(1, 50) : rnd(1, 1000000000LL);
    long long y = (a.sub == 1) ? rnd(1, 50) : rnd(1, 1000000000LL);
    long long n = (a.sub == 1) ? rnd(1, 100) : rnd(1000000, 1000000000000LL);
    if (c == 1) n = (a.sub == 1) ? 1 : 1000000000000LL;
    if (c == 2) n = (a.sub == 1) ? 7 : 700000000000LL;
    if (c == 3) { x = 1000000000LL; y = 1000000000LL; }
    cout << x << ' ' << y << ' ' << n << '\n';
    return 0;
}
