#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    long long n = (a.sub == 1) ? rnd(1, 1000000) : rnd(1000000000LL, 1000000000000LL);
    if (effective_corner(a, 2) == 1) n = (a.sub == 1) ? 300 : 1000000000000LL;
    cout << n << '\n';
    return 0;
}
