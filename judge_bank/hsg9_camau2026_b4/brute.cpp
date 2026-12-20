#include <bits/stdc++.h>
using namespace std;
int cnt_div(int x) {
    int c = 0;
    for (int d = 1; d * d <= x; ++d)
        if (x % d == 0) c += (d * d == x) ? 1 : 2;
    return c;
}
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; if (!(cin >> n >> k)) return 0;
    int cur = 1;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j, ++cur)
            cout << (cnt_div(cur) <= k ? '*' : '.');
        cout << '\n';
    }
    return 0;
}
