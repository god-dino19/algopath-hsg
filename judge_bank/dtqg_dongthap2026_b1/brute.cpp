#include <bits/stdc++.h>
using namespace std;
using ll = long long;
struct DSU {
    vector<int> p;
    DSU(int n) : p(n + 1) { iota(p.begin(), p.end(), 0); }
    int f(int x) { return p[x] == x ? x : p[x] = f(p[x]); }
    bool u(int a, int b) { a = f(a); b = f(b); if (a == b) return false; p[a] = b; return true; }
};
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    int mx = 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) { cin >> a[i]; mx = max(mx, a[i]); }
    vector<int> cnt(mx + 1, 0);
    for (int x : a) cnt[x]++;
    ll ans = 0;
    DSU d(mx);
    for (int x = 1; x <= mx; ++x) if (cnt[x] > 1) ans += 1LL * (cnt[x] - 1) * x;
    for (int g = mx; g >= 1; --g) {
        int first = -1;
        for (int m = g; m <= mx; m += g) {
            if (!cnt[m]) continue;
            if (first == -1) first = m;
            else if (d.u(first, m)) ans += g;
        }
    }
    cout << ans << '\n';
    return 0;
}
