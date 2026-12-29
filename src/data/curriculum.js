export const STAGES = [
  {
    id: 0,
    title: 'Chặng 0: C++ Từ số 0',
    subtitle: 'Nền tảng ngôn ngữ C++17, Fast I/O và tổ chức code chuẩn phòng thi',
    lessons: [
      { id: '0-1', title: 'Cài đặt môi trường & Chương trình C++ đầu tiên' },
      { id: '0-2', title: 'Biến, Kiểu dữ liệu (int, long long, double, char) & Bẫy tràn số cục bộ' },
      { id: '0-3', title: 'Nhập xuất chuẩn (cin/cout), Fast I/O, setprecision & Đọc/ghi file .INP/.OUT' },
      { id: '0-4', title: 'Toán tử số học, Chia dư số âm, Logic & Thao tác Bit cơ bản (&, |, ^, <<, >>)' },
      { id: '0-5', title: 'Cấu trúc rẽ nhánh (if-else, switch-case, toán tử 3 ngôi, lỗi = vs ==)' },
      { id: '0-6', title: 'Vòng lặp (for, while, do-while, break/continue) & Vòng lặp lồng nhau' },
      { id: '0-7', title: 'Hàm (void, hàm trả về), Biến toàn cục vs cục bộ & Truyền tham chiếu (&)' },
      { id: '0-8', title: 'Kiểu cấu trúc struct, mảng struct, viết hàm so sánh cmp & Tổ chức code sạch' },
    ],
  },
  {
    id: 1,
    title: 'Chặng 1: Cấp Trường',
    subtitle: 'Mảng 1D/2D, xâu ký tự, số học sơ cấp, Big-O và STL nền tảng',
    lessons: [
      { id: '1-1', title: 'Mảng 1 chiều tĩnh toàn cục, chỉ số 1-based & Thao tác min/max, chèn/xóa, xoay mảng' },
      { id: '1-2', title: 'Mảng 2 chiều (Ma trận), đường chéo & Kỹ thuật mảng hướng dx[], dy[] (4/8 hướng)' },
      { id: '1-3', title: 'Mảng đánh dấu tần suất (Counting Array), đếm phân phối & Giới hạn bộ nhớ' },
      { id: '1-4', title: 'Xâu ký tự std::string (getline + cin.ignore(), ASCII, đối xứng, RLE & BigInt)' },
      { id: '1-5', title: 'Số học sơ cấp (Kiểm tra nguyên tố O(√N), ước số, thừa số, Euclid ƯCLN/BCNN)' },
      { id: '1-6', title: 'Đánh giá độ phức tạp Big-O, quy tắc 10^8 phép tính/giây & Ước lượng RAM tránh TLE/MLE' },
      { id: '1-7', title: 'Làm quen STL (vector, lỗi size() - 1, sort O(N log N) & Comparator chuẩn)' },
      { id: '1-8', title: 'Tư duy Vét cạn (Brute Force), mô phỏng đề bài & Tối ưu giảm bậc vòng lặp' },
    ],
  },
  {
    id: 2,
    title: 'Chặng 2: Cấp Cụm / Quận / Huyện',
    subtitle: 'Sàng nguyên tố, Prefix Sum, Tìm kiếm nhị phân, Hai con trỏ và Tham lam',
    lessons: [
      { id: '2-1', title: 'Sàng số nguyên tố Eratosthenes, sàng đoạn [L, R] & Sàng ước nguyên tố nhỏ nhất (SPF)' },
      { id: '2-2', title: 'Mảng cộng dồn 1D/2D (Prefix Sum) & Mảng hiệu (Difference Array)', visualizerType: 'PrefixSumVisualizer' },
      { id: '2-3', title: 'STL cốt lõi: pair, tuple, set, multiset, map & bẫy unordered_map' },
      { id: '2-4', title: 'Hàng đợi ưu tiên (priority_queue Max/Min-Heap), bài toán nối dây & Xóa lười (Lazy Deletion)' },
      { id: '2-5', title: 'Tìm kiếm nhị phân trên mảng (lower_bound, upper_bound, tránh tràn mid)', visualizerType: 'BinarySearchVisualizer' },
      { id: '2-6', title: 'Chặt nhị phân trên đáp án (Binary Search on Answer) & Chặt nhị phân số thực', visualizerType: 'BinarySearchVisualizer' },
      { id: '2-7', title: 'Kỹ thuật Hai con trỏ (Two Pointers) & Cửa sổ trượt (Sliding Window)', visualizerType: 'TwoPointersVisualizer' },
      { id: '2-8', title: 'Thuật toán Tham lam (Greedy) & Chứng minh bằng phép hoán đổi (Exchange Argument)' },
      { id: '2-9', title: 'Đệ quy, Quay lui (Backtracking), Nhánh cận & Duyệt Bitmask O(2^N) vét Subtask' },
      { id: '2-10', title: 'Chia để trị (Divide & Conquer), Nén tọa độ & Chia đôi tập (Meet in the Middle)' },
    ],
  },
  {
    id: 3,
    title: 'Chặng 3: Cấp Thành phố / Tỉnh',
    subtitle: 'Quy hoạch động, Đồ thị, DSU, Hash xâu, BIT, Segment Tree và Stress Testing',
    lessons: [
      { id: '3-1', title: 'Ngăn xếp đơn điệu (Monotonic Stack - Histogram) & Hàng đợi đơn điệu (Monotonic Deque)' },
      { id: '3-2', title: 'Quy hoạch động cơ bản: QHĐ 1D, QHĐ trên lưới (Grid DP) & Top-down / Bottom-up' },
      { id: '3-3', title: 'Quy hoạch động kinh điển: Cái túi (0/1 & Unbounded Knapsack), LIS O(N log N), LCS & Truy vết' },
      { id: '3-4', title: 'Biểu diễn Đồ thị & Duyệt DFS, BFS (BFS lưới, BFS đa nguồn, 0-1 BFS bằng deque)' },
      { id: '3-5', title: 'Ứng dụng Đồ thị: Thành phần liên thông, Đồ thị hai phía, Chu trình & Topo Sort (Kahn/DFS)' },
      { id: '3-6', title: 'Đường đi ngắn nhất: Dijkstra (Min-Heap), Floyd-Warshall & Bellman-Ford (chu trình âm)' },
      { id: '3-7', title: 'Tập hợp rời nhau (DSU nén đường đi, gộp kích thước) & Cây khung nhỏ nhất (Kruskal/Prim)' },
      { id: '3-8', title: 'Số học đồng dư: Lũy thừa nhị phân, Nghịch đảo Modulo (Fermat nhỏ) & Tổ hợp C(n, k) mod M' },
      { id: '3-9', title: 'Xử lý xâu trung cấp: Băm xâu hai Modulo (Double Rolling Hash) chống đụng độ' },
      { id: '3-10', title: 'Bảng thưa (Sparse Table) cho truy vấn RMQ tĩnh O(1)' },
      { id: '3-11', title: 'Cây chỉ số nhị phân (Fenwick Tree / BIT), bẫy chỉ số 0 & Đếm nghịch thế' },
      { id: '3-12', title: 'Cây phân đoạn (Segment Tree) cơ bản (mảng 4*N, cập nhật điểm, gộp struct Node)' },
      { id: '3-13', title: 'Cây phân đoạn kết hợp Cập nhật lười (Lazy Propagation) xử lý cập nhật đoạn' },
      { id: '3-14', title: 'Kỹ năng phòng thi Themis, 10 bẫy 0 điểm & Tự viết Stress Testing (mt19937_64)' },
    ],
  },
  {
    id: 4,
    title: 'Chặng 4: Quốc gia — VOI',
    subtitle: 'LCA, Euler Tour, Tree DP, Bitmask/Digit DP, Tarjan, Trie/KMP/SA, HLD và Hình học',
    lessons: [
      { id: '4-1', title: 'Thuật toán trên Cây: Đường kính cây & Tổ tiên chung gần nhất (LCA - Binary Lifting)' },
      { id: '4-2', title: 'Trải phẳng cây (Euler Tour tin/tout) & Truy vấn cây con bằng BIT/Segment Tree' },
      { id: '4-3', title: 'Quy hoạch động trên Cây (Tree DP, Rerooting DP, Knapsack on Tree)' },
      { id: '4-4', title: 'Quy hoạch động nâng cao: Bitmask DP (TSP) & QHĐ trên đoạn (Interval DP)' },
      { id: '4-5', title: 'Quy hoạch động Chữ số (Digit DP) & Tối ưu hóa QHĐ (Deque, Chia để trị, Bao lồi CHT)' },
      { id: '4-6', title: 'Đồ thị nâng cao: Tìm Khớp, Cầu & Thành phần liên thông mạnh (Tarjan SCC nén DAG)' },
      { id: '4-7', title: 'Chu trình/Đường đi Euler (Hierholzer) & Bài toán 2-SAT' },
      { id: '4-8', title: 'Xâu nâng cao (Phần 1): Cây tiền tố Trie (Xâu & Nhị phân XOR), KMP & Z-function' },
      { id: '4-9', title: 'Xâu nâng cao (Phần 2): Thuật toán Manacher & Mảng hậu tố (Suffix Array + LCP)' },
      { id: '4-10', title: 'Toán nâng cao: Nguyên lý Bao hàm – Loại trừ (PIE), Nhân ma trận & Cơ sở XOR' },
      { id: '4-11', title: 'Kỹ thuật VOI: Chia căn (Sqrt Decomposition), Thuật toán Mo, Gộp nhỏ sang lớn & HLD' },
      { id: '4-12', title: 'Chuyên đề mở rộng VOI: Hình học 2D (Sweep Line, Bao lồi), Trò chơi Nim & Persistent IT' },
    ],
  },
];

