#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    long long n = (a.sub == 1) ? rnd(1, 40) : rnd(1000, 1000000000LL);
    long long k = (a.sub == 2) ? 1 : rnd(1, 1000);
    int c = effective_corner(a, 3);
    if (c == 1) { n = (a.sub == 1) ? 1 : 1000000000LL; k = (a.sub == 2) ? 1 : 1; }
    long long x = (c == 2) ? 1 : (c == 3 ? n : rnd(1, n));
    long long y = (c == 2) ? n : (c == 3 ? (n + 1) / 2 : rnd(1, n));
    cout << n << ' ' << k << ' ' << x << ' ' << y << '\n';
    return 0;
}
