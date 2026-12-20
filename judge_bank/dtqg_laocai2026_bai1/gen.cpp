#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 40) : rnd(50000, 100000));
    int q = (int)((a.sub == 1) ? rnd(1, 30) : 50000);
    long long mv = (a.sub == 1) ? 50 : 1000000000LL;
    cout << n << ' ' << q << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(1, mv) << (i + 1 == n ? '\n' : ' ');
    for (int i = 0; i < q; ++i) {
        int l = (int)rnd(1, n), r = (int)rnd(l, n);
        cout << l << ' ' << r << ' ' << rnd(1, mv) << '\n';
    }
    return 0;
}
