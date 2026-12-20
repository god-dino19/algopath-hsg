#include <bits/stdc++.h>
using namespace std;
using ll = long long;
ll val(ll n, ll k, ll r, ll c) {
    if (k == 1) return 1;
    ll d = min({r - 1, n - r, c - 1, n - c});
    ll p = 2 * (k - 1);
    ll m = d % p;
    return (m < k) ? (m + 1) : (p - m + 1);
}
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    ll n, k, x, y;
    if (!(cin >> n >> k >> x >> y)) return 0;
    ll ans = 0;
    for (ll c = 1; c <= n; ++c) ans += val(n, k, x, c);
    for (ll r = 1; r <= n; ++r) ans += val(n, k, r, y);
    ans -= val(n, k, x, y);
    cout << ans << '\n';
    return 0;
}
