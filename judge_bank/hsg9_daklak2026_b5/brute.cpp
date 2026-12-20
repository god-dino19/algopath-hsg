#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; if (!(cin >> n >> k)) return 0;
    vector<ll> a(n + 1), pref(n + 1, 0);
    for (int i = 1; i <= n; ++i) { cin >> a[i]; pref[i] = pref[i - 1] + a[i]; }
    int m = n - k + 1;
    vector<ll> w(m + 1, 0), pm(m + 1, 0), sm(m + 2, 0);
    for (int i = 1; i <= m; ++i) { w[i] = pref[i + k - 1] - pref[i - 1]; pm[i] = max(pm[i - 1], w[i]); }
    for (int i = m; i >= 1; --i) sm[i] = max(sm[i + 1], w[i]);
    ll ans = LLONG_MAX;
    for (int i = 1; i <= m; ++i) {
        ll best_linh = 0;
        if (i - k >= 1) best_linh = max(best_linh, pm[i - k]);
        if (i + k <= m) best_linh = max(best_linh, sm[i + k]);
        ans = min(ans, best_linh);
    }
    cout << ans << '\n';
    return 0;
}
