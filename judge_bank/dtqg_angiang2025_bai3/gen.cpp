#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 50) : rnd(50000, 100000));
    long long mv = (a.sub == 1) ? 40 : 1000000000000LL;
    long long k = rnd(0, mv);
    cout << n << ' ' << k << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(1, mv) << (i + 1 == n ? '\n' : ' ');
    return 0;
}
