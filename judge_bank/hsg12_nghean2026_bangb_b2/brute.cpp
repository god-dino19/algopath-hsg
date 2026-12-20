#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    ll N; if (!(cin >> N)) return 0;
    int lim = (int)sqrt((long double)N / 3.0) + 10;
    vector<bool> is_p(lim + 1, true);
    is_p[0] = is_p[1] = false;
    vector<int> pr;
    for (int i = 2; i <= lim; ++i) {
        if (is_p[i]) {
            pr.push_back(i);
            for (ll j = 1LL * i * i; j <= lim; j += i) is_p[(int)j] = false;
        }
    }
    ll ans = 0;
    int m = (int)pr.size();
    for (int i = 0; i < m; ++i) {
        ll p = pr[i], p2 = p * p;
        if (p2 > N) break;
        for (int j = i + 1; j < m; ++j) {
            ll q = pr[j];
            if (p2 > N / q) break;
            ll pq = p2 * q;
            ll rem = N / pq;
            ll max_r = (ll)sqrt((long double)rem);
            while ((max_r + 1) * (max_r + 1) <= rem) max_r++;
            while (max_r * max_r > rem) max_r--;
            if (max_r <= q) break;
            int cnt = (int)(upper_bound(pr.begin() + j + 1, pr.end(), (int)min<ll>(max_r, lim)) - (pr.begin() + j + 1));
            ans += cnt;
        }
    }
    cout << ans << '\n';
    return 0;
}
