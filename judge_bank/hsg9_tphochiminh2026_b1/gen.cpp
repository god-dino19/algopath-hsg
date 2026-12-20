#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    long long cap = (a.sub == 1) ? 10000000LL : 1000000000000000000LL;
    int c = effective_corner(a, 3);
    long long g = (c == 1) ? 1 : rnd(1, max(1LL, (long long)sqrt((long double)cap)));
    long long x = rnd(1, cap / g), y = rnd(1, cap / g);
    if (c == 2) { x = cap; y = cap; g = 1; }
    if (c == 3) { x = 1; y = 1; g = cap; }
    cout << (x * g) << ' ' << (y * g) << '\n';
    return 0;
}
