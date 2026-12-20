#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long sum_cap = sub_bound(args.sub, 30LL, 3000LL, min(args.max_n, 200000LL));
    long long v_cap = sub_bound(args.sub, 50LL, 100000LL, args.max_v);
    int c = effective_corner(args, 4);

    vector<int> ns;
    if (c == 1) {
        int t = (int)min(sum_cap, 200LL);
        ns.assign(t, 1);
    } else if (c == 2) {
        ns.push_back((int)sum_cap);
    } else if (c == 3) {
        long long rem = sum_cap;
        while (rem > 0 && (int)ns.size() < 200) {
            int n = (int)min(rem, rnd(1, max(1LL, sum_cap / 5)));
            ns.push_back(n);
            rem -= n;
        }
    } else {
        int t = (int)rnd(1, max(1LL, min(10LL, sum_cap)));
        long long rem = sum_cap;
        for (int i = 0; i < t && rem > 0; ++i) {
            int left = t - i;
            int n = (i + 1 == t) ? (int)rem : (int)rnd(1, max(1LL, rem - left + 1));
            ns.push_back(n);
            rem -= n;
        }
    }

    cout << ns.size() << '\n';
    for (int n : ns) {
        cout << n << '\n';
        vector<long long> a(n);
        for (int i = 0; i < n; ++i) a[i] = rnd(1, v_cap);
        print_vec(a);
    }
    return 0;
}
