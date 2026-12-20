#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    string s; if (!(cin >> s)) return 0;
    int n = (int)s.size(), ans = 1;
    auto exp = [&](int l, int r) {
        while (l >= 0 && r < n && s[l] == s[r]) { ans = max(ans, r - l + 1); l--; r++; }
    };
    for (int i = 0; i < n; ++i) { exp(i, i); exp(i, i + 1); }
    cout << ans << '\n';
    return 0;
}
