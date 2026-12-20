#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, p, q; if (!(cin >> n >> p >> q)) return 0;
    vector<ll> pref(n + 1, 0);
    for (int i = 1; i <= n; ++i) { ll x; cin >> x; pref[i] = pref[i - 1] + x; }
    deque<int> dq;
    ll ans = LLONG_MIN;
    for (int i = p; i <= n; ++i) {
        int add = i - p;
        while (!dq.empty() && pref[dq.back()] >= pref[add]) dq.pop_back();
        dq.push_back(add);
        while (!dq.empty() && dq.front() < i - q) dq.pop_front();
        ans = max(ans, pref[i] - pref[dq.front()]);
    }
    cout << ans << '\n';
    return 0;
}
