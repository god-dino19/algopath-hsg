#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 30) : rnd(50000, 100000));
    int mv = (a.sub == 1) ? 50 : 200000;
    cout << n << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(1, mv) << (i + 1 == n ? '\n' : ' ');
    return 0;
}
