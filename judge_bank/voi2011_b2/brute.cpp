#include <bits/stdc++.h>
using namespace std;
int col[401][401];
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    memset(col, 0, sizeof(col));
    for (int i = 0; i < n; ++i) {
        int x, y, c; cin >> x >> y >> c;
        col[x + 200][y + 200] = c;
    }
    long long ans = 0;
    for (int y1 = 0; y1 <= 400; ++y1) {
        for (int y2 = y1 + 1; y2 <= 400; ++y2) {
            int cnt[16] = {};
            for (int x = 0; x <= 400; ++x) {
                int c1 = col[x][y1], c2 = col[x][y2];
                if (c1 && c2 && c1 != c2) {
                    int m = (1 << (c1 - 1)) | (1 << (c2 - 1));
                    ans += cnt[15 ^ m];
                    cnt[m]++;
                }
            }
        }
    }
    cout << ans << '\n';
    return 0;
}
