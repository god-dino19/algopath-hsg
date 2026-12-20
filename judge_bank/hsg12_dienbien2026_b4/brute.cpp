#include <bits/stdc++.h>
using namespace std;
using ll = long long;
const ll MOD = 1000000007LL;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    ll a, n; if (!(cin >> a >> n)) return 0;
    ll res = 1; a %= MOD;
    while (n > 0) {
        if (n & 1) res = (res * a) % MOD;
        a = (a * a) % MOD;
        n >>= 1;
    }
    cout << res << '\n';
    return 0;
}
