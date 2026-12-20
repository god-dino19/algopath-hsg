#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 15LL, 1000LL, min(args.max_n, 200000LL));
    long long max_v = sub_bound(args.sub, 50LL, 100000LL, args.max_v);
    int c = effective_corner(args, 4);
    bool weighted = (args.mode == "weighted");

    int n = (int)max(2LL, max_n);
    vector<int> p(n);
    iota(p.begin(), p.end(), 1);
    shuffle(p.begin(), p.end(), g_rng);

    cout << n << '\n';
    for (int i = 1; i < n; ++i) {
        int par = 0;
        if (c == 1) par = i - 1;          // deep chain (stack-overflow test)
        else if (c == 2) par = 0;         // star
        else if (c == 3) par = (i - 1) / 2; // binary tree
        else par = (int)rnd(0, i - 1);    // random tree
        cout << p[par] << ' ' << p[i];
        if (weighted) cout << ' ' << rnd(1, max_v);
        cout << '\n';
    }
    return 0;
}
