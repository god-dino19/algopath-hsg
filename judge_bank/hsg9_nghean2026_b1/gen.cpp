#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    long long n = (a.sub == 1) ? rnd(1, 1000) : rnd(100000, 1000000);
    if (effective_corner(a, 2) == 1) n = (a.sub == 1) ? 1 : 1000000;
    cout << n << '\n';
    return 0;
}
