#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<long long> w(n + 1);
    for (int i = 1; i <= n; ++i) cin >> w[i];
    vector<vector<int>> ch(n + 1);
    for (int i = 2; i <= n; ++i) { int p; cin >> p; ch[p].push_back(i); }
    int q; cin >> q;
    while (q--) {
        int v, k; cin >> v >> k;
        vector<long long> vals;
        vector<int> st = {v};
        while (!st.empty()) {
            int u = st.back(); st.pop_back(); vals.push_back(w[u]);
            for (int c : ch[u]) st.push_back(c);
        }
        if ((int)vals.size() < k) cout << -1 << '\n';
        else { nth_element(vals.begin(), vals.begin() + (k - 1), vals.end()); cout << vals[k - 1] << '\n'; }
    }
    return 0;
}
