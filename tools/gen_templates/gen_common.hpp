#pragma once
#include <bits/stdc++.h>
using namespace std;

struct GenArgs {
    int sub = 1;
    uint64_t seed = 202605ULL;
    string mode = "random";
    string out_path = "";
    long long max_n = 100000;
    long long max_v = 1000000000LL;
    int corner = 0;
};

static mt19937_64 g_rng(202605ULL);

inline long long rnd(long long l, long long r) {
    if (l > r) swap(l, r);
    return uniform_int_distribution<long long>(l, r)(g_rng);
}

inline long long sub_bound(int sub, long long small_n, long long mid_n, long long full_n) {
    if (sub <= 1) return max(1LL, min(small_n, full_n));
    if (sub == 2) return max(1LL, min(mid_n, full_n));
    return max(1LL, full_n);
}

inline GenArgs parse_gen_args(int argc, char** argv) {
    GenArgs args;
    bool has_flags = false;
    for (int i = 1; i < argc; ++i) {
        string a = argv[i];
        if (a.rfind("--", 0) == 0) {
            has_flags = true;
            auto next_val = [&]() -> string {
                return (i + 1 < argc) ? string(argv[++i]) : "";
            };
            if (a == "--sub") args.sub = max(1, stoi(next_val()));
            else if (a == "--seed") args.seed = stoull(next_val());
            else if (a == "--mode") args.mode = next_val();
            else if (a == "--out") args.out_path = next_val();
            else if (a == "--max-n") args.max_n = max(1LL, stoll(next_val()));
            else if (a == "--max-v") args.max_v = max(1LL, stoll(next_val()));
            else if (a == "--corner") args.corner = max(0, stoi(next_val()));
        }
    }
    if (!has_flags) {
        if (argc > 1) args.seed = stoull(argv[1]);
        if (argc > 2) args.max_n = max(1LL, stoll(argv[2]));
    }
    g_rng.seed(args.seed);
    if (!args.out_path.empty()) {
        (void)freopen(args.out_path.c_str(), "w", stdout);
    }
    return args;
}

inline int effective_corner(const GenArgs& args, int num_corners) {
    if (args.corner > 0) return ((args.corner - 1) % num_corners) + 1;
    if (args.seed % 5 == 0) return (int)((args.seed / 5) % num_corners) + 1;
    return 0;
}

inline void print_vec(const vector<long long>& v) {
    for (size_t i = 0; i < v.size(); ++i) {
        cout << v[i] << (i + 1 == v.size() ? '\n' : ' ');
    }
}
