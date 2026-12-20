#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 13) : rnd(50, 200));
    int mv = (a.sub == 1) ? 30 : 400;
    cout << n << '\n';
    for (int i = 0; i < n; ++i) cout << rnd(1, mv) << '\n';
    return 0;
}
