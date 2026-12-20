#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long cap = sub_bound(args.sub, 100LL, 100000LL, args.max_v);
    int c = effective_corner(args, 5);
    long long a = 1, b = 1;
    if (c == 1) { a = 1; b = 1; }
    else if (c == 2) { a = cap; b = cap; }
    else if (c == 3) { a = rnd(1, cap); b = a; }
    else if (c == 4) { a = max(2LL, cap - 1); b = max(3LL, cap); } // coprime neighbors
    else if (c == 5) { a = cap; b = max(1LL, cap - 7); }
    else { a = rnd(1, cap); b = rnd(1, cap); }

    cout << a << ' ' << b << '\n';
    return 0;
}
