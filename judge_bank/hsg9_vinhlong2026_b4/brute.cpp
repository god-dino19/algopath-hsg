#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<ll> a(n); ll tot = 0;
    for (int i = 0; i < n; ++i) { cin >> a[i]; tot += a[i]; }
    sort(a.begin(), a.end());
    ll t1 = a[n - 1] + a[n - 2] + a[n - 3];
    ll t2 = a[0] + a[n - 1];
    ll target = 3 * tot;
    ll best_d = LLONG_MAX, best_s = 0;
    for (int i = 0; i < n; ++i) {
        int l = i + 1, r = n - 1;
        while (l < r) {
            ll s = a[i] + a[l] + a[r];
            ll d = llabs(s * n - target);
            if (d < best_d) { best_d = d; best_s = s; }
            if (s * n < target) l++; else r--;
        }
    }
    cout << t1 << '\n' << t2 << '\n' << best_s << '\n';
    return 0;
}
