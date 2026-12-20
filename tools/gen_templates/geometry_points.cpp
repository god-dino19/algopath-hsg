#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 12LL, 500LL, min(args.max_n, 100000LL));
    long long max_v = sub_bound(args.sub, 50LL, 10000LL, args.max_v);
    int c = effective_corner(args, 4);

    int n = (int)max(3LL, max_n);
    cout << n << '\n';
    for (int i = 0; i < n; ++i) {
        long long x = 0, y = 0;
        if (c == 1) { x = i - n / 2; y = 2 * x + 1; }          // collinear
        else if (c == 2) { x = 0; y = 0; }                     // duplicate origin
        else if (c == 3) {                                     // ring / circle approx
            double ang = 2.0 * acos(-1.0) * i / n;
            x = llround(cos(ang) * max_v);
            y = llround(sin(ang) * max_v);
        } else if (c == 4) {                                   // extreme ±max_v cross-product
            x = (i % 2 == 0) ? max_v : -max_v;
            y = ((i / 2) % 2 == 0) ? max_v : -max_v;
        } else {
            x = rnd(-max_v, max_v);
            y = rnd(-max_v, max_v);
        }
        cout << x << ' ' << y << '\n';
    }
    return 0;
}
