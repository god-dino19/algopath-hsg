#include <bits/stdc++.h>
using namespace std;
using ll = long long;
ll calc(const vector<ll>& a, bool mx) {
    int n = (int)a.size();
    vector<int> L(n), R(n), st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && (mx ? a[st.back()] <= a[i] : a[st.back()] >= a[i])) st.pop_back();
        L[i] = st.empty() ? -1 : st.back();
        st.push_back(i);
    }
    st.clear();
    for (int i = n - 1; i >= 0; --i) {
        while (!st.empty() && (mx ? a[st.back()] < a[i] : a[st.back()] > a[i])) st.pop_back();
        R[i] = st.empty() ? n : st.back();
        st.push_back(i);
    }
    ll sum = 0;
    for (int i = 0; i < n; ++i) sum += a[i] * (i - L[i]) * (R[i] - i);
    return sum;
}
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    cout << calc(a, true) - calc(a, false) << '\n';
    return 0;
}
