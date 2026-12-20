#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 15LL, 200LL, min(args.max_n, 1000LL));
    long long max_w = sub_bound(args.sub, 30LL, 500LL, min(args.max_v, 1000LL));
    int c = effective_corner(args, 4);

    int n = (int)max(2LL, max_n);
    long long W = max(2LL, max_w);
    cout << n << ' ' << W << '\n';
    for (int i = 0; i < n; ++i) {
        long long w = rnd(1, max(1LL, W / 2));
        long long v = rnd(1, 1000);
        if (c == 1) w = max(1LL, W - 1);          // tight capacity
        else if (c == 2) w = W + rnd(1, 10);      // all overweight
        else if (c == 3) v = w * 10;              // equal value/weight ratio
        else if (c == 4) {
            if (i == 0) { w = W / 2 + 1; v = 100; }
            else { w = max(1LL, W / 2); v = 99; } // greedy breaker
        }
        cout << w << ' ' << v << '\n';
    }
    return 0;
}
