#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m, k; if (!(cin >> n >> m >> k)) return 0;
    int N = n * m;
    vector<int> col(N);
    vector<vector<int>> cells(k + 1);
    for (int i = 0; i < N; ++i) { cin >> col[i]; cells[col[i]].push_back(i); }
    vector<vector<int>> dist_c(k + 1, vector<int>(N, -1));
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    for (int c = 1; c <= k; ++c) {
        auto& d = dist_c[c];
        vector<bool> used_col(k + 1, false);
        queue<int> q;
        used_col[c] = true;
        for (int u : cells[c]) { d[u] = 0; q.push(u); }
        while (!q.empty()) {
            int u = q.front(); q.pop();
            int r = u / m, cc = u % m;
            if (!used_col[col[u]]) {
                used_col[col[u]] = true;
                for (int v : cells[col[u]]) if (d[v] == -1) { d[v] = d[u] + 1; q.push(v); }
            }
            for (int t = 0; t < 4; ++t) {
                int nr = r + dr[t], nc = cc + dc[t];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m) {
                    int v = nr * m + nc;
                    if (d[v] == -1) { d[v] = d[u] + 1; q.push(v); }
                }
            }
        }
    }
    int q; cin >> q;
    while (q--) {
        int a, b, c, d; cin >> a >> b >> c >> d;
        int u = (a - 1) * m + (b - 1), v = (c - 1) * m + (d - 1);
        int ans = abs(a - c) + abs(b - d);
        for (int x = 1; x <= k; ++x) ans = min(ans, dist_c[x][u] + 1 + dist_c[x][v]);
        cout << ans << '\n';
    }
    return 0;
}
