#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main(int argc, char** argv) {
    if (argc < 4) return 1;
    ifstream fin(argv[1]), fout(argv[2]), fref(argv[3]);
    int n; fin >> n;
    vector<ll> a(n); ll tot = 0;
    for (int i = 0; i < n; ++i) { fin >> a[i]; tot += a[i]; }
    ll r1, r2, r3, o1, o2, o3;
    if (!(fref >> r1 >> r2 >> r3)) return 1;
    if (!(fout >> o1 >> o2 >> o3)) return 1;
    string extra; if (fout >> extra) return 1;
    if (o1 != r1 || o2 != r2) return 1;
    ll ref_diff = llabs(r3 * n - 3 * tot);
    if (llabs(o3 * n - 3 * tot) != ref_diff) return 1;
    sort(a.begin(), a.end());
    for (int i = 0; i < n; ++i) {
        int l = i + 1, r = n - 1;
        while (l < r) {
            ll s = a[i] + a[l] + a[r];
            if (s == o3) return 0;
            if (s < o3) l++; else r--;
        }
    }
    return 1;
}
