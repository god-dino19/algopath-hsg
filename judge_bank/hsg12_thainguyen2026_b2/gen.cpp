#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(2, 10) : rnd(40, 100));
    int mv = (a.sub == 1) ? 100 : 100000;
    cout << n << '\n';
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j)
            cout << rnd(1, mv) << (j + 1 == n ? '\n' : ' ');
    return 0;
}
