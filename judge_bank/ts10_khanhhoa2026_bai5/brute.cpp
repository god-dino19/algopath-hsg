#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, q; if (!(cin >> n >> q)) return 0;
    vector<int> pref(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        string s; cin >> s;
        int ok = (s.size() == 4 && (s[0] == '2' || s[0] == '0') && (s[3] == '2' || s[3] == '6') && s[1] == s[2]) ? 1 : 0;
        pref[i] = pref[i - 1] + ok;
    }
    while (q--) {
        int l, r; cin >> l >> r;
        cout << pref[r] - pref[l - 1] << '\n';
    }
    return 0;
}
