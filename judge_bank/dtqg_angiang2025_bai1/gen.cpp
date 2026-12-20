#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(3, 30) : rnd(50000, 100000));
    int q = (int)((a.sub == 1) ? 1 : 50000);
    long long mv = (a.sub == 1) ? 50 : 300000;
    cout << n << ' ' << q << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(-mv, mv) << (i + 1 == n ? '\n' : ' ');
    for (int i = 0; i < q; ++i) {
        int l = (int)rnd(1, n - 2), r = (int)rnd(l + 2, n);
        cout << l << ' ' << r << '\n';
    }
    return 0;
}
