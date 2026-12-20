#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 40) : rnd(50000, 100000));
    int q = (int)((a.sub == 1) ? rnd(1, 20) : rnd(3000, 5000));
    cout << n << ' ' << q << '\n';
    for (int i = 0; i < n; ++i) {
        if (rnd(0, 1) == 0) {
            char d0 = rnd(0, 1) ? '2' : '0';
            char dm = (char)('0' + rnd(0, 9));
            char d3 = rnd(0, 1) ? '2' : '6';
            cout << d0 << dm << dm << d3;
        } else {
            cout << (char)('0' + rnd(0, 9)) << (char)('0' + rnd(0, 9))
                 << (char)('0' + rnd(0, 9)) << (char)('0' + rnd(0, 9));
        }
        cout << (i + 1 == n ? '\n' : ' ');
    }
    for (int i = 0; i < q; ++i) {
        int l = (int)rnd(1, n), r = (int)rnd(l, n);
        cout << l << ' ' << r << '\n';
    }
    return 0;
}
