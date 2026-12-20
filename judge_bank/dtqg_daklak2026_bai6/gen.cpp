#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(2, 12) : rnd(80, 150));
    int q = (int)((a.sub == 1) ? rnd(1, 20) : 2000);
    cout << n << ' ' << q << '\n';
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j)
            cout << rnd(1, 1000) << (j + 1 == n ? '\n' : ' ');
    for (int i = 0; i < q; ++i) {
        int x = (int)rnd(1, n), y = (int)rnd(1, n), u = (int)rnd(1, n), v = (int)rnd(1, n);
        while (x == u && y == v) { u = (int)rnd(1, n); v = (int)rnd(1, n); }
        cout << x << ' ' << y << ' ' << u << ' ' << v << '\n';
    }
    return 0;
}
