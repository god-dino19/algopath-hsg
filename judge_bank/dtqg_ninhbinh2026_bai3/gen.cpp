#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int T = (a.sub == 1) ? 2 : 1;
    cout << T << '\n';
    while (T--) {
        int n = (int)((a.sub == 1) ? rnd(2, 30) : 50000);
        int q = (int)((a.sub == 1) ? rnd(1, 20) : 50000);
        long long mv = (a.sub == 1) ? 50 : 1000000000LL;
        cout << n << ' ' << q << '\n';
        for (int i = 0; i < n; ++i) cout << rnd(0, mv) << (i + 1 == n ? '\n' : ' ');
        for (int i = 2; i <= n; ++i) cout << rnd(1, i - 1) << ' ' << i << '\n';
        for (int i = 0; i < q; ++i) cout << rnd(1, n) << '\n';
    }
    return 0;
}
