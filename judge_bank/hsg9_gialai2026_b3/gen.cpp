#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int m = (int)((a.sub == 1) ? rnd(1, 20) : rnd(35, 50));
    int n = (int)((a.sub == 1) ? rnd(1, 20) : rnd(35, 50));
    int c = effective_corner(a, 3);
    cout << m << ' ' << n << '\n';
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (c == 1) cout << '0';
            else if (c == 2 && i == 0 && j == 0) cout << '1';
            else cout << ((rnd(0, 4) == 0) ? '1' : '0');
        }
        cout << '\n';
    }
    return 0;
}
