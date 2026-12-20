#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(2, 40) : rnd(50000, 100000));
    int q = (int)((a.sub == 1) ? rnd(1, 30) : 50000);
    long long mv = (a.sub == 1) ? 50 : 1000000000LL;
    cout << n << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(1, mv) << (i + 1 == n ? '\n' : ' ');
    for (int i = 2; i <= n; ++i) cout << rnd(1, i - 1) << (i == n ? '\n' : ' ');
    cout << q << '\n';
    for (int i = 0; i < q; ++i) cout << rnd(1, n) << ' ' << rnd(1, n) << '\n';
    return 0;
}
