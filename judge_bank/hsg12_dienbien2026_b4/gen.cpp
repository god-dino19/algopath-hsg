#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    long long cap = (a.sub == 1) ? 100 : 100000;
    cout << rnd(1, cap) << ' ' << rnd(1, cap) << '\n';
    return 0;
}
