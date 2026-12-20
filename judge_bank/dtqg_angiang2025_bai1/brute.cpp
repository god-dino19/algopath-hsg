#include <bits/stdc++.h>
using namespace std;
using ll = long long;
struct Node {
    ll mx[3], mn[3];
    int sz = 0;
    Node() { for (int i = 0; i < 3; ++i) { mx[i] = LLONG_MIN; mn[i] = LLONG_MAX; } }
};
Node make_node(ll x) {
    Node nd; nd.sz = 1; nd.mx[0] = nd.mn[0] = x; return nd;
}
Node merge_node(const Node& a, const Node& b) {
    if (!a.sz) return b;
    if (!b.sz) return a;
    Node r; r.sz = min(6, a.sz + b.sz);
    vector<ll> v; v.reserve(12);
    for (int i = 0; i < min(3, a.sz); ++i) v.push_back(a.mx[i]);
    for (int i = 0; i < min(3, b.sz); ++i) v.push_back(b.mx[i]);
    sort(v.rbegin(), v.rend());
    for (int i = 0; i < min(3, (int)v.size()); ++i) r.mx[i] = v[i];
    v.clear();
    for (int i = 0; i < min(3, a.sz); ++i) v.push_back(a.mn[i]);
    for (int i = 0; i < min(3, b.sz); ++i) v.push_back(b.mn[i]);
    sort(v.begin(), v.end());
    for (int i = 0; i < min(3, (int)v.size()); ++i) r.mn[i] = v[i];
    return r;
}
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, q; if (!(cin >> n >> q)) return 0;
    int sz = 1; while (sz < n) sz <<= 1;
    vector<Node> st(2 * sz);
    for (int i = 0; i < n; ++i) { ll x; cin >> x; st[sz + i] = make_node(x); }
    for (int i = sz - 1; i >= 1; --i) st[i] = merge_node(st[2 * i], st[2 * i + 1]);
    while (q--) {
        int l, r; cin >> l >> r;
        l += sz - 1; r += sz - 1;
        Node res;
        while (l <= r) {
            if (l & 1) res = merge_node(res, st[l++]);
            if (!(r & 1)) res = merge_node(res, st[r--]);
            l >>= 1; r >>= 1;
        }
        ll ans = LLONG_MIN;
        if (res.sz >= 3) {
            vector<ll> cand;
            for (int i = 0; i < 3 && res.mx[i] != LLONG_MIN; ++i) cand.push_back(res.mx[i]);
            for (int i = 0; i < 3 && res.mn[i] != LLONG_MAX; ++i) cand.push_back(res.mn[i]);
            // Use exact top 3 and bottom 3 carefully without double counting when sz < 6
            if (res.sz < 6) {
                ans = max(ans, res.mx[0] * res.mx[1] * res.mx[2]);
                ans = max(ans, res.mn[0] * res.mn[1] * res.mx[0]);
            } else {
                ans = max(ans, res.mx[0] * res.mx[1] * res.mx[2]);
                ans = max(ans, res.mn[0] * res.mn[1] * res.mx[0]);
            }
        }
        cout << ans << '\n';
    }
    return 0;
}
