#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int T; if (!(cin >> T)) return 0;
    while (T--) {
        int n, q; cin >> n >> q;
        vector<ll> val(n + 1);
        for (int i = 1; i <= n; ++i) cin >> val[i];
        vector<vector<int>> adj(n + 1), ch(n + 1);
        for (int i = 1; i < n; ++i) { int u, v; cin >> u >> v; adj[u].push_back(v); adj[v].push_back(u); }
        vector<int> par(n + 1, 0), dep(n + 1, 0);
        queue<int> bq; bq.push(1);
        while (!bq.empty()) {
            int u = bq.front(); bq.pop();
            for (int v : adj[u]) if (v != par[u]) {
                par[v] = u; dep[v] = dep[u] + 1; ch[u].push_back(v); bq.push(v);
            }
        }
        while (q--) {
            int v; cin >> v;
            int target_par = dep[v] & 1;
            vector<int> st = {v};
            while (!st.empty()) {
                int u = st.back(); st.pop_back();
                if (u != v && (dep[u] & 1) == target_par) {
                    val[v] += val[u];
                    val[u] = 0;
                }
                for (int c : ch[u]) st.push_back(c);
            }
        }
        for (int i = 1; i <= n; ++i) cout << val[i] << (i == n ? '\n' : ' ');
    }
    return 0;
}
