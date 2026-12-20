#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(2, 200) : rnd(100000, 1000000));
    int k = (int)rnd(1, n - 1);
    cout << n << ' ' << k << '\n';
    return 0;
}
