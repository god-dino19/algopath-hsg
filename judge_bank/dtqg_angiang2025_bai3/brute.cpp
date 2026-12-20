#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; ll k; if (!(cin >> n >> k)) return 0;
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    ll ans = 0;
    for (int i = 0; i < n; ++i) {
        ll mn = a[i];
        for (int j = i; j < n; ++j) {
            mn = min(mn, a[j]);
            if (a[i] + mn - a[j] <= k) ans++;
        }
    }
    cout << ans << '\n';
    return 0;
}
