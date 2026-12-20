#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    long long n, m; if (!(cin >> n >> m)) return 0;
    long long g = std::gcd(n, m);
    cout << g << '\n' << (n / g) << ' ' << (m / g) << '\n';
    return 0;
}
