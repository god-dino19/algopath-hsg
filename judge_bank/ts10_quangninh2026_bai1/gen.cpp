#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 50) : rnd(50000, 100000));
    int c = effective_corner(a, 3);
    cout << n << '\n';
    if (c == 1) { cout << string(n, 'a') << '\n'; return 0; }
    for (int i = 0; i < n; ) {
        char ch = (char)('a' + rnd(0, (c == 2) ? 1 : 5));
        int run = (c == 2) ? 1 : (int)rnd(1, min(n - i, 8));
        if (i > 0 && c == 2) ch = (char)('a' + (i % 2));
        for (int k = 0; k < run; ++k) cout << ch;
        i += run;
    }
    cout << '\n';
    return 0;
}
