#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    const string alpha = "abAB012z";
    int n = (int)((a.sub == 1) ? rnd(1, 60) : rnd(3000, 10000));
    int c = effective_corner(a, 3);
    string s(n, 'a');
    if (c == 1) { s.assign(n, 'Z'); }
    else if (c == 2) {
        for (int i = 0; i < (n + 1) / 2; ++i) s[i] = s[n - 1 - i] = alpha[(int)rnd(0, (int)alpha.size() - 1)];
    } else {
        for (int i = 0; i < n; ++i) s[i] = alpha[(int)rnd(0, (int)alpha.size() - 1)];
    }
    cout << s << '\n';
    return 0;
}
