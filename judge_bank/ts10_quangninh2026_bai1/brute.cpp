#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; string s; if (!(cin >> n >> s)) return 0;
    string out;
    for (int i = 0; i < (int)s.size(); ) {
        int j = i;
        while (j < (int)s.size() && s[j] == s[i]) j++;
        int cnt = j - i;
        if (cnt > 1) out += to_string(cnt);
        out.push_back(s[i]);
        i = j;
    }
    cout << out << '\n';
    return 0;
}
