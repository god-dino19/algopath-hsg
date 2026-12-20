#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 15LL, 2000LL, min(args.max_n, 100000LL));
    long long max_v = sub_bound(args.sub, 50LL, 100000LL, args.max_v);
    int c = effective_corner(args, 4);

    int n = (int)max_n;
    cout << n << '\n';
    for (int i = 0; i < n; ++i) {
        long long l = 1, r = 1;
        if (c == 1) { // nested
            long long d = min(max_v / 2, (long long)i + 1);
            l = max(1LL, max_v / 2 - d);
            r = min(max_v, max_v / 2 + d);
        } else if (c == 2) { // disjoint
            l = 2LL * i + 1;
            r = l + 1;
        } else if (c == 3) { // identical point intervals
            long long x = rnd(1, max_v);
            l = r = x;
        } else if (c == 4) { // touching chain
            l = i + 1;
            r = i + 2;
        } else {
            l = rnd(1, max_v);
            r = rnd(l, max_v);
        }
        cout << l << ' ' << r << '\n';
    }
    return 0;
}
