#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(1, 25) : rnd(10000, 30000));
    cout << n << '\n';
    for (int i = 0; i < n; ++i) {
        int len = (int)rnd(1, (a.sub == 1) ? 5 : 8);
        string s;
        for (int j = 0; j < len; ++j) s.push_back((char)('0' + rnd(0, 9)));
        if (i == 0 && s[0] == '0') s[0] = (char)('1' + rnd(0, 8));
        cout << s << '\n';
    }
    return 0;
}
