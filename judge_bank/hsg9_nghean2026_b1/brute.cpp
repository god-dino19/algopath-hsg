#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<bool> is_p(n + 1, true);
    is_p[0] = is_p[1] = false;
    vector<int> pr;
    for (int i = 2; i <= n; ++i) {
        if (is_p[i]) {
            pr.push_back(i);
            for (long long j = 1LL * i * i; j <= n; j += i) is_p[(int)j] = false;
        }
    }
    long long ans = 0;
    for (int i = 0; i < (int)pr.size(); ++i) {
        if (1LL * pr[i] * pr[i] >= n) break;
        int lim = n / pr[i];
        int j = (int)(upper_bound(pr.begin() + i + 1, pr.end(), lim) - (pr.begin() + i + 1));
        ans += j;
    }
    cout << ans << '\n';
    return 0;
}
