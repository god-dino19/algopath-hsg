#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 20LL, 2000LL, min(args.max_n, 100000LL));
    long long max_v = sub_bound(args.sub, 40LL, 10000LL, args.max_v);
    int c = effective_corner(args, 4);

    int n = (c == 1) ? 1 : (int)rnd(max(1LL, max_n / 2), max_n);
    int m = (c == 1) ? (int)max_n : (c == 2 ? n : (int)rnd(max(1LL, max_n / 2), max_n));

    vector<long long> a(n), b(m);
    for (int i = 0; i < n; ++i) a[i] = (c == 4) ? rnd(1, max(1LL, max_v / 2)) : rnd(1, max_v);
    for (int i = 0; i < m; ++i) b[i] = (c == 4) ? rnd(max(1LL, max_v / 2) + 1, max_v) : rnd(1, max_v);
    if (c == 2) {
        sort(a.begin(), a.end());
        sort(b.begin(), b.end());
    } else if (c == 3) {
        long long x = rnd(1, max_v);
        a.assign(n, x);
        b.assign(m, x);
    }

    cout << n << ' ' << m << '\n';
    print_vec(a);
    print_vec(b);
    return 0;
}
