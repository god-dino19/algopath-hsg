#include "gen_common.hpp"

int main(int argc, char** argv) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    GenArgs args = parse_gen_args(argc, argv);

    long long side = sub_bound(args.sub, 8LL, 40LL, min(args.max_n, 400LL));
    long long max_v = sub_bound(args.sub, 20LL, 1000LL, args.max_v);
    int c = effective_corner(args, 5);
    bool char_mode = (args.mode == "char");

    int r = (int)rnd(max(1LL, side / 2), side);
    int col = (int)rnd(max(1LL, side / 2), side);
    if (c == 1) { r = 1; col = (int)side; }
    else if (c == 2) { r = (int)side; col = 1; }

    cout << r << ' ' << col << '\n';
    for (int i = 0; i < r; ++i) {
        if (char_mode) {
            for (int j = 0; j < col; ++j) {
                char ch = '.';
                if (c == 3) ch = ((i + j) % 2 == 0) ? '.' : '#';
                else if (c == 4) ch = '#';
                else if (c == 5) ch = '.';
                else ch = (rnd(0, 3) == 0) ? '#' : '.';
                cout << ch;
            }
            cout << '\n';
        } else {
            for (int j = 0; j < col; ++j) {
                long long v = rnd(1, max_v);
                if (c == 3) v = ((i + j) % 2 == 0) ? max_v : 0;
                else if (c == 4) v = max_v;
                else if (c == 5 && (i == 0 || j == 0 || i + 1 == r || j + 1 == col)) v = max_v;
                cout << v << (j + 1 == col ? '\n' : ' ');
            }
        }
    }
    return 0;
}
