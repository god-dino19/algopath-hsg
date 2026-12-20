#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    bool left_dir = true;
    while ((int)a.size() >= 3) {
        int pos = -1;
        if (left_dir) {
            for (int i = 0; i + 2 < (int)a.size(); ++i)
                if (a[i] == a[i + 1] && a[i + 1] == a[i + 2]) { pos = i; break; }
        } else {
            for (int i = (int)a.size() - 3; i >= 0; --i)
                if (a[i] == a[i + 1] && a[i + 1] == a[i + 2]) { pos = i; break; }
        }
        if (pos == -1) break;
        a.erase(a.begin() + pos, a.begin() + pos + 3);
        left_dir = !left_dir;
    }
    for (int i = 0; i < (int)a.size(); ++i) cout << a[i] << (i + 1 == (int)a.size() ? '\n' : ' ');
    if (a.empty()) cout << '\n';
    return 0;
}
