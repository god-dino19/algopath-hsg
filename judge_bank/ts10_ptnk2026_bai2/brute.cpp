#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    map<ll, ll> cnt;
    cnt[0] = 1;
    ll pref = 0, ans = 0;
    for (int i = 1; i <= n; ++i) {
        ll x; cin >> x;
        pref += x - 2LL * i;
        ans += cnt[pref];
        cnt[pref]++;
    }
    cout << ans << '\n';
    return 0;
}
