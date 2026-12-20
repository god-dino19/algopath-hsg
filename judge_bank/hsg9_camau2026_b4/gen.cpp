#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 20) : rnd(21, 40));
    int k = (int)rnd(1, min(20, n * n));
    cout << n << ' ' << k << '\n';
    return 0;
}
