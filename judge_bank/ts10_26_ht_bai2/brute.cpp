#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; if (!(cin >> n >> k)) return 0;
    long long ans = 0;
    for (int x = k; x <= n; ++x)
        for (int y = x; y <= n; ++y)
            if (std::gcd(x, y) >= k) ans++;
    cout << ans << '\n';
    return 0;
}
