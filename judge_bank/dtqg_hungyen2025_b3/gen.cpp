#include "gen_common.hpp"

int main(int argc, char** argv) {
    GenArgs a = parse_gen_args(argc, argv);
    int n = (int)((a.sub == 1) ? rnd(2, 10) : rnd(100, 200));
    int m = (int)((a.sub == 1) ? rnd(2, 10) : rnd(100, 200));
    int k = (int)rnd(1, min(40, n * m));
    vector<vector<int>> g(n, vector<int>(m));
    int cnt = 0;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j)
            g[i][j] = (cnt < k) ? (++cnt) : (int)rnd(1, k);
    int q = (int)((a.sub == 1) ? rnd(1, 10) : 1000);
    cout << n << ' ' << m << ' ' << k << '\n';
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j)
            cout << g[i][j] << (j + 1 == m ? '\n' : ' ');
    cout << q << '\n';
    for (int i = 0; i < q; ++i)
        cout << rnd(1, n) << ' ' << rnd(1, m) << ' ' << rnd(1, n) << ' ' << rnd(1, m) << '\n';
    return 0;
}
