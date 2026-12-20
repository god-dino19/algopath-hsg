#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 60) : rnd(100000, 300000));
    long long mv = (a.sub == 1) ? 40 : 1000000000LL;
    cout << n << '\n';
    for (int i = 1; i <= n; ++i) {
        long long v = (rnd(0, 2) == 0) ? 2LL * i : rnd(-mv, mv);
        cout << v << (i == n ? '\n' : ' ');
    }
    return 0;
}
