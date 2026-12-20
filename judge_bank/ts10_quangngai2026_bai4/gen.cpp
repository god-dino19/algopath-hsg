#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(10, 200) : rnd(100000, 1000000));
    int m = (int)((a.sub == 1) ? rnd(1, 50) : rnd(50000, 100000));
    int p = (int)((a.sub == 1) ? rnd(1, 20) : rnd(50000, 100000));
    cout << n << ' ' << m << ' ' << p << '\n';
    for (int i = 0; i < m; ++i) {
        int l = (int)rnd(1, n - 1), r = (int)rnd(l + 1, n);
        cout << l << ' ' << r << '\n';
    }
    for (int i = 0; i < p; ++i) cout << rnd(1, n) << (i + 1 == p ? '\n' : ' ');
    return 0;
}
