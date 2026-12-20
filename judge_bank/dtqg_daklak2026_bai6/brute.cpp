#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, q; if (!(cin >> n >> q)) return 0;
    vector<vector<int>> a(n, vector<int>(n));
    for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) cin >> a[i][j];
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    while (q--) {
        int sx, sy, ex, ey; cin >> sx >> sy >> ex >> ey;
        sx--; sy--; ex--; ey--;
        vector<vector<int>> best(n, vector<int>(n, -1));
        priority_queue<tuple<int, int, int>> pq;
        best[sx][sy] = a[sx][sy]; pq.emplace(a[sx][sy], sx, sy);
        while (!pq.empty()) {
            auto [d, r, c] = pq.top(); pq.pop();
            if (d < best[r][c]) continue;
            if (r == ex && c == ey) break;
            for (int t = 0; t < 4; ++t) {
                int nr = r + dr[t], nc = c + dc[t];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
                    int nd = min(d, a[nr][nc]);
                    if (nd > best[nr][nc]) { best[nr][nc] = nd; pq.emplace(nd, nr, nc); }
                }
            }
        }
        cout << best[ex][ey] << '\n';
    }
    return 0;
}
