#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(3, 25) : rnd(500, 2000));
    long long mv = (a.sub == 1) ? 100 : 1000000;
    cout << n << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(1, mv) << (i + 1 == n ? '\n' : ' ');
    return 0;
}
