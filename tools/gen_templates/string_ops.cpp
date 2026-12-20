#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long max_n = sub_bound(args.sub, 30LL, 3000LL, min(args.max_n, 200000LL));
    int c = effective_corner(args, 5);
    int n = (int)rnd(max(1LL, max_n / 2), max_n);
    string s(n, 'a');

    if (c == 1) {
        s.assign(n, 'a');
    } else if (c == 2) {
        for (int i = 0; i < n; ++i) s[i] = (i % 2 == 0) ? 'a' : 'b';
    } else if (c == 3) {
        for (int i = 0; i < (n + 1) / 2; ++i) {
            s[i] = s[n - 1 - i] = (char)('a' + rnd(0, 25));
        }
    } else if (c == 4) {
        for (int i = 0; i < n; ++i) s[i] = (rnd(0, 1) == 0) ? 'a' : 'z';
    } else if (c == 5) {
        s.assign(n, 'a');
        if (n >= 2) s[n / 2] = 'b';
        if (n >= 4) s[n - 1] = 'b';
    } else {
        for (int i = 0; i < n; ++i) s[i] = (char)('a' + rnd(0, 25));
    }

    if (args.mode == "with_len") cout << n << '\n';
    cout << s << '\n';
    return 0;
}