export const EXAM_SCOPES = [
  {
    id: 'all',
    label: 'Tất cả phạm vi',
    lessonIds: null,
  },
  {
    id: 'cap-truong',
    label: 'Cấp Trường',
    lessonIds: [
      '0-1', '0-2', '0-3', '0-4', '0-5', '0-6', '0-7', '0-8',
      '1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8',
      '2-1', '2-2', '3-14',
    ],
  },
  {
    id: 'cum-01',
    label: 'Cụm 01 (27/02)',
    lessonIds: [
      '0-3', '0-5', '0-6',
      '1-1', '1-3', '1-4', '1-6', '1-7',
      '2-2', '2-3', '2-5', '2-7',
    ],
  },
];

export const ALL_LESSONS = STAGES.flatMap((stage) =>
  stage.lessons.map((lesson) => ({
    ...lesson,
    stage: stage.id,
    stageTitle: stage.title,
  }))
);

export function getLessonById(lessonId) {
  return ALL_LESSONS.find((l) => l.id === lessonId) || null;
}

export function buildLessonContent(lesson) {
  if (!lesson) return null;
  const templates = {
    '2-2': {
      theory: `### 1. Bản chất Mảng cộng dồn (Prefix Sum)
Cho mảng $a_1, a_2, \\ldots, a_n$. Mảng cộng dồn $P$ được định nghĩa là:
$$P[0] = 0, \\quad P[i] = P[i-1] + a_i \\quad (1 \\le i \\le n)$$

Khi cần tính tổng đoạn liên tiếp $[L, R]$, thay vì duyệt vòng lặp $O(N)$, ta tính trực tiếp trong $O(1)$:
$$\\sum_{i=L}^{R} a_i = P[R] - P[L - 1]$$

### 2. Lưu ý phòng thi Themis
- Luôn dùng \`long long\` cho mảng $P$ vì tổng có thể vượt $2 \\times 10^9$ (tràn \`int\`).
- Sử dụng chỉ số 1-based để tránh truy cập $P[-1]$ khi $L = 1$.`,
      code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<long long> pref(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        long long x;
        cin >> x;
        pref[i] = pref[i - 1] + x;
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << pref[r] - pref[l - 1] << '\\n';
    }
    return 0;
}`,
    },
    '2-5': {
      theory: `### 1. Điều kiện áp dụng Tìm kiếm nhị phân
Dãy tìm kiếm hoặc hàm kiểm tra $f(x)$ phải có tính **đơn điệu**. Tại mỗi bước, ta thu hẹp không gian tìm kiếm đi một nửa nên độ phức tạp là $O(\\log N)$.

### 2. Công thức tránh tràn số
Luôn viết \`int mid = l + (r - l) / 2;\` thay vì \`(l + r) / 2\` khi $l, r$ có thể lên tới $2 \\times 10^9$.`,
      code: `int l = 1, r = n, ans = -1;
while (l <= r) {
    int mid = l + (r - l) / 2;
    if (a[mid] >= target) {
        ans = mid;
        r = mid - 1;
    } else {
        l = mid + 1;
    }
}`,
    },
    '2-7': {
      theory: `### 1. Ý tưởng Hai con trỏ (Two Pointers)
Duy trì hai chỉ số $L$ và $R$ cùng tiến về phía trước ($L$ và $R$ chỉ tăng, không bao giờ quay lùi). Tổng số lần di chuyển tối đa là $2N$, đưa độ phức tạp từ $O(N^2)$ xuống $O(N)$.`,
      code: `long long sum = 0;
int ans = 0;
for (int l = 1, r = 1; r <= n; ++r) {
    sum += a[r];
    while (sum > S && l <= r) {
        sum -= a[l];
        ++l;
    }
    ans = max(ans, r - l + 1);
}`,
    },
  };

  const specific = templates[lesson.id];
  return {
    theory:
      specific?.theory ||
      `### Trọng tâm bài học [${lesson.id}]
Chuyên đề **${lesson.title}** thuộc **${lesson.stageTitle}**.

- **Mục tiêu:** Nắm vững mô hình bài toán, đánh giá độ phức tạp thời gian/bộ nhớ theo quy tắc $10^8$ phép tính/giây và cài đặt chuẩn C++17.
- **Quy tắc phòng thi Themis:** Dùng \`ios::sync_with_stdio(false); cin.tie(nullptr);\`, ưu tiên \`'\\n'\` thay vì \`endl\`, và kiểm tra tràn số \`long long\`.`,
    code:
      specific?.code ||
      `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Bài ${lesson.id}: ${lesson.title}
    return 0;
}`,
  };
}
