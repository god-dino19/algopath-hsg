#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 30LL, 2000LL, min(args.max_n, 100000LL));
    long long max_v = sub_bound(args.sub, 50LL, 100000LL, args.max_v);
    int c = effective_corner(args, 4);
    bool with_update = (args.mode == "update");

    int n = (int)max_n;
    int q = (int)max_n;
    cout << n << ' ' << q << '\n';
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) a[i] = rnd(1, max_v);
    print_vec(a);

    for (int i = 0; i < q; ++i) {
        int l = 1, r = n;
        if (c == 1) { l = 1; r = n; }
        else if (c == 2) { l = (int)rnd(1, n); r = l; }
        else if (c == 3) { l = (int)rnd(1, max(1, n / 4)); r = (int)rnd(min(n, 3 * n / 4 + 1), n); }
        else { l = (int)rnd(1, n); r = (int)rnd(l, n); }

        if (with_update) {
            int t = (c == 4) ? ((i % 2) + 1) : (int)rnd(1, 2);
            if (t == 1) cout << "1 " << l << ' ' << rnd(1, max_v) << '\n';
            else cout << "2 " << l << ' ' << r << '\n';
        } else {
            cout << l << ' ' << r << '\n';
        }
    }
    return 0;
}
