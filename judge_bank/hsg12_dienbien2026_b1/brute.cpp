#include <bits/stdc++.h>
using namespace std;
void print_i128(__int128 x) {
    if (x == 0) { cout << "0\n"; return; }
    string s;
    while (x > 0) { s.push_back((char)('0' + (int)(x % 10))); x /= 10; }
    reverse(s.begin(), s.end());
    cout << s << '\n';
}
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    long long x, y, n;
    if (!(cin >> x >> y >> n)) return 0;
    long long weeks = n / 7, rem = n % 7;
    __int128 wk = (__int128)weeks * (5LL * x + 2LL * y);
    __int128 extra = 0;
    for (int d = 0; d < rem; ++d) extra += (d == 0 || d == 6) ? y : x;
    print_i128(wk + extra);
    return 0;
}
