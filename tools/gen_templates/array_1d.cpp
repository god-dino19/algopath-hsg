#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 20LL, 3000LL, min(args.max_n, 200000LL));
    long long max_v = sub_bound(args.sub, 50LL, 100000LL, args.max_v);
    int c = effective_corner(args, 7);

    int n = (c == 1) ? 1 : (c >= 2 ? (int)max_n : (int)rnd(max(1LL, max_n / 2), max_n));
    vector<long long> a(n);
    if (c == 2) {
        for (int i = 0; i < n; ++i) a[i] = rnd(1, max_v);
        sort(a.begin(), a.end());
    } else if (c == 3) {
        for (int i = 0; i < n; ++i) a[i] = rnd(1, max_v);
        sort(a.rbegin(), a.rend());
    } else if (c == 4) {
        long long x = rnd(1, max_v);
        a.assign(n, x);
    } else if (c == 5) {
        for (int i = 0; i < n; ++i) a[i] = (i % 2 == 0) ? max_v : -max_v;
    } else if (c == 6) {
        a.assign(n, 0);
    } else if (c == 7) {
        for (int i = 0; i < n; ++i) a[i] = max_v;
    } else {
        for (int i = 0; i < n; ++i) a[i] = rnd(1, max_v);
    }

    cout << n << '\n';
    print_vec(a);
    return 0;
}
