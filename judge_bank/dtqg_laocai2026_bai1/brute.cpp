#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, q; if (!(cin >> n >> q)) return 0;
    vector<pair<long long, int>> arr(n);
    for (int i = 0; i < n; ++i) { cin >> arr[i].first; arr[i].second = i + 1; }
    sort(arr.begin(), arr.end());
    struct Q { long long k; int l, r, id; };
    vector<Q> qs(q);
    for (int i = 0; i < q; ++i) { cin >> qs[i].l >> qs[i].r >> qs[i].k; qs[i].id = i; }
    sort(qs.begin(), qs.end(), [](const Q& a, const Q& b) { return a.k < b.k; });
    vector<int> bit(n + 1, 0), ans(q);
    auto add = [&](int i) { for (; i <= n; i += i & -i) bit[i]++; };
    auto sum = [&](int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; };
    int ptr = 0;
    for (const auto& qu : qs) {
        while (ptr < n && arr[ptr].first <= qu.k) add(arr[ptr++].second);
        ans[qu.id] = sum(qu.r) - sum(qu.l - 1);
    }
    for (int x : ans) cout << x << '\n';
    return 0;
}
