// Custom generator starter — edit to match exact statement input format.
// CLI flags supported via gen_common.hpp:
//   --sub <1..K> --seed <u64> --mode <str> --out <path> --max-n <N> --max-v <V> --corner <0..C>
#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long n = sub_bound(args.sub, 12LL, 1000LL, args.max_n);
    int c = effective_corner(args, 3);

    cout << n << '\n';
    for (long long i = 0; i < n; ++i) {
        long long x = (c == 1) ? 1 : (c == 2) ? args.max_v : rnd(1, args.max_v);
        cout << x << (i + 1 == n ? '\n' : ' ');
    }
    return 0;
}
