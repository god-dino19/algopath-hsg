# Từ điển Từ khóa & Dạng bài CPPro (279 Đề thi · 990 Bài thật)

> Tài liệu sinh tự động từ mã nguồn phân tích `scripts/analyze_cppro.mjs` trên toàn bộ kho dữ liệu `public/data/cppro/`. Mọi tần suất, trích dẫn và tên bài đều đối chiếu 100% từ JSON thật.

## Phần 1: Tổng quan kho dữ liệu & Chất lượng đề

| Chỉ số | Giá trị thật |
|---|---:|
| Tổng số đề thi (`exams/*.json`) | **279** |
| Tổng số lượt bài (slots) trong các đề | **1416** |
| Số bài toán duy nhất (`problems/*.json`) | **990** |
| Bài thiếu / 404 trên nguồn gốc | **2** (`voi2015_b2`, `voi2015_b2`) |
| Đề đầy đủ Markdown (`full_md`) | **990** |
| Đề Markdown ngắn (`short_md`) | **0** |
| Đề chỉ có PDF (`pdf_only`) | **0** |
| Đề rỗng / lỗi (`empty_or_broken`) | **0** |

### Độ tin cậy phân loại

- **High:** 311 bài (31.4%)
- **Medium:** 266 bài (26.9%)
- **Low:** 152 bài (15.4%)
- **Unclassified (không ép gán nhãn):** 261 bài (26.4%)

- **Cải thiện Vòng 1 → Vòng 2:** Pass 1 (397 high / 234 medium / 116 low / 243 unclassified) phát hiện 2 lỗi hệ thống: (1) mẫu ASCII 'dong du' khớp nhầm cụm 'dòng dữ liệu' làm phình nt_mod_pow lên 190 bài; (2) boost MinMax không ghi trigger và bỏ sót cú pháp '~N~' DMOJ, 'N-1 con đường' (cây), 'Q truy vấn'. Pass 2 đã loại bỏ >140 false positives ở nt_mod_pow, nâng độ chính xác cho ds_segtree_sparse (52 bài) và tree_lca_tour, đạt 311 high / 266 medium / 152 low / 261 unclassified trung thực.

## Phần 2: Xếp hạng dạng bài toàn cục & Theo từng danh mục

| # | Dạng bài | Primary | Tổng xuất hiện | Tỷ lệ (%) | THCS/TS10 | HSG THPT | ĐTQG/VOI |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | **Số học: Ước–Bội, GCD/LCM & Chia hết** (`nt_div_gcd`) | 96 | 157 | 15.9% | 89 | 21 | 47 |
| 2 | **Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản** (`counting_basic_str`) | 85 | 128 | 12.9% | 54 | 21 | 53 |
| 3 | **Mô phỏng & Cài đặt cẩn thận** (`implementation`) | 74 | 110 | 11.1% | 28 | 18 | 64 |
| 4 | **Chặt nhị phân trên đáp án (MinMax / MaxMin)** (`binary_search_answer`) | 35 | 73 | 7.4% | 22 | 10 | 41 |
| 5 | **Số học: Sàng nguyên tố & Phân tích thừa số** (`nt_prime_sieve`) | 62 | 67 | 6.8% | 42 | 12 | 13 |
| 6 | **Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía** (`graph_traversal`) | 35 | 59 | 6% | 7 | 6 | 46 |
| 7 | **Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford)** (`graph_shortest_path`) | 38 | 55 | 5.6% | 0 | 10 | 45 |
| 8 | **CTDL: Segment Tree / Lazy Propagation & Sparse Table** (`ds_segtree_sparse`) | 35 | 52 | 5.3% | 10 | 7 | 35 |
| 9 | **Mảng cộng dồn 1D/2D & Mảng hiệu** (`prefix_diff`) | 22 | 49 | 4.9% | 13 | 9 | 27 |
| 10 | **Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi)** (`geometry`) | 42 | 48 | 4.8% | 7 | 4 | 37 |
| 11 | **Quy hoạch động cơ bản (1D & Trạng thái tuyến tính)** (`dp_basic`) | 23 | 38 | 3.8% | 10 | 6 | 22 |
| 12 | **QHĐ Đếm cấu hình & Digit DP (Chữ số)** (`dp_counting_digit`) | 20 | 36 | 3.6% | 20 | 8 | 8 |
| 13 | **Sắp xếp, Tham lam, Xếp lịch & Sweep Line** (`greedy_sort_interval`) | 10 | 31 | 3.1% | 13 | 4 | 14 |
| 14 | **Quy hoạch động Balo (Knapsack & Subset Sum)** (`dp_knapsack`) | 20 | 24 | 2.4% | 6 | 1 | 17 |
| 15 | **Tổ hợp, Xác suất / Kỳ vọng & Nguyên lý Bù trừ (PIE)** (`combinatorics_prob`) | 12 | 24 | 2.4% | 3 | 4 | 17 |
| 16 | **Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số** (`nt_mod_pow`) | 15 | 22 | 2.2% | 5 | 4 | 13 |
| 17 | **Ad-hoc, Xây dựng nghiệm (Constructive) & Lý thuyết trò chơi** (`adhoc_constructive_game`) | 14 | 21 | 2.1% | 7 | 2 | 12 |
| 18 | **QHĐ Lưới 2D, QHĐ Đoạn (Interval DP) & Nhân ma trận** (`dp_grid_interval_matrix`) | 14 | 14 | 1.4% | 5 | 3 | 6 |
| 19 | **Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD** (`tree_lca_tour`) | 8 | 14 | 1.4% | 0 | 2 | 12 |
| 20 | **Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound)** (`binary_search_basic`) | 6 | 14 | 1.4% | 5 | 1 | 8 |
| 21 | **Đệ quy, Quay lui, Nhánh cận & Meet in the Middle** (`backtracking_mitm`) | 7 | 13 | 1.3% | 5 | 1 | 7 |
| 22 | **Hai con trỏ & Cửa sổ trượt** (`two_pointers`) | 10 | 12 | 1.2% | 6 | 2 | 4 |
| 23 | **Đồ thị: Sắp xếp Topo & QHĐ trên DAG** (`graph_topo_dag`) | 5 | 12 | 1.2% | 1 | 0 | 11 |
| 24 | **Quy hoạch động LIS, LCS & DP trên xâu** (`dp_lis_lcs_str`) | 10 | 10 | 1% | 2 | 2 | 6 |
| 25 | **Quy hoạch động Trạng thái (Bitmask DP)** (`dp_bitmask`) | 9 | 10 | 1% | 3 | 1 | 6 |
| 26 | **CTDL: Fenwick Tree (BIT) & Rời rạc hóa** (`ds_bit_compress`) | 2 | 6 | 0.6% | 0 | 0 | 6 |
| 27 | **Xâu nâng cao: Rolling Hash, KMP, Z-Function & Palindrome** (`string_adv`) | 2 | 5 | 0.5% | 2 | 1 | 2 |
| 28 | **CTDL: Ngăn xếp đơn điệu (Monotonic Stack) & Hàng đợi đơn điệu (Deque)** (`ds_mono_stack_deque`) | 3 | 4 | 0.4% | 0 | 2 | 2 |
| 29 | **CTDL: DSU (Disjoint Set Union / Gộp tập hợp)** (`ds_dsu`) | 2 | 4 | 0.4% | 0 | 1 | 3 |
| 30 | **Quy hoạch động trên Cây (Tree DP & Rerooting)** (`dp_tree`) | 0 | 4 | 0.4% | 0 | 1 | 3 |
| 31 | **CTDL: Priority Queue (Heap) & Set / Map** (`ds_heap_set`) | 0 | 4 | 0.4% | 1 | 1 | 2 |
| 32 | **Chia để trị (Divide & Conquer)** (`divide_conquer`) | 3 | 3 | 0.3% | 1 | 1 | 1 |
| 33 | **Tối ưu hóa QHĐ (Deque, CHT / Bao lồi, Chia để trị)** (`dp_opt`) | 2 | 3 | 0.3% | 0 | 0 | 3 |
| 34 | **Đồ thị: Khớp, Cầu & Thành phần liên thông mạnh (Tarjan SCC)** (`graph_tarjan_scc`) | 2 | 3 | 0.3% | 0 | 0 | 3 |
| 35 | **Đồ thị: Cây khung nhỏ nhất (MST — Kruskal / Prim)** (`graph_mst`) | 2 | 2 | 0.2% | 0 | 0 | 2 |
| 36 | **Đồ thị: Chu trình Euler, Cặp ghép (Matching) & Luồng cực đại** (`graph_euler_flow`) | 2 | 2 | 0.2% | 0 | 0 | 2 |
| 37 | **CTDL: Trie, Chia căn (Sqrt Decomposition) & Thuật toán Mo** (`ds_trie_sqrt`) | 2 | 2 | 0.2% | 0 | 1 | 1 |

### Phân bố theo từng danh mục trong `categories.json`

| Danh mục | Số đề | Số bài duy nhất | Top 3 dạng bài xuất hiện nhiều nhất |
|---|---:|---:|---|
| HSG Quốc gia | 40 | 123 | Mô phỏng & Cài đặt cẩn thận (25); Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi) (23); Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (12) |
| HSG THCS | 30 | 125 | Số học: Ước–Bội, GCD/LCM & Chia hết (26); Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (18); Số học: Sàng nguyên tố & Phân tích thừa số (16) |
| HSG THPT | 33 | 135 | Số học: Ước–Bội, GCD/LCM & Chia hết (20); Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (18); Mô phỏng & Cài đặt cẩn thận (14) |
| Tuyển sinh 10 Chuyên | 59 | 245 | Số học: Ước–Bội, GCD/LCM & Chia hết (59); Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (35); Số học: Sàng nguyên tố & Phân tích thừa số (25) |
| Khác | 6 | 19 | Mảng cộng dồn 1D/2D & Mảng hiệu (5); CTDL: Segment Tree / Lazy Propagation & Sparse Table (4); Mô phỏng & Cài đặt cẩn thận (4) |
| Tin học trẻ | 4 | 13 | Số học: Ước–Bội, GCD/LCM & Chia hết (4); Sắp xếp, Tham lam, Xếp lịch & Sweep Line (3); Mô phỏng & Cài đặt cẩn thận (2) |
| Chọn đội tuyển HSGQG | 107 | 330 | Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (41); Mô phỏng & Cài đặt cẩn thận (39); Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía (39) |

## Phần 3: Bảng tra cứu ngược siêu nhanh

### 3.1. Từ khóa / Cụm từ tín hiệu mạnh → Dạng bài

| Cụm từ khóa thật trong đề | Số bài khớp | Dạng bài đích |
|---|---:|---|
| ước số / tổng ước / số lượng ước | 137 | Số học: Ước–Bội, GCD/LCM & Chia hết (`nt_div_gcd`) |
| xâu ký tự / chuỗi nhị phân / bảng chữ cái | 85 | Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (`counting_basic_str`) |
| xử lý ngày tháng / đồng hồ / bảng điểm | 67 | Mô phỏng & Cài đặt cẩn thận (`implementation`) |
| số nguyên tố | 52 | Số học: Sàng nguyên tố & Phân tích thừa số (`nt_prime_sieve`) |
| cạnh có trọng số / độ dài / chi phí di chuyển | 47 | Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) (`graph_shortest_path`) |
| truy vấn min / max / gcd / tổng đoạn (RMQ / Q truy vấn) | 43 | CTDL: Segment Tree / Lazy Propagation & Sparse Table (`ds_segtree_sparse`) |
| phân biệt / khác nhau | 29 | Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (`counting_basic_str`) |
| di chuyển 4/8 hướng trên lưới / mê cung (BFS) | 28 | Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía (`graph_traversal`) |
| đếm số nguyên trong đoạn [L, R] theo chữ số (Digit DP) | 27 | QHĐ Đếm cấu hình & Digit DP (Chữ số) (`dp_counting_digit`) |
| số chính phương / hợp số / số siêu nguyên tố | 25 | Số học: Sàng nguyên tố & Phân tích thừa số (`nt_prime_sieve`) |
| tọa độ Oxy / tam giác / đa giác / diện tích | 25 | Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi) (`geometry`) |
| đỉnh và cạnh đồ thị | 24 | Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía (`graph_traversal`) |
| tổ hợp / chỉnh hợp / hoán vị / Catalan | 24 | Tổ hợp, Xác suất / Kỳ vọng & Nguyên lý Bù trừ (PIE) (`combinatorics_prob`) |
| xâu đối xứng / đảo ngược / nén xâu | 23 | Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (`counting_basic_str`) |
| biến đổi theo quy tắc | 22 | Mô phỏng & Cài đặt cẩn thận (`implementation`) |
| tăng tất cả phần tử trên đoạn [L, R] thêm X | 21 | Mảng cộng dồn 1D/2D & Mảng hiệu (`prefix_diff`) |
| hình tròn / đoạn thẳng cắt nhau / thẳng hàng | 21 | Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi) (`geometry`) |
| sắp xếp / chọn tham lam tối ưu chi phí | 21 | Sắp xếp, Tham lam, Xếp lịch & Sweep Line (`greedy_sort_interval`) |
| đường đi ngắn nhất có trọng số (Dijkstra) | 19 | Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) (`graph_shortest_path`) |
| ước chung lớn nhất (ƯCLN / GCD) | 17 | Số học: Ước–Bội, GCD/LCM & Chia hết (`nt_div_gcd`) |

### 3.2. Giới hạn kích thước `N, M, Q` → Độ phức tạp & Cấu trúc dữ liệu mục tiêu

| Giới hạn `N` (TL = 1s, ~10^8 phép tính C++17) | Độ phức tạp an toàn | Kỹ thuật / CTDL trọng tâm |
|---|---|---|
| `N <= 18..20` | `O(2^N * N)`, `O(2^N)` | Quay lui nhánh cận, Bitmask DP, Bao hàm–Loại trừ |
| `N <= 35..40` | `O(2^(N/2) * N)` | Meet in the Middle (chia đôi tập + sort/two pointers) |
| `N <= 200..500` | `O(N^3)` | Floyd-Warshall, Interval DP, Nhân ma trận, Luồng |
| `N <= 3000..5000` | `O(N^2)` | QHĐ 2D, Balo cơ bản, Duyệt cặp có cắt tỉa |
| `N <= 10^5..2*10^5` | `O(N log N)` hoặc `O(N sqrt N)` | Sort + Greedy, Chặt nhị phân, Dijkstra, BIT/SegTree, Mo, HLD |
| `N <= 10^6..5*10^6` | `O(N)` hoặc `O(N log log N)` | Mảng cộng dồn, Hai con trỏ, Deque đơn điệu, Sàng Eratosthenes/SPF |
| `N >= 10^9..10^18` | `O(log N)` hoặc `O(sqrt(N))` | Số học (GCD, lũy thừa nhanh, nhân ma trận), Chặt nhị phân đáp án, Digit DP |

### 3.3. Bảng tra cứu ngược Bẫy từ khóa giả (False Triggers) & Vỏ bọc truyện đề thi

| Cụm từ dễ gây nhầm | Vì sao là bẫy | Hướng xử lý thật |
|---|---|---|
| in kết quả chia lấy dư 10^9 + 7 | Chỉ là chuẩn in đáp án lớn, không phải bài tính ước hay GCD. | Xem lại cấu trúc đếm DP hoặc Tổ hợp. |
| xâu nhị phân 0/1 dài N | Từ "nhị phân" dễ làm hiểu nhầm sang tìm kiếm nhị phân. | Xử lý đếm tần suất, hai con trỏ hoặc DP trên xâu. |
| thực hiện K <= 10^18 bước biến đổi | Mô phỏng từng bước sẽ TLE ngay lập tức dù đề tả như bài mô phỏng. | Tìm chu kỳ lặp (pigeonhole), công thức đóng hoặc nhân ma trận. |
| tìm giá trị nhỏ nhất của tổng chi phí bất kỳ | Không phải mọi bài hỏi "nhỏ nhất" đều đơn điệu theo ngưỡng đáp án. | Kiểm tra xem hàm check(mid) có thực sự đơn điệu FFF...TTT không; nếu không thì dùng DP/Greedy. |
| kiểm tra 1 số nguyên N <= 10^12 có nguyên tố không | Sàng mảng đến 10^12 gây MLE tức thì. | Duyệt ước trực tiếp đến sqrt(N) trong O(sqrt(N)) hoặc Miller-Rabin. |
| chỉ được đi sang phải hoặc xuống dưới trên lưới | Đồ thị lưới một chiều không có chu trình, dùng BFS chậm và không tính được tổng lớn nhất. | Dùng Quy hoạch động lưới 2D (dp_grid_interval_matrix). |
| nối tất cả các thành phố với tổng chi phí nhỏ nhất | Đề hỏi tổng chi phí CÂY KHUNG chứ không phải đường đi từ S đến T. | Dùng Kruskal / Prim MST (graph_mst). |
| Q truy vấn tăng đoạn [L, R] thêm X rồi in mảng sau cùng | Không có truy vấn hỏi xen kẽ online -> cài Lazy Segment Tree tốn thời gian không cần thiết. | Dùng Mảng hiệu (prefix_diff) chỉ 5 dòng code O(N + Q). |
| cập nhật 1 phần tử và hỏi tổng đoạn xen kẽ nhau | Mảng cộng dồn tĩnh phải xây lại O(N) mỗi khi cập nhật -> TLE. | Chuyển sang Fenwick Tree (BIT) hoặc Segment Tree. |
| bảng ô vuông N x M và khoảng cách Manhattan |x1-x2| + |y1-y2| | Không cần tích có hướng hay đa giác; đây thường là BFS lưới hoặc xoay trục 45 độ (u = x+y, v = x-y). | BFS lưới hoặc đổi hệ tọa độ Chebyshev. |
| đếm số cách với N <= 10^18 | Bảng DP O(N) sẽ TLE và MLE ngay. | Tìm công thức đóng Tổ hợp hoặc dùng Nhân ma trận O(D^3 log N). |
| tổng các chữ số của 1 số N duy nhất | Chỉ cần 1 vòng while (n > 0) tách chữ số, không phải Digit DP. | Vòng lặp cơ bản (0-6). |
| mỗi công việc có lợi nhuận w_i khác nhau và không giao nhau | Khi có trọng số khác nhau, tham lam chọn kết thúc sớm nhất sẽ SAI. | Chuyển sang DP + Binary Search (Weighted Interval Scheduling). |
| N <= 40 nhưng sức chứa W <= 10^15 và giá trị V_i <= 10^15 | Cả chiều W lẫn chiều sum(V) đều quá lớn cho bảng DP. | Dùng Meet in the Middle (backtracking_mitm) chia đôi thành 2 nửa <= 20. |
| đếm số cách với điều kiện phụ thuộc phần tử đứng ngay trước | Không có công thức C(n, k) đóng đơn giản. | Chuyển sang Quy hoạch động đếm (dp_basic / dp_counting_digit). |
| in đáp án theo modulo 10^9 + 7 | 90% bài DP/Tổ hợp đều yêu cầu in mod 10^9+7, không phải bài số học đồng dư. | Xác định bài toán đếm chính (DP / Tổ hợp) trước. |
| hai người chơi lấy điểm lớn nhất có thể trên mảng N <= 500 | Trò chơi có điểm số thay vì chỉ thắng/thua thường là Minimax Interval DP. | Dùng Interval DP dp[l][r] = max(a[l] - dp[l+1][r], a[r] - dp[l][r-1]). |
| trên bảng N x M được đi 4 hướng lên/xuống/trái/phải | Có thể đi ngược tạo chu trình nên bảng DP lưới 2D không tính được theo thứ tự hàng-cột. | Dùng BFS lưới hoặc Dijkstra lưới. |
| trồng N cây xanh dọc đại lộ / chặt hàng cây | Đây là "cây" thực vật xếp thành mảng 1 chiều, KHÔNG phải đồ thị dạng cây! | Xử lý mảng 1D (Prefix Sum / Binary Search / DP). |
| mảng chưa sắp xếp và có cập nhật xen kẽ truy vấn | Không giữ được thứ tự tăng dần tĩnh cho lower_bound trên mảng. | Dùng std::set/multiset hoặc BIT/Segment Tree. |
| tìm 1 cách phân hoạch với N <= 10^5 | N lớn làm quay lui O(2^N) treo ngay từ test nhỏ. | Chuyển sang Tham lam, DP hoặc Constructive. |
| đoạn con dài nhất có tổng <= S (nhưng mảng có SỐ ÂM) | Khi có số âm, kéo L sang phải có thể làm tổng TĂNG lên -> phá vỡ tính đơn điệu. | Dùng Prefix Sum + Monotonic Deque / Binary Search trên suffixMin. |
| đồ thị vô hướng cần xếp thứ tự đỉnh | Khái niệm thứ tự Topo chỉ tồn tại trên đồ thị CÓ HƯỚNG không chu trình (DAG). | Kiểm tra DFS/BFS hoặc cây. |
| đoạn con tăng liên tiếp dài nhất | Từ "liên tiếp" nghĩa là subarray -> chỉ cần 1 vòng for O(N), không cần LIS. | Quét tuyến tính O(N) đếm chuỗi tăng liên tiếp. |
| tập hợp N <= 100 phần tử cần chọn không trùng | 2^100 bất khả thi, không phải Bitmask DP. | Kiểm tra xem có phải Cặp ghép hai phía (Flow) hay DP đa thức không. |
| truy vấn min/max trên đoạn [L, R] tùy ý có cập nhật | BIT chỉ hỗ trợ min/max TIỀN TỐ [1..x], không hỏi được min/max đoạn [L, R] bất kỳ. | Dùng Segment Tree (ds_segtree_sparse). |
| kiểm tra toàn bộ xâu S có đối xứng không | Chỉ cần 2 con trỏ l=0, r=n-1 trong 5 dòng, không cần Manacher hay Hash. | Vòng lặp so sánh s[i] == s[n-1-i] O(N). |
| hỏi min/max trên Q đoạn [L_i, R_i] độ dài bất kỳ | Cửa sổ không trượt đơn điệu cố định nên Deque không dùng được. | Dùng Sparse Table O(1) hoặc Segment Tree. |
| đồ thị có hướng, hỏi có đường từ u đến v không | DSU chỉ biểu diễn quan hệ tương đương hai chiều (vô hướng). | Dùng DFS/BFS hoặc Tarjan SCC. |
| có Q truy vấn cập nhật trọng số đỉnh trên cây | Tree DP tĩnh tính 1 lần không xử lý được cập nhật online. | Dùng Euler Tour + Segment Tree hoặc HLD. |
| chỉ cần sắp xếp mảng 1 lần rồi duyệt từ đầu đến cuối | Dùng std::set thay std::sort tốn RAM gấp 4 lần và chậm hơn nhiều. | Dùng vector + std::sort O(N log N). |
| chia dãy thành 2 phần có tổng chênh lệch nhỏ nhất | Từ "chia đôi" ở đây là phân hoạch tập hợp, không phải thuật toán Chia để trị. | Dùng DP Subset Sum (dp_knapsack) hoặc Meet in the Middle. |
| N <= 3000 và chỉ cần O(N^2) | Cài CHT/Li Chao khi N <= 3000 vừa tốn thời gian vừa dễ bug không cần thiết. | Viết thẳng DP O(N^2) sạch gọn. |
| đồ thị vô hướng hỏi số thành phần liên thông | Không cần Tarjan SCC cho đồ thị vô hướng. | Dùng DFS/BFS hoặc DSU. |
| chi phí nhỏ nhất đi từ nhà A đến trường B | Đường đi ngắn nhất giữa 2 điểm có thể không nằm trên cây khung nhỏ nhất toàn cục. | Dùng Dijkstra (graph_shortest_path). |
| đi qua mỗi ĐỈNH đúng 1 lần (N <= 20) | Đó là hành trình Hamilton (NP-hard), không phải Euler. | Dùng Bitmask DP TSP (dp_bitmask). |
| Q truy vấn online có cập nhật giá trị ở giữa mảng | Thuật toán Mo cơ bản chỉ xử lý offline không có cập nhật. | Dùng Segment Tree / BIT (hoặc Mo có cập nhật O(N^(5/3))). |

| Vỏ bọc câu chuyện đề thi (Story Disguise) | Mô hình toán học thực sự | Dạng bài |
|---|---|---|
| Chia kẹo / chia nhóm đều không dư thành nhiều phần nhất | Tìm GCD của các số lượng hoặc đếm ước chung. | Số học: Ước–Bội, GCD/LCM & Chia hết |
| Mã hóa bản tin / nén chuỗi tín hiệu lặp liên tiếp | Run-Length Encoding quét 1 lượt O(|S|). | Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản |
| Robot di chuyển theo lệnh U/D/L/R và quay hướng khi gặp tường | Mảng hướng dx[], dy[] + theo dõi trạng thái (x, y, dir) phát hiện chu kỳ. | Mô phỏng & Cài đặt cẩn thận |
| Cắt gỗ thu ít nhất M mét gỗ với lưỡi cưa cao nhất có thể | Chặt nhị phân chiều cao H; check(H) tính tổng max(0, a[i] - H) >= M. | Chặt nhị phân trên đáp án (MinMax / MaxMin) |
| Đếm số mã khóa "đặc biệt" có đúng 3 ước dương (số T-prime) | Số có đúng 3 ước chính là bình phương p^2 của số nguyên tố p -> sàng tới sqrt(R). | Số học: Sàng nguyên tố & Phân tích thừa số |
| Ngọn lửa lan rộng từng giây trên bản đồ, người cần thoát ra biên | Multi-source BFS cho lửa trước để tính fireTime[r][c], sau đó BFS cho người. | Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía |
| Giao hàng giữa các thành phố, được miễn phí tối đa K tuyến đường | Dijkstra trên đồ thị phân tầng dist[u][k] (0 <= k <= K). | Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) |
| Hệ thống đèn trang trí bật/tắt cả dãy từ L đến R và đếm số đèn sáng | Lazy Segment Tree với nhãn đảo bit (flip XOR 1): st[id] = len - st[id]. | CTDL: Segment Tree / Lazy Propagation & Sparse Table |
| Đặt N khung ảnh / quét vùng nắng trên sân chữ nhật, tìm vùng nhận nhiều nắng nhất | Mảng hiệu 2D đánh dấu 4 góc (+1, -1, -1, +1) rồi cộng dồn 2 chiều. | Mảng cộng dồn 1D/2D & Mảng hiệu |
| Rào quanh tất cả các cây trong vườn bằng dây ngắn nhất | Chu vi Bao lồi (Convex Hull — Andrew Monotone Chain). | Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi) |
| Trộm nhà / chọn học sinh đứng hàng ngang không chọn 2 người kề nhau | DP tuyến tính dp[i] = max(dp[i-1], dp[i-2] + a[i]). | Quy hoạch động cơ bản (1D & Trạng thái tuyến tính) |
| Đếm số vé may mắn từ L đến R có tổng chữ số là số nguyên tố | Digit DP trạng thái (pos, tight, sumDigits <= 162). | QHĐ Đếm cấu hình & Digit DP (Chữ số) |
| Thuê phòng hội thảo / xếp lịch chiếu phim được nhiều buổi nhất | Sort theo thời điểm kết thúc r tăng dần rồi chọn tham lam. | Sắp xếp, Tham lam, Xếp lịch & Sweep Line |
| Chia N viên kẹo thành 2 túi có chênh lệch khối lượng nhỏ nhất | Subset Sum tới totalSum / 2 (tối ưu bằng std::bitset). | Quy hoạch động Balo (Knapsack & Subset Sum) |
| Chia M chiếc kẹo giống nhau cho N em bé (mỗi em >= 1 hoặc >= 0) | Công thức chia kẹo Euler: C(M - 1, N - 1) hoặc C(M + N - 1, N - 1). | Tổ hợp, Xác suất / Kỳ vọng & Nguyên lý Bù trừ (PIE) |
| Tìm 3 chữ số tận cùng của A^B với B <= 10^18 | Lũy thừa nhị phân powMod(A, B, 1000). | Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số |
| Hai bạn An và Bình lần lượt bốc sỏi từ nhiều đống, ai hết nước đi thì thua | Định lý Nim: An thắng khi a_1 ^ a_2 ^ ... ^ a_n != 0. | Ad-hoc, Xây dựng nghiệm (Constructive) & Lý thuyết trò chơi |
| Gộp 2 đống sỏi kề nhau thành 1 đống với chi phí bằng tổng 2 đống | Interval DP dp[l][r] = min(dp[l][k] + dp[k+1][r]) + sum(l, r). | QHĐ Lưới 2D, QHĐ Đoạn (Interval DP) & Nhân ma trận |
| Mạng lưới N thành phố nối bằng N-1 tuyến đường hai chiều, hỏi lộ trình giữa u và v | Cây vô hướng -> LCA Binary Lifting tính khoảng cách / cạnh max. | Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD |
| Đếm số học sinh có điểm nằm trong khoảng [L, R] cho Q lớp | Sort mảng điểm + upper_bound(R) - lower_bound(L). | Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) |

## Phần 4: Cặp thuật toán hay phối hợp nhất (Co-occurrence & Combo Playbook)

### Toàn cục (990 bài)

| Cặp dạng bài kết hợp | Số bài |
|---|---:|
| Số học: Ước–Bội, GCD/LCM & Chia hết + Số học: Sàng nguyên tố & Phân tích thừa số | 27 |
| QHĐ Đếm cấu hình & Digit DP (Chữ số) + Số học: Ước–Bội, GCD/LCM & Chia hết | 12 |
| Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) + Mô phỏng & Cài đặt cẩn thận | 11 |
| Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi) + Mô phỏng & Cài đặt cẩn thận | 11 |
| Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản + Mô phỏng & Cài đặt cẩn thận | 10 |
| Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) + Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía | 10 |
| Chặt nhị phân trên đáp án (MinMax / MaxMin) + Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía | 9 |
| Chặt nhị phân trên đáp án (MinMax / MaxMin) + Số học: Ước–Bội, GCD/LCM & Chia hết | 9 |
| QHĐ Đếm cấu hình & Digit DP (Chữ số) + Số học: Sàng nguyên tố & Phân tích thừa số | 9 |
| Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía + Mô phỏng & Cài đặt cẩn thận | 7 |
| Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản + QHĐ Đếm cấu hình & Digit DP (Chữ số) | 7 |
| Mô phỏng & Cài đặt cẩn thận + Số học: Ước–Bội, GCD/LCM & Chia hết | 7 |

### THCS & TS10 Chuyên

| Cặp dạng bài kết hợp | Số bài |
|---|---:|
| Số học: Ước–Bội, GCD/LCM & Chia hết + Số học: Sàng nguyên tố & Phân tích thừa số | 15 |
| QHĐ Đếm cấu hình & Digit DP (Chữ số) + Số học: Ước–Bội, GCD/LCM & Chia hết | 10 |
| QHĐ Đếm cấu hình & Digit DP (Chữ số) + Số học: Sàng nguyên tố & Phân tích thừa số | 6 |
| Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản + Số học: Ước–Bội, GCD/LCM & Chia hết | 5 |
| Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản + QHĐ Đếm cấu hình & Digit DP (Chữ số) | 4 |
| Sắp xếp, Tham lam, Xếp lịch & Sweep Line + Số học: Ước–Bội, GCD/LCM & Chia hết | 4 |
| CTDL: Segment Tree / Lazy Propagation & Sparse Table + Số học: Sàng nguyên tố & Phân tích thừa số | 3 |
| CTDL: Segment Tree / Lazy Propagation & Sparse Table + Số học: Ước–Bội, GCD/LCM & Chia hết | 3 |

### HSG THPT

| Cặp dạng bài kết hợp | Số bài |
|---|---:|
| Số học: Ước–Bội, GCD/LCM & Chia hết + Số học: Sàng nguyên tố & Phân tích thừa số | 3 |
| QHĐ Đếm cấu hình & Digit DP (Chữ số) + Số học: Sàng nguyên tố & Phân tích thừa số | 3 |
| QHĐ Đếm cấu hình & Digit DP (Chữ số) + Mảng cộng dồn 1D/2D & Mảng hiệu | 3 |
| Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) + Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía | 2 |
| Chặt nhị phân trên đáp án (MinMax / MaxMin) + Mô phỏng & Cài đặt cẩn thận | 2 |
| Quy hoạch động cơ bản (1D & Trạng thái tuyến tính) + QHĐ Lưới 2D, QHĐ Đoạn (Interval DP) & Nhân ma trận | 2 |
| Số học: Ước–Bội, GCD/LCM & Chia hết + Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số | 2 |
| Mô phỏng & Cài đặt cẩn thận + Số học: Ước–Bội, GCD/LCM & Chia hết | 2 |

### Chọn ĐTQG & VOI

| Cặp dạng bài kết hợp | Số bài |
|---|---:|
| Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) + Mô phỏng & Cài đặt cẩn thận | 10 |
| Số học: Ước–Bội, GCD/LCM & Chia hết + Số học: Sàng nguyên tố & Phân tích thừa số | 9 |
| Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản + Mô phỏng & Cài đặt cẩn thận | 9 |
| Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi) + Mô phỏng & Cài đặt cẩn thận | 9 |
| Chặt nhị phân trên đáp án (MinMax / MaxMin) + Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía | 8 |
| Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) + Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía | 8 |
| Chặt nhị phân trên đáp án (MinMax / MaxMin) + Số học: Ước–Bội, GCD/LCM & Chia hết | 7 |
| Quy hoạch động cơ bản (1D & Trạng thái tuyến tính) + Mô phỏng & Cài đặt cẩn thận | 6 |

## Phần 5: Hồ sơ chuyên sâu từng dạng bài

### Số học: Ước–Bội, GCD/LCM & Chia hết (`nt_div_gcd`)

- **Tần suất:** 157 bài (15.9% kho đề; Primary: 96 | THCS/TS10: 89 | HSG THPT: 21 | ĐTQG/VOI: 47)
- **Bài học liên kết:** Bài 1-5, Bài 2-1
- **Từ khóa thật:** ước số / tổng ước / số lượng ước (137) · ước chung lớn nhất (ƯCLN / GCD) (17) · phân số tối giản / bội số (16) · bội chung nhỏ nhất (BCNN / LCM) (2)
- **Dạng câu hỏi thường gặp:** Đếm chữ số / Ước số / Số nguyên tố / Chia hết (136 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (76 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (64 bài); Truy vấn đoạn / điểm (Online / Offline) (29 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (12 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Sàng nguyên tố (nt_prime_sieve):* Đề hỏi ước chung, bội chung, chia hết hoặc tổng ước hơn là kiểm tra/liệt kê số nguyên tố thuần túy.
  - *vs Lũy thừa & Đồng dư (nt_mod_pow):* Không có phép mũ lớn a^b hay nghịch đảo modulo; trọng tâm là tính chất chia hết và biểu diễn bội số.
- **Điều kiện tiên quyết (Preconditions):**
  - GCD(a, b, c) có tính kết hợp và giảm tối đa O(log maxA) lần dọc theo tiền tố.
  - Mọi ước chung của a và b đều là ước của std::gcd(a, b).
- **Bẫy từ khóa giả (False Triggers):**
  - *in kết quả chia lấy dư 10^9 + 7:* Chỉ là chuẩn in đáp án lớn, không phải bài tính ước hay GCD. → **Hướng thật:** Xem lại cấu trúc đếm DP hoặc Tổ hợp.
  - *chia dãy thành K đoạn:* Từ "chia" ở đây là phân hoạch mảng chứ không phải phép chia hết số học. → **Hướng thật:** Chặt nhị phân đáp án hoặc DP chia đoạn.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Chia kẹo / chia nhóm đều không dư thành nhiều phần nhất* → Tìm GCD của các số lượng hoặc đếm ước chung.
  - *Hai đèn nhấp nháy / hai xe buýt gặp lại nhau cùng lúc* → Tính chu kỳ gặp lại bằng BCNN (LCM = a / gcd(a,b) * b).
  - *Cắt tấm bìa A x B thành ít hình vuông bằng nhau nhất* → Cạnh hình vuông lớn nhất bằng std::gcd(A, B).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 1000`, `O(N^2 log A)`): Duyệt mọi cặp (i, j) gọi std::gcd(a[i], a[j]).
  - **Sub 2 (Medium)** (`N <= 10^5, A_i <= 10^5`, `O(M log M)`): Đếm tần suất cnt[x] rồi duyệt bội d từ maxA giảm dần.
  - **Sub 3 (Full)** (`N <= 10^5, A_i <= 10^6`, `O(M log M)`): Duyệt bội + nguyên lý bù trừ Mobius trên ước số.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Số học: Sàng nguyên tố & Phân tích thừa số** (27 bài thực tế): Cần phân tích thừa số nguyên tố để đếm ước hoặc kiểm tra nguyên tố cùng nhau cho Q số. | *Thứ tự code:* Sàng SPF trước -> phân tích từng số -> đếm tần suất ước/bội.
  - **+ CTDL: Segment Tree / Lazy Propagation & Sparse Table** (7 bài thực tế): Hỏi GCD trên nhiều đoạn [L, R] tĩnh hoặc có cập nhật. | *Thứ tự code:* Xây Sparse Table / Segment Tree với phép gộp std::gcd.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Chiếm tỷ trọng cực cao (89 bài): tìm ước chung lớn nhất dãy, đếm số chia hết trong [L, R] bằng công thức R/k - (L-1)/k.
  - *HSG THPT:* Tìm cặp có GCD lớn nhất bằng duyệt bội d từ maxA giảm dần; kết hợp mảng đánh dấu cnt[x].
  - *ĐTQG/VOI:* Kết hợp nguyên lý bù trừ (Mobius / inclusion-exclusion) trên ước số hoặc GCD trên đoạn với Sparse Table.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Tính BCNN bằng a * b / std::gcd(a, b) gây tràn long long ngay cả khi kết quả <= 10^18; phải viết a / std::gcd(a, b) * b.
  - Quên điều kiện d != N / d khi duyệt ước đến sqrt(N) khiến số chính phương bị cộng thừa 1 ước.
  - Đếm số chia hết trong [L, R] khi L = 0 hoặc số âm mà không xử lý phép chia làm tròn về 0 của C++.
- **Quy trình luyện sâu:**
  1. Nắm vững tổng điều hòa sum(N/d) = O(N log N) để giải bài tìm max GCD cặp trong 5 phút không cần phân tích từng số.
  2. Thuộc lòng công thức đếm bội trên đoạn [L, R] và kiểm tra biên L = 1, L = R, A = B = 10^18.
  3. Tự viết bài kiểm tra stress giữa duyệt cặp O(N^2) và duyệt bội O(M log M) với mảng nhiều phần tử trùng nhau.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_laocai2025_bai3` — **TS10 Lào Cai 2025 - Bài 3: Tổng nhỏ nhất** (*Tuyển Sinh vào 10 Tỉnh Lào Cai - Năm 2025*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức THCS/TS10 (unknown). | Trích dẫn: *"<p Tìm hai số tự nhiên <code class="language-math math-inline" a</code , <code class="language-math math-inline" b</code có tổng nhỏ nhất sao cho ước chung lớn nhất của chúng là <code…"*
  - `hsg9_thainguyen2026_b1` — **HSG9 Thái Nguyên 2026 - Bài 1: Thi trắc nghiệm** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Thái Nguyên 2026*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức THCS/TS10 (unknown). | Trích dẫn: *"Câu 3. Phương án nào sau đây xác định đúng Input và Output của bài toán: “Tìm ước chung lớn nhất (UCLN) của hai số nguyên dương a và b”?"*
  - `hsg12_gialai2026_b1` — **HSG12 Gia Lai 2026 - Bài 1: Đếm dãy** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Gia Lai 2026*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức HSG THPT (unknown). | Trích dẫn: *"<p Một dãy số nguyên dương được gọi là <strong liên kết</strong nếu ước chung lớn nhất của dãy là 1 và <strong mức độ liên kết</strong chính là tổng của chúng."*
  - `hsg12_thanhhoa2026_b3` — **HSG12 Thanh Hóa 2026 - Bài 3: Nguyên tố cùng nhau** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thanh Hóa 2026*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"<p Cho 2 dãy số nguyên dương <code class="language-math math-inline" A = a {1}, a {2}, \ldots , a {n}</code và <code class="language-math math-inline" B = b {1}, b {2}, \ldots , b {m}</code .</p"*
  - `dtqg_hanoi2025_bangb_b6` — **ĐTQG Hà Nội 2025 - Bài 6: Nguyên tố (Bảng B)** (*Kỳ thi chọn ĐTQG Hà Nội năm 2025 (Bảng B) Ngày 2*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Hãy đếm số lượng số nguyên tố cùng nhau với N trong đoạn [L,R]."*
  - `dtqg_quangtri2026_bai1` — **ĐTQG Quảng Trị 2026 - Bài 1: ASYNC** (*Kỳ thi chọn ĐTQG Quảng Trị năm 2026 Ngày 2*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"$G(L,R)=gcd(A L,A {L+1},...,A R)$,"*
  - `voi2022_b6` — **VOI 22 Bài 6: Xây dựng ma trận** (*Kỳ thi Học sinh giỏi Quốc gia 2022 Ngày 2*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Cụ thể: với $1\le j 1,j 2\le n$ và ước số chung lớn nhất của $(j 1,j 2)$ bằng $1$ thì $A {i,j 1}$ khác $A {i,j 2}$ với mọi $i$ ($1\le i\le m$); - Hai phần tử cùng cột nhưng có chỉ số hàng là nguyên…"*
  - `ts10_26_ht_bai2` — **TS10 Hà Tĩnh 2026 - Bài 2: Cặp ước chung** (*Tuyển sinh vào 10 Tỉnh Hà Tĩnh - năm 2026*): Rèn nhận diện số học: ước–bội, gcd/lcm & chia hết ở mức THCS/TS10 (linear <=1e6+). | Trích dẫn: *"Ước chung lớn nhất của hai số nguyên dương a và b là số nguyên dương c lớn nhất mà cả a và b đều chia hết cho nó."*

### Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản (`counting_basic_str`)

- **Tần suất:** 128 bài (12.9% kho đề; Primary: 85 | THCS/TS10: 54 | HSG THPT: 21 | ĐTQG/VOI: 53)
- **Bài học liên kết:** Bài 1-3, Bài 1-4, Bài 2-3
- **Từ khóa thật:** xâu ký tự / chuỗi nhị phân / bảng chữ cái (85) · phân biệt / khác nhau (29) · xâu đối xứng / đảo ngược / nén xâu (23) · tần suất / số lần xuất hiện (17)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (70 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (37 bài); Truy vấn đoạn / điểm (Online / Offline) (23 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (14 bài); Tính tổng / tích / số cách chia dư Modulo (13 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Xâu nâng cao (string_adv):* Chỉ cần duyệt tần suất ký tự, nén đoạn giống nhau, kiểm tra đối xứng toàn xâu; không cần so khớp mẫu P trong S.
  - *vs Hai con trỏ (two_pointers):* Đếm trên toàn mảng/xâu chứ không tối ưu độ dài đoạn con [L, R] thỏa điều kiện.
- **Điều kiện tiên quyết (Preconditions):**
  - Miền giá trị khóa nằm gọn trong [0..10^6] hoặc bảng ASCII 256 ký tự khi dùng mảng đếm tĩnh.
  - Thứ tự xuất hiện không làm thay đổi điều kiện (hoặc chỉ cần đếm theo nhóm liên tiếp).
- **Bẫy từ khóa giả (False Triggers):**
  - *xâu nhị phân 0/1 dài N:* Từ "nhị phân" dễ làm hiểu nhầm sang tìm kiếm nhị phân. → **Hướng thật:** Xử lý đếm tần suất, hai con trỏ hoặc DP trên xâu.
  - *xâu con đối xứng dài nhất với |S| <= 10^5:* Không giải nổi bằng đếm tần suất ký tự đơn thuần. → **Hướng thật:** Dùng Double Rolling Hash + BS hoặc Manacher.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Mã hóa bản tin / nén chuỗi tín hiệu lặp liên tiếp* → Run-Length Encoding quét 1 lượt O(|S|).
  - *Kiểm tra hai từ có phải đảo chữ (anagram) của nhau* → So sánh mảng tần suất 26 chữ cái cntA[26] == cntB[26].
  - *Tìm mã định danh / thẻ bài xuất hiện nhiều nhất* → Mảng đánh dấu cnt[] hoặc sort + đếm nhóm.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 2000`, `O(N^2)`): Hai vòng lặp đếm tần suất trực tiếp từng phần tử.
  - **Sub 2 (Medium)** (`N <= 10^5, |a_i| <= 10^9`, `O(N log N)`): Sort mảng rồi gom nhóm bằng nhau hoặc dùng std::map.
  - **Sub 3 (Full)** (`N <= 10^6, a_i <= 10^6`, `O(N + maxA)`): Mảng đếm tĩnh cnt[] toàn cục truy cập O(1).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Hai con trỏ & Cửa sổ trượt** (1 bài thực tế): Tìm xâu con/đoạn con dài nhất chứa tối đa K ký tự khác nhau. | *Thứ tự code:* Duy trì mảng cnt[256] và biến distinct bên trong vòng trượt [L, R].
  - **+ Mảng cộng dồn 1D/2D & Mảng hiệu** (3 bài thực tế): Hỏi tần suất ký tự c trong Q đoạn [L, R] của xâu S. | *Thứ tự code:* Dựng 26 mảng cộng dồn pref[26][N] rồi trả lời mỗi truy vấn O(1).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Bài 1–2 kinh điển: đếm ký tự xuất hiện nhiều nhất, chuẩn hóa xâu, đếm số giá trị phân biệt.
  - *HSG THPT:* Kết hợp mảng đếm tần suất với ghép cặp theo phần dư mod K hoặc đếm anagram.
  - *ĐTQG/VOI:* Bước tiền xử lý bắt buộc trước khi nén tọa độ hoặc biến đổi xâu nhị phân theo bất biến.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Dùng std::unordered_map khi bộ test có chống hash (anti-hash test) dẫn đến O(N^2) và TLE oan.
  - Dùng getline(cin, s) ngay sau cin >> n mà quên cin.ignore() khiến xâu đầu tiên đọc vào bị rỗng.
  - Khai báo mảng cnt[] cục bộ trong main() với kích thước >= 10^6 gây tràn Stack (RTE).
- **Quy trình luyện sâu:**
  1. Luôn kiểm tra miền giá trị trước khi chọn cnt[] tĩnh hay sort + đếm nhóm.
  2. Luyện kỹ thuật đọc nhiều dòng có khoảng trắng an toàn bằng cin >> ws trước getline.
  3. So sánh hiệu năng giữa sort + đếm nhóm và map trên bộ test N = 5*10^5.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_quangninh2026_bai1` — **TS10 Quảng Ninh 2026 - Bài 1: Nén xâu** (*Tuyển Sinh vào 10 Tỉnh Quảng Ninh - năm 2026*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Nói cách khác, nếu một chữ cái xuất hiện liên tiếp nhiều lần, ta ghi số lần xuất hiện của nó rồi ghi chữ cái đó."*
  - `hsg9_vinhlong2026_b3` — **HSG9 Vĩnh Long 2026 - Bài 3: Giải mã thông điệp** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Vĩnh Long 2026*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức THCS/TS10 (unknown). | Trích dẫn: *"<ol <li Trích xuất tất cả các chữ cái có trong chuỗi <code class="language-math math-inline" S</code theo đúng thứ tự từ trái sang phải.</li <li Xác định chữ cái xuất hiện nhiều nhất (không phân…"*
  - `hsg12_thanhhoa2026_b4` — **HSG12 Thanh Hóa 2026 - Bài 4: Xâu con** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thanh Hóa 2026*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"<p Cho xâu kí tự <code class="language-math math-inline" S</code chỉ gồm các chữ cái tiếng Anh in hoa.</p"*
  - `hsg12_hanoi2027_b3` — **HSG12 Hà Nội 2027 - Bài 3: Chuỗi đa dạng** (*Kỳ thi chọn Học sinh giỏi THPT Thành Phố Hà Nội 2027 (Bảng A)*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức HSG THPT (small <=200). | Trích dẫn: *"Một chuỗi ký tự được gọi là "chuỗi đa dạng" nếu tồn tại ít nhất $K$ ký tự khác nhau mà $K$ ký tự đó xuất hiện tối thiểu $X$ lần."*
  - `dtqg_bacninh2025_b5` — **Chọn ĐTQG Bắc Ninh 2025 - Bài 5: Bảo mật** (*Kỳ thi chọn ĐTQG Bắc Ninh năm 2025 Ngày 2*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho một chuỗi ký tự S có độ dài N đại diện cho nhật ký truyền thông tin được ghi lại và Q truy vấn."*
  - `dtqg_daklak2026_bai1` — **ĐTQG Đăk Lăk 2026 - Bài 1: Bảo mật** (*Kỳ thi chọn ĐTQG Đăk Lăk năm 2026 Ngày 2*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Yêu cầu: Cho $s$ là một xâu kí tự có độ dài $n$ đại diện cho nhật kí truyền thông tin được ghi lại và $q$ truy vấn."*
  - `dtqg_dongthap2025_b2` — **ĐTQG Đồng Tháp 2025 - Bài 2: Chuỗi DNA** (*Kỳ thi chọn ĐTQG Đồng Tháp năm 2025 Ngày 2*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức ĐTQG/VOI (small <=200). | Trích dẫn: *"Alice đang nghiên cứu về mã di truyền, cô cần tạo ra các chuỗi DNA được biểu diễn bằng xâu nhị phân."*
  - `ts10_quangbinh2025_bai2` — **TS10 Quảng Bình 2025 - Bài 2: Đếm kí tự** (*Tuyển Sinh vào 10 Tỉnh Quảng Bình - Năm 2025*): Rèn nhận diện đếm tần suất, mảng đánh dấu & xử lý xâu cơ bản ở mức THCS/TS10 (unknown). | Trích dẫn: *"<p <strong Yêu cầu:</strong Cho một ký tự <em ch</em , hãy đếm số lần xuất hiện của kí tự <em ch</em có trong xâu S.</p"*

### Mô phỏng & Cài đặt cẩn thận (`implementation`)

- **Tần suất:** 110 bài (11.1% kho đề; Primary: 74 | THCS/TS10: 28 | HSG THPT: 18 | ĐTQG/VOI: 64)
- **Bài học liên kết:** Bài 0-5, Bài 0-6, Bài 0-8, Bài 1-1, Bài 1-2, Bài 1-8
- **Từ khóa thật:** xử lý ngày tháng / đồng hồ / bảng điểm (67) · biến đổi theo quy tắc (22) · mô phỏng quá trình (16) · thao tác biến đổi dãy / xâu (16) · ma trận / bảng ô vuông (12)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (81 bài); Truy vấn đoạn / điểm (Online / Offline) (21 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (18 bài); Hình học / Diện tích / Giao điểm / Bao lồi (17 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (15 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Tham lam (greedy_sort_interval):* Quy tắc biến đổi đã cố định 100% trong đề, không cần chứng minh lựa chọn tối ưu.
  - *vs BFS / DFS lưới (graph_traversal):* Đi theo hướng xác định (xoắn ốc, phản xạ, quay bảng) thay vì tìm đường đi ngắn nhất giữa các ô.
- **Điều kiện tiên quyết (Preconditions):**
  - Quy tắc chuyển trạng thái ở mỗi bước là duy nhất và xác định hoàn toàn (deterministic).
  - Tổng số sự kiện thực tế xảy ra được chặn bởi O(N) hoặc có thể rút gọn qua chu kỳ.
- **Bẫy từ khóa giả (False Triggers):**
  - *thực hiện K <= 10^18 bước biến đổi:* Mô phỏng từng bước sẽ TLE ngay lập tức dù đề tả như bài mô phỏng. → **Hướng thật:** Tìm chu kỳ lặp (pigeonhole), công thức đóng hoặc nhân ma trận.
  - *di chuyển trên bảng N x M tìm đường ngắn nhất:* Mô phỏng bước cố định khác với tìm đường tối ưu. → **Hướng thật:** Chuyển sang BFS lưới hoặc Grid DP.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Robot di chuyển theo lệnh U/D/L/R và quay hướng khi gặp tường* → Mảng hướng dx[], dy[] + theo dõi trạng thái (x, y, dir) phát hiện chu kỳ.
  - *Tính tiền điện/nước theo khung bậc thang hoặc đồng hồ cộng phút* → Rẽ nhánh theo mốc chuẩn và quy đổi toàn bộ về đơn vị nhỏ nhất (giây/phút).
  - *Bảng xếp hạng giải đấu có nhiều tiêu chí phụ* → Struct + std::sort với comparator đa tiêu chí.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`T <= 10^5 bước`, `O(T)`): Mô phỏng trực tiếp từng bước đúng như mô tả đề.
  - **Sub 2 (Medium)** (`T <= 10^9, trạng thái nhỏ`, `O(S)`): Lưu mảng seen[state] để nhảy qua chu kỳ bằng phép chia dư.
  - **Sub 3 (Full)** (`T <= 10^18`, `O(N log T)`): Rút gọn công thức O(1) hoặc Binary Lifting trên đồ thị hàm (functional graph).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Sắp xếp, Tham lam, Xếp lịch & Sweep Line** (4 bài thực tế): Mô phỏng quá trình theo thứ tự thời gian sự kiện. | *Thứ tự code:* Đưa sự kiện vào vector<Event>, sort theo thời gian rồi quét mô phỏng.
  - **+ CTDL: Priority Queue (Heap) & Set / Map** (1 bài thực tế): Mô phỏng hàng đợi phục vụ luôn chọn phần tử nhỏ nhất/sớm nhất. | *Thứ tự code:* Duy trì priority_queue mô phỏng thời điểm hoàn thành tiếp theo.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Mô phỏng đồng hồ, tính cước, xoay ma trận, mô phỏng trò chơi lượt cố định.
  - *HSG THPT:* Mô phỏng nhiều điều kiện biên chồng chéo, yêu cầu tách hàm sạch để không rối chỉ số.
  - *ĐTQG/VOI:* Bài cài đặt nặng (implementation-heavy) hoặc mô phỏng có tăng tốc bằng chu kỳ / hàng đợi sự kiện.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Nhầm lẫn chỉ số 0-based và 1-based khi xoay ma trận hoặc kiểm tra biên (0 <= nx < N).
  - Không xử lý trường hợp biên N = 1, mảng toàn phần tử bằng nhau, hoặc số bước K = 0.
  - Gộp toàn bộ logic vào 1 hàm main() dài khiến bug biên cực khó lần ra dưới áp lực phòng thi.
- **Quy trình luyện sâu:**
  1. Vẽ bảng trạng thái bằng tay cho 2 test nhỏ (N=1, N=2) trước khi gõ dòng code đầu tiên.
  2. Tách mỗi thao tác biến đổi thành một hàm nhỏ có tên rõ ràng và tự kiểm tra bất biến sau mỗi bước.
  3. Dùng Stress Test so sánh bản mô phỏng rút gọn O(1)/O(log N) với bản mô phỏng từng bước O(T).
- **Đề thật CPPro tiêu biểu:**
  - `ts10_danang2025_bai1` — **TS10 Đà Nẵng 2025 - Bài 1: Lọc tín hiệu** (*Tuyển Sinh vào 10 TP. Đà Nẵng - Năm 2025*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Hệ thống sẽ lọc nhiễu tín hiệu trên chuỗi đó theo quy trình sau:</p"*
  - `hsg9_camau2026_b4` — **HSG9 Cà Mau 2026 - Bài 4: Ma trận ước số** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Cà Mau 2026*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức THCS/TS10 (small <=200). | Trích dẫn: *"Để kết thúc hoạt động hội trại, các trại sinh sẽ tham gia một trò chơi trí tuệ mang tên ma trận ước số với ý tưởng chính là mối quan hệ giữa một số tự nhiên với các ước của nó."*
  - `thhv_2026_k11_bai3` — **Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 11 - Bài 3: Tuần tra** (*Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 11*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Tỉnh ZZZ có $N$ thành phố, được đánh số từ $0$ đến $N-1$, và $N-1$ con đường hai chiều."*
  - `olympic_vnu2026_b4` — **Olympic ĐHQGHN 2026 - Bài 4: Tuyến xe khách** (*Đề thi Olympic bậc THPT Đại học Quốc gia Hà Nội năm 2026*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Nam được chờ ở một bến bao lâu tùy ý, và được lên xuống cùng một tuyến nhiều lần, mỗi lượt lên xuống trả tiền riêng."*
  - `dtqg_hue2026_b2` — **Chọn ĐTQG Huế 2026 - Bài 2: SUGGEST – Gợi ý lệnh** (*Kỳ thi chọn ĐTQG Huế năm 2026*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Hệ thống thực hiện lần lượt $q$ thao tác thuộc một trong hai loại:"*
  - `voi2013_b6` — **VOI 13 Bài 6: Sản xuất đồ chơi** (*Kỳ thi Học sinh giỏi Quốc gia 2013 Ngày 2*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức ĐTQG/VOI (small <=200). | Trích dẫn: *"Quy trình sản xuất đàn của hãng thực hiện theo dây chuyền tự động hoá hoàn toàn như sau: Bắt đầu, robot A sẽ tự động mở một lô và xếp lần lượt $n$ ống có độ cao $h 1, h 2, \ldots, h n$ lên dây chuyền."*
  - `dtqg_camau2025_b1` — **ĐTQG Cà Mau 2025 - Bài 1: Phản đối xứng** (*Kỳ thi chọn ĐTQG Cà Mau năm 2025 Ngày 2*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Alice có xâu S dài n, đánh số từ 1, và thực hiện lần lượt q thao tác:"*
  - `dtqg_angiang2025_bai6` — **ĐTQG An Giang 2025 - Bài 6** (*Kỳ thi chọn ĐTQG An Giang năm 2025 Ngày 2*): Rèn nhận diện mô phỏng & cài đặt cẩn thận ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Alice đang mô phỏng một hệ thống rất phức tạp gồm N đoạn [L i, R i]."*

### Chặt nhị phân trên đáp án (MinMax / MaxMin) (`binary_search_answer`)

- **Tần suất:** 73 bài (7.4% kho đề; Primary: 35 | THCS/TS10: 22 | HSG THPT: 10 | ĐTQG/VOI: 41)
- **Bài học liên kết:** Bài 2-6
- **Từ khóa thật:** MinMax / MaxMin (nhỏ nhất có thể / lớn nhất có thể) (12) · thời gian tối thiểu để hoàn thành tất cả (3) · trung bình cộng lớn nhất / trung vị lớn nhất (2) · chia thành K đoạn sao cho tổng lớn nhất nhỏ nhất (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (73 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (62 bài); Truy vấn đoạn / điểm (Online / Offline) (14 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (12 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (11 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Tìm kiếm nhị phân cơ bản (binary_search_basic):* Không tìm phần tử trong mảng có sẵn mà tìm giá trị đáp án X và kiểm tra tính khả thi bằng hàm check(X) đơn điệu.
  - *vs Tham lam thuần (greedy_sort_interval):* Mục tiêu là MinMax/MaxMin (tối thiểu hóa giá trị lớn nhất hoặc tối đa hóa giá trị nhỏ nhất); tham lam nằm BÊN TRONG hàm check(X).
- **Điều kiện tiên quyết (Preconditions):**
  - Tính đơn điệu tuyệt đối: nếu ngưỡng X khả thi thì mọi X' > X (hoặc X' < X) cũng chắc chắn khả thi.
  - Hàm kiểm tra check(mid) chạy nhanh (thường O(N) hoặc O(N log N)) và không tràn số ở cận trên hi.
- **Bẫy từ khóa giả (False Triggers):**
  - *tìm giá trị nhỏ nhất của tổng chi phí bất kỳ:* Không phải mọi bài hỏi "nhỏ nhất" đều đơn điệu theo ngưỡng đáp án. → **Hướng thật:** Kiểm tra xem hàm check(mid) có thực sự đơn điệu FFF...TTT không; nếu không thì dùng DP/Greedy.
  - *xâu nhị phân độ dài N:* Nhầm thuật ngữ hệ cơ số 2 với chặt nhị phân. → **Hướng thật:** Xâu / Bitmask / DP.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Cắt gỗ thu ít nhất M mét gỗ với lưỡi cưa cao nhất có thể* → Chặt nhị phân chiều cao H; check(H) tính tổng max(0, a[i] - H) >= M.
  - *Xếp K người/trạm vào N vị trí sao cho khoảng cách 2 trạm gần nhau nhất là lớn nhất* → Sort tọa độ + chặt nhị phân khoảng cách D; check(D) đặt tham lam.
  - *Chia N gói hàng vào K xe sao cho tải trọng xe nặng nhất là nhỏ nhất* → Chặt nhị phân tải trọng W; check(W) gom tham lam số xe cần dùng <= K.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`Đáp án <= 1000`, `O(MaxAns * N)`): Thử từng giá trị đáp án X từ nhỏ đến lớn và gọi check(X).
  - **Sub 2 (Medium)** (`N <= 10^4, Đáp án <= 10^9`, `O(N log MaxAns)`): Chặt nhị phân nguyên trên [lo, hi] với check(mid) O(N).
  - **Sub 3 (Full)** (`N <= 2*10^5, Đáp án <= 10^18`, `O(N log 10^18)`): Chặt nhị phân long long + check(mid) tối ưu O(N) chặn tràn sớm.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía** (9 bài thực tế): Tìm ngưỡng trọng số/mực nước nhỏ nhất để vẫn đi được từ S đến T. | *Thứ tự code:* Chặt nhị phân ngưỡng X; bên trong check(X) chạy BFS chỉ qua cạnh <= X.
  - **+ Sắp xếp, Tham lam, Xếp lịch & Sweep Line** (4 bài thực tế): Hàm check(mid) cần chọn/phủ tối thiểu bao nhiêu đối tượng. | *Thứ tự code:* Sort dữ liệu 1 lần ngoài vòng chặt -> bên trong check(mid) quét tham lam O(N).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Cắt gỗ, chia đoạn k phần tử, tìm tốc độ nhỏ nhất với hàm check(mid) duyệt O(N).
  - *HSG THPT:* Hàm check(mid) kết hợp mảng cộng dồn, hai con trỏ hoặc tham lam trên đoạn đã sắp xếp.
  - *ĐTQG/VOI:* Hàm check(mid) là BFS/Dijkstra/DSU/Flow hoặc chặt nhị phân song song (Parallel Binary Search).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Tính mid = (lo + hi) / 2 bị tràn số nguyên có dấu khi hi = 10^18.
  - Đặt cận trên hi quá nhỏ (ví dụ 10^9 trong khi tổng đáp án lên tới N * maxA = 10^14) gây WA trên subtask lớn.
  - Sai điều kiện vòng lặp while (lo < hi) dẫn đến lặp vô hạn khi lo = hi - 1 (thiếu +1 khi dịch lo = mid).
- **Quy trình luyện sâu:**
  1. Chứng minh tính đơn điệu trên giấy: nếu X thỏa thì X+1 (hoặc X-1) có chắc chắn thỏa không?
  2. Cố định một khuôn mẫu duy nhất: lưu biến ans = -1, khi check(mid) đúng thì gán ans = mid và thu hẹp hi = mid - 1 (hoặc lo = mid + 1).
  3. Kiểm tra biên khi đáp án bằng 0, bằng maxA, hoặc khi không tồn tại nghiệm.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_daklak2026_b5` — **HSG9 Đắk Lắk 2026 - Bài 5: Trò chơi** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Đắk Lắk 2026*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức THCS/TS10 (linear <=1e6+). | Trích dẫn: *"Quá trình phát triển công nghiệp hóa – hiện đại hóa khiến tốc độ đô thị hóa ngày càng nhanh, nhưng ở nhiều miền quê Việt Nam vẫn tồn tại và lưu giữ những nét yên bình, mộc mạc."*
  - `hsg9_hanoi2026_b3` — **HSG9 Hà Nội 2026 - Bài 3: Khoảng cách** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Hà Nội 2026*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Điền 26 kí tự Tiếng Anh in thường theo thứ tự từ điển thành một vòng tròn cách đều nhau 1 đơn vị như hình bên."*
  - `hsg12_thanhhoa2026_b5` — **HSG12 Thanh Hóa 2026 - Bài 5: Bó hoa** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thanh Hóa 2026*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"<p Có <code class="language-math math-inline" n</code bông hoa được đánh số từ 1 đến <code class="language-math math-inline" n</code , bông hoa thứ <code class="language-math math-inline" i</code có…"*
  - `prevoi2027_b2` — **PREVOI Hải Phòng 2027 - Bài 2: Vận chuyển** (*PREVOI Hải Phòng 2027 – Ngày 2*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"In ra một số nguyên là giá trị nhỏ nhất có thể của tải trọng lớn nhất trên tất cả các cạnh sau khi thêm đúng một cạnh và lựa chọn đường đi cho tất cả các yêu cầu vận chuyển."*
  - `dtqg_tuyenquang2026_bai6` — **ĐTQG Tuyên Quang 2026 - Bài 6: Nguy hiểm** (*Kỳ thi chọn ĐTQG Tuyên Quang năm 2026 Ngày 2*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Đất nước ABC có tất cả $n$ thôn được đánh số từ 1 đến $n$ và có $m$ con đường hai chiều nối các thôn với nhau."*
  - `dtqg_thainguyen2026_bai3` — **ĐTQG Thái Nguyên 2026 - Bài 3: Trại ven hồ** (*Kỳ thi chọn ĐTQG Thái Nguyên năm 2026*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khu cắm trại ven Hồ Núi Cốc có $N$ căn nhà gỗ, được đánh số từ $1$ đến $N$."*
  - `dtqg_tphcm2026_bai5` — **ĐTQG TPHCM 2026 - Bài 5: BLOCKAGE** (*Kỳ thi chọn ĐTQG TPHCM năm 2026 Ngày 2*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Hãy chọn hai vị trí sao cho giá trị lớn nhất của đường đi mà Elsa có thể đạt được từ $(1,1)$ đến $(N,M)$ là nhỏ nhất có thể."*
  - `thhv_2026_k11_bai3` — **Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 11 - Bài 3: Tuần tra** (*Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 11*): Rèn nhận diện chặt nhị phân trên đáp án (minmax / maxmin) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Tỉnh ZZZ có $N$ thành phố, được đánh số từ $0$ đến $N-1$, và $N-1$ con đường hai chiều."*

### Số học: Sàng nguyên tố & Phân tích thừa số (`nt_prime_sieve`)

- **Tần suất:** 67 bài (6.8% kho đề; Primary: 62 | THCS/TS10: 42 | HSG THPT: 12 | ĐTQG/VOI: 13)
- **Bài học liên kết:** Bài 1-5, Bài 2-1
- **Từ khóa thật:** số nguyên tố (52) · số chính phương / hợp số / số siêu nguyên tố (25) · đoạn [L, R] số nguyên tố (8) · phân tích thừa số nguyên tố (5)
- **Dạng câu hỏi thường gặp:** Đếm chữ số / Ước số / Số nguyên tố / Chia hết (54 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (38 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (25 bài); Truy vấn đoạn / điểm (Online / Offline) (13 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (7 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Ước–Bội & GCD (nt_div_gcd):* Đề nhắc trực tiếp số nguyên tố, số ước nguyên tố, phân tích thừa số hoặc sàng trên đoạn [L, R].
  - *vs Số học đồng dư (nt_mod_pow):* Trọng tâm là tính nguyên tố / thừa số thay vì lũy thừa modulo hoặc đồng dư.
- **Điều kiện tiên quyết (Preconditions):**
  - Cần kiểm tra nguyên tố hoặc phân tích thừa số cho nhiều số <= 10^7 (hoặc trên đoạn R - L <= 10^6).
  - Đủ RAM cho mảng bool/bitset (1.25 MB cho 10^7) hoặc int spf[] (40 MB cho 10^7).
- **Bẫy từ khóa giả (False Triggers):**
  - *kiểm tra 1 số nguyên N <= 10^12 có nguyên tố không:* Sàng mảng đến 10^12 gây MLE tức thì. → **Hướng thật:** Duyệt ước trực tiếp đến sqrt(N) trong O(sqrt(N)) hoặc Miller-Rabin.
  - *số nguyên tố cùng nhau:* Hai số nguyên tố cùng nhau (GCD = 1) không bắt buộc từng số phải là số nguyên tố. → **Hướng thật:** Dùng std::gcd(a, b) == 1 (nt_div_gcd).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Đếm số mã khóa "đặc biệt" có đúng 3 ước dương (số T-prime)* → Số có đúng 3 ước chính là bình phương p^2 của số nguyên tố p -> sàng tới sqrt(R).
  - *Tìm số lượng số đẹp trong Q khoảng [L, R] với R <= 10^6* → Sàng nguyên tố + mảng cộng dồn prefPrime[r] - prefPrime[l-1].
  - *Rút gọn tích N số hoặc kiểm tra tích hai dãy bằng nhau* → Sàng SPF phân tích từng số thành mũ thừa số nguyên tố rồi so sánh bảng mũ.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 10^4`, `O(N sqrt(N))`): Gọi hàm isPrime O(sqrt(x)) cho từng số.
  - **Sub 2 (Medium)** (`Q <= 10^5, R <= 10^6`, `O(R log log R + Q)`): Sàng Eratosthenes + mảng cộng dồn đếm O(1) mỗi truy vấn.
  - **Sub 3 (Full)** (`R <= 10^12, R - L <= 10^6`, `O((R-L) log log R)`): Sàng đoạn [L, R] bằng danh sách nguyên tố <= 10^6.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Số học: Ước–Bội, GCD/LCM & Chia hết** (27 bài thực tế): Tính số ước / tổng ước hoặc đếm cặp nguyên tố cùng nhau cho cả mảng. | *Thứ tự code:* Sàng SPF trước -> phân tích từng a[i] thành thừa số -> áp dụng công thức ước.
  - **+ Mảng cộng dồn 1D/2D & Mảng hiệu** (1 bài thực tế): Hỏi Q lần có bao nhiêu số nguyên tố/số đẹp trong [L, R]. | *Thứ tự code:* Sàng đánh dấu mảng ok[x] -> dựng mảng cộng dồn pref[x] -> trả lời O(1).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Kiểm tra nguyên tố O(sqrt(N)), sàng Eratosthenes đếm số nguyên tố trong [L, R] kết hợp mảng cộng dồn.
  - *HSG THPT:* Sàng SPF phân tích thừa số nhanh cho Q truy vấn, đếm số siêu nguyên tố / gần nguyên tố.
  - *ĐTQG/VOI:* Sàng đoạn R <= 10^12, hoặc kết hợp Miller-Rabin + Pollard Rho khi N <= 10^18.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Viết for (int j = i * i; ...) khi i > 46340 gây tràn int sang số âm và truy cập ngoài mảng (RTE).
  - Quên đánh dấu 0 và 1 không phải số nguyên tố trong cả sàng chuẩn lẫn sàng đoạn [L, R].
  - Chạy vòng lặp kiểm tra O(sqrt(N)) cho Q = 10^5 truy vấn thay vì sàng trước dẫn đến TLE.
- **Quy trình luyện sâu:**
  1. Code thuộc lòng 3 mẫu sàng trong < 3 phút: Sàng thường, Sàng SPF phân tích thừa số, và Sàng đoạn [L, R].
  2. Đo RAM thực tế: mảng int spf[10^7] tốn ~40 MB, còn bitset<10^7> chỉ tốn ~1.25 MB.
  3. Kiểm tra biên N = 0, 1, 2, 4 và đoạn [1, 1] khi test sàng đoạn.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_hatinh2026_b2` — **HSG9 Hà Tĩnh 2026 - Bài 2: Ước nguyên tố** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Hà Tĩnh 2026*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Số tự nhiên m được gọi là ước nguyên tố của số nguyên dương n nếu n chia hết cho m và m là số nguyên tố."*
  - `ts10_dhsp2025_bai1` — **TS10 Chuyên ĐHSP Hà Nội 2025 - Bài 1: UOCNT - Ước nguyên tố** (*Tuyển Sinh vào 10 Chuyên ĐHSP Hà Nội - Năm 2025*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức THCS/TS10 (linear <=1e6+). | Trích dẫn: *"<p Với một số nguyên dương <code class="language-math math-inline" x \ge 2</code , gọi <code class="language-math math-inline" f</code (<code class="language-math math-inline" x</code ) là ước số…"*
  - `hsg12_nghean2026_bangb_b2` — **HSG12 Nghệ An 2026 - Bài 2: SỐ ĐẶC BIỆT (Bảng B)** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Nghệ An 2026 (Bảng B)*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức HSG THPT (math >=1e9). | Trích dẫn: *"<p An ngồi trong thư viện cùng các bạn, mọi người đang bàn luận sôi nổi về các khái niệm quen thuộc như số nguyên tố, số chính phương hay số hạnh phúc."*
  - `hsg12_angiang2026_b2` — **HSG12 An Giang 2026 - Bài 2: Số đẹp** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh An Giang 2026*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức HSG THPT (unknown). | Trích dẫn: *"Trong tiết học lập trình giáo viên yêu cầu Bờm lập trình giải các bài tập về số học như: số chính phương, số nguyên tố, số đối xứng, số hoàn hảo,… Bờm chăm chỉ học tập và giải gần hết các bài tập…"*
  - `dtqg_hanoi2025_bangb_b6` — **ĐTQG Hà Nội 2025 - Bài 6: Nguyên tố (Bảng B)** (*Kỳ thi chọn ĐTQG Hà Nội năm 2025 (Bảng B) Ngày 2*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Hãy đếm số lượng số nguyên tố cùng nhau với N trong đoạn [L,R]."*
  - `dtqg_sonla2026_bai1` — **ĐTQG Sơn La 2026 - Bài 1: Số chính phương** (*Kỳ thi chọn ĐTQG Sơn La năm 2026 Ngày 2*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức ĐTQG/VOI (unknown). | Trích dẫn: *"Trong mỗi đoạn, hãy tính tổng các số chính phương và đếm số lượng các số chính phương có tổng các ước là số nguyên tố."*
  - `dtqg_angiang2026_bai2` — **ĐTQG An Giang 2026 - Vòng 2 - Bài 2: Energy** (*Kỳ thi chọn ĐTQG An Giang năm 2026 - Vòng 2 - Ngày 2*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"- Hấp thụ năng lượng: e = e \times p (với p là một số nguyên tố)."*
  - `dtqg_quangngai2025_b1` — **ĐTQG Quảng Ngãi 2025 - Bài 1: Số đặc biệt** (*Kỳ thi chọn ĐTQG Quảng Ngãi năm 2025 Ngày 2*): Rèn nhận diện số học: sàng nguyên tố & phân tích thừa số ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Một số nguyên dương x bất kỳ luôn phân tích được ra thành tích các thừa số nguyên tố."*

### Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía (`graph_traversal`)

- **Tần suất:** 59 bài (6% kho đề; Primary: 35 | THCS/TS10: 7 | HSG THPT: 6 | ĐTQG/VOI: 46)
- **Bài học liên kết:** Bài 3-4, Bài 3-5
- **Từ khóa thật:** di chuyển 4/8 hướng trên lưới / mê cung (BFS) (28) · đỉnh và cạnh đồ thị (24) · thành phần liên thông / vùng liên thông (11) · đồ thị hai phía / chu trình / tô màu 2 màu (7)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (45 bài); Truy vấn đoạn / điểm (Online / Offline) (17 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (15 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (12 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (9 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Đường đi ngắn nhất (graph_shortest_path):* Cạnh không có trọng số (hoặc mọi trọng số bằng 1) nên BFS là đủ, không cần Dijkstra.
  - *vs QHĐ lưới 2D (dp_grid_interval_matrix):* Được di chuyển tự do 4 hướng (có thể quay lại/rẽ vòng) thay vì chỉ đi sang phải hoặc xuống dưới.
- **Điều kiện tiên quyết (Preconditions):**
  - Mọi cạnh đều không có trọng số (hoặc trọng số chỉ nằm trong {0, 1} dùng 0-1 BFS).
  - Số đỉnh V và cạnh E <= 5*10^5 để biểu diễn bằng danh sách kề vector<vector<int>>.
- **Bẫy từ khóa giả (False Triggers):**
  - *chỉ được đi sang phải hoặc xuống dưới trên lưới:* Đồ thị lưới một chiều không có chu trình, dùng BFS chậm và không tính được tổng lớn nhất. → **Hướng thật:** Dùng Quy hoạch động lưới 2D (dp_grid_interval_matrix).
  - *mỗi con đường có độ dài / chi phí w_i khác nhau:* BFS thường chỉ đếm số cạnh, sẽ WA ngay khi cạnh có trọng số khác nhau. → **Hướng thật:** Chuyển sang Dijkstra (graph_shortest_path).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Ngọn lửa lan rộng từng giây trên bản đồ, người cần thoát ra biên* → Multi-source BFS cho lửa trước để tính fireTime[r][c], sau đó BFS cho người.
  - *Chia N học sinh thành 2 đội sao cho không có 2 bạn ghét nhau chung đội* → BFS tô 2 màu kiểm tra đồ thị hai phía (Bipartite).
  - *Đếm số đảo / vũng dầu trên ảnh vệ tinh 0/1* → Loang BFS 4 hoặc 8 hướng đếm thành phần liên thông.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`V <= 100`, `O(V * (V + E))`): DFS/BFS trực tiếp hoặc lặp nhiều lần từ từng đỉnh.
  - **Sub 2 (Medium)** (`V, E <= 2*10^5`, `O(V + E)`): BFS 1 lượt / Multi-source BFS bằng queue, đánh dấu khi push.
  - **Sub 3 (Full)** (`Đồ thị trạng thái V*K <= 10^6`, `O((V + E) * K)`): BFS/0-1 BFS trên cặp trạng thái (u, state) với deque.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Chặt nhị phân trên đáp án (MinMax / MaxMin)** (9 bài thực tế): Tìm độ cao/thời gian tối thiểu để vẫn còn đường đi từ S đến T. | *Thứ tự code:* Chặt nhị phân ngưỡng X bên ngoài, gọi BFS kiểm tra liên thông bên trong.
  - **+ Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford)** (10 bài thực tế): Vừa cần đếm vùng liên thông vừa tìm đường ngắn nhất có trọng số. | *Thứ tự code:* Nén thành phần 0-cost bằng BFS/DSU rồi chạy Dijkstra.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Loang trên lưới (đếm đảo, diện tích vùng liên thông lớn nhất), tìm đường ngắn nhất trong mê cung.
  - *HSG THPT:* BFS đa nguồn (multi-source BFS), kiểm tra đồ thị hai phía, tìm chu trình trên đồ thị vô hướng/có hướng.
  - *ĐTQG/VOI:* BFS trên đồ thị trạng thái (state-space BFS) kết hợp bitmask hoặc 0-1 BFS với deque.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Đánh dấu visited khi POP khỏi queue thay vì khi PUSH khiến cùng 1 đỉnh bị đẩy vào queue nhiều lần gây MLE/TLE.
  - Dùng DFS đệ quy trên đồ thị hình chuỗi N = 2*10^5 gây Stack Overflow trên Windows nếu chưa tăng stack.
  - Quên duyệt vòng for i = 1..N khi đồ thị không liên thông (chỉ gọi DFS/BFS từ đỉnh 1).
- **Quy trình luyện sâu:**
  1. Luyện 3 biến thể BFS: 1 nguồn, đa nguồn (đẩy tất cả nguồn vào queue cùng lúc với dist = 0), và kiểm tra hai phía.
  2. Tách hàm inBounds(r, c) khi làm bài lưới để tránh lỗi đánh nhầm N với M.
  3. Sinh test đồ thị đường thẳng 1-2-...-N và đồ thị rỗng E = 0 để kiểm tra stack và vòng lặp liên thông.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_thainguyen2026_bai2` — **TS10 Thái Nguyên 2026 - Bài 2: Xâu cân bằng** (*Tuyển sinh vào 10 Tỉnh Thái Nguyên - năm 2026*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức THCS/TS10 (small <=200). | Trích dẫn: *"Một xâu được gọi là Xâu cân bằng nếu số lần xuất hiện của tất cả các chữ cái trong xâu đều bằng nhau."*
  - `hsg9_tphochiminh2026_b1` — **HSG9 Thành phố Hồ Chí Minh 2026 - Bài 1: Trạm cảm biến** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Hồ Chí Minh 2026*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức THCS/TS10 (math >=1e9). | Trích dẫn: *"- Mỗi trạm thu thập có số lượng cảm biến độ ẩm bằng nhau; - Mỗi trạm thu thập có số lượng cảm biến nhiệt độ bằng nhau; - Phải sử dụng hết toàn bộ số cảm biến độ ẩm đất và nhiệt độ không khí."*
  - `hsg12_daklak2026_b5` — **HSG12 Đắk Lắk 2026 - Bài 5: Mạng máy tính** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Đắk Lắk 2026*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Hiện tại, <code class="language-math math-inline" n</code máy tính có thể không liên thông với nhau, Nam có thể tháo dây nối để đấu nối lại với mong muốn làm cho <code class="language-math…"*
  - `hsg12_camau2026_b4` — **HSG12 Cà Mau 2026 - Bài 4: Đường đi** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Cà Mau 2026*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"<p Đồ thị đầy đủ có <code class="language-math math-inline" n</code đỉnh (kí hiệu là <code class="language-math math-inline" K {n}</code ), là đồ thị vô hướng mà giữa hai đỉnh bất kì luôn có cạnh nối."*
  - `dtqg_cantho2025_b2` — **ĐTQG Cần Thơ 2025 - Bài 2: Cảm biến giám sát** (*Kỳ thi chọn ĐTQG Cần Thơ năm 2025*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Các đoạn giám sát của các cảm biến được bật mà giao hoặc chạm nhau sẽ tạo thành một miền giám sát liên tục, hai đoạn cách nhau ít nhất một đơn vị sẽ được xem là hai miền liên thông riêng biệt."*
  - `dtqg_khanhhoa2026_bai2` — **ĐTQG Khánh Hoà 2026 - Bài 2: Hái nấm** (*Kỳ thi chọn ĐTQG Khánh Hoà năm 2026 Ngày 2*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Vậy tổng số lượng nấm hái được lớn nhất trên một vùng liên thông là $58$."*
  - `dtqg_hungyen2026_bai3` — **ĐTQG Hưng Yên 2026 - Bài 3: Mê cung một chiều** (*Kỳ thi chọn ĐTQG Hưng Yên năm 2026*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Khu trải nghiệm của trường là một mê cung gồm $n$ phòng, đánh số từ $1$ đến $n$."*
  - `dtqg_ninhbinh2025_bai3` — **Chọn ĐTQG Ninh Bình 2025 - Bài 3: TRI ÂN KHÁCH HÀNG** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2025 Ngày 2*): Rèn nhận diện đồ thị: dfs/bfs, lưới, liên thông & hai phía ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Thành phần liên thông gồm các đỉnh \{1, 2, 3, 4\} có 3 cạnh nên phục vụ được cả 3 khách."*

### Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford) (`graph_shortest_path`)

- **Tần suất:** 55 bài (5.6% kho đề; Primary: 38 | THCS/TS10: 0 | HSG THPT: 10 | ĐTQG/VOI: 45)
- **Bài học liên kết:** Bài 3-6
- **Từ khóa thật:** cạnh có trọng số / độ dài / chi phí di chuyển (47) · đường đi ngắn nhất có trọng số (Dijkstra) (19)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (38 bài); Đường đi ngắn nhất / Chi phí di chuyển nhỏ nhất (20 bài); Truy vấn đoạn / điểm (Online / Offline) (19 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (14 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (7 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs BFS không trọng số (graph_traversal):* Các cạnh có trọng số/chi phí/thời gian khác nhau nên BFS thường sẽ cho kết quả sai.
  - *vs Cây khung nhỏ nhất (graph_mst):* Tối ưu tổng trọng số đường đi từ S đến T (hoặc từ S tới mọi đỉnh), không phải tổng trọng số mạng lưới nối toàn bộ đỉnh.
- **Điều kiện tiên quyết (Preconditions):**
  - Dijkstra yêu cầu mọi trọng số cạnh w >= 0 (có cạnh âm phải dùng Bellman-Ford / SPFA).
  - Dùng long long với INF = 4e18 khi tích V * maxW vượt 2*10^9.
- **Bẫy từ khóa giả (False Triggers):**
  - *nối tất cả các thành phố với tổng chi phí nhỏ nhất:* Đề hỏi tổng chi phí CÂY KHUNG chứ không phải đường đi từ S đến T. → **Hướng thật:** Dùng Kruskal / Prim MST (graph_mst).
  - *tìm đường đi DÀI NHẤT trên đồ thị có hướng:* Đổi dấu cạnh chạy Dijkstra sẽ gặp trọng số âm và sai ngay. → **Hướng thật:** Nếu là DAG dùng Topo + DP; nếu có chu trình nhỏ dùng Bitmask DP.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Giao hàng giữa các thành phố, được miễn phí tối đa K tuyến đường* → Dijkstra trên đồ thị phân tầng dist[u][k] (0 <= k <= K).
  - *Chuyển đổi trạng thái/tuyến xe buýt mất phí chuyển trạm* → Tạo đỉnh ảo cho mỗi tuyến hoặc trạng thái (trạm, tuyến) rồi chạy Dijkstra.
  - *Hai người xuất phát từ A và B gặp nhau tại 1 điểm rồi đi chung về C* → Chạy 3 lần Dijkstra từ A, B, C (trên đồ thị đảo cạnh nếu có hướng) rồi duyệt đỉnh gặp u.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`V <= 300`, `O(V^3)`): Floyd-Warshall 3 vòng lặp k-i-j.
  - **Sub 2 (Medium)** (`V, E <= 2*10^5, K = 0`, `O((V + E) log V)`): Dijkstra chuẩn với Min-Heap priority_queue.
  - **Sub 3 (Full)** (`V, E <= 2*10^5, K <= 10`, `O(K(V + E) log(KV))`): Dijkstra phân tầng dist[u][k] hoặc Dijkstra 2 chiều.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Mô phỏng & Cài đặt cẩn thận** (11 bài thực tế): Mô phỏng thêm ràng buộc thời gian mở cửa/chờ đèn tại mỗi đỉnh. | *Thứ tự code:* Viết hàm tính thời điểm đến tiếp theo ngay trong bước thư giãn cạnh của Dijkstra.
  - **+ Chặt nhị phân trên đáp án (MinMax / MaxMin)** (5 bài thực tế): Tìm sức chứa bình xăng/vận tốc nhỏ nhất để đến đích kịp giờ T. | *Thứ tự code:* Chặt nhị phân tham số bên ngoài, chạy Dijkstra kiểm tra dist[n] <= T.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Hiếm xuất hiện trực tiếp; chủ yếu ở mức BFS lưới hoặc Dijkstra cơ bản đồ thị nhỏ.
  - *HSG THPT:* Dijkstra chuẩn + truy vết đường đi, Dijkstra 2 chiều (từ S và từ T gặp nhau tại cạnh/đỉnh trung gian).
  - *ĐTQG/VOI:* Dijkstra trên đồ thị phân tầng (layered graph: k vé miễn phí, đổi trạng thái) hoặc kết hợp chặt nhị phân.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Khởi tạo INF = 1e9 trong khi đường đi dài nhất là V * maxW = 10^14 gây tràn/sai; luôn dùng const ll INF = 4e18.
  - Thiếu câu lệnh if (d > dist[u]) continue trong Dijkstra khiến mỗi đỉnh bị duyệt lại nhiều lần gây TLE.
  - Đặt sai thứ tự vòng lặp i-j-k thay vì k-i-j trong Floyd-Warshall.
- **Quy trình luyện sâu:**
  1. Code chuẩn Dijkstra phân tầng dist[u][k] với trạng thái tuple<ll, int, int> trong min-heap.
  2. Luôn kiểm tra đồ thị có đa cạnh (multiple edges) và khuyên (self-loops) khi dùng ma trận Floyd.
  3. Đối chiếu Dijkstra với Bellman-Ford hoặc Floyd trên đồ thị ngẫu nhiên N <= 30.
- **Đề thật CPPro tiêu biểu:**
  - `hsg12_camau2026_b4` — **HSG12 Cà Mau 2026 - Bài 4: Đường đi** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Cà Mau 2026*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"<p Đồ thị đầy đủ có <code class="language-math math-inline" n</code đỉnh (kí hiệu là <code class="language-math math-inline" K {n}</code ), là đồ thị vô hướng mà giữa hai đỉnh bất kì luôn có cạnh nối."*
  - `hsg12_laocai2026_b5` — **HSG12 Lào Cai 2026 - Bài 5: Gặp gỡ** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Lào Cai 2026*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Có đúng <code class="language-math math-inline" n</code − 1 con đường hai chiều nối giữa các thành phố thỏa mãn điều kiện: có thể đi từ thành phố bất kì đến tất cả các thành phố còn lại theo đường…"*
  - `dtqg_haiphong2025_bai5` — **ĐTQG Hải Phòng 2025 - Bài 5: TREE** (*Kỳ thi chọn ĐTQG Hải Phòng năm 2025 Ngày 2*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Yêu cầu: Với mỗi đỉnh $i$ ($1 \le i \le n$), hãy tìm đường đi ngắn nhất xuất phát từ đỉnh $i$ và đi qua tất cả $k$ đỉnh được đánh dấu."*
  - `dtqg_khanhhoa2026_bai4` — **ĐTQG Khánh Hoà 2026 - Bài 4: Robot lấy hàng** (*Kỳ thi chọn ĐTQG Khánh Hoà năm 2026 Ngày 2*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Nếu giữa hai vị trí có nhiều đường đi, Robot luôn có thể chọn đường đi ngắn nhất."*
  - `dtqg_lamdong2025_b2` — **ĐTQG Lâm Đồng 2025 - Bài 2: Kinh doanh cà phê** (*Kỳ thi chọn ĐTQG Lâm Đồng năm 2025*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khoảng cách giữa hai phường u và v là độ dài của đường đi ngắn nhất từ u đến v."*
  - `dtqg_lamdong2026_bai3` — **ĐTQG Lâm Đồng 2026 - Bài 3: LỘ TRÌNH** (*Kỳ thi chọn ĐTQG Lâm Đồng năm 2026*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Gọi $d(u i,u j)$ là số ngày ít nhất để đi từ thành phố $u i$ tới thành phố $u j$, tức độ dài đường đi ngắn nhất giữa chúng trên cây."*
  - `dtqg_nghean2026_bai6` — **ĐTQG Nghệ An 2026 - Bài 6: Taxi Ở Lâm Đồng** (*Kỳ thi chọn ĐTQG Nghệ An năm 2026 Ngày 2*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Một chuyến taxi luôn đi theo đường đi ngắn nhất giữa hai thành phố đầu mút của nó; trên cây, đường đi này là duy nhất."*
  - `dtqg_quangngai2026_bai6` — **ĐTQG Quảng Ngãi 2026 - Bài 6: CUUHO** (*Kỳ thi chọn ĐTQG Quảng Ngãi năm 2026 Ngày 2*): Rèn nhận diện đồ thị: đường đi ngắn nhất (dijkstra, 0-1 bfs, floyd, bellman-ford) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Một khu vực có $n$ thành phố (đánh số 1 đến $n$) và $m$ con đường hai chiều, đường thứ $i$ nối hai thành phố $u i,v i$ với thời gian di chuyển $w i$ (nguyên dương), mạng lưới đường liên thông và…"*

### CTDL: Segment Tree / Lazy Propagation & Sparse Table (`ds_segtree_sparse`)

- **Tần suất:** 52 bài (5.3% kho đề; Primary: 35 | THCS/TS10: 10 | HSG THPT: 7 | ĐTQG/VOI: 35)
- **Bài học liên kết:** Bài 3-10, Bài 3-12, Bài 3-13
- **Từ khóa thật:** truy vấn min / max / gcd / tổng đoạn (RMQ / Q truy vấn) (43) · truy vấn đoạn [L, R] + cập nhật điểm/đoạn (12)
- **Dạng câu hỏi thường gặp:** Truy vấn đoạn / điểm (Online / Offline) (52 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (28 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (17 bài); Tính tổng / tích / số cách chia dư Modulo (6 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (6 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Fenwick Tree / BIT (ds_bit_compress):* Truy vấn không có phép nghịch đảo (min, max, gcd, max subarray sum) hoặc cần cập nhật đoạn phức tạp (gán + cộng).
  - *vs Mảng cộng dồn (prefix_diff):* Có xen kẽ cập nhật giá trị và truy vấn đoạn (online), mảng cộng dồn tĩnh không xử lý được.
- **Điều kiện tiên quyết (Preconditions):**
  - Phép gộp merge(leftNode, rightNode) phải có tính kết hợp (associative).
  - Với Sparse Table O(1), mảng phải TĨNH và phép toán phải lũy đẳng (idempotent: min, max, gcd, AND, OR).
- **Bẫy từ khóa giả (False Triggers):**
  - *Q truy vấn tăng đoạn [L, R] thêm X rồi in mảng sau cùng:* Không có truy vấn hỏi xen kẽ online -> cài Lazy Segment Tree tốn thời gian không cần thiết. → **Hướng thật:** Dùng Mảng hiệu (prefix_diff) chỉ 5 dòng code O(N + Q).
  - *Q truy vấn đếm số giá trị phân biệt trong [L, R] không cập nhật:* Segment Tree thường không gộp được số lượng phần tử phân biệt trong O(1). → **Hướng thật:** Dùng Offline sort theo R + BIT hoặc Thuật toán Mo.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Hệ thống đèn trang trí bật/tắt cả dãy từ L đến R và đếm số đèn sáng* → Lazy Segment Tree với nhãn đảo bit (flip XOR 1): st[id] = len - st[id].
  - *Quản lý ghế trống rạp phim: đặt nhóm K ghế liên tiếp đầu tiên còn trống* → Segment Tree lưu maxPref/maxSuff/maxSub + Walk on SegTree O(log N).
  - *Lịch sử thay đổi giá chứng khoán, hỏi biên độ/tổng lớn nhất đoạn [L, R]* → Segment Tree struct Node 4 trường (sum, pref, suff, best).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N, Q <= 2000`, `O(N * Q)`): Duyệt trực tiếp for từ L đến R cho mỗi cập nhật/truy vấn.
  - **Sub 2 (Medium)** (`Không cập nhật, N, Q <= 2*10^5`, `O(N log N + Q)`): Sparse Table RMQ O(1) hoặc Prefix Sum.
  - **Sub 3 (Full)** (`Cập nhật + hỏi online N, Q <= 2*10^5`, `O((N + Q) log N)`): Segment Tree mảng 4*N (kèm Lazy Propagation nếu cập nhật đoạn).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD** (4 bài thực tế): Cập nhật giá trị cây con gốc u hoặc đường đi (u, v) trên cây. | *Thứ tự code:* Chạy Euler Tour (hoặc HLD) ánh xạ đỉnh sang chỉ số 1D -> dùng Lazy Segment Tree.
  - **+ CTDL: Fenwick Tree (BIT) & Rời rạc hóa** (1 bài thực tế): Chỉ số/tọa độ truy vấn lớn tới 10^9. | *Thứ tự code:* Nén tọa độ toàn bộ điểm cập nhật và truy vấn trước khi build Segment Tree.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Chủ yếu ăn subtask N, Q <= 5000 hoặc dùng Sparse Table / SegTree điểm cơ bản.
  - *HSG THPT:* Segment Tree gộp struct Node (max prefix/suffix/subarray), Lazy Propagation tăng/gán đoạn.
  - *ĐTQG/VOI:* Segment Tree kết hợp Euler Tour, chặt nhị phân trên cây phân đoạn (walk on SegTree O(log N)), hoặc Persistent IT.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Cấp phát mảng cây kích thước 2*N thay vì 4*N gây ghi đè bộ nhớ (RTE/WA khó hiểu).
  - Quên gọi pushDown(id) ở đầu cả hàm update lẫn hàm query trong Lazy Propagation.
  - Trả về phần tử trung hòa sai (ví dụ trả 0 cho truy vấn tìm Max khi mảng có số âm; phải trả -4e18).
- **Quy trình luyện sâu:**
  1. Tách rõ hàm merge(Node a, Node b) và đặt phần tử trung hòa NEUTRAL riêng biệt.
  2. Luyện mẫu Lazy Propagation hỗ trợ đồng thời gán đoạn (hasAssign) và cộng đoạn (addVal).
  3. Luôn stress-test Segment Tree với vòng for O(N) trên N = 50, Q = 200 (có cả số âm và biên L = R).
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_thainguyen2026_b4` — **HSG9 Thái Nguyên 2026 - Bài 4: Quản lí lịch học thông minh** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Thái Nguyên 2026*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Yêu cầu: Có q truy vấn, mỗi truy vấn cho biết thời gian rảnh của học viên là t giây."*
  - `ts10_khanhhoa2026_bai5` — **TS10 Khánh Hoà 2026 - Bài 5: Mã nghi vấn** (*Tuyển sinh vào 10 Tỉnh Khánh Hoà - năm 2026*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Hệ thống ghi nhận q truy vấn, mỗi truy vấn gồm hai số nguyên L, R."*
  - `hsg12_thainguyen2026_b3` — **HSG12 Thái Nguyên 2026 - Bài 3: Tối ưu hàm** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thái Nguyên 2026*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức HSG THPT (quad <=5000). | Trích dẫn: *"Sau khi cập nhật a[2]=6, tổ hợp chỉ số (1,2,3) cho giá trị lớn nhất ở truy vấn tiếp theo: 1\times2+2\times6+4\times5=34."*
  - `prevoi2027_b1` — **PREVOI Hải Phòng 2027 - Bài 1: Hàng không** (*PREVOI Hải Phòng 2027 – Ngày 2*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"Một liên minh hàng không quốc tế quản lý mạng lưới gồm N sân bay (được đánh số từ 1 đến N)."*
  - `dtqg_angiang2026_bai4` — **ĐTQG An Giang 2026 - Vòng 2 - Bài 4: SUM** (*Kỳ thi chọn ĐTQG An Giang năm 2026 - Vòng 2 - Ngày 2*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Có Q truy vấn, truy vấn thứ i (i \le Q) có dạng:"*
  - `dtqg_ninhbinh2025_bai6` — **Chọn ĐTQG Ninh Bình 2025 - Bài 6: TRUY VẤN** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2025 Ngày 2*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Với truy vấn loại 1 u x thì 1 \le u \le n, 1 \le x \le 10^9; với truy vấn loại 2 L R thì 1 \le L \le R \le n; - Các số trên một dòng cách nhau bởi dấu cách."*
  - `dtqg_cantho2025_b3` — **ĐTQG Cần Thơ 2025 - Bài 3: Sơ đồ quản lý** (*Kỳ thi chọn ĐTQG Cần Thơ năm 2025*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Một doanh nghiệp có n nhân viên được đánh thứ tự từ 1 đến n, nhân viên thứ i có một chỉ số t i, cho biết thời gian ra quyết định của nhân viên là thời gian trung bình mà nhân viên thứ i này cần có…"*
  - `dtqg_dongthap2026_b3` — **Chọn ĐTQG Đồng Tháp 2026 - Bài 3** (*Kỳ thi chọn ĐTQG Đồng Tháp năm 2026 Ngày 2*): Rèn nhận diện ctdl: segment tree / lazy propagation & sparse table ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho hai mảng $a 1,a 2,\ldots,a n$ và $b 1,b 2,\ldots,b n$."*

### Mảng cộng dồn 1D/2D & Mảng hiệu (`prefix_diff`)

- **Tần suất:** 49 bài (4.9% kho đề; Primary: 22 | THCS/TS10: 13 | HSG THPT: 9 | ĐTQG/VOI: 27)
- **Bài học liên kết:** Bài 2-2
- **Từ khóa thật:** tăng tất cả phần tử trên đoạn [L, R] thêm X (21) · hình chữ nhật con / tổng ma trận con 2D (13) · tổng đoạn [L, R] / dãy con liên tiếp (12) · tổng chia hết cho K / tổng bằng S (5)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (34 bài); Truy vấn đoạn / điểm (Online / Offline) (13 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (11 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (10 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (9 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Segment Tree (ds_segtree_sparse):* Tất cả cập nhật đoạn diễn ra TRƯỚC khi truy vấn (offline), hoặc mảng hoàn toàn tĩnh.
  - *vs Hai con trỏ (two_pointers):* Mảng có số âm nên tổng đoạn không đơn điệu; dùng prefix sum + map/min_pref thay cho hai con trỏ.
- **Điều kiện tiên quyết (Preconditions):**
  - Phép toán phải có nghịch đảo (tổng cộng/trừ hoặc XOR).
  - Với Mảng hiệu, tất cả lệnh cập nhật đoạn đều xử lý xong trước khi đọc kết quả.
- **Bẫy từ khóa giả (False Triggers):**
  - *cập nhật 1 phần tử và hỏi tổng đoạn xen kẽ nhau:* Mảng cộng dồn tĩnh phải xây lại O(N) mỗi khi cập nhật -> TLE. → **Hướng thật:** Chuyển sang Fenwick Tree (BIT) hoặc Segment Tree.
  - *tìm min/max trên đoạn [L, R]:* Phép min/max không có phép trừ ngược nên không thể lấy pref[r] - pref[l-1]. → **Hướng thật:** Dùng Sparse Table (tĩnh) hoặc Segment Tree.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Đặt N khung ảnh / quét vùng nắng trên sân chữ nhật, tìm vùng nhận nhiều nắng nhất* → Mảng hiệu 2D đánh dấu 4 góc (+1, -1, -1, +1) rồi cộng dồn 2 chiều.
  - *Chọn đoạn liên tiếp chia hết cho K ngày để tổng điểm tròn bội K* → Đếm số cặp tiền tố có cùng số dư ((pref[i] % K) + K) % K.
  - *Cắt bớt 1 đoạn ở giữa dãy sao cho phần còn lại đạt tối ưu* → Ghép mảng tiền tố [1..l-1] với mảng hậu tố [r+1..n].
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N, Q <= 2000`, `O(N * Q)`): Tính tổng bằng vòng for trực tiếp từ L đến R.
  - **Sub 2 (Medium)** (`N <= 10^5, 1D`, `O(N + Q)`): Mảng cộng dồn 1D long long 1-based hoặc mảng hiệu 1D.
  - **Sub 3 (Full)** (`N, M <= 2000 (2D) hoặc kết hợp Map`, `O(N * M + Q)`): Cộng dồn 2D / nén 2 hàng + Kadane / Prefix Sum + Map đếm đoạn.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ QHĐ Đếm cấu hình & Digit DP (Chữ số)** (4 bài thực tế): Tối ưu chuyển trạng thái DP cộng tổng trên đoạn [l, r]. | *Thứ tự code:* Dựng mảng cộng dồn hàng DP trước để mỗi trạng thái tính trong O(1).
  - **+ Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound)** (1 bài thực tế): Mảng không âm, tìm đoạn ngắn nhất từ i có tổng >= S. | *Thứ tự code:* Xây pref[] tăng dần rồi gọi lower_bound(pref[i-1] + S).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Tổng đoạn [L, R], đếm đoạn có tổng chia hết cho K (lưu tần suất pref[i] % K).
  - *HSG THPT:* Cộng dồn 2D tìm hình chữ nhật con tổng lớn nhất (nén 2 hàng + Kadane O(N^2 * M)), mảng hiệu 2D.
  - *ĐTQG/VOI:* Cộng dồn bậc 2 (cộng cấp số cộng trên đoạn), hoặc làm tiền xử lý cho DP và Binary Search.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Dùng int cho mảng pref[] khi N = 10^5, a[i] = 10^9 gây tràn số ngay từ chỉ số đầu.
  - Tính phần dư số âm pref[i] % K ra số âm trong C++; phải chuẩn hóa ((pref[i] % K) + K) % K.
  - Quên cộng 1 vào phần tử r+1 (cần mảng diff kích thước N + 2) gây truy cập ngoài biên.
- **Quy trình luyện sâu:**
  1. Luôn dùng chỉ số 1-based cho cả Prefix Sum 1D/2D và Difference Array để tránh rẽ nhánh l == 0.
  2. Tự chứng minh công thức bù trừ 2D bằng hình vẽ 4 hình chữ nhật lồng nhau.
  3. Luyện bài đếm đoạn tổng bằng S (dùng map<ll, int> cnt; cnt[0] = 1) có chứa số âm và số 0.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_hatinh2025_bai4` — **TS10 Hà Tĩnh 2025 - Bài 4: Đoạn con lớn nhất** (*Tuyển Sinh vào 10 Tỉnh Hà Tĩnh - Năm 2025*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức THCS/TS10 (linear <=1e6+). | Trích dẫn: *"<p Các đoạn con liên tiếp có độ dài bằng 2:<br/ 3, -2 có tổng bằng 1<br/ -2, 5 có tổng bằng 3<br/ 5, -1 có tổng bằng 4<br/ -1, 6 có tổng bằng 5<br/ Các đoạn con liên tiếp có độ dài bằng 3:<br/ 3,…"*
  - `hsg9_hanoi2026_b4` — **HSG9 Hà Nội 2026 - Bài 4: Xóa đoạn** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Hà Nội 2026*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức THCS/TS10 (math >=1e9). | Trích dẫn: *"Nếu không cần xóa đoạn nào thì kết quả là 0, nếu không có cách xóa thỏa mãn thì kết quả là -1."*
  - `hsg12_dongnai2026_bangb_b4` — **HSG12 Đồng Nai 2026 - Bài 4: Số nguyên tố (Bảng B)** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Đồng Nai 2026 (Bảng B)*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Cô cho các bạn hai số nguyên dương <code class="language-math math-inline" N</code và <code class="language-math math-inline" M</code , các bạn có nhiệm vụ tìm tất cả các số nguyên tố từ <code…"*
  - `olympic_vnu2026_b1` — **Olympic ĐHQGHN 2026 - Bài 1: Tháp lũy thừa** (*Đề thi Olympic bậc THPT Đại học Quốc gia Hà Nội năm 2026*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức HSG THPT (math >=1e9). | Trích dẫn: *"Tháp lũy thừa cơ số n, chiều cao h, ký hiệu là T(n,h), được định nghĩa như sau:"*
  - `dtqg_cantho2026_bai2` — **ĐTQG Cần Thơ 2026 - Bài 2: Chia cụm dự án** (*Kỳ thi chọn ĐTQG Cần Thơ năm 2026*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Lợi nhuận của cụm gồm các dự án từ $l$ đến $r$ $(1 \le l \le r \le n)$ được tính bằng công thức sau:"*
  - `dtqg_angiang2025_bai6` — **ĐTQG An Giang 2025 - Bài 6** (*Kỳ thi chọn ĐTQG An Giang năm 2025 Ngày 2*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Alice đang mô phỏng một hệ thống rất phức tạp gồm N đoạn [L i, R i]."*
  - `dtqg_gialai2025_bai2` — **ĐTQG Gia Lai 2025 - Bài 2: Xây dựng tuyến đường giao thông** (*Kỳ thi chọn ĐTQG Gia Lai năm 2025 Ngày 2*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Mỗi yêu cầu của lãnh đạo có thể thực hiện một trong ba loại công việc sau:"*
  - `dtqg_lamdong2025_b2` — **ĐTQG Lâm Đồng 2025 - Bài 2: Kinh doanh cà phê** (*Kỳ thi chọn ĐTQG Lâm Đồng năm 2025*): Rèn nhận diện mảng cộng dồn 1d/2d & mảng hiệu ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khoảng cách giữa hai phường u và v là độ dài của đường đi ngắn nhất từ u đến v."*

### Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi) (`geometry`)

- **Tần suất:** 48 bài (4.8% kho đề; Primary: 42 | THCS/TS10: 7 | HSG THPT: 4 | ĐTQG/VOI: 37)
- **Bài học liên kết:** Bài 4-12
- **Từ khóa thật:** tọa độ Oxy / tam giác / đa giác / diện tích (25) · hình tròn / đoạn thẳng cắt nhau / thẳng hàng (21) · hình chữ nhật trên mặt phẳng tọa độ (16)
- **Dạng câu hỏi thường gặp:** Hình học / Diện tích / Giao điểm / Bao lồi (39 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (35 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (10 bài); Chia nhóm / Phân hoạch / Xếp lịch (10 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (8 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Sweep Line / Tham lam 1D (greedy_sort_interval):* Bài toán có đủ 2 chiều (x, y), diện tích, góc, giao đoạn thẳng hoặc bao lồi.
  - *vs Đồ thị (graph_shortest_path):* Khoảng cách là Euclid/Manhattan trong mặt phẳng Oxy chứ không phải cạnh rời rạc cho trước.
- **Điều kiện tiên quyết (Preconditions):**
  - Ưu tiên 100% phép toán số nguyên (tích có hướng cross, tích vô hướng dot) tránh sai số dấu phẩy động.
  - Kiểm tra cận tràn số: tọa độ 10^9 khiến tích có hướng lên 2*10^18 (cần __int128 nếu tính bình phương hoặc giao điểm).
- **Bẫy từ khóa giả (False Triggers):**
  - *bảng ô vuông N x M và khoảng cách Manhattan |x1-x2| + |y1-y2|:* Không cần tích có hướng hay đa giác; đây thường là BFS lưới hoặc xoay trục 45 độ (u = x+y, v = x-y). → **Hướng thật:** BFS lưới hoặc đổi hệ tọa độ Chebyshev.
  - *các đoạn thẳng trên trục số Ox (1 chiều):* Không phải hình học 2D. → **Hướng thật:** Sort + Tham lam / Sweep Line 1D.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Rào quanh tất cả các cây trong vườn bằng dây ngắn nhất* → Chu vi Bao lồi (Convex Hull — Andrew Monotone Chain).
  - *Kiểm tra camera / tia laser có quét trúng mục tiêu bị tường chắn không* → Kiểm tra hai đoạn thẳng cắt nhau bằng 4 phép định hướng ccw().
  - *Gấp mảnh giấy / phản xạ tia sáng qua gương* → Phép đối xứng điểm qua đường thẳng và giao điểm nguyên/phân số.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 200`, `O(N^3)`): Duyệt mọi bộ 3 điểm tính diện tích / kiểm tra bao phủ.
  - **Sub 2 (Medium)** (`N <= 2000`, `O(N^2)`): Duyệt cặp điểm/đoạn thẳng bằng tích có hướng nguyên.
  - **Sub 3 (Full)** (`N <= 10^5`, `O(N log N)`): Bao lồi Monotone Chain / Rotating Calipers / Sweep Line.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Mô phỏng & Cài đặt cẩn thận** (11 bài thực tế): Mô phỏng phản xạ, gấp hình hoặc xử lý nhiều trường hợp biên hình học. | *Thứ tự code:* Xây thư viện struct Point nguyên sạch trước rồi mới viết mô phỏng.
  - **+ Sắp xếp, Tham lam, Xếp lịch & Sweep Line** (3 bài thực tế): Quét Sweep Line theo trục X trên tập hình chữ nhật hoặc đoạn thẳng. | *Thứ tự code:* Sort sự kiện theo X -> quản lý đoạn hoạt động theo Y.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Kiểm tra 3 điểm thẳng hàng, diện tích tam giác/hình chữ nhật giao nhau bằng tọa độ nguyên.
  - *HSG THPT:* Diện tích đa giác (Shoelace), kiểm tra điểm trong đa giác, hai đoạn thẳng cắt nhau.
  - *ĐTQG/VOI:* Bao lồi (Convex Hull), Rotating Calipers, cặp điểm gần nhất, Sweep Line hình chữ nhật.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Dùng double để kiểm tra thẳng hàng hoặc tính hệ số góc gây sai số dấu phẩy động và chia cho 0 khi đường thẳng đứng.
  - Tràn long long khi tính tích có hướng hoặc bình phương khoảng cách với |x|, |y| = 10^9.
  - Quên xử lý trường hợp các điểm trùng nhau hoặc tất cả điểm thẳng hàng trong thuật toán Bao lồi.
- **Quy trình luyện sâu:**
  1. Xây bộ struct Point { ll x, y; } với phép trừ, tích có hướng cross(), tích vô hướng dot() hoàn toàn bằng số nguyên.
  2. Thuộc lòng hàm ccw(A, B, C) và thuật toán Bao lồi Monotone Chain (chú ý <= 0 vs < 0 khi giữ/bỏ điểm thẳng hàng).
  3. Kiểm tra mọi trường hợp suy biến: 2 đoạn thẳng trùng nhau một phần, chạm nhau tại đầu mút, hoặc hình chữ nhật diện tích 0.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_tphochiminh2026_b3` — **HSG9 Thành phố Hồ Chí Minh 2026 - Bài 3: Trò chơi LineDash** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Hồ Chí Minh 2026*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Trong trò chơi LineDash có một nhân vật trên mặt phẳng tọa độ Oxy."*
  - `ts10_bentre2025_bai1` — **TS10 Bến Tre 2025 - Bài 1: HÌNH VUÔNG** (*Tuyển Sinh vào 10 Tỉnh Bến Tre - Năm 2025*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức THCS/TS10 (unknown). | Trích dẫn: *"<p Trong hệ trục tọa độ Oxy, cho một hình vuông có các cạnh song song với các trục tọa độ."*
  - `prevoi2027_b5` — **PREVOI Hải Phòng 2027 - Bài 5: Gấp mảnh giấy** (*PREVOI Hải Phòng 2027 – Ngày 2*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức HSG THPT (math >=1e9). | Trích dẫn: *"Với mỗi truy vấn cho hai ô (r 1,c 1) và (r 2,c 2) trên mảnh giấy ban đầu, hãy giúp Alice tìm một dãy thao tác gấp hợp lệ sao cho sau khi gấp, hai ô này nằm thẳng hàng theo chiều thẳng đứng (có cùng…"*
  - `hsg12_tuyenquang2026_b3` — **HSG12 Tuyên Quang 2026 - Bài 3: Tương phản** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Tuyên Quang 2026*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức HSG THPT (quad <=5000). | Trích dẫn: *"Trong tiết học Mỹ thuật, Zin được cô giáo giao cho bài tập phối màu cho các đỉnh của p hình tam giác như sau: Zin được cung cấp n hình tròn được đánh số lần lượt từ 1 đến n."*
  - `dtqg_dhsphn2026_bai5` — **ĐTQG Đại học Sư Phạm Hà Nội 2026 - Bài 5: Giải phóng mặt bằng** (*Kỳ thi chọn ĐTQG Đại Học Sư Phạm Hà Nội năm 2026 Ngày 2*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Trên mặt phẳng tọa độ Descartes có $m$ mỏ và $n$ nhà dân."*
  - `dtqg_haiphong2025_bai1` — **ĐTQG Hải Phòng 2025 - Bài 1: RECT** (*Kỳ thi chọn ĐTQG Hải Phòng năm 2025 Ngày 2*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho $n$ điểm trên mặt phẳng tọa độ."*
  - `dtqg_ninhbinh2026_bai5` — **ĐTQG Ninh Bình 2026 - Bài 5: CIRCUIT** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2026 Ngày 2*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Trong hệ trục tọa độ Decartes vuông góc $Oxy$, xét góc phần tư thứ I."*
  - `dtqg_phutho2026_bai2` — **ĐTQG Phú Thọ 2026 - Bài 2: Quy hoạch** (*Kỳ thi chọn ĐTQG Phú Thọ năm 2026 Ngày 2*): Rèn nhận diện hình học tính toán (2d, diện tích, giao điểm & bao lồi) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Phòng quy hoạch đô thị sử dụng hệ trục tọa độ $Oxy$ để mô hình hóa phần đất quản lý."*

### Quy hoạch động cơ bản (1D & Trạng thái tuyến tính) (`dp_basic`)

- **Tần suất:** 38 bài (3.8% kho đề; Primary: 23 | THCS/TS10: 10 | HSG THPT: 6 | ĐTQG/VOI: 22)
- **Bài học liên kết:** Bài 3-2
- **Từ khóa thật:** số cách đạt trạng thái / quy hoạch động 1D (17) · chọn phần tử không kề nhau / bước nhảy 1..K (17) · chia dãy thành các đoạn tối ưu (5)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (26 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (20 bài); Hình học / Diện tích / Giao điểm / Bao lồi (8 bài); Tính tổng / tích / số cách chia dư Modulo (7 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (5 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Tham lam (greedy_sort_interval):* Lựa chọn tối ưu cục bộ ở bước i có thể phá hỏng bước i+1 (ví dụ chọn phần tử không kề nhau); cần lưu trạng thái.
  - *vs DP Balo (dp_knapsack):* Trạng thái không có chiều tổng trọng lượng/ngân sách W mà chỉ phụ thuộc vị trí i và số nhóm/trạng thái nhỏ.
- **Điều kiện tiên quyết (Preconditions):**
  - Bài toán có cấu trúc con tối ưu và đồ thị phụ thuộc trạng thái không chứa chu trình (DAG).
  - Số trạng thái * số chuyển trạng thái <= 10^8 trong giới hạn 1 giây.
- **Bẫy từ khóa giả (False Triggers):**
  - *đếm số cách với N <= 10^18:* Bảng DP O(N) sẽ TLE và MLE ngay. → **Hướng thật:** Tìm công thức đóng Tổ hợp hoặc dùng Nhân ma trận O(D^3 log N).
  - *chọn nhiều đoạn không giao nhau nhất (không trọng số):* Không cần DP khi mọi đoạn cùng giá trị 1. → **Hướng thật:** Tham lam sort theo đầu mút r trong O(N log N).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Trộm nhà / chọn học sinh đứng hàng ngang không chọn 2 người kề nhau* → DP tuyến tính dp[i] = max(dp[i-1], dp[i-2] + a[i]).
  - *Ếch nhảy qua đá từ 1 đến N, mỗi bước nhảy tối đa K hòn đá* → dp[i] = min_{j in [i-K, i-1]}(dp[j] + cost(j, i)).
  - *Chia dãy học sinh thành các nhóm liên tiếp sao cho tổng chi phí nhỏ nhất* → DP phân hoạch 1D dp[i] = min(dp[j] + w(j+1, i)).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 20`, `O(2^N)`): Quay lui thử chọn/không chọn mọi phần tử.
  - **Sub 2 (Medium)** (`N <= 5000`, `O(N^2)`): Bảng DP O(N^2) trực tiếp.
  - **Sub 3 (Full)** (`N <= 2*10^5`, `O(N) / O(N log N)`): Rút gọn trạng thái xuống O(N) hoặc tối ưu chuyển bằng Deque/BIT.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ CTDL: Ngăn xếp đơn điệu (Monotonic Stack) & Hàng đợi đơn điệu (Deque)** (1 bài thực tế): Chuyển trạng thái lấy min/max trong cửa sổ cố định [i-K, i-1]. | *Thứ tự code:* Duy trì Monotonic Deque song song vòng lặp DP để giảm O(N*K) -> O(N).
  - **+ Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound)** (0 bài thực tế): Chọn tập đoạn có trọng số không giao nhau (Weighted Interval Scheduling). | *Thứ tự code:* Sort theo r -> dùng upper_bound tìm đoạn cuối kết thúc <= l[i] -> chuyển DP.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Bậc thang, chọn phần tử không kề nhau, dãy con liên tiếp tổng lớn nhất (Kadane).
  - *HSG THPT:* QHĐ nhiều trạng thái tại vị trí i (dp[i][0/1/2]), chia dãy thành K đoạn tối ưu O(N^2).
  - *ĐTQG/VOI:* QHĐ kết hợp cấu trúc dữ liệu (BIT/SegTree) hoặc chuyển trạng thái theo nhóm tối ưu xuống O(N log N).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Khởi tạo mảng dp[] bằng 0 cho bài toán tìm giá trị lớn nhất có số âm (phải khởi tạo -INF).
  - Quên trạng thái cơ sở dp[0] hoặc chuyển trạng thái tham chiếu chỉ số âm i - k < 0.
  - Tràn bộ nhớ MLE khi lưu bảng dp[N][K] trong khi chỉ cần 2 hàng prev[] và curr[].
- **Quy trình luyện sâu:**
  1. Viết rõ 4 dòng trên giấy trước khi code: (1) Định nghĩa dp[...], (2) Công thức chuyển, (3) Cơ sở, (4) Đáp án cuối.
  2. Thử code bản đệ quy có nhớ (memoization) cho test nhỏ rồi chuyển sang vòng lặp bottom-up nếu cần tối ưu tốc độ/RAM.
  3. Luôn truy vết nghiệm bằng mảng trace[] và tự kiểm chứng nghiệm in ra có thỏa đề không.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_thanhhoa2026_b4` — **HSG9 Thanh Hóa 2026 - Bài 4: Qua sông** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Thanh Hóa 2026*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Với mỗi bước nhảy, nếu đang đứng ở hòn đá thứ <code class="language-math math-inline" x</code , An có thể nhảy đến hòn đá thứ <code class="language-math math-inline" x + d</code , với <code…"*
  - `ts10_vinhlong2026_bai1` — **TS10  Vĩnh Long 2026 - Bài 1: Bài toán tính tiền nước** (*Tuyển sinh vào 10 Tỉnh Vĩnh Long - năm 2026*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Nếu dữ liệu không hợp lý, chương trình chỉ in thông báo lỗi."*
  - `hsg12_quangtri2026_b4` — **HSG12 Quảng Trị 2026 - Bài 4: Bước nhảy không gian** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Quảng Trị 2026*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"<p <strong Yêu cầu:</strong Hãy đếm số cách khác nhau để tàu có thể đi chuyển từ ô (1, 1) đến ô (<code class="language-math math-inline" N</code , <code class="language-math math-inline" M</code )…"*
  - `hsg12_hanoi2027_b4` — **HSG12 Hà Nội 2027 - Bài 4: Xoá đoạn ngoặc** (*Kỳ thi chọn Học sinh giỏi THPT Thành Phố Hà Nội 2027 (Bảng A)*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Định nghĩa chuỗi ngoặc đúng:"*
  - `dtqg_laocai2026_bai6` — **ĐTQG Lào Cai 2026 - Bài 6: Du lịch** (*Kỳ thi chọn ĐTQG Lào Cai năm 2026 Ngày 2*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"- Loại $2$: 2 u v – cho biết số điểm tham quan nhiều nhất mà đoàn du khách sẽ dừng lại khi đi từ $u$ đến $v$ theo quy tắc ở trên."*
  - `voi2005_b4` — **VOI 05 Bảng A Bài 4: Khuôn thép** (*Kỳ thi Học sinh giỏi Quốc gia 2005 Bảng B*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Để chuẩn bị cho Lễ hội kỷ niệm 30 năm ngày Chiến dịch Hồ Chí Minh toàn thắng, giải phóng miền Nam, thống nhất đất nước, người ta cần gia công các loại khuôn thép có hình dạng là các hình đa giác lồi…"*
  - `voi2015_b1` — **VOI 15 Bài 1: Ruộng bậc thang** (*Kỳ thi Học sinh giỏi Quốc gia 2015 Ngày 2*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức ĐTQG/VOI (tiny <=20). | Trích dẫn: *"Khi nhìn từ trên cao xuống, ta thấy các khoang bậc thang này có hình dạng của các đa giác lồi lồng nhau."*
  - `dtqg_gialai2025_bai3` — **ĐTQG Gia Lai 2025 - Bài 3: Vòng ngọc cổ** (*Kỳ thi chọn ĐTQG Gia Lai năm 2025 Ngày 2*): Rèn nhận diện quy hoạch động cơ bản (1d & trạng thái tuyến tính) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"- Một số nguyên duy nhất là tổng chi phí nhỏ nhất để chia chuỗi ngọc thành K đoạn."*

### QHĐ Đếm cấu hình & Digit DP (Chữ số) (`dp_counting_digit`)

- **Tần suất:** 36 bài (3.6% kho đề; Primary: 20 | THCS/TS10: 20 | HSG THPT: 8 | ĐTQG/VOI: 8)
- **Bài học liên kết:** Bài 4-5
- **Từ khóa thật:** đếm số nguyên trong đoạn [L, R] theo chữ số (Digit DP) (27) · đếm số dãy / số xâu thỏa điều kiện chia dư (9)
- **Dạng câu hỏi thường gặp:** Đếm chữ số / Ước số / Số nguyên tố / Chia hết (19 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (18 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (9 bài); Tính tổng / tích / số cách chia dư Modulo (8 bài); Truy vấn đoạn / điểm (Online / Offline) (7 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Tổ hợp thuần (combinatorics_prob):* Ràng buộc phụ thuộc chữ số liền kề, tổng chữ số, chia hết hoặc trạng thái cục bộ nên không có công thức đóng C(n, k).
  - *vs Số học (nt_div_gcd):* Đếm số lượng trong đoạn [L, R] tới 10^18 thỏa điều kiện về chữ số thay vì chỉ chia hết đơn thuần.
- **Điều kiện tiên quyết (Preconditions):**
  - Đếm số nguyên trong [L, R] (R lớn tới 10^18 hoặc xâu chữ số) với điều kiện phụ thuộc từng chữ số.
  - Tính cộng được: ans(L, R) = solve(R) - solve(L - 1) (hoặc solve(R) - solve(L) + ok(L)).
- **Bẫy từ khóa giả (False Triggers):**
  - *tổng các chữ số của 1 số N duy nhất:* Chỉ cần 1 vòng while (n > 0) tách chữ số, không phải Digit DP. → **Hướng thật:** Vòng lặp cơ bản (0-6).
  - *đếm số chia hết cho K trong [L, R]:* Không có ràng buộc chữ số -> công thức R/K - (L-1)/K ra ngay O(1). → **Hướng thật:** Số học sơ cấp (nt_div_gcd).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Đếm số vé may mắn từ L đến R có tổng chữ số là số nguyên tố* → Digit DP trạng thái (pos, tight, sumDigits <= 162).
  - *Đếm số "số bước sóng" không có 2 chữ số liền kề giống nhau trong [L, R]* → Digit DP (pos, tight, started, lastDigit).
  - *Đếm số chia hết cho D và có tổng chữ số chia hết cho K* → Digit DP lưu đồng thời 2 số dư (remVal % D, remSum % K).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`R <= 10^6`, `O(R log_10 R)`): Duyệt for x từ L đến R kiểm tra trực tiếp từng chữ số.
  - **Sub 2 (Medium)** (`R <= 10^12`, `O(13 * states * 10)`): Digit DP đệ quy có nhớ cơ bản (chưa cần tối ưu chặt).
  - **Sub 3 (Full)** (`R <= 10^18 hoặc 10^1000`, `O(|R| * states * 10)`): Digit DP đọc xâu L, R, chỉ cache khi tight == 0, xử lý riêng L.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Số học: Ước–Bội, GCD/LCM & Chia hết** (12 bài thực tế): Số đẹp vừa ràng buộc chữ số vừa phải chia hết cho K. | *Thứ tự code:* Đưa (rem * 10 + d) % K vào chiều trạng thái của Digit DP.
  - **+ Số học: Sàng nguyên tố & Phân tích thừa số** (9 bài thực tế): Tổng chữ số phải là số nguyên tố. | *Thứ tự code:* Sàng nguyên tố tới 9 * maxLen (<= 200) -> kiểm tra isPrime[sum] tại lá pos == len.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Đếm số đẹp với R <= 10^6 (duyệt trực tiếp) hoặc công thức đếm chữ số cơ bản.
  - *HSG THPT:* Digit DP chuẩn theo (pos, tight, sum_or_rem) với R <= 10^18.
  - *ĐTQG/VOI:* Digit DP có thêm trạng thái leading_zero, bitmask chữ số đã dùng hoặc kết hợp giới hạn đồng thời cả L và R.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Lưu memoization chung cho cả trạng thái tight = 1 mà không reset giữa solve(R) và solve(L-1) (chỉ nên cache khi tight == 0).
  - Quên trạng thái started / leading_zero khiến các số 0 đứng đầu bị tính sai vào điều kiện '2 chữ số kề nhau' hoặc 'tích chữ số'.
  - Trừ 2 kết quả modulo (ansR - ansL) % MOD ra số âm; phải viết (ansR - ansL + MOD) % MOD.
- **Quy trình luyện sâu:**
  1. Thuộc lòng khuôn mẫu Digit DP đệ quy có nhớ với chữ ký dfs(pos, tight, started, state).
  2. So sánh trực tiếp kết quả Digit DP với vòng lặp vét cạn for (int x = L; x <= R; x++) trên R <= 10^4.
  3. Luyện kỹ thuật kiểm tra riêng L (solve(R) - solve(L) + check(L)) khi L, R là số lớn dạng xâu.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_haiphong2026_b1` — **HSG9 Hải Phòng 2026 - Bài 1** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Hải Phòng 2026*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức THCS/TS10 (unknown). | Trích dẫn: *"Một số nguyên dương x được gọi là đẹp nếu như nó chia hết cho 5 và tổng các chữ số của nó cũng chia hết cho 5."*
  - `hsg9_laocai2026_b1` — **HSG9 Lào Cai 2026 - Bài 1** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Lào Cai 2026*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức THCS/TS10 (math >=1e9). | Trích dẫn: *"An đưa ra quy tắc tìm số tối giản như sau: Tính tổng các chữ số của nó cho đến khi thu được số có một chữ số."*
  - `hsg12_haiphong2026_b1` — **HSG12 Hải Phòng 2026 - Bài 1: Xâu đảo ngược** (*Kỳ thi chọn Học sinh giỏi THPT Thành Phố Hải Phòng 2026*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức HSG THPT (unknown). | Trích dẫn: *"<p <strong Yêu cầu:</strong Tính tổng các chữ số có trong xâu kí tự và in ra xâu đảo ngược của xâu đã cho nhưng không bao gồm các kí tự chữ số.</p"*
  - `hsg12_dongnai2026_bangb_b4` — **HSG12 Đồng Nai 2026 - Bài 4: Số nguyên tố (Bảng B)** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Đồng Nai 2026 (Bảng B)*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Cô cho các bạn hai số nguyên dương <code class="language-math math-inline" N</code và <code class="language-math math-inline" M</code , các bạn có nhiệm vụ tìm tất cả các số nguyên tố từ <code…"*
  - `dtqg_gialai2026_bai3` — **ĐTQG Gia Lai 2026 - Bài 3: ROBOT ĐỊA HÌNH** (*Kỳ thi chọn ĐTQG Gia Lai năm 2026 Ngày 2*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khi đến khảo sát tại trạm $i$, robot được nạp thêm số năng lượng đúng bằng tổng các chữ số của $a i$."*
  - `dtqg_hanoi2025_bangb_b2` — **ĐTQG Hà Nội 2025 - Bài 2: Chất hữu cơ (Bảng B)** (*Kỳ thi chọn ĐTQG Hà Nội năm 2025 (Bảng B) Ngày 2*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức ĐTQG/VOI (unknown). | Trích dẫn: *"<p Cho một chuỗi ký tự mô tả công thức hóa học của một chất hữu cơ chỉ gồm 3 loại ký tự ‘C’, ‘H’, ‘O’ (tương ứng với các nguyên tố Carbon, Hydrogen, Oxygen) và các chữ số.</p"*
  - `dtqg_tphcm2025_b4` — **ĐTQG TP.HCM 2025 - Ngày 2 - Bài 1: Số đẹp** (*Kỳ thi chọn ĐTQG TP.HCM năm 2025 Ngày 2*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Với số nguyên dương K cho trước, số nguyên dương N được gọi là "số đẹp" nếu tổng các chữ số của N cũng như tổng chữ số của N+1 khi viết trong hệ thập phân thì đều chia hết cho K."*
  - `hsg9_ninhbinh2026_b2` — **HSG9 Ninh Bình 2026 - Bài 2: Số đặc biệt** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Ninh Bình 2026*): Rèn nhận diện qhđ đếm cấu hình & digit dp (chữ số) ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Số đặc biệt là số chia hết cho tích các chữ số của nó."*

### Sắp xếp, Tham lam, Xếp lịch & Sweep Line (`greedy_sort_interval`)

- **Tần suất:** 31 bài (3.1% kho đề; Primary: 10 | THCS/TS10: 13 | HSG THPT: 4 | ĐTQG/VOI: 14)
- **Bài học liên kết:** Bài 1-7, Bài 2-8, Bài 4-12
- **Từ khóa thật:** sắp xếp / chọn tham lam tối ưu chi phí (21) · xếp lịch / đoạn thẳng không giao nhau / phòng họp (9) · tham lam / thứ tự tối ưu (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (22 bài); Chia nhóm / Phân hoạch / Xếp lịch (9 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (9 bài); Truy vấn đoạn / điểm (Online / Offline) (8 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (5 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Quy hoạch động (dp_basic):* Có thể chứng minh tính đúng bằng phép hoán đổi (Exchange Argument): đổi chỗ 2 phần tử kề không làm tệ hơn.
  - *vs Chặt nhị phân đáp án (binary_search_answer):* Tính trực tiếp đáp án tối ưu sau khi sắp xếp mà không cần đoán trước ngưỡng X.
- **Điều kiện tiên quyết (Preconditions):**
  - Chứng minh được tính đúng bằng Exchange Argument (hoán đổi 2 phần tử kề không làm tệ hơn) hoặc tính chất Matroid.
  - Comparator thỏa Strict Weak Ordering (dùng < / >, không dùng <= / >=).
- **Bẫy từ khóa giả (False Triggers):**
  - *mỗi công việc có lợi nhuận w_i khác nhau và không giao nhau:* Khi có trọng số khác nhau, tham lam chọn kết thúc sớm nhất sẽ SAI. → **Hướng thật:** Chuyển sang DP + Binary Search (Weighted Interval Scheduling).
  - *chọn đồ vật không vượt sức chứa W (mỗi vật có trọng lượng và giá trị):* Balo 0/1 không cắt nhỏ được nên tham lam theo đơn giá v_i/w_i sai. → **Hướng thật:** Dùng DP Balo (dp_knapsack).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Thuê phòng hội thảo / xếp lịch chiếu phim được nhiều buổi nhất* → Sort theo thời điểm kết thúc r tăng dần rồi chọn tham lam.
  - *Đặt ít đèn đường / vòi tưới nhất phủ kín đoạn đường [0, L]* → Sort theo l tăng dần, ở mỗi bước mở rộng tầm phủ tới max(r) xa nhất.
  - *Hoàn thành bài tập trước hạn deadline để thu thưởng tối đa* → Sort theo deadline tăng dần + Min-Heap (Regret Greedy) đẩy bài thưởng nhỏ nhất ra khi quá hạn.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 10`, `O(N!) / O(2^N)`): Thử mọi hoán vị hoặc mọi tập con tìm thứ tự tối ưu.
  - **Sub 2 (Medium)** (`N <= 2000`, `O(N^2)`): Sort + DP O(N^2) kiểm chứng ý tưởng.
  - **Sub 3 (Full)** (`N <= 2*10^5`, `O(N log N)`): Sort theo tiêu chí Exchange Argument + quét 1 lượt (hoặc kèm Heap).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ CTDL: Priority Queue (Heap) & Set / Map** (0 bài thực tế): Cần loại bỏ lựa chọn tệ nhất đã chọn trước đó khi vượt hạn chót. | *Thứ tự code:* Sort theo deadline -> đẩy vào priority_queue -> pop khi vượt quá số lượng cho phép.
  - **+ Hai con trỏ & Cửa sổ trượt** (0 bài thực tế): Ghép cặp hai tập đã sắp xếp (ví dụ người và kích cỡ áo). | *Thứ tự code:* Sort cả hai mảng -> dùng hai con trỏ i, j ghép tham lam O(N + M).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Sắp xếp tăng/giảm dần rồi ghép cặp, chọn nhiều hoạt động không giao nhau nhất (sort theo r).
  - *HSG THPT:* Sweep Line đếm số đoạn phủ tối đa, phủ đoạn [L, R] bằng ít đoạn nhất, bài toán lịch máy.
  - *ĐTQG/VOI:* Tham lam có hoàn tác (Regret Greedy dùng Heap) hoặc chứng minh comparator tỉ số a_i / b_i (Exchange Argument).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Sắp xếp bài xếp lịch theo điểm bắt đầu l hoặc độ dài (r - l) thay vì điểm kết thúc r gây WA ngay.
  - Viết comparator không thỏa Strict Weak Ordering (dùng <= thay vì <) gây crash/UB trong std::sort.
  - Sai thứ tự xử lý sự kiện mở (+1) và đóng (-1) tại cùng một tọa độ trong Sweep Line.
- **Quy trình luyện sâu:**
  1. Trước khi code tham lam, luôn thử tìm 1 phản ví dụ nhỏ N = 3..4 để tự bẻ ý tưởng của mình.
  2. Viết hàm so sánh bằng phép nhân chéo (a.w * b.t < b.w * a.t) thay vì chia số thực.
  3. Bắt buộc stress-test mọi lời giải tham lam với brute.cpp O(N!) hoặc O(2^N) trên N <= 8.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_laocai2026_bai4` — **TS10 Lào Cai 2026 - Bài 4: Robot** (*Tuyển sinh vào 10 Tỉnh Lào Cai - năm 2026*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Công ty LCROBO tổ chức kiểm tra tính năng sản phẩm của N robot."*
  - `hsg9_danang2026_b4` — **HSG9 Đà Nẵng 2026 - Bài 4: ĐẸP HOÀN HẢO** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Đà Nẵng 2026*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"<p Đoạn con của dãy số là một dãy các số được tạo thành từ các phần tử liên tiếp của dãy số ban đầu.</p"*
  - `hsg12_quangtri2027_b3` — **HSG12 Quảng Trị 2027 - Bài 3: Xâu chia đôi** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Quảng Trị 2027*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức HSG THPT (unknown). | Trích dẫn: *"Một xâu được gọi là xâu chia đôi nếu tồn tại ít nhất một cách sắp xếp lại xâu này để chia thành hai phần trái phải giống nhau hoàn toàn."*
  - `hsg12_vinhlong2026_b1` — **HSG12 Vĩnh Long 2026 - Bài 1: Xếp thẻ** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Vĩnh Long 2026*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Bằng kỹ năng của mình, các thí sinh dự thi phải tìm cách sắp xếp lại thứ tự các thẻ sao cho tạo được số theo yêu cầu trong thời gian cho phép.</p"*
  - `dtqg_ninhbinh2026_bai5` — **ĐTQG Ninh Bình 2026 - Bài 5: CIRCUIT** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2026 Ngày 2*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Trong hệ trục tọa độ Decartes vuông góc $Oxy$, xét góc phần tư thứ I."*
  - `voi2017_b6` — **VOI 17 Bài 6: Đường cao tốc** (*Kỳ thi Học sinh giỏi Quốc gia 2017 Ngày 2*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức ĐTQG/VOI (unknown). | Trích dẫn: *"Trên mặt phẳng tọa độ, các nút được biểu diễn bởi các điểm, và mỗi đoạn đường được biểu diễn bởi một đoạn thẳng nối $2$ điểm tương ứng với hai nút."*
  - `voi2020_b5` — **VOI 20 Bài 5: Tòa nhà** (*Kỳ thi Học sinh giỏi Quốc gia 2020 Ngày 2*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Trên bản thiết kế, mặt bằng nền mỗi tòa nhà đều là hình chữ nhật có các cạnh song song với trục tọa độ, với các đỉnh đều có tọa độ nguyên trên hệ trục tọa độ."*
  - `dtqg_quangtri2025_b4` — **ĐTQG Quảng Trị 2025 - Vòng 2 - Bài 1: Ghép cặp** (*Kỳ thi chọn ĐTQG Quảng Trị năm 2025 Vòng 2*): Rèn nhận diện sắp xếp, tham lam, xếp lịch & sweep line ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Có bao nhiêu cách ghép cặp mà số lượng các cặp ghép có số hiệu của bạn nam trùng với số hiệu của bạn nữ nằm trong khoảng từ A đến B."*

### Quy hoạch động Balo (Knapsack & Subset Sum) (`dp_knapsack`)

- **Tần suất:** 24 bài (2.4% kho đề; Primary: 20 | THCS/TS10: 6 | HSG THPT: 1 | ĐTQG/VOI: 17)
- **Bài học liên kết:** Bài 3-3
- **Từ khóa thật:** trọng lượng & giá trị / sức chứa túi (Knapsack) (16) · tổng chi phí không vượt quá ngân sách / chọn đồ vật (7) · đổi tiền / tổng đúng bằng S (Subset Sum) (2)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (19 bài); Truy vấn đoạn / điểm (Online / Offline) (6 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (5 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (5 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (2 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Tham lam theo đơn giá v_i / w_i:* Đồ vật không thể cắt nhỏ (0/1); tham lam theo đơn giá sẽ sai ngay trên test W=10, vật (6,6), (5,5), (5,5).
  - *vs Meet in the Middle (backtracking_mitm):* Khi N <= 40 nhưng cả W và sum(V) đều tới 10^9..10^15, phải chia đôi tập thay vì DP.
- **Điều kiện tiên quyết (Preconditions):**
  - Ít nhất một trong hai chiều W hoặc sum(V) đủ nhỏ (<= 10^5..10^6) để làm chỉ số mảng DP.
  - Phân biệt rõ 0/1 Knapsack (duyệt ngược w) vs Unbounded Knapsack (duyệt xuôi w).
- **Bẫy từ khóa giả (False Triggers):**
  - *N <= 40 nhưng sức chứa W <= 10^15 và giá trị V_i <= 10^15:* Cả chiều W lẫn chiều sum(V) đều quá lớn cho bảng DP. → **Hướng thật:** Dùng Meet in the Middle (backtracking_mitm) chia đôi thành 2 nửa <= 20.
  - *đổi tiền với hệ mệnh giá chuẩn (1, 2, 5, 10...):* Chỉ khi mệnh giá là bội nhau mới tham lam được; mệnh giá tổng quát bắt buộc dùng DP. → **Hướng thật:** Unbounded Knapsack dp[s] = min(dp[s - c_i] + 1).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Chia N viên kẹo thành 2 túi có chênh lệch khối lượng nhỏ nhất* → Subset Sum tới totalSum / 2 (tối ưu bằng std::bitset).
  - *Mua hàng không vượt ngân sách S để đạt điểm thưởng lớn nhất* → 0/1 Knapsack 1D mảng dp[S] duyệt ngược.
  - *Chọn đồ vật khi sức chứa W = 10^9 nhưng mỗi vật chỉ có điểm <= 1000* → Balo đảo chiều trạng thái: dp[v] = trọng lượng nhỏ nhất đạt điểm v.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 20`, `O(2^N)`): Duyệt bitmask O(2^N) mọi tập vật.
  - **Sub 2 (Medium)** (`N <= 100, W <= 10^4`, `O(N * W)`): DP Balo 2 chiều dp[i][w] dễ truy vết.
  - **Sub 3 (Full)** (`N <= 1000, W <= 10^5 (hoặc 10^6)`, `O(N * W) / O(NW/64)`): Balo 1 chiều duyệt ngược / Balo đảo chiều / bitset 64x.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Quy hoạch động trên Cây (Tree DP & Rerooting)** (0 bài thực tế): Chọn đồ vật có ràng buộc phụ thuộc dạng cây (chọn con phải chọn cha). | *Thứ tự code:* Tree Knapsack chặn vòng lặp theo min(sz[u], K) đạt O(N * K).
  - **+ CTDL: Ngăn xếp đơn điệu (Monotonic Stack) & Hàng đợi đơn điệu (Deque)** (0 bài thực tế): Bounded Knapsack với số lượng c_i lớn nhưng cần O(N * W) tuyệt đối. | *Thứ tự code:* Tách theo lớp đồng dư mod w_i rồi tối ưu bằng Monotonic Deque.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Balo 0/1 cơ bản, đổi tiền ít tờ nhất, chia mảng thành 2 phần chênh lệch nhỏ nhất.
  - *HSG THPT:* Balo đảo chiều trạng thái (W lớn, V nhỏ), Balo giới hạn số lượng tách nhị phân (1, 2, 4, ...).
  - *ĐTQG/VOI:* Balo dùng bitset tối ưu 64x, Balo trên cây O(N * K), hoặc Balo kết hợp Monotonic Deque.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Duyệt xuôi w từ w_i lên W trong bài Balo 0/1 khiến mỗi đồ vật bị chọn nhiều lần.
  - Dùng bảng 2 chiều dp[1005][100005] kiểu long long (~800 MB) gây MLE thay vì tối ưu mảng 1 chiều.
  - Khởi tạo dp[v] = 0 thay vì INF trong bài Balo đảo chiều (tìm trọng lượng nhỏ nhất).
- **Quy trình luyện sâu:**
  1. Nắm chắc 4 biến thể Balo: 0/1, Unbounded, Bounded (tách nhị phân), và Đảo chiều giá trị.
  2. Luyện sử dụng bitset cho bài Subset Sum và đo thời gian chạy với N = 1000, W = 10^6.
  3. Thực hành truy vết danh sách vật được chọn bằng mảng boolean 2D nhẹ hoặc chia để trị.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_dhkhhue2026_bai4` — **TS10 ĐHKH Huế 2026 - Bài 4: Mua hàng** (*Tuyển sinh 10 chuyên Tin Đại học Khoa học Huế 2026*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức THCS/TS10 (quad <=5000). | Trích dẫn: *"Phúc có thể chọn một số loại hàng hoá để mua trong N loại hàng hóa được đánh số từ 1 đến N (N \le 1000), hàng hóa thứ i có trọng lượng W i(W i \le 100) và giá trị V i (V i \le 1000)."*
  - `ts10_ptnk2025_bai1` — **TS10 Phổ thông Năng khiếu 2025 - Bài 1: CHUỖI ONLINE BẠN BÈ (STREAK.*)** (*Tuyển Sinh vào 10 Phổ thông Năng khiếu - Năm 2025*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức THCS/TS10 (unknown). | Trích dẫn: *"Trạng thái có thể là một trong ba loại: “ONLINE”, “IDLE” (không hoạt động), hoặc “OFFLINE”.</p"*
  - `hsg12_khanhhoa2026_b3` — **HSG12 Khánh Hòa 2026 - Bài 3: Chia phần** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Khánh Hòa 2026*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức HSG THPT (quad <=5000). | Trích dẫn: *"Nam và Việt cùng hợp tác thực hiện một dự án kinh doanh."*
  - `dtqg_gialai2025_bai2` — **ĐTQG Gia Lai 2025 - Bài 2: Xây dựng tuyến đường giao thông** (*Kỳ thi chọn ĐTQG Gia Lai năm 2025 Ngày 2*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Mỗi yêu cầu của lãnh đạo có thể thực hiện một trong ba loại công việc sau:"*
  - `dtqg_gialai2025_bai5` — **ĐTQG Gia Lai 2025 - Bài 5: Chuyển hàng** (*Kỳ thi chọn ĐTQG Gia Lai năm 2025 Ngày 2*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Mỗi ngày, công ty ABC cần vận chuyển N thùng hàng được đánh số từ 1 đến N."*
  - `dtqg_haiphong2026_bai2` — **ĐTQG Hải Phòng 2026 - Bài 2: GRAVEL – Trò chơi viên sỏi** (*Kỳ thi chọn ĐTQG Hải Phòng năm 2026 Ngày 2*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Mỗi viên sỏi có khối lượng $w i$ và trên đó ghi một giá trị $v i$."*
  - `dtqg_hanoi2025_bangb_b3` — **ĐTQG Hà Nội 2025 - Bài 3: Đếm đoạn con (Bảng B)** (*Kỳ thi chọn ĐTQG Hà Nội năm 2025 (Bảng B) Ngày 2*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"<ul <li Gồm đúng ba loại giá trị;</li <li Số lần xuất hiện của các loại giá trị bằng nhau.</li </ul"*
  - `dtqg_khanhhoa2025_bai2` — **ĐTQG Khánh Hoà 2025 - Bài 2: VẬN CHUYỂN** (*Kỳ thi chọn ĐTQG Khánh Hoà năm 2025 Ngày 2*): Rèn nhận diện quy hoạch động balo (knapsack & subset sum) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Để thuận lợi cho việc bốc xếp hàng lên xe thì công ty chọn các kiện hàng liên tiếp trong dãy $a$, trong đó phải có đúng $k$ kiện hàng dễ vỡ (sức chứa của xe tối đa là $n$ kiện hàng)."*

### Tổ hợp, Xác suất / Kỳ vọng & Nguyên lý Bù trừ (PIE) (`combinatorics_prob`)

- **Tần suất:** 24 bài (2.4% kho đề; Primary: 12 | THCS/TS10: 3 | HSG THPT: 4 | ĐTQG/VOI: 17)
- **Bài học liên kết:** Bài 3-8, Bài 4-10
- **Từ khóa thật:** tổ hợp / chỉnh hợp / hoán vị / Catalan (24)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (13 bài); Tính tổng / tích / số cách chia dư Modulo (9 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (8 bài); Truy vấn đoạn / điểm (Online / Offline) (6 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (5 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs QHĐ đếm (dp_counting_digit):* Có thể phân rã trực tiếp bằng công thức tổ hợp C(n, k), chia kẹo Euler, Catalan hoặc tuyến tính của kỳ vọng.
  - *vs Số học (nt_mod_pow):* Phép chia modulo chỉ là công cụ để tính C(n, k) hoặc xác suất P/Q mod M.
- **Điều kiện tiên quyết (Preconditions):**
  - Khi dùng nghịch đảo Fermat nhỏ (invFact[]), modulo P BẮT BUỘC phải là số nguyên tố > N.
  - Trong bài Kỳ vọng, khai thác tính tuyến tính E[X + Y] = E[X] + E[Y] ngay cả khi X, Y phụ thuộc nhau.
- **Bẫy từ khóa giả (False Triggers):**
  - *đếm số cách với điều kiện phụ thuộc phần tử đứng ngay trước:* Không có công thức C(n, k) đóng đơn giản. → **Hướng thật:** Chuyển sang Quy hoạch động đếm (dp_basic / dp_counting_digit).
  - *modulo M không phải số nguyên tố (ví dụ M = 10^9):* Fermat nhỏ a^(M-2) mod M sẽ cho kết quả SAI hoàn toàn. → **Hướng thật:** Dùng tam giác Pascal O(N^2) hoặc phân tích thừa số nguyên tố của C(n, k).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Chia M chiếc kẹo giống nhau cho N em bé (mỗi em >= 1 hoặc >= 0)* → Công thức chia kẹo Euler: C(M - 1, N - 1) hoặc C(M + N - 1, N - 1).
  - *Đếm số dãy ngoặc đúng độ dài 2N / số cây nhị phân N nút* → Số Catalan thứ N: C(2N, N) / (N + 1) mod P.
  - *Đếm số đường đi trên lưới không chạm vào K ô cấm (N, M <= 10^5, K <= 2000)* → Tổ hợp C(x+y, x) kết hợp Bao hàm–Loại trừ / DP theo K ô cấm.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 20`, `O(2^N)`): Sinh trực tiếp cấu hình kiểm tra quy luật.
  - **Sub 2 (Medium)** (`N <= 3000`, `O(N^2)`): Tam giác Pascal C[i][j] hoặc DP tổ hợp O(N^2).
  - **Sub 3 (Full)** (`N <= 10^6, mod nguyên tố`, `O(N + Q)`): Tiền xử lý fact[]/invFact[] O(N) + công thức đóng / PIE.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số** (1 bài thực tế): Tính nghịch đảo modulo P/Q mod (10^9+7) cho tổ hợp và xác suất. | *Thứ tự code:* Viết powMod(a, b, MOD) -> initComb(MAXN) -> áp dụng công thức.
  - **+ Quy hoạch động cơ bản (1D & Trạng thái tuyến tính)** (1 bài thực tế): Đếm cấu hình chia khối cần nhân thêm hệ số chọn vị trí C(n, k). | *Thứ tự code:* Chuyển trạng thái DP có nhân hệ số tổ hợp từ mảng fact[] đã dựng.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Đếm cặp C(n, 2), hoán vị cơ bản, bài toán chia kẹo / chọn tổ hợp nhỏ.
  - *HSG THPT:* C(n, k) mod 10^9+7 với N <= 10^6, công thức chia kẹo Euler, Catalan cho dãy ngoặc.
  - *ĐTQG/VOI:* Nguyên lý Bao hàm–Loại trừ (PIE), tuyến tính kỳ vọng E[X+Y] = E[X] + E[Y], định lý Lucas khi M nhỏ.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Quên kiểm tra k < 0 || k > n trong hàm nCr(n, k) gây truy cập ngoài mảng invFact[].
  - Tính invFact[i] bằng powMod ở từng bước mất O(N log M) thay vì tính 1 lần invFact[N] rồi nhân ngược O(N).
  - Dùng Fermat nhỏ khi modulo M không phải số nguyên tố.
- **Quy trình luyện sâu:**
  1. Code sẵn khuôn mẫu Comb với fact[], invFact[] tính ngược trong O(N) và kiểm tra nCr(5, 2) = 10.
  2. Ghi nhớ công thức chia kẹo Euler (Stars and Bars) cho cả nghiệm >= 0 và nghiệm >= 1.
  3. Với bài kỳ vọng, luôn tách đại lượng cần tính thành tổng các biến chỉ thị X_i (0/1) để áp dụng tuyến tính kỳ vọng.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_thainguyen2026_b1` — **HSG9 Thái Nguyên 2026 - Bài 1: Thi trắc nghiệm** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Thái Nguyên 2026*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức THCS/TS10 (unknown). | Trích dẫn: *"Câu 3. Phương án nào sau đây xác định đúng Input và Output của bài toán: “Tìm ước chung lớn nhất (UCLN) của hai số nguyên dương a và b”?"*
  - `ts10_thainguyen2025_bai2` — **TS10 Thái Nguyên 2025 - Bài 2: Tìm xâu ký tự** (*Tuyển Sinh vào 10 Tỉnh Thái Nguyên - Năm 2025*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức THCS/TS10 (unknown). | Trích dẫn: *"An đố Khoa đếm được số lần xuất hiện của hoán vị chuỗi <code class="language-math math-inline" A</code trong chuỗi B.</p"*
  - `hsg12_nghean2026_banga_b3` — **HSG12 Nghệ An 2026 - Bài 3: HOA ĐẸP (Bảng A)** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Nghệ An 2026 (Bảng A)*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"<p <strong Yêu cầu:</strong Bạn phải thực hiện <code class="language-math math-inline" Q</code truy vấn, mỗi truy vấn gồm hai số nguyên dương <code class="language-math math-inline" x</code , <code…"*
  - `hsg12_thainguyen2026_b3` — **HSG12 Thái Nguyên 2026 - Bài 3: Tối ưu hàm** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thái Nguyên 2026*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức HSG THPT (quad <=5000). | Trích dẫn: *"Sau khi cập nhật a[2]=6, tổ hợp chỉ số (1,2,3) cho giá trị lớn nhất ở truy vấn tiếp theo: 1\times2+2\times6+4\times5=34."*
  - `dtqg_dongthap2025_b4` — **ĐTQG Đồng Tháp 2025 - Bài 4: Hoán vị** (*Kỳ thi chọn ĐTQG Đồng Tháp năm 2025 Ngày 2*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Tiếp theo, Alice tạo ra m kịch bản độc lập trên hoán vị P, kịch bản thứ t (1\le t\le m) sẽ tráo đổi hai phần tử ở vị trí x t,y t (0\le x t<y t\le n-1) cho nhau và đố Bob biết trên hoán vị P sau khi…"*
  - `dtqg_hungyen2026_bai3` — **ĐTQG Hưng Yên 2026 - Bài 3: Mê cung một chiều** (*Kỳ thi chọn ĐTQG Hưng Yên năm 2026*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Khu trải nghiệm của trường là một mê cung gồm $n$ phòng, đánh số từ $1$ đến $n$."*
  - `dtqg_ninhbinh2025_bai3` — **Chọn ĐTQG Ninh Bình 2025 - Bài 3: TRI ÂN KHÁCH HÀNG** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2025 Ngày 2*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Thành phần liên thông gồm các đỉnh \{1, 2, 3, 4\} có 3 cạnh nên phục vụ được cả 3 khách."*
  - `dtqg_ninhbinh2025_bai5` — **Chọn ĐTQG Ninh Bình 2025 - Bài 5: GÁN TRỌNG SỐ** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2025 Ngày 2*): Rèn nhận diện tổ hợp, xác suất / kỳ vọng & nguyên lý bù trừ (pie) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Mô tả Bạn được cho một cây (đồ thị vô hướng liên thông không có chu trình) gồm n đỉnh đánh số 1, 2, \ldots, n và một dãy số nguyên dương a 1, a 2, \ldots, a n."*

### Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số (`nt_mod_pow`)

- **Tần suất:** 22 bài (2.2% kho đề; Primary: 15 | THCS/TS10: 5 | HSG THPT: 4 | ĐTQG/VOI: 13)
- **Bài học liên kết:** Bài 0-4, Bài 3-8, Bài 4-10
- **Từ khóa thật:** lũy thừa / a^b mod m (13) · hệ cơ số / biểu diễn nhị phân / số học lớn (7) · phép toán XOR / thao tác bit số học (6) · đồng dư / phương trình Diophantine / Phi Euler (1)
- **Dạng câu hỏi thường gặp:** Đếm số cách / số cấu hình / số cặp / số đoạn (12 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (10 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (8 bài); Tính tổng / tích / số cách chia dư Modulo (7 bài); Truy vấn đoạn / điểm (Online / Offline) (7 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Tổ hợp (combinatorics_prob):* Trọng tâm là tính lũy thừa, chữ số tận cùng, phép toán bit XOR/AND/OR hoặc phương trình đồng dư chứ không phải đếm tổ hợp.
  - *vs Chặt nhị phân (binary_search_basic):* Từ 'nhị phân' ở đây là hệ cơ số 2 / biểu diễn bit, không phải thuật toán chia đôi mảng.
- **Điều kiện tiên quyết (Preconditions):**
  - Phép nhân (a * b) % m phải tránh tràn 64-bit bằng __int128 nếu m > 3*10^9.
  - Khi tách bit XOR/AND/OR, các bit từ 0..59 phải hoàn toàn độc lập không có nhớ.
- **Bẫy từ khóa giả (False Triggers):**
  - *in đáp án theo modulo 10^9 + 7:* 90% bài DP/Tổ hợp đều yêu cầu in mod 10^9+7, không phải bài số học đồng dư. → **Hướng thật:** Xác định bài toán đếm chính (DP / Tổ hợp) trước.
  - *tìm kiếm nhị phân:* Khác hoàn toàn với biểu diễn hệ nhị phân (cơ số 2). → **Hướng thật:** Binary Search (2-5 / 2-6).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Tìm 3 chữ số tận cùng của A^B với B <= 10^18* → Lũy thừa nhị phân powMod(A, B, 1000).
  - *Tính tổng giá trị XOR của mọi cặp (a[i] ^ a[j]) trong mảng 10^5 phần tử* → Tách từng bit k = 0..30: đóng góp = cnt1 * cnt0 * (1LL << k).
  - *Mật mã chuyển đổi hệ cơ số hoặc công tắc bật tắt theo mặt nạ bit* → Thao tác bitwise và chia lấy dư hệ cơ số B.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`b <= 10^6 hoặc N <= 2000`, `O(b) / O(N^2)`): Nhân lặp b lần hoặc duyệt mọi cặp tính XOR.
  - **Sub 2 (Medium)** (`b <= 10^18, m <= 10^9`, `O(log b) / O(30N)`): Lũy thừa nhị phân O(log b) hoặc tách 30 bit O(30 * N).
  - **Sub 3 (Full)** (`m <= 10^18 hoặc tháp lũy thừa`, `O(sqrt(m) + log b)`): Nhân __int128 + định lý Euler mở rộng (a^b mod m).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Tổ hợp, Xác suất / Kỳ vọng & Nguyên lý Bù trừ (PIE)** (1 bài thực tế): Tính nghịch đảo modulo trong công thức tổ hợp và xác suất. | *Thứ tự code:* Cài powMod() làm hàm lõi cho initComb() và phép chia phân số mod P.
  - **+ QHĐ Lưới 2D, QHĐ Đoạn (Interval DP) & Nhân ma trận** (0 bài thực tế): Tính truy hồi tuyến tính N <= 10^18 bằng lũy thừa nhị phân ma trận. | *Thứ tự code:* Thay phép nhân số bằng struct Matrix::operator* trong cùng khuôn mẫu lũy thừa nhị phân.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Tính chữ số tận cùng của a^b, đổi hệ cơ số 2/10/16, thao tác bit cơ bản.
  - *HSG THPT:* Lũy thừa nhanh + nghịch đảo Fermat nhỏ, tính tổng XOR mọi cặp bằng tách từng bit.
  - *ĐTQG/VOI:* Định lý Euler mở rộng (a^b mod m khi gcd(a,m) != 1), CRT, Cơ sở tuyến tính XOR (XOR Basis).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Nhân (a * b) % mod bị tràn long long khi mod > 3*10^9; phải ép (__int128)a * b % mod.
  - Dùng 1 << k thay vì 1LL << k khi k >= 31 gây Undefined Behavior / tràn int 32-bit.
  - Tính sai thứ tự ưu tiên toán tử bit: trong C++, == và != có độ ưu tiên CAO HƠN &, |, ^ (luôn bọc ngoặc (x & 1) == 0).
- **Quy trình luyện sâu:**
  1. Thuộc lòng powMod(a, b, m) với a %= m ngay từ dòng đầu tiên.
  2. Luyện kỹ thuật tách từng bit (bit-by-bit contribution) cho bài tổng XOR / tổng AND mọi cặp.
  3. Ghi nhớ quy tắc ngoặc đơn cho mọi biểu thức bitwise trong C++17.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_ninhbinh2026_b4` — **HSG9 Ninh Bình 2026 - Bài 4: Chia dãy** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Ninh Bình 2026*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Cho dãy số A gồm n số nguyên a 1,a 2,\ldots,a n, có thể chia dãy số này thành các đoạn liên tiếp sao cho tổng các số trong mỗi đoạn là lũy thừa cơ số 2."*
  - `tht_bk_hcm_26_c2_bai4` — **Bài 4: MẬT MÃ** (*Bán kết Hội thi Tin học trẻ TP. Hồ Chí Minh năm 2026 Bảng C2*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức THCS/TS10 (math >=1e9). | Trích dẫn: *"Trong một hệ thống an toàn thông tin, mỗi khóa số nguyên dương được gán một giá trị xác thực XOR để kiểm tra tính toàn vẹn của dữ liệu."*
  - `olympic_vnu2026_b1` — **Olympic ĐHQGHN 2026 - Bài 1: Tháp lũy thừa** (*Đề thi Olympic bậc THPT Đại học Quốc gia Hà Nội năm 2026*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức HSG THPT (math >=1e9). | Trích dẫn: *"Tháp lũy thừa cơ số n, chiều cao h, ký hiệu là T(n,h), được định nghĩa như sau:"*
  - `hsg12_dienbien2026_b4` — **HSG12 Điện Biên 2026 - Bài 4: Số mũ** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Điện Biên 2026*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Tính a^n\mathbin{\%}(10^9+7)."*
  - `voi2025_b3` — **VOI 25 Bài 3: Số nguyên dương** (*Kỳ thi Học sinh giỏi Quốc gia 2025 Ngày 2*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Hãy tính tổng lũy thừa $k$ của trọng số của tất cả các số nguyên dương nằm trong phạm vi $[L,H]$, nghĩa là tính $\displaystyle\sum {X=L}^{H}(W(X))^k$."*
  - `voi2021_b3` — **VOI 21 Bài 3: Phép toán OR** (*Kỳ thi Học sinh giỏi Quốc gia 2021 Ngày 2*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Nội dung chính trong tiết Tin học trên lớp của Nam ngày hôm nay là về phép toán OR."*
  - `dtqg_phutho2025_b5` — **ĐTQG Phú Thọ 2025 - Bài 5: Vẻ đẹp đất nước** (*Kỳ thi chọn ĐTQG Phú Thọ năm 2025 Ngày 2*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức ĐTQG/VOI (small <=200). | Trích dẫn: *"Phép XOR theo từng bit (hay phép cộng từng bit modulo 2) là một phép toán nhị phân, kết quả của phép toán tương đương phép XOR logic cho từng cặp bit đứng ở cùng vị trí trong biểu diễn nhị phân của…"*
  - `dtqg_quangtri2026_bai4` — **ĐTQG Quảng Trị 2026 - Bài 4: DKEY** (*Kỳ thi chọn ĐTQG Quảng Trị năm 2026 Ngày 2*): Rèn nhận diện số học: lũy thừa nhanh, đồng dư, phi euler & hệ cơ số ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Tiếp theo IT viết chương trình cho sinh ra một số ngẫu nhiên $N$ và tính số $T$ là tổng các lũy thừa bậc $N$ của số lượng xâu của các cụm, $T$ được gọi là khóa số của xâu $S$."*

### Ad-hoc, Xây dựng nghiệm (Constructive) & Lý thuyết trò chơi (`adhoc_constructive_game`)

- **Tần suất:** 21 bài (2.1% kho đề; Primary: 14 | THCS/TS10: 7 | HSG THPT: 2 | ĐTQG/VOI: 12)
- **Bài học liên kết:** Bài 1-8, Bài 4-12
- **Từ khóa thật:** trò chơi 2 người / chiến lược tối ưu / Nim (12) · bất biến / suy luận toán học (Ad-hoc) (8) · xây dựng dãy / cấu hình thỏa điều kiện (Constructive) (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (14 bài); Trò chơi 2 người chơi tối ưu (12 bài); Hình học / Diện tích / Giao điểm / Bao lồi (4 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (4 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (4 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Tham lam (greedy_sort_interval):* Không tối ưu hóa một hàm mục tiêu mà yêu cầu tìm BẤT KỲ cấu hình nào thỏa điều kiện, hoặc xác định người thắng cuộc.
  - *vs Quay lui (backtracking_mitm):* N lớn tới 10^5 nên không thể duyệt thử; phải tìm công thức xây dựng tường minh.
- **Điều kiện tiên quyết (Preconditions):**
  - Với Game Theory (Impartial Game): trạng thái thắng (N) chuyển được sang ít nhất 1 trạng thái thua (P).
  - Với Constructive: nghiệm tự xây dựng phải thỏa 100% ràng buộc (viết checker.cpp để xác minh).
- **Bẫy từ khóa giả (False Triggers):**
  - *hai người chơi lấy điểm lớn nhất có thể trên mảng N <= 500:* Trò chơi có điểm số thay vì chỉ thắng/thua thường là Minimax Interval DP. → **Hướng thật:** Dùng Interval DP dp[l][r] = max(a[l] - dp[l+1][r], a[r] - dp[l][r-1]).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Hai bạn An và Bình lần lượt bốc sỏi từ nhiều đống, ai hết nước đi thì thua* → Định lý Nim: An thắng khi a_1 ^ a_2 ^ ... ^ a_n != 0.
  - *Xây dựng hoán vị độ dài N có đúng K vị trí cố định / K nghịch thế* → Constructive: ghép khối đảo ngược hoặc giữ đầu + xoay vòng đuôi.
  - *Biến đổi bảng 0/1 theo hàng/cột xem có đưa về toàn 0 được không* → Tìm bất biến chẵn lẻ (parity invariant) của tổng hàng/cột.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 10`, `O(N!)`): Vét cạn tìm nghiệm hoặc tính bảng Grundy soi quy luật.
  - **Sub 2 (Medium)** (`N <= 2000`, `O(N^2)`): Tính DP trạng thái thắng/thua hoặc xây dựng từng bước O(N^2).
  - **Sub 3 (Full)** (`N <= 10^6`, `O(N) / O(1)`): Công thức bất biến / XOR Nim / xây dựng tuyến tính O(N).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Mô phỏng & Cài đặt cẩn thận** (3 bài thực tế): In cấu hình Constructive có nhiều điều kiện biên N = 1, 2, 3. | *Thứ tự code:* Xử lý riêng biên nhỏ -> sinh cấu hình theo công thức -> tự kiểm tra lại nghiệm.
  - **+ Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số** (0 bài thực tế): Phân tích tổng XOR trong trò chơi Nim / biến đổi bit. | *Thứ tự code:* Tính XOR toàn mảng rồi xét bit cao nhất khác 0.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Trò chơi bốc sỏi tính chẵn lẻ / chia dư K+1, xây dựng dãy thỏa điều kiện chẵn lẻ.
  - *HSG THPT:* Bài Constructive trên hoán vị/bảng số, trò chơi Nim cơ bản (XOR != 0).
  - *ĐTQG/VOI:* Tìm bất biến ẩn, định lý Sprague-Grundy tổng hợp nhiều trò chơi, xây dựng đồ thị/cây thỏa bậc.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Đoán quy luật từ N = 1, 2, 3 mà không viết brute kiểm tra đến N = 12 dẫn đến quy luật sai ở trường hợp đặc biệt.
  - In ra nghiệm có phần tử trùng lặp hoặc vượt miền giá trị cho phép trong bài Constructive.
  - Quên kiểm tra trường hợp vô nghiệm (-1 / NO) trước khi in cấu hình.
- **Quy trình luyện sâu:**
  1. Với mọi bài Game Theory / Constructive, viết ngay chương trình vét cạn nhỏ in kết quả N = 1..10 để soi quy luật.
  2. Với bài Constructive, luôn viết kèm một checker.cpp kiểm tra tính hợp lệ của nghiệm tự xây dựng.
  3. Nắm vững định lý Nim và quy tắc mex() của Sprague-Grundy.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_nghean2026_b1` — **HSG9 Nghệ An 2026 - Bài 1: Tích hai số nguyên tố khác nhau** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Nghệ An 2026*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức THCS/TS10 (linear <=1e6+). | Trích dẫn: *"Alice và Bob đang cùng nhau ôn tập để chuẩn bị cho một kì thi lập trình."*
  - `hsg9_nghean2026_b2` — **HSG9 Nghệ An 2026 - Bài 2: Dàn đèn** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Nghệ An 2026*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức THCS/TS10 (linear <=1e6+). | Trích dẫn: *"Sau khi hoàn thành bài thi, Alice, Bob cùng các bạn thi lập trình tham quan trải nghiệm tại công viên ánh sáng."*
  - `prevoi2027_b4` — **PREVOI Hải Phòng 2027 - Bài 4: Vé thưởng** (*PREVOI Hải Phòng 2027 – Ngày 2*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Khi đó, Alice có thể mua vé i (với giá 0) hoặc không mua vé i tùy theo chiến lược tối ưu của mình."*
  - `hsg12_khanhhoa2026_b4` — **HSG12 Khánh Hòa 2026 - Bài 4: Mảnh đất trồng cây** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Khánh Hòa 2026*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức HSG THPT (math >=1e9). | Trích dẫn: *"Po trồng cây vào các ô theo quy luật như sau:"*
  - `dtqg_camau2025_b5` — **ĐTQG Cà Mau 2025 - Bài 5: Trò chơi** (*Kỳ thi chọn ĐTQG Cà Mau năm 2025 Ngày 2*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Alice và Bob chơi trên lưới ô vuông m\times n."*
  - `dtqg_dongthap2025_b4` — **ĐTQG Đồng Tháp 2025 - Bài 4: Hoán vị** (*Kỳ thi chọn ĐTQG Đồng Tháp năm 2025 Ngày 2*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Tiếp theo, Alice tạo ra m kịch bản độc lập trên hoán vị P, kịch bản thứ t (1\le t\le m) sẽ tráo đổi hai phần tử ở vị trí x t,y t (0\le x t<y t\le n-1) cho nhau và đố Bob biết trên hoán vị P sau khi…"*
  - `dtqg_quangngai2026_bai1` — **ĐTQG Quảng Ngãi 2026 - Bài 1: RUTGO** (*Kỳ thi chọn ĐTQG Quảng Ngãi năm 2026 Ngày 2*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Biết cả hai người đều chơi tối ưu."*
  - `voi2007_b2` — **VOI 07 Bài 2: Siêu thị may mắn** (*Kỳ thi Học sinh giỏi Quốc gia 2007*): Rèn nhận diện ad-hoc, xây dựng nghiệm (constructive) & lý thuyết trò chơi ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"An sẽ là người thắng cuộc nếu tìm được tổng số cách mua hàng thỏa mãn yêu cầu đặt ra và chỉ ra một cách mua hàng nếu có."*

### QHĐ Lưới 2D, QHĐ Đoạn (Interval DP) & Nhân ma trận (`dp_grid_interval_matrix`)

- **Tần suất:** 14 bài (1.4% kho đề; Primary: 14 | THCS/TS10: 5 | HSG THPT: 3 | ĐTQG/VOI: 6)
- **Bài học liên kết:** Bài 3-2, Bài 4-4, Bài 4-10
- **Từ khóa thật:** ghép 2 phần tử kề nhau / QHĐ trên đoạn [L, R] (8) · đi từ (1,1) đến (N,M) chỉ đi sang phải / xuống dưới (5) · nhân ma trận / truy hồi tuyến tính N <= 10^18 (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (8 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (5 bài); Tính tổng / tích / số cách chia dư Modulo (2 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (2 bài); Kiểm tra tồn tại (YES/NO, Có/Không) (2 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs BFS/Dijkstra lưới (graph_traversal):* Chỉ được đi theo chiều tăng dần tọa độ (phải/xuống) nên đồ thị trạng thái là DAG, không có chu trình.
  - *vs DP 1D (dp_basic):* Cần ghép 2 đoạn liền kề [l, k] và [k+1, r] nên trạng thái bắt buộc phải có 2 đầu mút (l, r).
- **Điều kiện tiên quyết (Preconditions):**
  - Grid DP: hướng đi phải tạo thành DAG (chỉ phải/xuống).
  - Interval DP: bài toán trên đoạn [l, r] tách được thành 2 đoạn con [l, k] và [k+1, r] độc lập.
- **Bẫy từ khóa giả (False Triggers):**
  - *trên bảng N x M được đi 4 hướng lên/xuống/trái/phải:* Có thể đi ngược tạo chu trình nên bảng DP lưới 2D không tính được theo thứ tự hàng-cột. → **Hướng thật:** Dùng BFS lưới hoặc Dijkstra lưới.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Gộp 2 đống sỏi kề nhau thành 1 đống với chi phí bằng tổng 2 đống* → Interval DP dp[l][r] = min(dp[l][k] + dp[k+1][r]) + sum(l, r).
  - *Đếm số cách đi từ tầng 1 đến tầng N <= 10^18 với bước nhảy cố định* → Nhân ma trận chuyển trạng thái O(K^3 log N).
  - *Robot nhặt xu từ góc trên-trái (1,1) xuống góc dưới-phải (N,M)* → Grid DP 2D dp[i][j] = max(dp[i-1][j], dp[i][j-1]) + a[i][j].
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 15`, `O(2^N)`): Đệ quy thử mọi cách chia/đi.
  - **Sub 2 (Medium)** (`N <= 500 (Interval) / 2000 (Grid)`, `O(N^3) / O(N*M)`): Bảng DP 2D chuẩn (duyệt len tăng dần cho Interval).
  - **Sub 3 (Full)** (`N <= 10^18 (truy hồi)`, `O(D^3 log N)`): Lũy thừa nhị phân ma trận D x D.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Mảng cộng dồn 1D/2D & Mảng hiệu** (1 bài thực tế): Tính nhanh chi phí gộp đoạn sum(l, r) trong Interval DP. | *Thứ tự code:* Xây mảng cộng dồn pref[] trước khi chạy 3 vòng lặp Interval DP.
  - **+ Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số** (0 bài thực tế): Lũy thừa ma trận theo modulo 10^9+7. | *Thứ tự code:* Cài struct Matrix với phép nhân modulo rồi gọi hàm powMatrix(base, N).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Đếm đường đi hoặc tổng lớn nhất từ (1,1) đến (N,M) trên bảng số.
  - *HSG THPT:* QHĐ trên đoạn (ghép đá, cắt thanh, nhân chuỗi ma trận), QHĐ lưới có chướng ngại vật.
  - *ĐTQG/VOI:* Nhân ma trận cho truy hồi N <= 10^18, QHĐ trên đoạn kết hợp Knuth Optimization giảm xuống O(N^2).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Duyệt l tăng dần từ 1..N trong Interval DP thay vì duyệt độ dài len tăng dần khiến dp[k+1][r] chưa được tính.
  - Quên kiểm tra ô (1, 1) hoặc (N, M) chính là ô chướng ngại vật trong QHĐ lưới.
  - Nhân ma trận mà quên khởi tạo ma trận đơn vị I (đường chéo chính bằng 1) cho kết quả lũy thừa.
- **Quy trình luyện sâu:**
  1. Luôn viết vòng lặp Interval DP theo thứ tự: len (2..N) -> l (1..N-len+1) -> r = l+len-1 -> k (l..r-1).
  2. Viết sẵn struct Matrix gọn nhẹ với toán tử operator* dùng long long + modulo.
  3. Kiểm tra biên lưới 1x1, 1xM, Nx1 trong bài QHĐ lưới.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_gialai2026_b3` — **HSG9 Gia Lai 2026 - Bài 3: Đường đi** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Gia Lai 2026*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức THCS/TS10 (small <=200). | Trích dẫn: *"Có bao nhiêu cách khác nhau để đi từ ô (1,1) đến ô (m,n)."*
  - `hsg9_hanoi2026_b4` — **HSG9 Hà Nội 2026 - Bài 4: Xóa đoạn** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Hà Nội 2026*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức THCS/TS10 (math >=1e9). | Trích dẫn: *"Nếu không cần xóa đoạn nào thì kết quả là 0, nếu không có cách xóa thỏa mãn thì kết quả là -1."*
  - `hsg12_quangtri2026_b4` — **HSG12 Quảng Trị 2026 - Bài 4: Bước nhảy không gian** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Quảng Trị 2026*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"<p <strong Yêu cầu:</strong Hãy đếm số cách khác nhau để tàu có thể đi chuyển từ ô (1, 1) đến ô (<code class="language-math math-inline" N</code , <code class="language-math math-inline" M</code )…"*
  - `hsg12_hanoi2027_b4` — **HSG12 Hà Nội 2027 - Bài 4: Xoá đoạn ngoặc** (*Kỳ thi chọn Học sinh giỏi THPT Thành Phố Hà Nội 2027 (Bảng A)*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Định nghĩa chuỗi ngoặc đúng:"*
  - `dtqg_dhvinh2026_bai3` — **ĐTQG Đại học Vinh 2026 - Bài 3: MẠNG BĂNG CHUYỀN** (*Kỳ thi chọn ĐTQG Đại học Vinh năm 2026 Ngày 2*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"- Hướng di chuyển: Kiện hàng chỉ được di chuyển sang phải hoặc xuống dưới (hoặc cả hai), tức là $i' \ge i$ và $j' \ge j$; - Thay đổi vị trí: Kiện hàng phải thực sự di chuyển sang vị trí mới, tức là…"*
  - `dtqg_hungyen2025_b3` — **ĐTQG Hưng Yên 2025 - Bài 3: Di chuyển** (*Kỳ thi chọn ĐTQG Hưng Yên năm 2025*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Truy vấn 1: nên đi từ ô (1,1) đến ô (3,3) vì chúng có cùng màu, sau đó từ ô (3,3) đến ô (3,4) vì chúng kề cạnh nhau (tổng cộng 2 giây di chuyển)."*
  - `dtqg_quangngai2025_b5` — **ĐTQG Quảng Ngãi 2025 - Bài 5** (*Kỳ thi chọn ĐTQG Quảng Ngãi năm 2025 Ngày 2*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Robot nhận nhiệm vụ di chuyển từ ô (1, 1) đến ô (n, n)."*
  - `dtqg_hungyen2026_bai2` — **ĐTQG Hưng Yên 2026 - Bài 2: Dán băng rôn** (*Kỳ thi chọn ĐTQG Hưng Yên năm 2026*): Rèn nhận diện qhđ lưới 2d, qhđ đoạn (interval dp) & nhân ma trận ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khẩu hiệu được cắt thành các băng rôn: mỗi băng rôn là một đoạn gồm các chữ cái liên tiếp của $S$, hai băng rôn bất kỳ không chồng lên nhau, và ghép tất cả các băng rôn lại theo đúng thứ tự thì được…"*

### Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD (`tree_lca_tour`)

- **Tần suất:** 14 bài (1.4% kho đề; Primary: 8 | THCS/TS10: 0 | HSG THPT: 2 | ĐTQG/VOI: 12)
- **Bài học liên kết:** Bài 4-1, Bài 4-2, Bài 4-11
- **Từ khóa thật:** cây có N đỉnh và N-1 cạnh / N thành phố N-1 đường (12) · cây con gốc u (Subtree / Euler Tour / HLD) (3) · tổ tiên chung gần nhất (LCA) / đường đi trên cây (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (10 bài); Truy vấn đoạn / điểm (Online / Offline) (7 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (4 bài); Đường đi ngắn nhất / Chi phí di chuyển nhỏ nhất (4 bài); Tính tổng / tích / số cách chia dư Modulo (2 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Đồ thị tổng quát (graph_traversal):* Đồ thị liên thông có đúng N đỉnh và N-1 cạnh (hoặc N thành phố, N-1 con đường) nên giữa 2 đỉnh có duy nhất 1 đường đi đơn.
  - *vs Tree DP (dp_tree):* Đề hỏi nhiều truy vấn Q trên các cặp đỉnh (u, v) hoặc cập nhật cây con, thay vì tính 1 giá trị tối ưu toàn cục trên cây.
- **Điều kiện tiên quyết (Preconditions):**
  - Đồ thị liên thông có đúng N đỉnh và N - 1 cạnh (không có chu trình).
  - Với Binary Lifting, độ sâu gốc đặt depth[root] = 1 và bảng up[N][20] đủ cho N <= 5*10^5.
- **Bẫy từ khóa giả (False Triggers):**
  - *trồng N cây xanh dọc đại lộ / chặt hàng cây:* Đây là "cây" thực vật xếp thành mảng 1 chiều, KHÔNG phải đồ thị dạng cây! → **Hướng thật:** Xử lý mảng 1D (Prefix Sum / Binary Search / DP).
  - *đồ thị N đỉnh, M cạnh bất kỳ (M >= N):* Có chu trình nên không tồn tại duy nhất đường đi giữa u và v. → **Hướng thật:** Đồ thị tổng quát (BFS/Dijkstra/Tarjan) hoặc xây cây khung trước.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Mạng lưới N thành phố nối bằng N-1 tuyến đường hai chiều, hỏi lộ trình giữa u và v* → Cây vô hướng -> LCA Binary Lifting tính khoảng cách / cạnh max.
  - *Sơ đồ tổ chức công ty (mỗi nhân viên có 1 sếp trực tiếp), hỏi toàn bộ cấp dưới của u* → Cây có gốc -> Euler Tour biến cây con gốc u thành đoạn [tin[u], tout[u]].
  - *Đặt trạm trung tâm sao cho khoảng cách tới điểm xa nhất là nhỏ nhất* → Trung điểm của Đường kính cây (2 lần BFS/DFS).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N, Q <= 2000`, `O(N * Q)`): Mỗi truy vấn (u, v) chạy DFS/nhảy từng bước lên cha.
  - **Sub 2 (Medium)** (`Cây đường thẳng (Path)`, `O((N + Q) log N)`): Đánh số lại dọc đường thẳng rồi dùng Prefix Sum / Segment Tree 1D.
  - **Sub 3 (Full)** (`N, Q <= 2*10^5`, `O((N + Q) log N)`): Binary Lifting LCA / Euler Tour + BIT / HLD.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ CTDL: Segment Tree / Lazy Propagation & Sparse Table** (4 bài thực tế): Cập nhật và truy vấn động trên cây con hoặc đường đi cây. | *Thứ tự code:* Euler Tour (hoặc HLD) tạo mảng tin[] -> quản lý bằng Segment Tree.
  - **+ Quy hoạch động trên Cây (Tree DP & Rerooting)** (4 bài thực tế): Kết hợp kích thước cây con / độ sâu với nhảy nhị phân LCA. | *Thứ tự code:* Tính đồng thời sz[], depth[], up[][0] trong 1 lượt DFS/BFS đầu.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Tìm đường kính cây (2 lần BFS/DFS), đếm số đỉnh trong cây con.
  - *HSG THPT:* LCA Binary Lifting tính khoảng cách dist(u, v) = d[u] + d[v] - 2*d[lca], Euler Tour + BIT.
  - *ĐTQG/VOI:* HLD, Centroid Decomposition, Small-to-Large (DSU on Tree), Virtual Tree.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Đặt LOG quá nhỏ (ví dụ 17 cho N = 2*10^5, 2^17 = 131072 < 200000) khiến nhảy nhị phân thiếu tầng.
  - Quên xử lý gốc cây khi độ sâu depth[root] = 0 (nên đặt depth[0] = 0, depth[root] = 1 để up[u][j] = 0 an toàn).
  - DFS đệ quy trên cây hình chuỗi N = 2*10^5 gây tràn Stack nếu không tăng stack hoặc khử đệ quy.
- **Quy trình luyện sâu:**
  1. Thuộc lòng bộ 3 công cụ trên cây: 2-BFS Đường kính, Binary Lifting LCA, và Euler Tour tin/tout.
  2. Kiểm tra công thức khoảng cách trên cây có trọng số bằng d[u] + d[v] - 2*d[lca(u,v)].
  3. Sinh cây hình đường thẳng (path), cây hình sao (star) và cây nhị phân để test LCA/Euler Tour.
- **Đề thật CPPro tiêu biểu:**
  - `prevoi2027_b2` — **PREVOI Hải Phòng 2027 - Bài 2: Vận chuyển** (*PREVOI Hải Phòng 2027 – Ngày 2*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"In ra một số nguyên là giá trị nhỏ nhất có thể của tải trọng lớn nhất trên tất cả các cạnh sau khi thêm đúng một cạnh và lựa chọn đường đi cho tất cả các yêu cầu vận chuyển."*
  - `hsg12_tphochiminh2026_b3` — **HSG12 Thành phố Hồ Chí Minh 2026 - Bài 3: Tiếp sức** (*Kỳ thi chọn Học sinh giỏi THPT Thành Phố Hồ Chí Minh 2026*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Các trạm này được kết nối với nhau theo cấu trúc dạng cây (có N-1 con đường hai chiều, giữa hai trạm bất kỳ luôn có duy nhất một lộ trình di chuyển ngắn nhất)."*
  - `dtqg_ninhbinh2026_bai3` — **ĐTQG Ninh Bình 2026 - Bài 3: TREE** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2026 Ngày 2*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khoảng cách giữa hai đỉnh trên cây được định nghĩa là số cạnh trên đường đi ngắn nhất từ đỉnh này đến đỉnh kia."*
  - `dtqg_laocai2026_bai5` — **ĐTQG Lào Cai 2026 - Bài 5: Cây con gốc v** (*Kỳ thi chọn ĐTQG Lào Cai năm 2026 Ngày 2*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho một cây có gốc là đỉnh $1$, gồm $n$ đỉnh, đỉnh $i$ mang giá trị $w[i]$."*
  - `dtqg_langson2026_bai5` — **ĐTQG Lạng Sơn 2026 - Bài 5: Đồng bộ TEMIS** (*Kỳ thi chọn ĐTQG Lạng Sơn năm 2026 Ngày 2*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Hệ thống quản lý nội bộ gồm $N$ máy chủ được kết nối dạng cây."*
  - `dtqg_bacninh2025_bai3` — **Chọn ĐTQG Bắc Ninh 2025 - Bài 3: Kế hoạch dự phòng** (*Kỳ thi chọn ĐTQG Bắc Ninh năm 2025 Ngày 2*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Yêu cầu: Kế hoạch gồm Q truy vấn thuộc một trong hai loại sau: - 1 u v : Cho biết tải trọng nhỏ nhất của các đường đi trên tuyến từ thành phố u đến thành phố v."*
  - `dtqg_khanhhoa2026_bai6` — **ĐTQG Khánh Hoà 2026 - Bài 6: Cây thần cổ đại** (*Kỳ thi chọn ĐTQG Khánh Hoà năm 2026 Ngày 2*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Một đường đi ngắn nhất trên cây của chú Tắc kè hoa (mỗi đỉnh chỉ qua một lần) từ đỉnh xuất phát $u$ đến đỉnh kết thúc $v$, tại mỗi đỉnh trên đường đi chỉ chọn một màu và thu được giá trị tương ứng."*
  - `dtqg_lamdong2025_b2` — **ĐTQG Lâm Đồng 2025 - Bài 2: Kinh doanh cà phê** (*Kỳ thi chọn ĐTQG Lâm Đồng năm 2025*): Rèn nhận diện cây: đường kính, lca / binary lifting & euler tour / hld ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khoảng cách giữa hai phường u và v là độ dài của đường đi ngắn nhất từ u đến v."*

### Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) (`binary_search_basic`)

- **Tần suất:** 14 bài (1.4% kho đề; Primary: 6 | THCS/TS10: 5 | HSG THPT: 1 | ĐTQG/VOI: 8)
- **Bài học liên kết:** Bài 2-5
- **Từ khóa thật:** truy vấn tìm kiếm trên dãy tăng dần (8) · đếm phần tử trong đoạn giá trị [L, R] (5) · tìm phần tử gần nhất / lớn hơn hoặc bằng X (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (9 bài); Truy vấn đoạn / điểm (Online / Offline) (8 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (5 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (5 bài); Tính tổng / tích / số cách chia dư Modulo (2 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Chặt nhị phân đáp án (binary_search_answer):* Tìm trực tiếp phần tử hoặc số lượng phần tử trong mảng đã sắp xếp, không cần xây hàm check(X) cho đáp án.
  - *vs Hai con trỏ (two_pointers):* Các truy vấn Q đến theo thứ tự bất kỳ (không đơn điệu), nên mỗi truy vấn cần O(log N) độc lập.
- **Điều kiện tiên quyết (Preconditions):**
  - Mảng/vector tra cứu phải được sắp xếp không giảm trước khi gọi lower_bound / upper_bound.
  - Luôn kiểm tra iterator != end() và != begin() trước khi giải tham chiếu.
- **Bẫy từ khóa giả (False Triggers):**
  - *mảng chưa sắp xếp và có cập nhật xen kẽ truy vấn:* Không giữ được thứ tự tăng dần tĩnh cho lower_bound trên mảng. → **Hướng thật:** Dùng std::set/multiset hoặc BIT/Segment Tree.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Đếm số học sinh có điểm nằm trong khoảng [L, R] cho Q lớp* → Sort mảng điểm + upper_bound(R) - lower_bound(L).
  - *Hỏi số lần xuất hiện của mã X trong đoạn chỉ số [l, r]* → Lưu vector<int> pos[X] tăng dần -> upper_bound(r) - lower_bound(l).
  - *Tìm vị trí gần nhất bên phải có tổng tích lũy đạt ngưỡng S* → lower_bound trên mảng cộng dồn dương pref[].
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N, Q <= 2000`, `O(N * Q)`): Duyệt tuyến tính từng phần tử cho mỗi truy vấn.
  - **Sub 2 (Medium)** (`N, Q <= 10^5`, `O((N + Q) log N)`): Sort 1 lần + lower_bound/upper_bound.
  - **Sub 3 (Full)** (`N, Q <= 5*10^5`, `O((N + Q) log N)`): Sort + binary search kết hợp mảng vị trí pos[val] / nén tọa độ.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Mảng cộng dồn 1D/2D & Mảng hiệu** (1 bài thực tế): Chặt nhị phân vị trí đạt tổng >= S trên dãy không âm. | *Thứ tự code:* Xây pref[] O(N) -> gọi lower_bound cho từng điểm xuất phát.
  - **+ Quy hoạch động LIS, LCS & DP trên xâu** (1 bài thực tế): Tìm vị trí thay thế nhỏ nhất trong mảng tail[] của LIS. | *Thứ tự code:* Duyệt mảng gốc -> gọi lower_bound/upper_bound trên tail[].
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Tìm phần tử >= X nhỏ nhất, đếm số phần tử trong khoảng [L, R] với Q truy vấn.
  - *HSG THPT:* Kết hợp mảng cộng dồn + lower_bound tìm đoạn ngắn nhất có tổng >= S; tìm kiếm theo từng nhóm vị trí (vector<int> pos[val]).
  - *ĐTQG/VOI:* Tăng tốc bước chuyển trạng thái DP hoặc truy vấn vị trí kế tiếp trong bài toán dãy số.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Quên sắp xếp mảng trước khi gọi lower_bound / upper_bound.
  - Nhầm giữa lower_bound (phần tử đầu tiên >= X) và upper_bound (phần tử đầu tiên > X).
  - Truy cập *it khi it == v.end() gây Segmentation Fault (RTE).
- **Quy trình luyện sâu:**
  1. Thuộc lòng 4 công thức: >= X (lower_bound), > X (upper_bound), <= X (upper_bound - 1), < X (lower_bound - 1).
  2. Luôn kiểm tra biên it == v.begin() và it == v.end() trước khi giải tham chiếu.
  3. Luyện kỹ thuật lưu vector<int> pos[val] để đếm số lần xuất hiện của val trong đoạn [L, R] bằng 2 lần lower/upper_bound.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_quangninh2025_bai4` — **TS10 Quảng Ninh 2025 – Bài 4: Dãy con chung** (*Tuyển Sinh vào 10 Tỉnh Quảng Ninh - Năm 2025*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Dãy C được gọi là dãy con chung của A và B nếu C vừa là dãy con của A, vừa là dãy con của B."*
  - `hsg9_vinhlong2026_b4` — **HSG9 Vĩnh Long 2026 - Bài 4: Tổ chức nhóm học tập tối ưu** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Vĩnh Long 2026*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức THCS/TS10 (quad <=5000). | Trích dẫn: *"<p <em Nhiệm vụ 3 - Nhóm Cân Bằng:</em Tìm bộ ba học sinh khác nhau (<code class="language-math math-inline" i &lt; j &lt; k</code ) sao cho tổng điểm của họ gần nhất với 3 lần điểm trung bình của…"*
  - `hsg12_thainguyen2026_b3` — **HSG12 Thái Nguyên 2026 - Bài 3: Tối ưu hàm** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thái Nguyên 2026*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức HSG THPT (quad <=5000). | Trích dẫn: *"Sau khi cập nhật a[2]=6, tổ hợp chỉ số (1,2,3) cho giá trị lớn nhất ở truy vấn tiếp theo: 1\times2+2\times6+4\times5=34."*
  - `dtqg_phutho2025_b3` — **ĐTQG Phú Thọ 2025 - Bài 3: Truy vấn OR** (*Kỳ thi chọn ĐTQG Phú Thọ năm 2025 Ngày 2*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Tuệ Minh có một mảng a {1}, a {2}, \ldots , a {n} gồm n số nguyên và hai số nguyên không âm x, y."*
  - `dtqg_gialai2026_bai3` — **ĐTQG Gia Lai 2026 - Bài 3: ROBOT ĐỊA HÌNH** (*Kỳ thi chọn ĐTQG Gia Lai năm 2026 Ngày 2*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khi đến khảo sát tại trạm $i$, robot được nạp thêm số năng lượng đúng bằng tổng các chữ số của $a i$."*
  - `dtqg_laocai2026_bai5` — **ĐTQG Lào Cai 2026 - Bài 5: Cây con gốc v** (*Kỳ thi chọn ĐTQG Lào Cai năm 2026 Ngày 2*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho một cây có gốc là đỉnh $1$, gồm $n$ đỉnh, đỉnh $i$ mang giá trị $w[i]$."*
  - `dtqg_laocai2026_bai1` — **ĐTQG Lào Cai 2026 - Bài 1: Đếm số phần tử** (*Kỳ thi chọn ĐTQG Lào Cai năm 2026 Ngày 2*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Yêu cầu: với mỗi truy vấn $(L,R,K)$, hãy đếm số phần tử của đoạn $A[L..R]$ có giá trị không vượt quá $K$ (nghĩa là đếm số chỉ số $j$ thỏa $L \le j \le R$ và $A[j] \le K$)."*
  - `dtqg_tuyenquang2025_b3` — **ĐTQG Tuyên Quang 2025 - Bài 3: Tập đỉnh** (*Kỳ thi chọn ĐTQG Tuyên Quang năm 2025 Ngày 2*): Rèn nhận diện tìm kiếm nhị phân cơ bản (lower_bound / upper_bound) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Bạn cần lập trình để trả lời câu hỏi “Có bao nhiêu đỉnh thuộc tập V nằm trong đoạn [u {i}; v {i}]?”"*

### Đệ quy, Quay lui, Nhánh cận & Meet in the Middle (`backtracking_mitm`)

- **Tần suất:** 13 bài (1.3% kho đề; Primary: 7 | THCS/TS10: 5 | HSG THPT: 1 | ĐTQG/VOI: 7)
- **Bài học liên kết:** Bài 2-9, Bài 2-10
- **Từ khóa thật:** liệt kê hoán vị / chỉnh hợp / tổ hợp / tập con (9) · quay lui / xếp hậu / mê cung / sudoku (4)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (5 bài); Truy vấn đoạn / điểm (Online / Offline) (5 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (3 bài); Hình học / Diện tích / Giao điểm / Bao lồi (3 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (3 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Bitmask DP (dp_bitmask):* Cần liệt kê mọi cấu hình, hoặc N <= 40 dùng Meet in the Middle, hoặc nhánh cận cắt được phần lớn không gian tìm kiếm.
  - *vs DP Balo (dp_knapsack):* Khi N <= 40 nhưng W <= 10^15 khiến DP O(N*W) bất khả thi, Meet in the Middle là lời giải duy nhất.
- **Điều kiện tiên quyết (Preconditions):**
  - Không gian tìm kiếm nhỏ (N <= 22 cho 2^N, N <= 10 cho N!, N <= 40 cho Meet in the Middle).
  - Mọi thay đổi trạng thái trước lời gọi đệ quy đều được hoàn tác nguyên vẹn sau khi quay về.
- **Bẫy từ khóa giả (False Triggers):**
  - *tìm 1 cách phân hoạch với N <= 10^5:* N lớn làm quay lui O(2^N) treo ngay từ test nhỏ. → **Hướng thật:** Chuyển sang Tham lam, DP hoặc Constructive.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Chia N <= 40 túi vàng sao cho tổng gần S nhất nhưng không vượt S* → Meet in the Middle: sinh 2 nửa <= 20, sort nửa phải, chặt nhị phân.
  - *Đặt thiết bị / bật công tắc trên hệ thống nhỏ <= 20 nút thỏa ràng buộc* → Duyệt bitmask O(2^N) hoặc quay lui cắt nhánh sớm.
  - *Xếp thứ tự ghé thăm <= 10 địa điểm với chi phí nhỏ nhất* → Quay lui nhánh cận với cận dưới curCost + (n - cnt) * minEdge.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 12`, `O(N!)`): Quay lui / next_permutation thuần.
  - **Sub 2 (Medium)** (`N <= 22`, `O(2^N)`): Duyệt bitmask O(2^N) không đệ quy hoặc nhánh cận chặt.
  - **Sub 3 (Full)** (`N <= 40`, `O(2^(N/2) * N)`): Meet in the Middle kết hợp sort + upper_bound / 2 con trỏ.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound)** (0 bài thực tế): Ghép 2 nửa sinh ra trong Meet in the Middle. | *Thứ tự code:* Sinh nửa trái A, nửa phải B -> sort(B) -> duyệt x in A gọi upper_bound(S - x).
  - **+ Quy hoạch động Trạng thái (Bitmask DP)** (0 bài thực tế): Nâng cấp từ quay lui O(N!) lên DP O(2^N * N) khi N = 16..20. | *Thứ tự code:* Giữ nguyên trạng thái (mask, last) của quay lui rồi thêm bảng nhớ dp[mask][last].
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Liệt kê tổ hợp/hoán vị, xếp hậu, tìm đường mê cung nhỏ, vét subtask 1 mọi bài.
  - *HSG THPT:* Quay lui nhánh cận (đánh giá cận dưới/trên), Meet in the Middle cho bài chọn tập con N <= 40.
  - *ĐTQG/VOI:* Vũ khí ăn 20–30% điểm Subtask 1 bắt buộc trong phòng thi và làm brute.cpp cho Stress Test.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Quên khôi phục trạng thái (used[i] = false) sau lời gọi đệ quy trong quay lui.
  - Không cắt nhánh sớm (curCost >= bestAns) khiến nhánh cận chạy chậm như vét cạn thuần.
  - Quên xử lý tập rỗng hoặc tràn số khi tính tổng tập con trong Meet in the Middle.
- **Quy trình luyện sâu:**
  1. Luyện viết brute.cpp O(2^N) hoặc O(N!) trong dưới 5 phút cho mọi bài thi để vừa ăn Subtask 1 vừa có oracle stress-test.
  2. Thuộc lòng khuôn mẫu Meet in the Middle: sinh nửa trái A, sinh nửa phải B, sort(B), duyệt x in A rồi upper_bound(S - x).
  3. Luôn kiểm tra cận dưới (lower bound) chặt khi dùng nhánh cận.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_tphochiminh2026_b2` — **HSG9 Thành phố Hồ Chí Minh 2026 - Bài 2: Hệ thống đèn LED** (*Kỳ thi chọn Học sinh giỏi THCS Thành Phố Hồ Chí Minh 2026*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"- Tổng công suất chia hết cho một số nguyên dương K; - Tổng công suất phải lớn hơn hoặc bằng K."*
  - `ts10_danang2026_bai2` — **TS10 Đà Nẵng - 2026 - Bài 2: Hệ thống gợi ý** (*Tuyển sinh vào 10 Thành Phố Đà Nẵng - năm 2026*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Khi người dùng nhập vào một từ W (cũng chỉ gồm các kí tự latin in thường), ứng dụng gợi ý sẽ liệt kê tất cả các từ vựng trong danh mục nhận W làm tiền tố để người dùng có thể nhanh chóng lựa chọn."*
  - `hsg12_thanhhoa2027_b5` — **HSG12 Thanh Hóa 2027 - Bài 5: Đường huyết mạch** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thanh Hóa 2027*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Con đường thứ i được gọi là đường huyết mạch nếu khi con đường này bị cấm lưu thông thì thời gian ngắn nhất để đi từ Tòa thị chính đến sân bay tăng lên, hoặc không còn đi được từ Tòa thị chính tới…"*
  - `voi2022_b5` — **VOI 22 Bài 5: Phần mềm vẽ** (*Kỳ thi Học sinh giỏi Quốc gia 2022 Ngày 2*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Nam đã vẽ $n$ đa giác lồi trên bảng vẽ để thử nghiệm phần mềm, đa giác nào cũng có đúng $m$ đỉnh."*
  - `dtqg_hungyen2026_bai2` — **ĐTQG Hưng Yên 2026 - Bài 2: Dán băng rôn** (*Kỳ thi chọn ĐTQG Hưng Yên năm 2026*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khẩu hiệu được cắt thành các băng rôn: mỗi băng rôn là một đoạn gồm các chữ cái liên tiếp của $S$, hai băng rôn bất kỳ không chồng lên nhau, và ghép tất cả các băng rôn lại theo đúng thứ tự thì được…"*
  - `voi2024_b6` — **VOI 24 Bài 6: Bài tập đêm giáng sinh** (*Kỳ thi Học sinh giỏi Quốc gia 2024 Ngày 2*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *""Khi liệt kê tất cả các dãy mã hóa phân đoạn của dãy $C$ rồi sắp xếp chúng theo thứ tự từ điển ngược thì dãy mã hóa phân đoạn thứ $X$ và dãy mã hóa phân đoạn thứ $Y$ có độ dài tiền tố chung dài nhất…"*
  - `dtqg_lamdong2025_b3` — **ĐTQG Lâm Đồng 2025 - Bài 3: Tô màu trên lưới** (*Kỳ thi chọn ĐTQG Lâm Đồng năm 2025*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Yêu cầu: Hãy đếm số cách tô màu hợp lệ cho lưới ô vuông này."*
  - `dtqg_nghean2026_bai4` — **ĐTQG Nghệ An 2026 - Bài 4: Xếp Hậu** (*Kỳ thi chọn ĐTQG Nghệ An năm 2026 Ngày 2*): Rèn nhận diện đệ quy, quay lui, nhánh cận & meet in the middle ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Minh rất thích cờ vua và lập trình."*

### Hai con trỏ & Cửa sổ trượt (`two_pointers`)

- **Tần suất:** 12 bài (1.2% kho đề; Primary: 10 | THCS/TS10: 6 | HSG THPT: 2 | ĐTQG/VOI: 4)
- **Bài học liên kết:** Bài 2-7
- **Từ khóa thật:** cặp (i, j) với điều kiện tổng / hiệu (9) · đoạn con ngắn nhất / dài nhất thỏa điều kiện (2) · cửa sổ độ dài K / K phần tử liên tiếp (1)
- **Dạng câu hỏi thường gặp:** Đếm số cách / số cấu hình / số cặp / số đoạn (9 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (8 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (2 bài); Độ dài xâu con / dãy con dài nhất (2 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Mảng cộng dồn (prefix_diff):* Điều kiện đoạn [L, R] mang tính đơn điệu (mảng không âm, hoặc đếm số loại <= K) nên kéo L sẽ luôn làm giảm/giữ tính hợp lệ.
  - *vs Chặt nhị phân (binary_search_basic):* Hai con trỏ loại bỏ thừa số log N khi cả hai đầu mút đều dịch chuyển đơn điệu.
- **Điều kiện tiên quyết (Preconditions):**
  - Đoạn con phải liên tiếp (hoặc mảng đã được sắp xếp tăng dần cho 2 con trỏ ngược chiều).
  - Hàm kiểm tra tính hợp lệ của [L, R] phải đơn điệu khi mở rộng R và thu hẹp L.
- **Bẫy từ khóa giả (False Triggers):**
  - *đoạn con dài nhất có tổng <= S (nhưng mảng có SỐ ÂM):* Khi có số âm, kéo L sang phải có thể làm tổng TĂNG lên -> phá vỡ tính đơn điệu. → **Hướng thật:** Dùng Prefix Sum + Monotonic Deque / Binary Search trên suffixMin.
  - *dãy con (không nhất thiết liên tiếp) dài nhất:* Cửa sổ trượt chỉ làm việc trên đoạn con LIÊN TIẾP (subarray). → **Hướng thật:** Chuyển sang DP (LIS/LCS) hoặc Tham lam.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Đọc nhiều sách liên tiếp nhất trong tổng thời gian <= T* → Cửa sổ trượt [L, R] duy trì sum <= T trong O(N).
  - *Chọn đoạn đường dài nhất đi qua tối đa K loại trạm khác nhau* → Cửa sổ trượt kèm mảng tần suất cnt[] và biến đếm số loại distinct <= K.
  - *Ghép đôi các bạn có chiều cao chênh lệch không quá D* → Sort mảng + hai con trỏ cùng chiều tính số phần tử trong [a[i], a[i] + D].
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 2000`, `O(N^2)`): Duyệt mọi cặp (L, R) kiểm tra điều kiện.
  - **Sub 2 (Medium)** (`N <= 10^5`, `O(N log N)`): Prefix Sum + chặt nhị phân tìm biên R cho từng L.
  - **Sub 3 (Full)** (`N <= 10^6`, `O(N)`): Hai con trỏ L, R tiến đơn điệu (hoặc atMost(K) - atMost(K-1)).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản** (1 bài thực tế): Đếm số đoạn con chứa tối đa/đúng K phần tử khác nhau. | *Thứ tự code:* Gắn bảng đếm cnt[] vào vòng trượt L, R và viết hàm atMost(K).
  - **+ CTDL: Priority Queue (Heap) & Set / Map** (0 bài thực tế): Đoạn con dài nhất có max - min <= D. | *Thứ tự code:* Duy trì multiset (hoặc 2 Monotonic Deque) bên trong cửa sổ [L, R].
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Tìm đoạn con tổng <= S dài nhất, đếm cặp tổng bằng/nhỏ hơn K trên mảng đã sắp xếp.
  - *HSG THPT:* Cửa sổ trượt chứa tối đa K giá trị phân biệt, đếm số đoạn con đẹp bằng atMost(K) - atMost(K-1).
  - *ĐTQG/VOI:* Hai con trỏ kết hợp cấu trúc dữ liệu (Multiset/Deque/GCD stack) để duy trì điều kiện trên cửa sổ.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Áp dụng hai con trỏ khi mảng có phần tử ÂM làm mất tính đơn điệu của tổng đoạn.
  - Đếm cặp có giá trị bằng nhau (a[L] == a[R]) bị bỏ sót tổ hợp C(cnt, 2) khi dùng 2 con trỏ ngược chiều.
  - Cập nhật đáp án ở sai vị trí (trước khi thu hẹp L xong) dẫn đến ghi nhận đoạn không hợp lệ.
- **Quy trình luyện sâu:**
  1. Kiểm tra tính đơn điệu trước tiên: mở rộng R làm điều kiện 'khó' hay 'dễ' hơn? Nếu có số âm, dừng ngay và đổi hướng.
  2. Luyện công thức đếm đúng bằng K loại = atMost(K) - atMost(K - 1).
  3. Stress-test vòng lặp 2 con trỏ với 2 vòng for O(N^2) trên mảng có nhiều số 0 và phần tử trùng.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_angiang2026_b4` — **HSG9 An Giang 2026 - Bài 4: Độ dài đoạn** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh An Giang 2026*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức THCS/TS10 (quad <=5000). | Trích dẫn: *"<ul <li Dòng 1: Độ dài đoạn con giảm dài nhất mà có tổng nhỏ nhất.</li <li Dòng 2: Tổng nhỏ nhất của đoạn con giảm dài nhất.</li <li Dòng 3: Đoạn con dài nhất theo yêu cầu trên, mỗi số cách nhau một…"*
  - `hsg9_laocai2026_b4` — **HSG9 Lào Cai 2026 - Bài 4** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Lào Cai 2026*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"<p Trường THCS <code class="language-math math-inline" A</code chuẩn bị kỷ niệm 50 năm thành lập trường."*
  - `hsg12_phutho2026_b3` — **HSG12 Phú Thọ 2026 - Bài 3: Xâu con dài nhất** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Phú Thọ 2026*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức HSG THPT (small <=200). | Trích dẫn: *"Hãy tính độ dài xâu con dài nhất mà xuất hiện ít nhất hai lần trong S."*
  - `hsg12_camau2026_b1` — **HSG12 Cà Mau 2026 - Bài 1: Dãy số** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Cà Mau 2026*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"<ul <li <code class="language-math math-inline" S</code là số cặp chỉ số (<code class="language-math math-inline" i</code , <code class="language-math math-inline" j</code ) với <code…"*
  - `dtqg_tayninh2026_bai4` — **ĐTQG Tây Ninh 2026 - Bài 4: Kết nối khác nhóm** (*Kỳ thi chọn ĐTQG Tây Ninh năm 2026 Ngày 2*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Hãy đếm số cặp chỉ số $(i,j)$, $i<j$, sao cho hai thiết bị thuộc hai khu khác nhau và ước chung lớn nhất của $a[i]$ và $a[j]$ bằng $1$."*
  - `dtqg_angiang2025_bai3` — **ĐTQG An Giang 2025 - Bài 3** (*Kỳ thi chọn ĐTQG An Giang năm 2025 Ngày 2*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Hãy đếm số cặp (i, j) thỏa mãn:"*
  - `dtqg_vinhlong2025_b3` — **ĐTQG Vĩnh Long 2025 - Bài 3: Ghép đôi** (*Kỳ thi chọn ĐTQG Vĩnh Long năm 2025 Buổi chiều*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Phương án ghép đôi là 1-3, 2-3 (tổng mã số của các cặp đôi một chênh lệch không quá 1)"*
  - `hsg9_quangninh2026_b4` — **HSG9 Quảng Ninh 2026 - Bài 4: Số cặp** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Quảng Ninh 2026*): Rèn nhận diện hai con trỏ & cửa sổ trượt ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Yêu cầu: Hãy đếm số cặp chỉ số (i,j) (1 \le i \le j \le n) mà số lớn nhất của các số a i,a {i+1},\ldots,a j bằng số nhỏ nhất của các số b i,b {i+1},\ldots,b j."*

### Đồ thị: Sắp xếp Topo & QHĐ trên DAG (`graph_topo_dag`)

- **Tần suất:** 12 bài (1.2% kho đề; Primary: 5 | THCS/TS10: 1 | HSG THPT: 0 | ĐTQG/VOI: 11)
- **Bài học liên kết:** Bài 3-5
- **Từ khóa thật:** đồ thị có hướng không chu trình (DAG) / tiên quyết (12)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (10 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (4 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (2 bài); Truy vấn đoạn / điểm (Online / Offline) (2 bài); Chia nhóm / Phân hoạch / Xếp lịch (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Dijkstra (graph_shortest_path):* Đồ thị có hướng KHÔNG chu trình (DAG), có thể tính cả đường đi DÀI NHẤT và ĐẾM SỐ ĐƯỜNG ĐI trong O(V + E).
  - *vs Tarjan SCC (graph_tarjan_scc):* Nếu đồ thị có hướng có thể chứa chu trình, phải nén SCC trước khi chạy Topo/DP trên DAG nén.
- **Điều kiện tiên quyết (Preconditions):**
  - Đồ thị có hướng không chứa chu trình (nếu Kahn duyệt được < N đỉnh thì chắc chắn có chu trình).
  - Khi hỏi thứ tự Topo nhỏ nhất theo từ điển, thay queue bằng Min-Heap priority_queue.
- **Bẫy từ khóa giả (False Triggers):**
  - *đồ thị vô hướng cần xếp thứ tự đỉnh:* Khái niệm thứ tự Topo chỉ tồn tại trên đồ thị CÓ HƯỚNG không chu trình (DAG). → **Hướng thật:** Kiểm tra DFS/BFS hoặc cây.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Môn học A phải học xong trước môn B, tìm lịch học hợp lệ* → Cạnh có hướng A -> B, chạy Kahn Topo Sort.
  - *Trò chơi qua các màn 1 chiều có điểm thưởng, tìm tổng điểm lớn nhất* → DP đường đi dài nhất trên DAG theo thứ tự Topo.
  - *Tìm bộ từ điển thứ tự chữ cái ngoài hành tinh từ danh sách từ đã sắp xếp* → So sánh 2 từ liền kề tạo cạnh có hướng giữa ký tự khác đầu tiên -> Topo Sort.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`V <= 10`, `O(V! * E)`): Thử mọi hoán vị đỉnh kiểm tra thỏa mọi cạnh u trước v.
  - **Sub 2 (Medium)** (`V, E <= 2*10^5 (chỉ xếp thứ tự)`, `O(V + E)`): Kahn Topo Sort bằng queue + indeg[].
  - **Sub 3 (Full)** (`V, E <= 2*10^5 (tối ưu/đếm trên DAG)`, `O(V + E) / O((V+E) log V)`): Kahn + DP đẩy trạng thái từ u sang v (hoặc Min-Heap cho thứ tự từ điển).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Đồ thị: Khớp, Cầu & Thành phần liên thông mạnh (Tarjan SCC)** (0 bài thực tế): Đồ thị có hướng ban đầu có chu trình nhưng cần DP tổng hợp. | *Thứ tự code:* Nén SCC bằng Tarjan -> tạo DAG nén -> chạy Topo + DP.
  - **+ Quy hoạch động cơ bản (1D & Trạng thái tuyến tính)** (1 bài thực tế): Đếm số đường đi hoặc đường đi dài nhất trên DAG. | *Thứ tự code:* Duyệt đỉnh theo mảng topo[] đã sinh để chuyển trạng thái DP.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Xếp thứ tự công việc tiên quyết cơ bản.
  - *HSG THPT:* Tìm đường đi dài nhất / đếm số đường đi trên DAG, thứ tự Topo nhỏ nhất theo từ điển bằng Min-Heap.
  - *ĐTQG/VOI:* Nén SCC thành DAG rồi chạy DP trên DAG; phát hiện chu trình bằng Kahn (countVisited < N).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Quên kiểm tra countVisited < N trong thuật toán Kahn để phát hiện đồ thị có chu trình (vô nghiệm).
  - Khởi tạo sai dp[u] = 0 cho mọi đỉnh trong bài đường đi dài nhất từ nguồn S cố định (phải khởi tạo -INF, chỉ dp[S] = 0).
  - Dùng queue thường thay vì priority_queue (Min-Heap) khi đề yêu cầu thứ tự từ điển nhỏ nhất.
- **Quy trình luyện sâu:**
  1. Ưu tiên dùng thuật toán Kahn (indeg[] + queue) vì không sợ tràn stack và phát hiện chu trình tức thì.
  2. Thực hành kết hợp Kahn + DP tính đồng thời: số đường đi, đường ngắn nhất, đường dài nhất từ 1 đến N.
  3. Kiểm tra đồ thị có nhiều cạnh song song giữa cùng cặp (u, v) xem có ảnh hưởng indeg[] không.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_ptnk2026_bai2` — **TS10 PTNK 2026 - Bài 2: SENSOR** (*Tuyển sinh 10 chuyên Tin Phổ thông Năng khiếu 2026*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Nhiệt độ có xu hướng phụ thuộc vào vị trí trên đường ống, theo đó người ta tính toán được nhiệt độ trung bình về mặt lý thuyết của đoạn [l; r] (1 \le l \le r \le n) là l + r."*
  - `dtqg_bacninh2026_bai1` — **ĐTQG Bắc Ninh 2026 - Bài 1: Xử lí công việc** (*Kỳ thi chọn ĐTQG Bắc Ninh năm 2026 Ngày 2*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Chi phí thuê một máy chủ cấu hình $(x, y)$ để xử lý một lô là $x+y$ không phụ thuộc vào số lượng tác vụ trong lô."*
  - `dtqg_hatinh2026_bai5` — **ĐTQG Hà Tĩnh 2026 - Bài 5: Kết bạn** (*Kỳ thi chọn ĐTQG Hà Tĩnh năm 2026 Ngày 2*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Ta giả sử rằng sự kiện giao lưu xã hội hoàn thành trước khi sự kiện theo dõi của ngày tiếp theo diễn ra."*
  - `dtqg_tuyenquang2025_b6` — **ĐTQG Tuyên Quang 2025 - Bài 6: Khám phá vũ trụ** (*Kỳ thi chọn ĐTQG Tuyên Quang năm 2025 Ngày 2*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cụ thể, với mỗi hành tinh thứ i có tham số p {i} (0 \le p {i} < i), nếu p {i} = 0 thì có thể khám phá hành tinh i bất kỳ lúc nào mà không phụ thuộc vào hành tinh khác, ngược lại nếu p {i} ≠ 0 thì…"*
  - `voi2014_b3` — **VOI 14 Bài 3: Mạng truyền thông** (*Kỳ thi Học sinh giỏi Quốc gia 2014 Ngày 2*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Do chi phí thuê bao phụ thuộc vào số lượng kênh truyền tin phải thuê, nên sau khi hỏi ý kiến các chuyên gia, ngân hàng được biết là để đảm bảo tính thông suốt của mạng, tối thiểu phải thuê $n-1$…"*
  - `dtqg_haiphong2026_bai3` — **ĐTQG Hải Phòng 2026 - Bài 3: PATH – Đường đi giao nhau trên cây** (*Kỳ thi chọn ĐTQG Hải Phòng năm 2026 Ngày 2*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cây là một đồ thị vô hướng liên thông không có chu trình."*
  - `dtqg_laocai2026_bai6` — **ĐTQG Lào Cai 2026 - Bài 6: Du lịch** (*Kỳ thi chọn ĐTQG Lào Cai năm 2026 Ngày 2*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"- Loại $2$: 2 u v – cho biết số điểm tham quan nhiều nhất mà đoàn du khách sẽ dừng lại khi đi từ $u$ đến $v$ theo quy tắc ở trên."*
  - `dtqg_ninhbinh2025_bai5` — **Chọn ĐTQG Ninh Bình 2025 - Bài 5: GÁN TRỌNG SỐ** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2025 Ngày 2*): Rèn nhận diện đồ thị: sắp xếp topo & qhđ trên dag ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Mô tả Bạn được cho một cây (đồ thị vô hướng liên thông không có chu trình) gồm n đỉnh đánh số 1, 2, \ldots, n và một dãy số nguyên dương a 1, a 2, \ldots, a n."*

### Quy hoạch động LIS, LCS & DP trên xâu (`dp_lis_lcs_str`)

- **Tần suất:** 10 bài (1% kho đề; Primary: 10 | THCS/TS10: 2 | HSG THPT: 2 | ĐTQG/VOI: 6)
- **Bài học liên kết:** Bài 3-3
- **Từ khóa thật:** dãy con tăng dài nhất (LIS) (5) · xâu con chung / dãy con chung dài nhất (LCS) (3) · biến đổi xâu (Edit Distance / chèn, xóa, thay ký tự) (1) · dãy con (không nhất thiết liên tiếp) (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (9 bài); Độ dài xâu con / dãy con dài nhất (4 bài); Thứ tự từ điển nhỏ nhất / lớn nhất (1 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Hai con trỏ (two_pointers):* Dãy con KHÔNG NHẤT THIẾT liên tiếp (subsequence), không thể dùng cửa sổ trượt.
  - *vs Xâu nâng cao (string_adv):* Tối ưu độ dài dãy con chung / biến đổi chèn-xóa-thay thay vì khớp xâu con liên tiếp.
- **Điều kiện tiên quyết (Preconditions):**
  - Dãy con / xâu con không nhất thiết gồm các phần tử đứng liền kề nhau.
  - Trong LIS O(N log N), phân biệt chặt tăng ngặt (lower_bound) vs không giảm (upper_bound).
- **Bẫy từ khóa giả (False Triggers):**
  - *đoạn con tăng liên tiếp dài nhất:* Từ "liên tiếp" nghĩa là subarray -> chỉ cần 1 vòng for O(N), không cần LIS. → **Hướng thật:** Quét tuyến tính O(N) đếm chuỗi tăng liên tiếp.
  - *xâu con chung LIÊN TIẾP dài nhất:* Substring liên tiếp khác với Subsequence không liên tiếp (LCS). → **Hướng thật:** Double Rolling Hash + Binary Search O(N log N) hoặc Suffix Array.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Xóa ít phần tử nhất để dãy còn lại tăng dần* → Đáp án = N - LIS(a).
  - *Thêm ít ký tự nhất để biến xâu S thành xâu đối xứng* → Đáp án = |S| - LCS(S, reverse(S)).
  - *Nối dây giữa 2 hàng cột số không cắt nhau nhiều nhất* → Bài toán LIS kinh điển sau khi sắp xếp theo hàng trên.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 20`, `O(2^N)`): Sinh mọi tập con kiểm tra tăng dần / con chung.
  - **Sub 2 (Medium)** (`N <= 3000`, `O(N^2)`): DP chuẩn O(N^2) hoặc bảng LCS O(N * M).
  - **Sub 3 (Full)** (`N <= 2*10^5`, `O(N log N)`): LIS O(N log N) với mảng tail[] + truy vết (hoặc quy LCS hoán vị về LIS).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound)** (1 bài thực tế): Tối ưu LIS từ O(N^2) xuống O(N log N). | *Thứ tự code:* Duy trì mảng tail[] tăng dần và cập nhật vị trí bằng lower_bound/upper_bound.
  - **+ CTDL: Fenwick Tree (BIT) & Rời rạc hóa** (0 bài thực tế): Đếm số lượng LIS hoặc tìm LIS có tổng trọng số lớn nhất. | *Thứ tự code:* Nén tọa độ a[i] -> dùng BIT lưu cặp (maxLen, ways) tiền tố.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* LIS O(N^2) và LCS O(N*M) cơ bản kèm truy vết.
  - *HSG THPT:* LIS O(N log N) + truy vết, đếm số lượng LIS bằng BIT/SegTree, xóa ít ký tự nhất để đối xứng (N - LCS(S, rev(S))).
  - *ĐTQG/VOI:* Quy LCS hoán vị về LIS, LIS trên cây, hoặc biến thể Edit Distance có trọng số.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Nhầm giữa lower_bound (tăng ngặt a[i] < a[j]) và upper_bound (không giảm a[i] <= a[j]) trong LIS O(N log N).
  - In trực tiếp mảng tail[] làm nghiệm LIS (SAI: tail[] chỉ lưu phần tử kết thúc nhỏ nhất, cần mảng pos[] và parent[] để truy vết).
  - Tràn bộ nhớ với bảng int dp[5005][5005] (~100 MB) khi đề giới hạn 64 MB.
- **Quy trình luyện sâu:**
  1. Phân biệt rạch ròi 2 khái niệm: đoạn con liên tiếp (subarray/substring) vs dãy con (subsequence).
  2. Code thành thạo truy vết LIS O(N log N) bằng mảng tailIdx[] và prevIdx[].
  3. Ghi nhớ công thức đối xứng: số ký tự cần xóa (hoặc thêm) tối thiểu = |S| - LCS(S, reverse(S)).
- **Đề thật CPPro tiêu biểu:**
  - `ts10_26_db_bai3` — **TS10 Điện Biên 2026 - Bài 3: Dãy con tăng dài nhất** (*Tuyển sinh vào 10 Tỉnh Điện Biên - năm 2026*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Dãy con tăng dài nhất của dãy a 1, a 2, \dots, a n là dãy 1 \le p 1 < p 2 < \dots < p k \le n (trong đó k là số nguyên lớn nhất) sao cho a {p 1} < a {p 2} < \dots < a {p k}."*
  - `ts10_quangninh2025_bai4` — **TS10 Quảng Ninh 2025 – Bài 4: Dãy con chung** (*Tuyển Sinh vào 10 Tỉnh Quảng Ninh - Năm 2025*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"Dãy C được gọi là dãy con chung của A và B nếu C vừa là dãy con của A, vừa là dãy con của B."*
  - `hsg12_bacninh2026_b4` — **HSG12 Bắc Ninh 2026 - Bài 4: Dãy con tăng** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Bắc Ninh 2026*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"<p Tom rất yêu thích việc liệt kê các dãy con (đặc biệt là các dãy con tăng) của một dãy số nguyên."*
  - `hsg12_laocai2026_b3` — **HSG12 Lào Cai 2026 - Bài 3: Chọn số** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Lào Cai 2026*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"Biết rằng, dãy con tăng độ dài <code class="language-math math-inline" L</code là dãy được định nghĩa:</p"*
  - `dtqg_tuyenquang2025_b2` — **ĐTQG Tuyên Quang 2025 - Bài 2: Dãy con** (*Kỳ thi chọn ĐTQG Tuyên Quang năm 2025 Ngày 2*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Quang dùng bút xóa đi một số các phần tử của dãy a (cũng có thể không cần phải xóa phần tử nào) sao cho các phần tử còn lại chỉ được viết bằng một màu mực tạo thành một dãy con tăng dần dài nhất."*
  - `voi2007_b1` — **VOI 07 Bài 1: Dãy con không giảm dài nhất** (*Kỳ thi Học sinh giỏi Quốc gia 2007*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"với $1 \le i \le j \le n$ được gọi là dãy con không giảm của dãy số đã cho và khi đó số $j-i+1$ được gọi là độ dài của dãy con này."*
  - `voi2010_b1` — **VOI 10 Bài 1: Dãy con chung không liền kề dài nhất** (*Kỳ thi Học sinh giỏi Quốc gia 2010*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Dãy $C$ được gọi là dãy con chung không liền kề của hai dãy $A$ và $B$ nếu như nó vừa là dãy con không liền kề của $A$, vừa là dãy con không liền kề của $B$."*
  - `voi2014_b2` — **VOI 14 Bài 2: Dãy con chung bội hai dài nhất** (*Kỳ thi Học sinh giỏi Quốc gia 2014 Ngày 2*): Rèn nhận diện quy hoạch động lis, lcs & dp trên xâu ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Dãy $C=c 1,c 2,\ldots,c k$ được gọi là dãy con chung bội hai của dãy $A$ và $B$ nếu $C$ vừa là dãy con của dãy $A$, vừa là dãy con của dãy $B$ và thỏa mãn điều kiện $2\times c i\le c {i+1}$…"*

### Quy hoạch động Trạng thái (Bitmask DP) (`dp_bitmask`)

- **Tần suất:** 10 bài (1% kho đề; Primary: 9 | THCS/TS10: 3 | HSG THPT: 1 | ĐTQG/VOI: 6)
- **Bài học liên kết:** Bài 4-4
- **Từ khóa thật:** hành trình qua tất cả đỉnh (TSP / Hamilton) (6) · ghép cặp / phân công N <= 20 (4)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (6 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (3 bài); Trò chơi 2 người chơi tối ưu (2 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (2 bài); Truy vấn đoạn / điểm (Online / Offline) (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Quay lui (backtracking_mitm):* Các tập con giống nhau lặp lại rất nhiều lần (ví dụ TSP đi qua tập S kết thúc tại u) nên DP giảm từ O(N!) xuống O(2^N * N^2).
  - *vs DP thường (dp_basic):* Giới hạn đặc trưng N <= 20 kết hợp yêu cầu chọn/ghép từng phần tử đúng một lần.
- **Điều kiện tiên quyết (Preconditions):**
  - Chiều tập hợp N <= 20 (hoặc N <= 15 cho duyệt tập con O(3^N)).
  - Thứ tự phần tử trong tập đã chọn không quan trọng (trừ phần tử kết thúc cuối cùng u).
- **Bẫy từ khóa giả (False Triggers):**
  - *tập hợp N <= 100 phần tử cần chọn không trùng:* 2^100 bất khả thi, không phải Bitmask DP. → **Hướng thật:** Kiểm tra xem có phải Cặp ghép hai phía (Flow) hay DP đa thức không.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Shipper đi qua toàn bộ N <= 18 địa điểm đúng 1 lần với quãng đường ngắn nhất* → TSP Bitmask DP dp[mask][u] trong O(2^N * N^2).
  - *Phân công N người làm N việc (mỗi người 1 việc) đạt tổng hiệu suất cao nhất* → dp[mask] với người đang xét i = __builtin_popcount(mask) trong O(2^N * N).
  - *Lát gạch domino 1x2 phủ kín bảng 4 x N* → Broken Profile DP chuyển theo mặt nạ bit cột kề nhau.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 10`, `O(N!)`): Quay lui / next_permutation thử mọi hoán vị.
  - **Sub 2 (Medium)** (`N <= 15`, `O(2^N * N^2) / O(3^N)`): Bitmask DP đơn giản (kể cả duyệt submask O(3^N)).
  - **Sub 3 (Full)** (`N <= 20`, `O(2^N * N)`): Bitmask DP tối ưu chiều mask ở ngoài + tiền xử lý chuyển trạng thái.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford)** (3 bài thực tế): Đồ thị lớn nhưng chỉ có K <= 18 điểm quan trọng cần đi qua hết. | *Thứ tự code:* Chạy K lần Dijkstra tính ma trận khoảng cách K x K -> chạy TSP Bitmask DP.
  - **+ QHĐ Lưới 2D, QHĐ Đoạn (Interval DP) & Nhân ma trận** (0 bài thực tế): Lát gạch bảng K x N với K <= 8 nhưng N <= 10^18. | *Thứ tự code:* Xây ma trận chuyển mặt nạ bit 2^K x 2^K -> Nhân ma trận O(8^K log N).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Hiếm gặp; thường chỉ dùng duyệt bitmask O(2^N) thuần không DP.
  - *HSG THPT:* Người du lịch (TSP), phân công N người cho N việc, ghép cặp tối ưu với N <= 18.
  - *ĐTQG/VOI:* Bitmask DP kết hợp duyệt tập con O(3^N), SOS DP (Sum over Subsets O(N * 2^N)), Broken Profile DP.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Đảo thứ tự chiều mảng dp[u][mask] thay vì dp[mask][u] làm mất cache locality và chạy chậm hơn đáng kể.
  - Quên bỏ qua trạng thái không đạt được (if (dp[mask][u] == INF) continue) gây tràn số khi cộng thêm cạnh.
  - Dùng 1 << n khi n = 20 trong mảng kích thước nhỏ hơn (1 << 20) gây RTE.
- **Quy trình luyện sâu:**
  1. Thuộc lòng 4 phép bit: kiểm tra (mask >> i) & 1, bật mask | (1 << i), tắt mask & ~(1 << i), đếm __builtin_popcount(mask).
  2. Luôn ước lượng RAM trước khi khai báo dp[1 << N][N] (đặc biệt khi dùng long long 8 byte).
  3. Kiểm tra bài TSP cả 2 biến thể: đường đi Hamilton mở và chu trình Hamilton khép kín.
- **Đề thật CPPro tiêu biểu:**
  - `ts10_quangbinh2025_bai3` — **TS10 Quảng Bình 2025 - Bài 3: Đoạn đường đẹp nhất** (*Tuyển Sinh vào 10 Tỉnh Quảng Bình - Năm 2025*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức THCS/TS10 (nlogn <=2e5). | Trích dẫn: *"<p Với tham vọng đưa con người du lịch ngoài vũ trụ, các công ty du lịch đã cùng nhau lập dự án đưa con người đến tham quan một hành tinh ngoài Trái Đất."*
  - `hsg9_hungyen2027_b1` — **HSG9 Hưng Yên 2027 - Bài 1: Lát gạch** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Hưng Yên 2027*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức THCS/TS10 (unknown). | Trích dẫn: *"Các ô ở hàng đầu, hàng cuối, cột đầu, cột cuối được lát gạch đỏ; các ô còn lại lát gạch xanh."*
  - `hsg12_thainguyen2026_b2` — **HSG12 Thái Nguyên 2026 - Bài 2: Phân công công việc** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thái Nguyên 2026*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức HSG THPT (small <=200). | Trích dẫn: *"Yêu cầu: Hãy phân công n công việc cho n công nhân sao cho tổng chi phí phải trả là nhỏ nhất."*
  - `dtqg_hue2026_b4` — **Chọn ĐTQG Huế 2026 - Bài 4: FULLPATH – Hành trình đầy đủ** (*Kỳ thi chọn ĐTQG Huế năm 2026*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"- Có 20% số điểm thỏa mãn: tồn tại một đường đi đi qua tất cả các gian hàng."*
  - `dtqg_khanhhoa2025_bai5` — **ĐTQG Khánh Hoà 2025 - Bài 5: SƠ TÁN** (*Kỳ thi chọn ĐTQG Khánh Hoà năm 2025 Ngày 2*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Một lộ trình tối ưu là một đường đi đơn từ $1$ tới $n$ (không nhất thiết phải đi qua tất cả các đỉnh) thỏa mãn các điều kiện sau:"*
  - `dtqg_laocai2026_bai2` — **ĐTQG Lào Cai 2026 - Bài 2: Du lịch** (*Kỳ thi chọn ĐTQG Lào Cai năm 2026 Ngày 2*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Son muốn hành trình của mình thăm các thành phố theo đúng thứ tự $1,2,\ldots,n$, mỗi thành phố đúng một lần, các thành phố $1$ và thành phố $n$ phải được thăm bình thường, điểm chất lượng của thành…"*
  - `voi2012_b2` — **VOI 12 Bài 2: Hành trình du lịch** (*Kỳ thi Học sinh giỏi Quốc gia 2012 Ngày 2*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Công ty du lịch tư nhân Travel chuyên tổ chức các tour du lịch nội địa."*
  - `dtqg_nghean2026_bai6` — **ĐTQG Nghệ An 2026 - Bài 6: Taxi Ở Lâm Đồng** (*Kỳ thi chọn ĐTQG Nghệ An năm 2026 Ngày 2*): Rèn nhận diện quy hoạch động trạng thái (bitmask dp) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Một chuyến taxi luôn đi theo đường đi ngắn nhất giữa hai thành phố đầu mút của nó; trên cây, đường đi này là duy nhất."*

### CTDL: Fenwick Tree (BIT) & Rời rạc hóa (`ds_bit_compress`)

- **Tần suất:** 6 bài (0.6% kho đề; Primary: 2 | THCS/TS10: 0 | HSG THPT: 0 | ĐTQG/VOI: 6)
- **Bài học liên kết:** Bài 2-10, Bài 3-11
- **Từ khóa thật:** đếm phần tử nhỏ hơn / lớn hơn đứng trước (6)
- **Dạng câu hỏi thường gặp:** Tính tổng / tích / số cách chia dư Modulo (4 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (3 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (2 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (2 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Segment Tree (ds_segtree_sparse):* Phép toán có tính nghịch đảo (tổng, đếm, XOR) hoặc chỉ hỏi tiền tố [1..x]; BIT gọn và nhanh hơn hẳn.
  - *vs Sắp xếp thường (greedy_sort_interval):* Cần đếm số cặp thỏa đồng thời điều kiện chỉ số (i < j) và điều kiện giá trị (a[i] > a[j]).
- **Điều kiện tiên quyết (Preconditions):**
  - Chỉ số truyền vào BIT BẮT BUỘC >= 1 (1-based; idx = 0 gây lặp vô hạn).
  - Giá trị lớn tới 10^9 phải được rời rạc hóa về [1..N] trước khi dùng làm chỉ số BIT.
- **Bẫy từ khóa giả (False Triggers):**
  - *truy vấn min/max trên đoạn [L, R] tùy ý có cập nhật:* BIT chỉ hỗ trợ min/max TIỀN TỐ [1..x], không hỏi được min/max đoạn [L, R] bất kỳ. → **Hướng thật:** Dùng Segment Tree (ds_segtree_sparse).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Đếm số lần hai xe vượt nhau / số cặp nghịch thế khi đổi chỗ kề nhau* → Đếm cặp nghịch thế (i < j, a[i] > a[j]) bằng Nén tọa độ + BIT O(N log N).
  - *Đếm số bộ ba giảm dần a[i] > a[j] > a[k] với i < j < k* → Cố định j, dùng 2 cây BIT đếm leftGreater[j] và rightLess[j] rồi nhân lại.
  - *Tìm phần tử nhỏ thứ K động sau các lệnh thêm/xóa số* → Binary Lifting nhảy lũy thừa 2 trực tiếp trên cây BIT O(log N).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 2000`, `O(N^2)`): Hai vòng lặp đếm trực tiếp số cặp nghịch thế.
  - **Sub 2 (Medium)** (`N <= 10^5, 1 <= a_i <= 10^5`, `O(N log N)`): BIT trực tiếp không cần nén tọa độ.
  - **Sub 3 (Full)** (`N <= 2*10^5, |a_i| <= 10^9`, `O(N log N)`): Nén tọa độ (sort + unique + lower_bound + 1) + BIT.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD** (0 bài thực tế): Cập nhật điểm và hỏi tổng cây con trên cây. | *Thứ tự code:* Euler Tour tạo tin[u], tout[u] -> dùng BIT cập nhật tin[u] và query(tout[u]) - query(tin[u]-1).
  - **+ Quy hoạch động LIS, LCS & DP trên xâu** (0 bài thực tế): Tính tổng/số lượng dãy con tăng dài nhất. | *Thứ tự code:* Nén tọa độ a[i] -> dùng BIT lưu prefix max (len, count).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Đếm nghịch thế (có thể làm bằng Merge Sort hoặc BIT).
  - *HSG THPT:* Rời rạc hóa + BIT đếm bộ ba tăng/giảm, đếm phần tử nhỏ hơn đứng trước, cập nhật đoạn + hỏi đoạn bằng 2 BIT.
  - *ĐTQG/VOI:* BIT 2D, tìm phần tử thứ K trên BIT bằng Binary Lifting O(log N) (nhanh hơn chặt nhị phân O(log^2 N)).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Truyền chỉ số idx = 0 vào hàm update(idx, val) gây vòng lặp vô hạn vì 0 + (0 & -0) == 0.
  - Quên cộng 1 sau khi rời rạc hóa (lower_bound trả về 0-based) khiến idx = 0 rơi vào bẫy lặp vô hạn.
  - Dùng int cho tổng nghịch thế khi N = 10^5 (tối đa N*(N-1)/2 = 5*10^9 > 2*10^9).
- **Quy trình luyện sâu:**
  1. Thuộc lòng 2 vòng lặp BIT 1-based: for (; i <= n; i += i & -i) và for (; i > 0; i -= i & -i).
  2. Kết hợp thành thạo bộ đôi Rời rạc hóa + BIT cho bài đếm nghịch thế và đếm LIS.
  3. Luyện kỹ thuật tìm phần tử thứ K trên BIT bằng bước nhảy lũy thừa 2 (Binary Lifting).
- **Đề thật CPPro tiêu biểu:**
  - `dtqg_phutho2025_b3` — **ĐTQG Phú Thọ 2025 - Bài 3: Truy vấn OR** (*Kỳ thi chọn ĐTQG Phú Thọ năm 2025 Ngày 2*): Rèn nhận diện ctdl: fenwick tree (bit) & rời rạc hóa ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Tuệ Minh có một mảng a {1}, a {2}, \ldots , a {n} gồm n số nguyên và hai số nguyên không âm x, y."*
  - `dtqg_phutho2025_b5` — **ĐTQG Phú Thọ 2025 - Bài 5: Vẻ đẹp đất nước** (*Kỳ thi chọn ĐTQG Phú Thọ năm 2025 Ngày 2*): Rèn nhận diện ctdl: fenwick tree (bit) & rời rạc hóa ở mức ĐTQG/VOI (small <=200). | Trích dẫn: *"Phép XOR theo từng bit (hay phép cộng từng bit modulo 2) là một phép toán nhị phân, kết quả của phép toán tương đương phép XOR logic cho từng cặp bit đứng ở cùng vị trí trong biểu diễn nhị phân của…"*
  - `voi2021_b3` — **VOI 21 Bài 3: Phép toán OR** (*Kỳ thi Học sinh giỏi Quốc gia 2021 Ngày 2*): Rèn nhận diện ctdl: fenwick tree (bit) & rời rạc hóa ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Nội dung chính trong tiết Tin học trên lớp của Nam ngày hôm nay là về phép toán OR."*
  - `voi2025_b3` — **VOI 25 Bài 3: Số nguyên dương** (*Kỳ thi Học sinh giỏi Quốc gia 2025 Ngày 2*): Rèn nhận diện ctdl: fenwick tree (bit) & rời rạc hóa ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Hãy tính tổng lũy thừa $k$ của trọng số của tất cả các số nguyên dương nằm trong phạm vi $[L,H]$, nghĩa là tính $\displaystyle\sum {X=L}^{H}(W(X))^k$."*
  - `dtqg_gialai2026_bai6` — **ĐTQG Gia Lai 2026 - Bài 6: TỔNG XOR** (*Kỳ thi chọn ĐTQG Gia Lai năm 2026 Ngày 2*): Rèn nhận diện ctdl: fenwick tree (bit) & rời rạc hóa ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho dãy $n$ số nguyên $a 1,a 2,\ldots,a n$."*
  - `dtqg_vinhlong2026_bai4` — **ĐTQG Vĩnh Long 2026 - Bài 4: Mã hóa không gian - DZERO27** (*Kỳ thi chọn ĐTQG Vĩnh Long năm 2026 Ngày 2*): Rèn nhận diện ctdl: fenwick tree (bit) & rời rạc hóa ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Tuy nhiên, do ảnh hưởng của nhiễu bức xạ không gian, các bit dữ liệu tương ứng với các chữ số $0$ liên tiếp tính từ cuối của giá trị $N!$ bị suy hao tần số và biến dạng hoàn toàn."*

### Xâu nâng cao: Rolling Hash, KMP, Z-Function & Palindrome (`string_adv`)

- **Tần suất:** 5 bài (0.5% kho đề; Primary: 2 | THCS/TS10: 2 | HSG THPT: 1 | ĐTQG/VOI: 2)
- **Bài học liên kết:** Bài 3-9, Bài 4-8, Bài 4-9
- **Từ khóa thật:** xâu con đối xứng dài nhất / đếm xâu đối xứng (Manacher / Hash) (4) · khớp mẫu / số lần xâu P xuất hiện trong S (KMP / Z / Hash) (1)
- **Dạng câu hỏi thường gặp:** Đếm số cách / số cấu hình / số cặp / số đoạn (4 bài); Độ dài xâu con / dãy con dài nhất (4 bài); Truy vấn đoạn / điểm (Online / Offline) (3 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (2 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Xâu cơ bản (counting_basic_str):* Liên quan đến khớp mẫu P trong S, chu kỳ xâu, so sánh 2 xâu con liên tiếp hoặc xâu con đối xứng dài nhất với |S| >= 10^5.
  - *vs Trie (ds_trie_sqrt):* Thao tác trên 1–2 xâu dài thay vì tập hợp nhiều xâu hỏi tiền tố chung.
- **Điều kiện tiên quyết (Preconditions):**
  - Dùng Double Rolling Hash (2 modulo nguyên tố) để triệt tiêu nguy cơ đụng độ sinh nhật.
  - KMP/Z/Manacher hoạt động tuyến tính tuyệt đối O(|S|) không phụ thuộc xác suất.
- **Bẫy từ khóa giả (False Triggers):**
  - *kiểm tra toàn bộ xâu S có đối xứng không:* Chỉ cần 2 con trỏ l=0, r=n-1 trong 5 dòng, không cần Manacher hay Hash. → **Hướng thật:** Vòng lặp so sánh s[i] == s[n-1-i] O(N).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Tìm mẫu tín hiệu lặp lại ngắn nhất tạo thành toàn bộ băng truyền S* → Chu kỳ KMP: p = n - pi[n - 1] (kiểm tra n % p == 0 nếu lặp nguyên lần).
  - *Đếm số đoạn con đối xứng / tìm đoạn mã đối xứng dài nhất* → Manacher O(|S|) hoặc Double Hash xuôi-ngược + Binary Search O(N log N).
  - *So sánh nhanh hai đoạn văn bản [l1..r1] và [l2..r2] trong Q truy vấn* → Double Rolling Hash getHash(l, r) trong O(1).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`|S| <= 1000`, `O(|S|^2)`): Duyệt mọi tâm đối xứng hoặc substr() so khớp trực tiếp.
  - **Sub 2 (Medium)** (`|S| <= 2*10^5`, `O(|S| log |S|)`): Double Rolling Hash + Binary Search.
  - **Sub 3 (Full)** (`|S| <= 10^6`, `O(|S|) / O(|S| log |S|)`): KMP / Z-Function / Manacher / Suffix Array + Kasai LCP.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound)** (0 bài thực tế): Tìm độ dài LCP hoặc bán kính đối xứng lớn nhất. | *Thứ tự code:* Tiền xử lý DoubleHash -> chặt nhị phân độ dài với mỗi check O(1).
  - **+ CTDL: Trie, Chia căn (Sqrt Decomposition) & Thuật toán Mo** (0 bài thực tế): Quản lý đồng thời nhiều xâu và truy vấn hậu tố/tiền tố. | *Thứ tự code:* Đảo ngược xâu đưa vào Trie tĩnh hoặc kết hợp Hash.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Hiếm yêu cầu KMP/Hash; chủ yếu kiểm tra đối xứng cơ bản hoặc tìm xâu con độ dài nhỏ.
  - *HSG THPT:* Rolling Hash so sánh xâu con + chặt nhị phân độ dài LCP / Palindrome, KMP tìm chu kỳ và số lần khớp.
  - *ĐTQG/VOI:* Double Hash kết hợp chặt nhị phân, KMP Automaton kết hợp DP, Manacher và Suffix Array + LCP.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Dùng Rolling Hash 1 modulo 10^9+7 với base cố định (31/311) dễ bị đụng độ trên bộ test mạnh ĐTQG/VOI; luôn dùng 2 modulo.
  - Tính hash đoạn [l, r] quên cộng MOD trước khi chia dư dẫn đến giá trị âm.
  - Nhầm công thức chu kỳ xâu trong KMP: độ dài chu kỳ nhỏ nhất là p = n - pi[n-1] (n chia hết cho p nếu yêu cầu lặp nguyên lần).
- **Quy trình luyện sâu:**
  1. Code thuộc lòng 3 bộ khung: KMP pi[], Z-function z[], và Double Rolling Hash getHash(l, r).
  2. Luyện kỹ thuật tìm độ dài đối xứng lớn nhất tại tâm i bằng Hash + Chặt nhị phân O(N log N).
  3. Kiểm tra xâu toàn 1 ký tự 'aaaaa' và xâu tuần hoàn 'ababab' cho mọi bài KMP/Z.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_bacninh2026_b3` — **HSG9 Bắc Ninh 2026 - Bài 3: Đối xứng** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Bắc Ninh 2026*): Rèn nhận diện xâu nâng cao: rolling hash, kmp, z-function & palindrome ở mức THCS/TS10 (unknown). | Trích dẫn: *"Cho xâu ký tự S chỉ gồm các kí tự in hoa, in thường, chữ số."*
  - `ts10_ptnk2026_bai1` — **TS10 PTNK 2026 - Bài 1: STRING** (*Tuyển sinh 10 chuyên Tin Phổ thông Năng khiếu 2026*): Rèn nhận diện xâu nâng cao: rolling hash, kmp, z-function & palindrome ở mức THCS/TS10 (linear <=1e6+). | Trích dẫn: *"Gồm 1 dòng duy nhất chứa xâu ký tự S (1 \le |S| \le 10^6), chỉ gồm các chữ cái Latin in thường."*
  - `hsg12_gialai2026_b2` — **HSG12 Gia Lai 2026 - Bài 2: Xâu đối xứng** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Gia Lai 2026*): Rèn nhận diện xâu nâng cao: rolling hash, kmp, z-function & palindrome ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"<p Với xâu ban đầu <code class="language-math math-inline" S</code =“caaaba”:<br/ + Truy vấn 1 (<code class="language-math math-inline" L=1, R=1</code ): tìm được 1 xâu con đối xứng là <code…"*
  - `dtqg_danang2026_bai2` — **ĐTQG Đà Nẵng 2026 - Bài 2: Đếm hậu tố** (*Kỳ thi chọn ĐTQG Đà Nẵng năm 2026 Ngày 2*): Rèn nhận diện xâu nâng cao: rolling hash, kmp, z-function & palindrome ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho $n$ xâu $s 1,s 2,s 3,\ldots,s n$ khác rỗng."*
  - `dtqg_daklak2026_bai1` — **ĐTQG Đăk Lăk 2026 - Bài 1: Bảo mật** (*Kỳ thi chọn ĐTQG Đăk Lăk năm 2026 Ngày 2*): Rèn nhận diện xâu nâng cao: rolling hash, kmp, z-function & palindrome ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Yêu cầu: Cho $s$ là một xâu kí tự có độ dài $n$ đại diện cho nhật kí truyền thông tin được ghi lại và $q$ truy vấn."*

### CTDL: Ngăn xếp đơn điệu (Monotonic Stack) & Hàng đợi đơn điệu (Deque) (`ds_mono_stack_deque`)

- **Tần suất:** 4 bài (0.4% kho đề; Primary: 3 | THCS/TS10: 0 | HSG THPT: 2 | ĐTQG/VOI: 2)
- **Bài học liên kết:** Bài 3-1
- **Từ khóa thật:** ngăn xếp / dãy ngoặc đúng (3) · hình chữ nhật lớn nhất (Histogram) / phần tử gần nhất lớn hơn (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (2 bài); Kiểm tra tồn tại (YES/NO, Có/Không) (1 bài); Chia nhóm / Phân hoạch / Xếp lịch (1 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Segment Tree / Sparse Table (ds_segtree_sparse):* Truy vấn có độ dài cửa sổ cố định K trượt đều hoặc tìm phần tử lớn/nhỏ hơn gần nhất bên trái/phải; Deque/Stack chạy O(N) nhanh hơn O(N log N).
  - *vs Hai con trỏ (two_pointers):* Cần biết chính xác min/max hiện tại bên trong cửa sổ trượt hoặc biên trái/phải của từng phần tử.
- **Điều kiện tiên quyết (Preconditions):**
  - Mỗi phần tử chỉ bị loại vĩnh viễn khi có phần tử mới hơn VÀ tốt hơn nó xuất hiện.
  - Quy tắc chống đếm trùng: một bên so sánh ngặt (<), bên còn lại không ngặt (<=).
- **Bẫy từ khóa giả (False Triggers):**
  - *hỏi min/max trên Q đoạn [L_i, R_i] độ dài bất kỳ:* Cửa sổ không trượt đơn điệu cố định nên Deque không dùng được. → **Hướng thật:** Dùng Sparse Table O(1) hoặc Segment Tree.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Tòa nhà / cột phát sóng cao hơn che khuất tầm nhìn các cột thấp phía sau* → Monotonic Stack tìm phần tử lớn hơn gần nhất bên trái/phải.
  - *Tìm khu đất hình chữ nhật trống lớn nhất trong bản đồ có cây/vật cản* → Histogram 2D: cập nhật chiều cao h[j] theo hàng rồi chạy Monotonic Stack O(M).
  - *Theo dõi nhiệt độ cao nhất trong mỗi khung K giờ liên tiếp* → Monotonic Deque trượt cửa sổ độ dài K trong O(N).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 2000`, `O(N^2)`): Duyệt mọi đoạn con cập nhật min/max trực tiếp.
  - **Sub 2 (Medium)** (`N <= 10^5`, `O(N log N)`): Sparse Table / Segment Tree cho cửa sổ K.
  - **Sub 3 (Full)** (`N <= 10^6`, `O(N)`): Monotonic Stack / Monotonic Deque O(N) thuần.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Quy hoạch động cơ bản (1D & Trạng thái tuyến tính)** (1 bài thực tế): Tối ưu chuyển trạng thái DP trên cửa sổ [i - K, i - 1]. | *Thứ tự code:* Chèn dp[i] vào Monotonic Deque ngay sau khi tính xong.
  - **+ Mô phỏng & Cài đặt cẩn thận** (0 bài thực tế): Xử lý biểu đồ cột 2D trên lưới ký tự 0/1. | *Thứ tự code:* Tách hàm solveHistogram(h) chạy cho từng hàng của lưới.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Kiểm tra dãy ngoặc đúng, tìm phần tử gần nhất bên trái lớn hơn.
  - *HSG THPT:* Hình chữ nhật lớn nhất trong biểu đồ cột (Histogram) và ma trận nhị phân 0/1, min/max cửa sổ trượt độ dài K.
  - *ĐTQG/VOI:* Tính tổng (max - min) của mọi đoạn con O(N), tối ưu chuyển trạng thái QHĐ bằng Monotonic Deque.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Xử lý sai các phần tử BẰNG NHAU khi tính biên trái/phải (cần 1 bên dùng < và 1 bên dùng <= để không đếm trùng đoạn con).
  - Quên đẩy giá trị lính canh (sentinel) hoặc xử lý các phần tử còn sót lại trong stack sau khi kết thúc vòng lặp.
  - Loại phần tử quá hạn trong Deque bằng điều kiện < i - K thay vì <= i - K.
- **Quy trình luyện sâu:**
  1. Thuộc lòng 2 mẫu kinh điển: L[i]/R[i] (phần tử nhỏ hơn gần nhất) và Sliding Window Min/Max bằng deque lưu chỉ số.
  2. Ghi nhớ quy tắc chống đếm trùng: biên trái dùng strictly (<), biên phải dùng non-strictly (<=).
  3. Áp dụng bài tổng min/max mọi đoạn con để kiểm chứng ngay trên mảng có nhiều số trùng nhau.
- **Đề thật CPPro tiêu biểu:**
  - `hsg12_tphochiminh2026_b1` — **HSG12 Thành phố Hồ Chí Minh 2026 - Bài 1: Biên độ** (*Kỳ thi chọn Học sinh giỏi THPT Thành Phố Hồ Chí Minh 2026*): Rèn nhận diện ctdl: ngăn xếp đơn điệu (monotonic stack) & hàng đợi đơn điệu (deque) ở mức HSG THPT (linear <=1e6+). | Trích dẫn: *"Cho dãy số T n(x 1,x 2,x 3,....,x n) biết rằng biên độ nhiệt của T n sẽ bằng nhiệt độ lớn nhất trừ đi nhiệt độ nhỏ nhất, hay nói cách khác:"*
  - `hsg12_hanoi2027_b4` — **HSG12 Hà Nội 2027 - Bài 4: Xoá đoạn ngoặc** (*Kỳ thi chọn Học sinh giỏi THPT Thành Phố Hà Nội 2027 (Bảng A)*): Rèn nhận diện ctdl: ngăn xếp đơn điệu (monotonic stack) & hàng đợi đơn điệu (deque) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Định nghĩa chuỗi ngoặc đúng:"*
  - `dtqg_dongnai2026_bai5` — **ĐTQG Đồng Nai 2026 - Bài 5: Xâu ngoặc đúng** (*Kỳ thi chọn ĐTQG Đồng Nai năm 2026 Ngày 2*): Rèn nhận diện ctdl: ngăn xếp đơn điệu (monotonic stack) & hàng đợi đơn điệu (deque) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho số nguyên dương $n$ và xâu $S$ có $2n$ kí tự, được đánh số từ $1$ đến $2n$, mỗi kí tự là dấu ngoặc mở ( hoặc dấu ngoặc đóng ) ."*
  - `voi2016_b5` — **VOI 16 Bài 5: Tạo đề thi** (*Kỳ thi Học sinh giỏi Quốc gia 2016 Ngày 2*): Rèn nhận diện ctdl: ngăn xếp đơn điệu (monotonic stack) & hàng đợi đơn điệu (deque) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"Với cùng một biểu thức, có thể đặt thêm các cặp dấu ngoặc để chỉ ra trình tự thực hiện các phép toán và có thể dẫn đến các kết quả khác nhau."*

### CTDL: DSU (Disjoint Set Union / Gộp tập hợp) (`ds_dsu`)

- **Tần suất:** 4 bài (0.4% kho đề; Primary: 2 | THCS/TS10: 0 | HSG THPT: 1 | ĐTQG/VOI: 3)
- **Bài học liên kết:** Bài 3-7
- **Từ khóa thật:** xóa cạnh / thêm cạnh kiểm tra liên thông offline (2) · gộp hai nhóm / kiểm tra cùng nhóm (DSU) (2)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (3 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (3 bài); Truy vấn đoạn / điểm (Online / Offline) (2 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (2 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs DFS/BFS liên thông (graph_traversal):* Các cạnh được thêm dần (hoặc xóa dần xử lý ngược) và cần kiểm tra liên thông / kích thước nhóm tức thời.
  - *vs MST Kruskal (graph_mst):* Không chỉ xây 1 cây khung nhỏ nhất mà quản lý các tập rời nhau, tô màu đoạn hoặc quan hệ tương đương.
- **Điều kiện tiên quyết (Preconditions):**
  - Các cạnh chỉ được THÊM vào (nếu đề xóa cạnh offline -> đảo ngược thời gian biến thành thêm cạnh).
  - Khi dùng DSU Rollback, KHÔNG dùng nén đường đi (chỉ dùng Union by Size).
- **Bẫy từ khóa giả (False Triggers):**
  - *đồ thị có hướng, hỏi có đường từ u đến v không:* DSU chỉ biểu diễn quan hệ tương đương hai chiều (vô hướng). → **Hướng thật:** Dùng DFS/BFS hoặc Tarjan SCC.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Phá hủy lần lượt các cây cầu, hỏi sau mỗi lần phá có bao nhiêu cụm cô lập* → Offline Reverse Time: đọc hết truy vấn rồi thêm ngược từ cuối bằng DSU.
  - *Tô màu các đoạn [L, R] (chỉ tô ô chưa có màu), hỏi màu cuối cùng* → DSU nhảy qua ô đã tô: nextUnpainted[i] = find(i + 1).
  - *Các tuyên bố "A cùng phe B" hoặc "A khác phe B", kiểm tra mâu thuẫn* → Weighted DSU (lưu khoảng cách parity mod 2 tới gốc).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N, Q <= 2000`, `O(Q * (N + M))`): Mỗi truy vấn chạy lại BFS/DFS đếm thành phần liên thông.
  - **Sub 2 (Medium)** (`Chỉ thêm cạnh, N, Q <= 2*10^5`, `O((N + Q) alpha(N))`): DSU chuẩn nén đường đi + gộp theo kích thước.
  - **Sub 3 (Full)** (`Xóa cạnh offline / Weighted DSU`, `O((N + Q) alpha(N))`): Đảo ngược thời gian + DSU (hoặc DSU có trọng số).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Đồ thị: Cây khung nhỏ nhất (MST — Kruskal / Prim)** (0 bài thực tế): Xây cây khung nhỏ nhất Kruskal. | *Thứ tự code:* Sort cạnh tăng dần -> dùng dsu.unite(u, v) kiểm tra tạo chu trình.
  - **+ Chặt nhị phân trên đáp án (MinMax / MaxMin)** (1 bài thực tế): Tìm thời điểm/ngưỡng đầu tiên hai đỉnh u, v liên thông. | *Thứ tự code:* Thêm cạnh theo thứ tự trọng số bằng DSU (hoặc Parallel Binary Search).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Đếm số thành phần liên thông khi thêm cạnh dần.
  - *HSG THPT:* Đảo ngược truy vấn xóa cạnh/đỉnh, DSU quản lý kích thước nhóm lớn nhất, tô màu đoạn chưa tô.
  - *ĐTQG/VOI:* DSU có trọng số (Weighted DSU kiểm tra mâu thuẫn), DSU Rollback kết hợp Segment Tree theo thời gian.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Không kiểm tra if (u == v) return false trong unite(u, v) khiến sz[u] bị cộng gấp đôi chính nó.
  - Quên khởi tạo parent[i] = i và sz[i] = 1 cho mọi i từ 1..N.
  - Dùng Path Compression khi bài toán yêu cầu DSU Rollback (Rollback chỉ được dùng Union by Size).
- **Quy trình luyện sâu:**
  1. Gói DSU thành struct DSU gọn 15 dòng với find(u), unite(u, v), size(u).
  2. Luyện tư duy đảo ngược thời gian (Offline Reverse Time) cho mọi bài toán xóa cạnh/phá hủy thành phố.
  3. Thực hành mẹo DSU nhảy qua phần tử đã tô (parent[i] = find(i + 1)) để gán màu đoạn trong O(N alpha(N)).
- **Đề thật CPPro tiêu biểu:**
  - `olympic_vnu2026_b3` — **Olympic ĐHQGHN 2026 - Bài 3: Chia nhóm ôn tập** (*Đề thi Olympic bậc THPT Đại học Quốc gia Hà Nội năm 2026*): Rèn nhận diện ctdl: dsu (disjoint set union / gộp tập hợp) ở mức HSG THPT (math >=1e9). | Trích dẫn: *"Hai cách chia được coi là khác nhau nếu tồn tại hai học sinh thuộc cùng một nhóm ở cách chia này nhưng thuộc hai nhóm khác nhau ở cách chia kia."*
  - `voi2021_b6` — **VOI 21 Bài 6: Chia nhóm** (*Kỳ thi Học sinh giỏi Quốc gia 2021 Ngày 2*): Rèn nhận diện ctdl: dsu (disjoint set union / gộp tập hợp) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Theo thông tin mà Ban tổ chức mới nhận được thì dữ liệu thu thập có thể chưa đầy đủ, có thể có thêm một cặp nhân viên $$(u,v)$$ không muốn cùng một nhóm."*
  - `dtqg_ptnk2026_bai4` — **ĐTQG PTNK 2026 - Bài 4: Cặp ghép trên cây** (*Kỳ thi chọn ĐTQG PTNK năm 2026 Ngày 2*): Rèn nhận diện ctdl: dsu (disjoint set union / gộp tập hợp) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Với mỗi truy vấn loại 2 , in ra một dòng chứa kích thước cặp ghép lớn nhất của thành phần liên thông tương ứng."*
  - `dtqg_thanhhoa2025_bai4` — **Chọn ĐTQG Thanh Hoá 2025 - Bài 4: RING** (*Kỳ thi chọn ĐTQG Thanh Hoá năm 2025 Ngày 2*): Rèn nhận diện ctdl: dsu (disjoint set union / gộp tập hợp) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Một thành phần liên thông được gọi là có dạng vòng nếu mọi đỉnh thuộc thành phần liên thông đó đều kề với đúng 2 đỉnh khác."*

### Quy hoạch động trên Cây (Tree DP & Rerooting) (`dp_tree`)

- **Tần suất:** 4 bài (0.4% kho đề; Primary: 0 | THCS/TS10: 0 | HSG THPT: 1 | ĐTQG/VOI: 3)
- **Bài học liên kết:** Bài 4-3
- **Từ khóa thật:** tổng khoảng cách từ mỗi đỉnh đến tất cả đỉnh khác (Rerooting) (3) · chọn tập đỉnh trên cây / không kề nhau trên cây (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (3 bài); Truy vấn đoạn / điểm (Online / Offline) (3 bài); Đường đi ngắn nhất / Chi phí di chuyển nhỏ nhất (1 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (1 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs LCA & Euler Tour (tree_lca_tour):* Tính giá trị tối ưu/đếm toàn cục trên cây (hoặc cho mọi đỉnh làm gốc) bằng chuyển trạng thái từ cây con lên cha.
  - *vs DP Bitmask (dp_bitmask):* Cấu trúc là cây nên không cần bitmask tập đỉnh đã thăm; mỗi cây con độc lập hoàn toàn qua đỉnh cha.
- **Điều kiện tiên quyết (Preconditions):**
  - Đồ thị là cây (N đỉnh, N - 1 cạnh) nên mỗi cây con chỉ giao tiếp với phần còn lại qua đúng 1 đỉnh cha.
  - Với Tree Knapsack, phải chặn vòng lặp theo kích thước thực tế sz[u] và sz[v] để đạt O(N * K).
- **Bẫy từ khóa giả (False Triggers):**
  - *có Q truy vấn cập nhật trọng số đỉnh trên cây:* Tree DP tĩnh tính 1 lần không xử lý được cập nhật online. → **Hướng thật:** Dùng Euler Tour + Segment Tree hoặc HLD.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Tổ chức tiệc công ty: mời sếp trực tiếp thì không mời nhân viên dưới quyền* → Tập độc lập lớn nhất trên cây: dp[u][0/1].
  - *Chọn trụ sở tại từng thành phố để tổng khoảng cách đi lại tới mọi nơi nhỏ nhất* → Rerooting DP tính ans[u] cho mọi u = 1..N trong O(N).
  - *Cắt ít cạnh nhất hoặc chọn đúng K nút liên thông có tổng giá trị lớn nhất* → Tree Knapsack O(N * K).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 20`, `O(2^N)`): Duyệt tập đỉnh O(2^N) kiểm tra hợp lệ.
  - **Sub 2 (Medium)** (`N <= 2000`, `O(N^2)`): Chạy DFS đặt từng đỉnh làm gốc (thay cho Rerooting).
  - **Sub 3 (Full)** (`N <= 2*10^5`, `O(N)`): Tree DP post-order + Rerooting pre-order (prefix/suffix con).
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD** (4 bài thực tế): Cần thông tin độ sâu/kích thước cây con kết hợp truy vấn đường đi. | *Thứ tự code:* Tính sz[], depth[] và dp[] cùng lúc trong lượt DFS đầu.
  - **+ Quy hoạch động Balo (Knapsack & Subset Sum)** (0 bài thực tế): Phân bổ ngân sách/số lượng K trên các nhánh cây con. | *Thứ tự code:* Dùng mảng tạm tmp[] gộp dp[u] với dp[v] trong giới hạn min(sz, K).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Tính kích thước cây con, độ sâu lớn nhất trong cây con.
  - *HSG THPT:* Tập độc lập lớn nhất trên cây (dp[u][0/1]), tô màu cây, đường kính cây bằng DP.
  - *ĐTQG/VOI:* Rerooting DP (tính đáp án cho mọi đỉnh làm gốc trong O(N)), Knapsack trên cây O(N * K).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Quên kiểm tra if (v == parent) continue khi duyệt danh sách kề cây vô hướng gây lặp vô hạn.
  - Cập nhật trực tiếp dp[u] ngay trong vòng lặp gộp con v mà không dùng mảng tạm tmp[] trong Tree Knapsack.
  - Quên khử/tách đóng góp của nhánh con v khi chuyển gốc từ u sang v trong Rerooting DP (dùng prefix/suffix của danh sách con nếu phép gộp không có nghịch đảo).
- **Quy trình luyện sâu:**
  1. Luyện bài tập độc lập trên cây dp[u][0/1] rồi mở rộng sang 3 trạng thái (phủ đỉnh / camera trên cây).
  2. Nắm vững kỹ thuật prefix/suffix con trong Rerooting DP để dùng được cả với phép max/min và modulo không khả nghịch.
  3. Stress-test Rerooting O(N) bằng cách chạy DFS từ từng đỉnh làm gốc O(N^2) trên cây N <= 50.
- **Đề thật CPPro tiêu biểu:**
  - `prevoi2027_b2` — **PREVOI Hải Phòng 2027 - Bài 2: Vận chuyển** (*PREVOI Hải Phòng 2027 – Ngày 2*): Rèn nhận diện quy hoạch động trên cây (tree dp & rerooting) ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"In ra một số nguyên là giá trị nhỏ nhất có thể của tải trọng lớn nhất trên tất cả các cạnh sau khi thêm đúng một cạnh và lựa chọn đường đi cho tất cả các yêu cầu vận chuyển."*
  - `dtqg_langson2026_bai5` — **ĐTQG Lạng Sơn 2026 - Bài 5: Đồng bộ TEMIS** (*Kỳ thi chọn ĐTQG Lạng Sơn năm 2026 Ngày 2*): Rèn nhận diện quy hoạch động trên cây (tree dp & rerooting) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Hệ thống quản lý nội bộ gồm $N$ máy chủ được kết nối dạng cây."*
  - `dtqg_laocai2026_bai5` — **ĐTQG Lào Cai 2026 - Bài 5: Cây con gốc v** (*Kỳ thi chọn ĐTQG Lào Cai năm 2026 Ngày 2*): Rèn nhận diện quy hoạch động trên cây (tree dp & rerooting) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Cho một cây có gốc là đỉnh $1$, gồm $n$ đỉnh, đỉnh $i$ mang giá trị $w[i]$."*
  - `dtqg_ninhbinh2026_bai3` — **ĐTQG Ninh Bình 2026 - Bài 3: TREE** (*Kỳ thi chọn ĐTQG Ninh Bình năm 2026 Ngày 2*): Rèn nhận diện quy hoạch động trên cây (tree dp & rerooting) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Khoảng cách giữa hai đỉnh trên cây được định nghĩa là số cạnh trên đường đi ngắn nhất từ đỉnh này đến đỉnh kia."*

### CTDL: Priority Queue (Heap) & Set / Map (`ds_heap_set`)

- **Tần suất:** 4 bài (0.4% kho đề; Primary: 0 | THCS/TS10: 1 | HSG THPT: 1 | ĐTQG/VOI: 2)
- **Bài học liên kết:** Bài 2-3, Bài 2-4
- **Từ khóa thật:** hàng đợi ưu tiên / nối dây / chọn nhỏ nhất liên tục (4)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (4 bài); Truy vấn đoạn / điểm (Online / Offline) (1 bài); Tính tổng / tích / số cách chia dư Modulo (1 bài); Biến đổi ít thao tác / ít bước nhất (1 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Segment Tree (ds_segtree_sparse):* Chỉ thao tác trên tập hợp động (thêm, xóa, lấy min/max/kế cận) mà không hỏi theo đoạn chỉ số [L, R].
  - *vs Sắp xếp tĩnh (greedy_sort_interval):* Giá trị mới liên tục được sinh ra và chèn lại vào tập hợp trong quá trình xử lý (như nối dây, tìm trung vị động).
- **Điều kiện tiên quyết (Preconditions):**
  - Tập phần tử biến động liên tục (thêm/xóa xen kẽ lấy cực trị hoặc kế cận).
  - Không gọi std::lower_bound(s.begin(), s.end(), x) trên std::set (bắt buộc s.lower_bound(x)).
- **Bẫy từ khóa giả (False Triggers):**
  - *chỉ cần sắp xếp mảng 1 lần rồi duyệt từ đầu đến cuối:* Dùng std::set thay std::sort tốn RAM gấp 4 lần và chậm hơn nhiều. → **Hướng thật:** Dùng vector + std::sort O(N log N).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Nối N đoạn dây với chi phí bằng tổng độ dài 2 đoạn vừa nối* → Min-Heap rút 2 phần tử nhỏ nhất, cộng lại rồi đẩy vào lại.
  - *Phân phát vé xem phim giá lớn nhất nhưng không vượt quá ngân sách khách* → std::multiset với prev(ms.upper_bound(budget)) và ms.erase(it).
  - *Tính trung vị dòng dữ liệu sau mỗi lần thêm 1 số mới* → 2 Heap (Max-Heap nửa nhỏ, Min-Heap nửa lớn) cân bằng kích thước lệch <= 1.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 2000`, `O(N^2)`): Mỗi bước quét lại toàn mảng tìm min/max.
  - **Sub 2 (Medium)** (`N <= 10^5`, `O(N log N)`): std::multiset xử lý thêm/xóa/tìm kiếm linh hoạt.
  - **Sub 3 (Full)** (`N <= 5*10^5`, `O(N log N)`): priority_queue (+ Lazy Deletion nếu cần xóa giữa) để tối ưu hằng số.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Sắp xếp, Tham lam, Xếp lịch & Sweep Line** (0 bài thực tế): Tham lam hoàn tác (Regret Greedy) theo hạn chót. | *Thứ tự code:* Sort theo deadline -> đẩy vào Max-Heap -> loại phần tử lớn nhất khi quá hạn.
  - **+ Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford)** (0 bài thực tế): Trích xuất đỉnh có khoảng cách nhỏ nhất trong Dijkstra. | *Thứ tự code:* Dùng Min-Heap priority_queue<pair<ll, int>>.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Bài toán nối dây (Min-Heap), duy trì K phần tử lớn nhất.
  - *HSG THPT:* Tìm trung vị động bằng 2 Heap (Max-Heap nửa nhỏ + Min-Heap nửa lớn), xóa lười.
  - *ĐTQG/VOI:* Slope Trick (2 Heap duy trì hàm lồi từng khúc), Small-to-Large với std::set.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Gọi multiset.erase(x) xóa TẤT CẢ bản sao của x thay vì chỉ 1 phần tử; phải viết multiset.erase(multiset.find(x)).
  - Gọi std::lower_bound(s.begin(), s.end(), x) trên std::set chạy O(N) gây TLE; bắt buộc gọi s.lower_bound(x).
  - Quên kiểm tra !pq.empty() trước khi gọi pq.top() hoặc pq.pop() gây RTE.
- **Quy trình luyện sâu:**
  1. Ghi nhớ cú pháp Min-Heap: priority_queue<ll, vector<ll>, greater<ll>> pq.
  2. Thực hành cài đặt 2-Heap duy trì trung vị động và kiểm tra trường hợp tập có 1 hoặc 2 phần tử.
  3. Luôn dùng it = ms.find(x); if (it != ms.end()) ms.erase(it) khi làm việc với multiset.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_hungyen2026_b3` — **HSG9 Hưng Yên 2026 - Bài 3: Bia đá Xích Đằng** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Hưng Yên 2026*): Rèn nhận diện ctdl: priority queue (heap) & set / map ở mức THCS/TS10 (unknown). | Trích dẫn: *"Yêu cầu: Cho xâu kí tự S gồm các kí tự chữ cái Latin (‘a’-‘z’, ‘A’-‘Z’) và các kí tự chữ số (‘0’-‘9’)."*
  - `hsg12_daklak2026_b5` — **HSG12 Đắk Lắk 2026 - Bài 5: Mạng máy tính** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Đắk Lắk 2026*): Rèn nhận diện ctdl: priority queue (heap) & set / map ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Hiện tại, <code class="language-math math-inline" n</code máy tính có thể không liên thông với nhau, Nam có thể tháo dây nối để đấu nối lại với mong muốn làm cho <code class="language-math…"*
  - `dtqg_phutho2026_bai3` — **ĐTQG Phú Thọ 2026 - Bài 3: Nới dãy** (*Kỳ thi chọn ĐTQG Phú Thọ năm 2026 Ngày 2*): Rèn nhận diện ctdl: priority queue (heap) & set / map ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"- Dòng đầu chứa số nguyên $t$ $(1 \le t \le 10^4)$ là số truy vấn cần trả lời; - Mỗi truy vấn gồm hai dòng:"*
  - `voi2019_b6` — **VOI 19 Bài 6: Thiết kế đường điện** (*Kỳ thi Học sinh giỏi Quốc gia 2019 Ngày 2*): Rèn nhận diện ctdl: priority queue (heap) & set / map ở mức ĐTQG/VOI (small <=200). | Trích dẫn: *"Ông Hàm là chủ một trang trại nuôi bò có dạng hình đa giác lồi $$N$$ đỉnh."*

### Chia để trị (Divide & Conquer) (`divide_conquer`)

- **Tần suất:** 3 bài (0.3% kho đề; Primary: 3 | THCS/TS10: 1 | HSG THPT: 1 | ĐTQG/VOI: 1)
- **Bài học liên kết:** Bài 2-10
- **Từ khóa thật:** chia để trị / đệ quy chia đôi (3)
- **Dạng câu hỏi thường gặp:** Đếm số cách / số cấu hình / số cặp / số đoạn (2 bài); Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (2 bài); Chia nhóm / Phân hoạch / Xếp lịch (1 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Chặt nhị phân (binary_search_basic):* Không chỉ đi 1 nhánh mà có thể xử lý cả 2 nửa rồi gộp kết quả cắt ngang giữa (hoặc truy ngược đệ quy tự đồng dạng).
  - *vs Segment Tree (ds_segtree_sparse):* Bài toán tĩnh có thể giải gọn bằng Chia để trị trên mảng/thời gian (CDQ) mà không cần cấu trúc phức tạp.
- **Điều kiện tiên quyết (Preconditions):**
  - Bài toán trên [l, r] tách gọn thành 2 bài toán con độc lập [l, mid], [mid+1, r] và phần gộp cắt ngang mid giải được trong O(len) hoặc O(len log len).
- **Bẫy từ khóa giả (False Triggers):**
  - *chia dãy thành 2 phần có tổng chênh lệch nhỏ nhất:* Từ "chia đôi" ở đây là phân hoạch tập hợp, không phải thuật toán Chia để trị. → **Hướng thật:** Dùng DP Subset Sum (dp_knapsack) hoặc Meet in the Middle.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Xâu S_n = S_{n-1} + S_{n-2} (hoặc gấp đôi đảo ngược), hỏi ký tự thứ K <= 10^18* → Tiền xử lý độ dài kẹp trần INF rồi truy ngược đệ quy O(log K).
  - *Đếm số đoạn con có max - min <= K hoặc thỏa điều kiện 2 đầu mút* → Chia để trị xử lý các đoạn bắt đầu ở [l, mid] và kết thúc ở [mid+1, r].
  - *Tìm cặp điểm gần nhất trong N <= 10^5 điểm trên mặt phẳng Oxy* → Chia theo đường thẳng x = x_mid rồi kiểm tra dải hẹp bề rộng 2*d.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 2000`, `O(N^2)`): Duyệt mọi cặp (l, r) trực tiếp.
  - **Sub 2 (Medium)** (`N <= 10^5 (Merge Sort / truy ngược)`, `O(N log N)`): Chia đôi đoạn [l, r] và gộp phần cắt qua mid.
  - **Sub 3 (Full)** (`3 chiều / Q truy vấn tĩnh`, `O(N log^2 N)`): CDQ Divide & Conquer hoặc Parallel Binary Search.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Hai con trỏ & Cửa sổ trượt** (0 bài thực tế): Đếm nhanh các cặp (i <= mid < j) trong bước gộp Chia để trị. | *Thứ tự code:* Tính thông tin hậu tố của [l, mid] và tiền tố của [mid+1, r] rồi trượt 2 con trỏ.
  - **+ CTDL: Fenwick Tree (BIT) & Rời rạc hóa** (0 bài thực tế): Đếm bộ ba 3 chiều trong CDQ Divide & Conquer. | *Thứ tự code:* Sort chiều 1 -> chia để trị chiều 2 -> dùng BIT xử lý chiều 3.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Tìm ký tự thứ K trong xâu Fibonacci / xâu nhân đôi.
  - *HSG THPT:* Merge Sort đếm nghịch thế, đếm đoạn con cắt qua mid thỏa điều kiện min/max.
  - *ĐTQG/VOI:* Cặp điểm gần nhất O(N log N), CDQ Divide & Conquer 3 chiều, Parallel Binary Search.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Tràn long long khi tiền xử lý độ dài len[i] của xâu đệ quy (dừng tính hoặc kẹp trần ở 2*10^18).
  - Lỗi phân chia đoạn vô hạn khi mid = (l + r) / 2 mà quên trường hợp cơ sở l == r.
  - Đếm trùng hoặc sót trường hợp phần tử nằm đúng tại biên mid.
- **Quy trình luyện sâu:**
  1. Luyện bài toán đếm đoạn con cắt qua mid bằng 2 con trỏ để làm quen tư duy gộp 2 nửa.
  2. Kẹp trần độ dài bằng min(INF, len[i-1] + len[i-2]) trong mọi bài xâu đệ quy.
  3. Kiểm tra trường hợp biên K = 1 và K = tổng độ dài lớn nhất.
- **Đề thật CPPro tiêu biểu:**
  - `hsg9_quangninh2026_b3` — **HSG9 Quảng Ninh 2026 - Bài 3: Dãy số** (*Kỳ thi chọn Học sinh giỏi THCS Tỉnh Quảng Ninh 2026*): Rèn nhận diện chia để trị (divide & conquer) ở mức THCS/TS10 (quad <=5000). | Trích dẫn: *"- Phép toán loại 1: Chọn một số a i bất kì của dãy và thay thế số a i bằng số \left\lfloor\frac{a i}{2}\right\rfloor (chia đôi và lấy phần nguyên, ví dụ: \left\lfloor\frac{17}{2}\right\rfloor=8)."*
  - `hsg12_quangtri2027_b3` — **HSG12 Quảng Trị 2027 - Bài 3: Xâu chia đôi** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Quảng Trị 2027*): Rèn nhận diện chia để trị (divide & conquer) ở mức HSG THPT (unknown). | Trích dẫn: *"Một xâu được gọi là xâu chia đôi nếu tồn tại ít nhất một cách sắp xếp lại xâu này để chia thành hai phần trái phải giống nhau hoàn toàn."*
  - `dtqg_hanoi2026_bai3` — **ĐTQG Hà Nội 2026 - Bài 3: Chuỗi cân bằng** (*Kỳ thi chọn ĐTQG Hà Nội năm 2026 Ngày 2*): Rèn nhận diện chia để trị (divide & conquer) ở mức ĐTQG/VOI (unknown). | Trích dẫn: *"- "aaazzaaz" là chuỗi cân bằng vì mỗi nửa chuỗi "aaaz" | "zaaz" chứa đúng hai ký tự phân biệt 'a' và 'z' ; - "abbba" không là chuỗi cân bằng vì độ dài chuỗi là số lẻ (không chia đôi được); - "aaab"…"*

### Tối ưu hóa QHĐ (Deque, CHT / Bao lồi, Chia để trị) (`dp_opt`)

- **Tần suất:** 3 bài (0.3% kho đề; Primary: 2 | THCS/TS10: 0 | HSG THPT: 0 | ĐTQG/VOI: 3)
- **Bài học liên kết:** Bài 3-1, Bài 4-5
- **Từ khóa thật:** chi phí bậc hai / hàm tuyến tính ax + b (CHT) (3) · chia dãy thành K đoạn với N <= 10^5 (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (3 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (1 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (1 bài); Trò chơi 2 người chơi tối ưu (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs DP cơ bản (dp_basic):* Công thức DP O(N^2) đã rõ ràng nhưng N <= 10^5; cần khai thác tính lồi / đơn điệu của hàm chi phí.
  - *vs Chặt nhị phân đáp án (binary_search_answer):* Chỉ dùng Aliens Trick (WQS Binary Search) kết hợp CHT khi K lớn và hàm đáp án theo K lồi.
- **Điều kiện tiên quyết (Preconditions):**
  - CHT: biểu thức chuyển trạng thái tách được thành dạng tuyến tính a_j * x_i + b_j.
  - D&C DP Optimization: điểm chia tối ưu opt(k, i) phải đơn điệu không giảm theo i.
- **Bẫy từ khóa giả (False Triggers):**
  - *N <= 3000 và chỉ cần O(N^2):* Cài CHT/Li Chao khi N <= 3000 vừa tốn thời gian vừa dễ bug không cần thiết. → **Hướng thật:** Viết thẳng DP O(N^2) sạch gọn.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Chia dãy thành K cụm với chi phí cụm là bình phương tổng (sum)^2* → Tách bình phương thành dạng đường thẳng -> Convex Hull Trick / Li Chao Tree.
  - *Thuê máy / vận chuyển chi phí c_j * x_i + d_j với N <= 10^5* → Li Chao Tree (hoặc CHT Deque nếu hệ số góc đơn điệu).
  - *Chia N phần tử vào K nhóm giảm thiểu tổng cặp nghịch thế/độ lệch nội bộ* → Divide & Conquer DP Optimization kết hợp 2 con trỏ tính cost(l, r).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N <= 2000`, `O(K * N^2)`): DP O(K * N^2) chuẩn làm đáp án gốc.
  - **Sub 2 (Medium)** (`K <= 50, N <= 10^5`, `O(K * N log N)`): D&C DP Optimization O(K * N log N).
  - **Sub 3 (Full)** (`N <= 2*10^5`, `O(N) / O(N log X)`): Convex Hull Trick (Deque / Li Chao Tree) dùng __int128 chống tràn.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Quy hoạch động cơ bản (1D & Trạng thái tuyến tính)** (1 bài thực tế): Hạ bậc công thức DP O(N^2) đã xây dựng đúng. | *Thứ tự code:* Viết DP O(N^2) trước -> tách hệ số a_j, b_j -> thay vòng j bằng CHT/Li Chao.
  - **+ Chặt nhị phân trên đáp án (MinMax / MaxMin)** (0 bài thực tế): Khi K lớn tới 10^5 và hàm đáp án theo K lồi (Aliens Trick). | *Thứ tự code:* Chặt nhị phân chi phí phạt lambda bên ngoài -> bên trong chạy CHT O(N).
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Không xuất hiện.
  - *HSG THPT:* Tối ưu DP 1D bằng Monotonic Deque cho cửa sổ cố định.
  - *ĐTQG/VOI:* Convex Hull Trick (Deque / Li Chao Tree), Divide & Conquer DP, Knuth Optimization.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Tràn long long khi so sánh giao điểm 2 đường thẳng trong CHT (phải dùng __int128 hoặc long double).
  - Áp dụng D&C DP Optimization mà chưa kiểm tra bất đẳng thức tứ giác / tính đơn điệu của opt[i].
  - Quên xử lý 2 đường thẳng song song cùng hệ số góc trong CHT.
- **Quy trình luyện sâu:**
  1. Luôn viết bản DP O(N^2) đúng trước, in ra điểm chia tối ưu opt[i] trên test nhỏ để xác nhận tính đơn điệu.
  2. Học Li Chao Tree (chỉ ~25 dòng code) vì không cần giả thiết hệ số góc hay truy vấn x_i đơn điệu.
  3. Stress-test bản tối ưu với DP O(N^2) trên hàng trăm test ngẫu nhiên N <= 30.
- **Đề thật CPPro tiêu biểu:**
  - `dtqg_gialai2025_bai3` — **ĐTQG Gia Lai 2025 - Bài 3: Vòng ngọc cổ** (*Kỳ thi chọn ĐTQG Gia Lai năm 2025 Ngày 2*): Rèn nhận diện tối ưu hóa qhđ (deque, cht / bao lồi, chia để trị) ở mức ĐTQG/VOI (quad <=5000). | Trích dẫn: *"- Một số nguyên duy nhất là tổng chi phí nhỏ nhất để chia chuỗi ngọc thành K đoạn."*
  - `voi2023_b4` — **VOI 23 Bài 4: Nhà gỗ** (*Kỳ thi Học sinh giỏi Quốc gia 2023 Ngày 2*): Rèn nhận diện tối ưu hóa qhđ (deque, cht / bao lồi, chia để trị) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Phòng kinh doanh dự kiến chi phí để khắc phục sự không đồng đều chiều cao các cột bằng một giá trị $(max-min)^2\times C$, với $C$ là hệ số giá thành thi công, $max$ và $min$ lần lượt là chiều cao…"*
  - `dtqg_cantho2026_bai2` — **ĐTQG Cần Thơ 2026 - Bài 2: Chia cụm dự án** (*Kỳ thi chọn ĐTQG Cần Thơ năm 2026*): Rèn nhận diện tối ưu hóa qhđ (deque, cht / bao lồi, chia để trị) ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Lợi nhuận của cụm gồm các dự án từ $l$ đến $r$ $(1 \le l \le r \le n)$ được tính bằng công thức sau:"*

### Đồ thị: Khớp, Cầu & Thành phần liên thông mạnh (Tarjan SCC) (`graph_tarjan_scc`)

- **Tần suất:** 3 bài (0.3% kho đề; Primary: 2 | THCS/TS10: 0 | HSG THPT: 0 | ĐTQG/VOI: 3)
- **Bài học liên kết:** Bài 4-6
- **Từ khóa thật:** đỉnh khớp / cạnh cầu (Articulation / Bridge) (2) · thành phần liên thông mạnh (SCC / Tarjan) (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (2 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (1 bài); Đường đi ngắn nhất / Chi phí di chuyển nhỏ nhất (1 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Topo Sort (graph_topo_dag):* Đồ thị có hướng có chứa chu trình; cần nén mỗi thành phần liên thông mạnh (SCC) thành 1 đỉnh để tạo ra DAG.
  - *vs DFS liên thông thường (graph_traversal):* Hỏi cạnh nào/đỉnh nào khi xóa đi làm tăng số thành phần liên thông (Cầu/Khớp) hoặc cặp đỉnh đi lại hai chiều.
- **Điều kiện tiên quyết (Preconditions):**
  - Với Khớp/Cầu vô hướng: truyền parentEdgeId để xử lý đúng đa cạnh song song.
  - Với Tarjan SCC có hướng: chỉ cập nhật low[u] với đỉnh còn nằm trong stack (inStack[v] == true).
- **Bẫy từ khóa giả (False Triggers):**
  - *đồ thị vô hướng hỏi số thành phần liên thông:* Không cần Tarjan SCC cho đồ thị vô hướng. → **Hướng thật:** Dùng DFS/BFS hoặc DSU.
- **Vỏ bọc đề thi (Story Disguises):**
  - *Tuyến cáp quang / cây cầu huyết mạch nào bị đứt sẽ chia cắt thành phố* → Tìm cạnh cầu (Bridge) bằng Tarjan vô hướng O(V + E).
  - *Nhóm người có thể truyền tin qua lại hai chiều cho nhau* → Thành phần liên thông mạnh (SCC) trên đồ thị có hướng.
  - *Cần xây thêm ít đường một chiều nhất để mọi cặp điểm đều đi lại được* → Nén SCC thành DAG -> đáp án = max(số đỉnh indeg=0, số đỉnh outdeg=0) (0 nếu chỉ có 1 SCC).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`V, E <= 500`, `O(E * (V + E))`): Thử xóa từng cạnh/đỉnh rồi chạy lại DFS kiểm tra liên thông.
  - **Sub 2 (Medium)** (`V, E <= 2*10^5 (chỉ đếm khớp/cầu/SCC)`, `O(V + E)`): Tarjan 1 lượt DFS với num[], low[].
  - **Sub 3 (Full)** (`V, E <= 2*10^5 (nén đồ thị + DP)`, `O(V + E)`): Tarjan SCC -> xây DAG nén -> Topo + DP trên DAG.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Đồ thị: Sắp xếp Topo & QHĐ trên DAG** (0 bài thực tế): Tính đường đi dài nhất / tổng lớn nhất trên đồ thị có hướng có chu trình. | *Thứ tự code:* Tarjan SCC gộp tổng trọng số từng SCC -> dựng DAG -> DP trên DAG.
  - **+ Đồ thị: Chu trình Euler, Cặp ghép (Matching) & Luồng cực đại** (0 bài thực tế): Giải hệ mệnh đề logic 2-SAT. | *Thứ tự code:* Dựng đồ thị kéo theo 2N đỉnh -> Tarjan SCC kiểm tra x và ~x khác SCC.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Hầu như không xuất hiện.
  - *HSG THPT:* Đếm số đỉnh khớp, cạnh cầu, đếm số thành phần liên thông mạnh (SCC).
  - *ĐTQG/VOI:* Nén SCC thành DAG rồi DP/tìm đỉnh bậc vào = 0; xây Block-Cut Tree từ thành phần song liên thông.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Đồ thị vô hướng có đa cạnh (cạnh song song): chỉ kiểm tra v == parent sẽ báo sai cạnh song song là cầu; phải dùng chỉ số cạnh edgeId.
  - Trong Tarjan SCC, cập nhật low[u] với đỉnh đã thuộc SCC khác (đã pop khỏi stack); bắt buộc kiểm tra inStack[v].
  - Xử lý sai đỉnh gốc DFS khi tìm đỉnh khớp (gốc là khớp khi có >= 2 con DFS, không dùng low[v] >= num[u]).
- **Quy trình luyện sâu:**
  1. Phân biệt rõ 2 bản Tarjan: vô hướng (Khớp/Cầu, dùng edgeId chống đa cạnh) và có hướng (SCC, dùng stack + inStack[]).
  2. Luyện bước nén đồ thị SCC thành DAG (loại cạnh trùng bằng sort + unique) rồi chạy DP trên DAG.
  3. Kiểm tra đồ thị có khuyên, đa cạnh và nhiều thành phần liên thông rời nhau.
- **Đề thật CPPro tiêu biểu:**
  - `dtqg_laocai2025_bai3` — **Chọn ĐTQG Lào Cai 2025 - Bài 3: Kết nối** (*Kỳ thi chọn ĐTQG Lào Cai năm 2025 Ngày 2*): Rèn nhận diện đồ thị: khớp, cầu & thành phần liên thông mạnh (tarjan scc) ở mức ĐTQG/VOI (math >=1e9). | Trích dẫn: *"Đất nước HYPER có $N$ thành phố."*
  - `voi2025_b1` — **VOI 25 Bài 1: Người giao hàng** (*Kỳ thi Học sinh giỏi Quốc gia 2025 Ngày 2*): Rèn nhận diện đồ thị: khớp, cầu & thành phần liên thông mạnh (tarjan scc) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Có $N-1$ cây cầu, mỗi cây cầu nối trực tiếp $2$ hòn đảo tạo thành một quần thể đảo mà giữa hai hòn đảo bất kì luôn tồn tại đường đi thông qua một cây cầu hoặc một dãy các cây cầu."*
  - `dtqg_tphcm2026_bai2` — **ĐTQG TPHCM 2026 - Bài 2: SKYBRIDGE** (*Kỳ thi chọn ĐTQG TPHCM năm 2026 Ngày 2*): Rèn nhận diện đồ thị: khớp, cầu & thành phần liên thông mạnh (tarjan scc) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Hãy tìm độ dài đường đi ngắn nhất từ điểm xuất phát tới điểm đích."*

### Đồ thị: Cây khung nhỏ nhất (MST — Kruskal / Prim) (`graph_mst`)

- **Tần suất:** 2 bài (0.2% kho đề; Primary: 2 | THCS/TS10: 0 | HSG THPT: 0 | ĐTQG/VOI: 2)
- **Bài học liên kết:** Bài 3-7
- **Từ khóa thật:** cây khung nhỏ nhất (MST) (2)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (2 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (1 bài); Đếm chữ số / Ước số / Số nguyên tố / Chia hết (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Đường đi ngắn nhất (graph_shortest_path):* Tối thiểu hóa TỔNG trọng số các cạnh được chọn để cả đồ thị liên thông, không phải khoảng cách từ 1 đỉnh gốc.
  - *vs DSU thuần (ds_dsu):* Trọng số cạnh quyết định thứ tự gộp cố định (tăng dần cho MST, giảm dần cho MaxST).
- **Điều kiện tiên quyết (Preconditions):**
  - Đồ thị vô hướng có trọng số; kiểm tra số cạnh chọn được == V - 1 để đảm bảo liên thông.
  - Tính chất cắt (Cut Property): cạnh nhỏ nhất nối 2 thành phần rời nhau luôn thuộc một MST.
- **Bẫy từ khóa giả (False Triggers):**
  - *chi phí nhỏ nhất đi từ nhà A đến trường B:* Đường đi ngắn nhất giữa 2 điểm có thể không nằm trên cây khung nhỏ nhất toàn cục. → **Hướng thật:** Dùng Dijkstra (graph_shortest_path).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Kéo dây điện / cáp quang nối toàn bộ N trạm với tổng tiền nhỏ nhất* → Kruskal MST O(E log E) (hoặc Prim O(V^2) nếu nối mọi cặp tọa độ).
  - *Tìm tải trọng tối đa của xe đi từ u đến v (đường đi MaxMin cạnh)* → Đường đi giữa u và v trên Cây khung LỚN NHẤT (Maximum Spanning Tree).
  - *Nối các đảo bằng cầu đã có sẵn một số cây cầu cũ miễn phí* → Gộp sẵn các cạnh miễn phí vào DSU rồi mới chạy Kruskal cho các cạnh còn lại.
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`V <= 10`, `O(C(E, V-1))`): Thử các tập V-1 cạnh kiểm tra liên thông.
  - **Sub 2 (Medium)** (`V <= 2000 (đồ thị đầy đủ)`, `O(V^2)`): Prim O(V^2) không cần Heap, không lưu mảng E cạnh.
  - **Sub 3 (Full)** (`V, E <= 2*10^5`, `O(E log E)`): Kruskal sort cạnh + DSU.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ CTDL: DSU (Disjoint Set Union / Gộp tập hợp)** (0 bài thực tế): Kiểm tra và gộp thành phần liên thông trong Kruskal. | *Thứ tự code:* Sort cạnh -> duyệt cạnh gọi dsu.unite(u, v).
  - **+ Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD** (0 bài thực tế): Tìm cây khung nhỏ thứ hai hoặc hỏi cạnh lớn nhất trên đường đi MST. | *Thứ tự code:* Xây MST trước -> dựng Binary Lifting maxEdge[u][j] trên cây MST.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Ít gặp trực tiếp; nếu có là Kruskal cơ bản nối N thành phố.
  - *HSG THPT:* Kruskal chuẩn, MST có sẵn một số cạnh bắt buộc/miễn phí (gộp sẵn trước khi sort).
  - *ĐTQG/VOI:* Cây khung nhỏ thứ hai (Second Best MST bằng LCA max-edge), Kruskal Reconstruction Tree, Boruvka.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Quên kiểm tra số cạnh chọn được == V - 1 (nếu < V - 1 thì đồ thị không liên thông, không có cây khung).
  - Dùng int lưu tổng trọng số MST thay vì long long.
  - Dùng Kruskal trên đồ thị đầy đủ N = 3000 (4.5 triệu cạnh) gây MLE/TLE thay vì Prim O(N^2).
- **Quy trình luyện sâu:**
  1. Ghi nhớ tính chất đường đi minimax trên MST: cạnh lớn nhất trên đường đi từ u đến v trong MST là nhỏ nhất có thể.
  2. Cài đặt thành thạo cả Kruskal O(E log E) và Prim O(V^2) cho đồ thị tọa độ dày.
  3. Kiểm tra đồ thị có sẵn thành phần liên thông (cạnh trọng số 0) và đồ thị không liên thông.
- **Đề thật CPPro tiêu biểu:**
  - `dtqg_dongthap2026_b1` — **Chọn ĐTQG Đồng Tháp 2026 - Bài 1** (*Kỳ thi chọn ĐTQG Đồng Tháp năm 2026 Ngày 2*): Rèn nhận diện đồ thị: cây khung nhỏ nhất (mst — kruskal / prim) ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Hãy tìm trọng số của cây khung lớn nhất của đồ thị."*
  - `dtqg_thanhhoa2026_bai2` — **ĐTQG Thanh Hoá 2026 - Bài 2: CẠNH BẮT BUỘC** (*Kỳ thi chọn ĐTQG Thanh Hoá năm 2026 Ngày 2*): Rèn nhận diện đồ thị: cây khung nhỏ nhất (mst — kruskal / prim) ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Chính phủ muốn chọn một tập $n-1$ tuyến đường để mọi thành phố vẫn liên thông với nhau và tổng chi phí là nhỏ nhất, tức là một cây khung nhỏ nhất."*

### Đồ thị: Chu trình Euler, Cặp ghép (Matching) & Luồng cực đại (`graph_euler_flow`)

- **Tần suất:** 2 bài (0.2% kho đề; Primary: 2 | THCS/TS10: 0 | HSG THPT: 0 | ĐTQG/VOI: 2)
- **Bài học liên kết:** Bài 4-7
- **Từ khóa thật:** cặp ghép cực đại / luồng cực đại / lát cắt nhỏ nhất (2)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (1 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (1 bài); Xây dựng / Khôi phục nghiệm / In cấu hình (1 bài); Truy vấn đoạn / điểm (Online / Offline) (1 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs DFS/BFS thường (graph_traversal):* Yêu cầu đi qua MỖI CẠNH đúng một lần (Euler), hoặc ghép cặp tối đa / lát cắt nhỏ nhất (Flow).
  - *vs Bitmask DP (dp_bitmask):* Bài ghép cặp hai phía có N lớn tới vài trăm/vài nghìn nên không thể dùng Bitmask DP.
- **Điều kiện tiên quyết (Preconditions):**
  - Euler: kiểm tra điều kiện bậc (vô hướng: 0 hoặc 2 đỉnh bậc lẻ; có hướng: in==out hoặc lệch ±1) và toàn bộ cạnh phải liên thông.
  - Dinic: đồ thị luồng có dung lượng không âm, dùng mảng ptr[] (current arc) chống TLE.
- **Bẫy từ khóa giả (False Triggers):**
  - *đi qua mỗi ĐỈNH đúng 1 lần (N <= 20):* Đó là hành trình Hamilton (NP-hard), không phải Euler. → **Hướng thật:** Dùng Bitmask DP TSP (dp_bitmask).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Nối các quân domino / ghép các xâu độ dài 2 thành 1 chuỗi đi qua mọi mảnh* → Đường đi Euler trên đồ thị các ký tự đầu -> cuối bằng Hierholzer.
  - *Ghép tối đa N thợ với M máy khi mỗi thợ chỉ vận hành được một số máy* → Cặp ghép cực đại trên đồ thị hai phía bằng Dinic O(E sqrt(V)).
  - *Chọn dự án có lời (cộng) và thiết bị tốn chi phí (trừ) phụ thuộc nhau* → Project Selection -> Lát cắt nhỏ nhất (Min Cut = Max Flow).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`V <= 15`, `O(2^V * V)`): Quay lui / Bitmask DP tìm cách ghép hoặc đi qua cạnh.
  - **Sub 2 (Medium)** (`Cặp ghép V <= 1000`, `O(V * E)`): Thuật toán Kuhn (DFS tìm đường tăng luồng).
  - **Sub 3 (Full)** (`Euler V, E <= 2*10^5 / Flow V <= 500`, `O(V + E) / O(V^2 E)`): Hierholzer O(V + E) / Dinic Max Flow.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Đồ thị: Khớp, Cầu & Thành phần liên thông mạnh (Tarjan SCC)** (0 bài thực tế): Kiểm tra thỏa mãn hệ mệnh đề logic 2-SAT. | *Thứ tự code:* Biến mệnh đề thành cạnh kéo theo -> chạy Tarjan SCC.
  - **+ Chặt nhị phân trên đáp án (MinMax / MaxMin)** (1 bài thực tế): Tìm thời gian/công suất nhỏ nhất để ghép đủ K cặp. | *Thứ tự code:* Chặt nhị phân ngưỡng X -> xây đồ thị cạnh <= X -> chạy Dinic kiểm tra flow >= K.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Không xuất hiện.
  - *HSG THPT:* Kiểm tra điều kiện tồn tại đường đi/chu trình Euler theo bậc đỉnh, cặp ghép hai phía Kuhn.
  - *ĐTQG/VOI:* Hierholzer tìm hành trình Euler, Dinic Max Flow / Min Cut (định lý Konig), Min-Cost Max-Flow, 2-SAT.
- **Bẫy WA/TLE/RTE hay gặp:**
  - Quên kiểm tra đồ thị chứa các cạnh có liên thông không trong bài Euler (đỉnh cô lập bậc 0 vẫn hợp lệ).
  - Thiếu tối ưu current arc (ptr[u]) trong Dinic khiến DFS bị lặp lại cạnh bão hòa và TLE.
  - Quên đảo ngược danh sách kết quả của Hierholzer trước khi in đường đi Euler.
- **Quy trình luyện sâu:**
  1. Thuộc lòng điều kiện bậc cho cả đồ thị vô hướng (0 hoặc 2 đỉnh bậc lẻ) và có hướng (in == out, hoặc lệch ±1).
  2. Gói Dinic Max Flow vào 1 struct chuẩn dài ~45 dòng và kiểm chứng trên bài Cặp ghép cực đại.
  3. Luyện mô hình hóa bài toán cắt (Min Cut) cho các bài chọn/bỏ có chi phí mâu thuẫn.
- **Đề thật CPPro tiêu biểu:**
  - `dtqg_ptnk2026_bai4` — **ĐTQG PTNK 2026 - Bài 4: Cặp ghép trên cây** (*Kỳ thi chọn ĐTQG PTNK năm 2026 Ngày 2*): Rèn nhận diện đồ thị: chu trình euler, cặp ghép (matching) & luồng cực đại ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *"Với mỗi truy vấn loại 2 , in ra một dòng chứa kích thước cặp ghép lớn nhất của thành phần liên thông tương ứng."*
  - `dtqg_quangtri2025_b4` — **ĐTQG Quảng Trị 2025 - Vòng 2 - Bài 1: Ghép cặp** (*Kỳ thi chọn ĐTQG Quảng Trị năm 2025 Vòng 2*): Rèn nhận diện đồ thị: chu trình euler, cặp ghép (matching) & luồng cực đại ở mức ĐTQG/VOI (linear <=1e6+). | Trích dẫn: *"Có bao nhiêu cách ghép cặp mà số lượng các cặp ghép có số hiệu của bạn nam trùng với số hiệu của bạn nữ nằm trong khoảng từ A đến B."*

### CTDL: Trie, Chia căn (Sqrt Decomposition) & Thuật toán Mo (`ds_trie_sqrt`)

- **Tần suất:** 2 bài (0.2% kho đề; Primary: 2 | THCS/TS10: 0 | HSG THPT: 1 | ĐTQG/VOI: 1)
- **Bài học liên kết:** Bài 4-8, Bài 4-11
- **Từ khóa thật:** đếm số giá trị phân biệt trên đoạn [L, R] (Mo / Sqrt) (1) · tiền tố chung / XOR lớn nhất (Trie) (1)
- **Dạng câu hỏi thường gặp:** Tìm giá trị lớn nhất / nhỏ nhất (tối ưu) (2 bài); MinMax / MaxMin (lớn nhất có thể nhỏ nhất) (1 bài); Đếm số cách / số cấu hình / số cặp / số đoạn (1 bài); Truy vấn đoạn / điểm (Online / Offline) (1 bài); Chia nhóm / Phân hoạch / Xếp lịch (1 bài)
- **Phân biệt với dạng dễ nhầm:**
  - *vs Segment Tree (ds_segtree_sparse):* Truy vấn khó gộp 2 đoạn con (như đếm số giá trị phân biệt, tần suất mũ 2) nhưng dễ thêm/xóa 1 phần tử ở 2 đầu -> dùng Mo.
  - *vs KMP / Hash (string_adv):* Quản lý tập hợp nhiều xâu hỏi tiền tố chung, hoặc tìm cặp có XOR lớn nhất -> dùng Trie.
- **Điều kiện tiên quyết (Preconditions):**
  - Trie: tổng độ dài mọi xâu sum(|S|) <= 10^6 để cấp phát mảng tĩnh an toàn.
  - Mo: truy vấn offline không cập nhật, thao tác add/remove ở 2 đầu đoạn chạy O(1).
- **Bẫy từ khóa giả (False Triggers):**
  - *Q truy vấn online có cập nhật giá trị ở giữa mảng:* Thuật toán Mo cơ bản chỉ xử lý offline không có cập nhật. → **Hướng thật:** Dùng Segment Tree / BIT (hoặc Mo có cập nhật O(N^(5/3))).
- **Vỏ bọc đề thi (Story Disguises):**
  - *Hệ thống gợi ý tự động gõ từ điển / đếm số từ chung tiền tố* → Cây tiền tố Trie tĩnh lưu cntPass[] và cntEnd[].
  - *Chọn 2 số (hoặc đoạn con) có giá trị XOR lớn nhất* → Trie nhị phân 30 bit đi ưu tiên nhánh bit đối (1 - bit).
  - *Q truy vấn hỏi tổng bình phương tần suất các màu trong đoạn [L, R]* → Thuật toán Mo sắp xếp zic-zac O((N + Q) sqrt(N)).
- **Thang ăn điểm Subtask (Subtask Ladder):**
  - **Sub 1 (Brute)** (`N, Q <= 2000`, `O(N * Q)`): Duyệt trực tiếp từng xâu hoặc từng đoạn [L, R].
  - **Sub 2 (Medium)** (`N <= 10^5 (Trie / Chia căn)`, `O(sum|S|) / O(Q sqrt(N))`): Trie mảng tĩnh hoặc chia khối cỡ B = 320.
  - **Sub 3 (Full)** (`N, Q <= 10^5 (Mo tối ưu)`, `O((N + Q) sqrt(N))`): Mo zic-zac + nén tọa độ tránh dùng std::map trong add/remove.
- **Combo Playbook (Phối hợp thuật toán):**
  - **+ Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD** (0 bài thực tế): Truy vấn đếm màu/tần suất trên cây con hoặc đường đi cây (offline). | *Thứ tự code:* Euler Tour trải phẳng cây -> chạy Thuật toán Mo trên đoạn [tin[u], tout[u]].
  - **+ Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số** (0 bài thực tế): Tìm đoạn con có XOR cực đại. | *Thứ tự code:* Xây mảng prefXor[] -> chèn 0 -> duyệt i hỏi Max XOR trên Trie nhị phân.
- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**
  - *THCS/TS10:* Ít gặp.
  - *HSG THPT:* Trie tìm xâu tiền tố / từ điển, Trie nhị phân tìm max XOR của 2 số.
  - *ĐTQG/VOI:* Thuật toán Mo (kể cả Mo trên cây bằng Euler Tour), Chia căn nặng/nhẹ (Heavy-Light threshold).
- **Bẫy WA/TLE/RTE hay gặp:**
  - Dùng con trỏ new Node() trong Trie gây rò rỉ/chậm và tốn RAM gấp đôi mảng tĩnh.
  - Trong Thuật toán Mo, thứ tự 4 vòng while sai (thu hẹp trước khi mở rộng khiến L > R gây tần suất âm); luôn mở rộng trước, thu hẹp sau.
  - Không rời rạc hóa giá trị trước khi dùng mảng cnt[] trong Thuật toán Mo.
- **Quy trình luyện sâu:**
  1. Cài đặt Trie nhị phân (duyệt từ bit 30 xuống 0) để giải bài Max XOR subarray trong 5 phút.
  2. Thuộc lòng comparator zic-zac cho Mo (block lẻ sort R giảm dần để giảm nửa số bước dịch).
  3. Kiểm tra RAM của mảng child[MAXNODE][26] (~104 MB cho 10^6 nút).
- **Đề thật CPPro tiêu biểu:**
  - `hsg12_thainguyen2026_b4` — **HSG12 Thái Nguyên 2026 - Bài 4: Hệ thống điện** (*Kỳ thi chọn Học sinh giỏi THPT Tỉnh Thái Nguyên 2026*): Rèn nhận diện ctdl: trie, chia căn (sqrt decomposition) & thuật toán mo ở mức HSG THPT (nlogn <=2e5). | Trích dẫn: *"Vì yêu cầu kỹ thuật cân bằng tải của hệ thống, việc phân chia cần có sự cân bằng số trạm biến áp trong các cụm."*
  - `voi2024_b6` — **VOI 24 Bài 6: Bài tập đêm giáng sinh** (*Kỳ thi Học sinh giỏi Quốc gia 2024 Ngày 2*): Rèn nhận diện ctdl: trie, chia căn (sqrt decomposition) & thuật toán mo ở mức ĐTQG/VOI (nlogn <=2e5). | Trích dẫn: *""Khi liệt kê tất cả các dãy mã hóa phân đoạn của dãy $C$ rồi sắp xếp chúng theo thứ tự từ điển ngược thì dãy mã hóa phân đoạn thứ $X$ và dãy mã hóa phân đoạn thứ $Y$ có độ dài tiền tố chung dài nhất…"*

## Phụ lục minh bạch: Danh sách đề PDF-only, Short Markdown & Chưa gán nhãn

Tổng số bài cần lưu ý / kiểm tra thủ công: **413** bài.

| Slug | Tên bài | Chất lượng đề | Độ tin cậy | Nhãn sơ bộ |
|---|---|---|---|---|
| `dtqg_angiang2025_bai2` | ĐTQG An Giang 2025 - Bài 2 | full_md | unclassified | `unclassified` |
| `dtqg_angiang2025_bai4` | ĐTQG An Giang 2025 - Bài 4 | full_md | unclassified | `unclassified` |
| `dtqg_angiang2026_bai3` | ĐTQG An Giang 2026 - Vòng 2 - Bài 3: Garden | full_md | unclassified | `unclassified` |
| `dtqg_angiang2026_bai5` | ĐTQG An Giang 2026 - Vòng 2 - Bài 5: Ball | full_md | unclassified | `unclassified` |
| `dtqg_angiang2026_bai6` | ĐTQG An Giang 2026 - Vòng 2 - Bài 6: CROSS | full_md | low | `implementation` |
| `dtqg_bacninh2025_bai2` | Chọn ĐTQG Bắc Ninh 2025 - Bài 2: Khóa | full_md | unclassified | `unclassified` |
| `dtqg_bacninh2026_bai2` | ĐTQG Bắc Ninh 2026 - Bài 2: So khớp bản đồ | full_md | low | `implementation` |
| `dtqg_bacninh2026_bai3` | ĐTQG Bắc Ninh 2026 - Bài 3: Sửa chữa mạng | full_md | low | `counting_basic_str` |
| `dtqg_bacninh2026_bai5` | ĐTQG Bắc Ninh 2026 - Bài 5: Trò chơi | full_md | low | `implementation` |
| `dtqg_camau2025_b3` | ĐTQG Cà Mau 2025 - Bài 3: Trò chơi kinh doanh | full_md | unclassified | `unclassified` |
| `dtqg_cantho2025_b1` | ĐTQG Cần Thơ 2025 - Bài 1: Biến đổi chuỗi nhị phân | full_md | low | `counting_basic_str` |
| `dtqg_cantho2026_bai3` | ĐTQG Cần Thơ 2026 - Bài 3: Tuyến đường huyết mạch | full_md | unclassified | `unclassified` |
| `dtqg_daklak2025_bai5` | ĐTQG Đăk Lăk 2025 - Bài 5: Trang sức | full_md | unclassified | `unclassified` |
| `dtqg_daklak2026_bai4` | ĐTQG Đăk Lăk 2026 - Bài 4: TẬP THUẦN KHIẾT | full_md | unclassified | `unclassified` |
| `dtqg_danang2026_bai4` | ĐTQG Đà Nẵng 2026 - Bài 4: Trung thu | full_md | unclassified | `unclassified` |
| `dtqg_dhsphn2026_bai1` | ĐTQG Đại học Sư Phạm Hà Nội 2026 - Bài 1: Đếm đoạn | full_md | unclassified | `unclassified` |
| `dtqg_dhsphn2026_bai2` | ĐTQG Đại học Sư Phạm Hà Nội 2026 - Bài 2: Mái che | full_md | low | `binary_search_answer` |
| `dtqg_dhsphn2026_bai3` | ĐTQG Đại học Sư Phạm Hà Nội 2026 - Bài 3: Biến nguyên | full_md | low | `binary_search_basic` |
| `dtqg_dhsphn2026_bai4` | ĐTQG Đại học Sư Phạm Hà Nội 2026 - Bài 4: Đoàn tàu | full_md | low | `binary_search_answer` |
| `dtqg_dhsphn2026_bai6` | ĐTQG Đại học Sư Phạm Hà Nội 2026 - Bài 6: Truyền tin | full_md | unclassified | `unclassified` |
| `dtqg_dhvinh2026_bai6` | ĐTQG Đại học Vinh 2026 - Bài 6: BA TRẠM BAO TÂM | full_md | low | `implementation` |
| `dtqg_dhvinh2026_bai7` | ĐTQG Đại học Vinh 2026 - Bài 7: HIỆU CHỈNH | full_md | low | `implementation` |
| `dtqg_dongnai2025_bai1` | ĐTQG Đồng Nai 2025 - Bài 1: Trạm quan trắc | full_md | unclassified | `unclassified` |
| `dtqg_dongnai2025_bai3` | ĐTQG Đồng Nai 2025 - Bài 3: Bắt chuột | full_md | low | `graph_traversal` |
| `dtqg_dongnai2025_bai4` | ĐTQG Đồng Nai 2025 - Bài 4: Trò chơi | full_md | unclassified | `unclassified` |
| `dtqg_dongnai2025_bai5` | ĐTQG Đồng Nai 2025 - Bài 5: Lồng cá | full_md | unclassified | `unclassified` |
| `dtqg_dongnai2025_bai6` | ĐTQG Đồng Nai 2025 - Bài 6: Hình vuông | full_md | unclassified | `unclassified` |
| `dtqg_dongnai2026_bai1` | ĐTQG Đồng Nai 2026 - Bài 1: Lễ hội ánh sáng | full_md | low | `counting_basic_str` |
| `dtqg_dongnai2026_bai2` | ĐTQG Đồng Nai 2026 - Bài 2: Ổ khóa số | full_md | low | `counting_basic_str` |
| `dtqg_dongnai2026_bai6` | ĐTQG Đồng Nai 2026 - Bài 6: Thu thập mẫu vật | full_md | unclassified | `unclassified` |
| `dtqg_dongthap2025_b1` | ĐTQG Đồng Tháp 2025 - Bài 1: Hệ thống | full_md | unclassified | `unclassified` |
| `dtqg_dongthap2025_b3` | ĐTQG Đồng Tháp 2025 - Bài 3: Hội thảo tối ưu hóa | full_md | low | `implementation` |
| `dtqg_dongthap2025_b5` | ĐTQG Đồng Tháp 2025 - Bài 5: Cứu hộ | full_md | unclassified | `unclassified` |
| `dtqg_dongthap2025_b6` | ĐTQG Đồng Tháp 2025 - Bài 6: Tạo đồ thị | full_md | low | `graph_traversal` |
| `dtqg_dongthap2026_b2` | Chọn ĐTQG Đồng Tháp 2026 - Bài 2 | full_md | unclassified | `unclassified` |
| `dtqg_dongthap2026_b4` | Chọn ĐTQG Đồng Tháp 2026 - Bài 4 | full_md | unclassified | `unclassified` |
| `dtqg_dongthap2026_b5` | Chọn ĐTQG Đồng Tháp 2026 - Bài 5 | full_md | low | `dp_lis_lcs_str` |
| `dtqg_gialai2025_bai1` | ĐTQG Gia Lai 2025 - Bài 1: Doraemon truyền năng lượng | full_md | unclassified | `unclassified` |
| `dtqg_gialai2025_bai6` | ĐTQG Gia Lai 2025 - Bài 6: Robot và trò chơi thu kẹo | full_md | unclassified | `unclassified` |
| `dtqg_gialai2026_bai1` | ĐTQG Gia Lai 2026 - Bài 1: CẶP SỐ BẠN BÈ | full_md | unclassified | `unclassified` |
| `dtqg_gialai2026_bai2` | ĐTQG Gia Lai 2026 - Bài 2: XẾP KHỐI MÀU | full_md | unclassified | `unclassified` |
| `dtqg_gialai2026_bai5` | ĐTQG Gia Lai 2026 - Bài 5: CHIA SẺ TÀI LIỆU | full_md | unclassified | `unclassified` |
| `dtqg_haiphong2025_bai3` | ĐTQG Hải Phòng 2025 - Bài 3: DOMINO | full_md | low | `implementation` |
| `dtqg_haiphong2025_bai4` | ĐTQG Hải Phòng 2025 - Bài 4: SUBSEQ | full_md | unclassified | `unclassified` |
| `dtqg_haiphong2026_bai1` | ĐTQG Hải Phòng 2026 - Bài 1: PUZZLE – Trò chơi xếp hình | full_md | unclassified | `unclassified` |
| `dtqg_haiphong2026_bai5` | ĐTQG Hải Phòng 2026 - Bài 5: CAR – Ô tô tự động | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2025_bangb_b1` | ĐTQG Hà Nội 2025 - Bài 1: Số báo danh (Bảng B) | full_md | low | `counting_basic_str` |
| `dtqg_hanoi2025_bangb_b5` | ĐTQG Hà Nội 2025 - Bài 5: Tìm kho báu (Bảng B) | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2025_bangb_b8` | ĐTQG Hà Nội 2025 - Bài 8: Chia kẹo (Bảng B) | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2026_bai1` | ĐTQG Hà Nội 2026 - Bài 1: Phóng ảnh | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2026_bai2` | ĐTQG Hà Nội 2026 - Bài 2: Dãy hoàn hảo | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2026_bai4` | ĐTQG Hà Nội 2026 - Bài 4: Siêu máy tính | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2026_bai5` | ĐTQG Hà Nội 2026 - Bài 5: Nâng cấp cổng | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2026_bai7` | ĐTQG Hà Nội 2026 - Bài 7: San lấp mặt bằng | full_md | unclassified | `unclassified` |
| `dtqg_hanoi2026_bai9` | ĐTQG Hà Nội 2026 - Bài 9: Tuyến xe | full_md | unclassified | `unclassified` |
| `dtqg_hatinh2026_bai1` | ĐTQG Hà Tĩnh 2026  - Bài 1: Số may mắn | full_md | unclassified | `unclassified` |
| `dtqg_hatinh2026_bai4` | ĐTQG Hà Tĩnh 2026 - Bài 4: Chuyển quà | full_md | low | `dp_basic` |
| `dtqg_hatinh2026_bai6` | ĐTQG Hà Tĩnh 2026 - Bài 6: Thử nghiệm | full_md | low | `graph_traversal` |
| `dtqg_hungyen2025_b1` | ĐTQG Hưng Yên 2025 - Bài 1: Trò chơi nuôi cá | full_md | low | `implementation` |
| `dtqg_hungyen2026_bai1` | ĐTQG Hưng Yên 2026 - Bài 1: Chia bút thưởng | full_md | unclassified | `unclassified` |
| `dtqg_khanhhoa2025_bai4` | ĐTQG Khánh Hoà 2025 - Bài 4: ROBOT AI | full_md | unclassified | `unclassified` |
| `dtqg_khanhhoa2026_bai1` | ĐTQG Khánh Hoà 2026 - Bài 1: So sánh | full_md | unclassified | `unclassified` |
| `dtqg_lamdong2025_b1` | ĐTQG Lâm Đồng 2025 - Bài 1: Thay ký tự | full_md | low | `counting_basic_str` |
| `dtqg_langson2026_bai1` | ĐTQG Lạng Sơn 2026 - Bài 1: SEE | full_md | unclassified | `unclassified` |
| `dtqg_langson2026_bai3` | ĐTQG Lạng Sơn 2026 - Bài 3: CITY | full_md | unclassified | `unclassified` |
| `dtqg_langson2026_bai4` | ĐTQG Lạng Sơn 2026 - Bài 4: Trạm Mẫu Sơn | full_md | unclassified | `unclassified` |
| `dtqg_langson2026_bai6` | ĐTQG Lạng Sơn 2026 - Bài 6: Đánh giá vị trí | full_md | unclassified | `unclassified` |
| `dtqg_laocai2025_bai4` | Chọn ĐTQG Lào Cai 2025 - Bài 4:  Bán hàng | full_md | low | `binary_search_answer` |
| `dtqg_laocai2026_bai4` | ĐTQG Lào Cai 2026 - Bài 4: Đường đua | full_md | unclassified | `unclassified` |
| `dtqg_nghean2026_bai1` | ĐTQG Nghệ An 2026 - Bài 1: Đu Dây Ở Hà Nội | full_md | unclassified | `unclassified` |
| `dtqg_nghean2026_bai3` | ĐTQG Nghệ An 2026 - Bài 3: Danh Sách Ở Đà Lạt | full_md | low | `greedy_sort_interval` |
| `dtqg_ninhbinh2025_bai4` | Chọn ĐTQG Ninh Bình 2025 - Bài 4: DÃY SỐ ĐẶC BIỆT | full_md | unclassified | `unclassified` |
| `dtqg_ninhbinh2026_bai4` | ĐTQG Ninh Bình 2026 - Bài 4: DVIRUS | full_md | unclassified | `unclassified` |
| `dtqg_phutho2025_b1` | ĐTQG Phú Thọ 2025 - Bài 1: Tích số | full_md | unclassified | `unclassified` |
| `dtqg_phutho2025_b6` | ĐTQG Phú Thọ 2025 - Bài 6: Đếm chuỗi con | full_md | low | `counting_basic_str` |
| `dtqg_phutho2026_bai4` | ĐTQG Phú Thọ 2026 - Bài 4: Bàn tròn | full_md | low | `implementation` |
| `dtqg_phutho2026_bai5` | ĐTQG Phú Thọ 2026 - Bài 5: Thu hoạch | full_md | unclassified | `unclassified` |
| `dtqg_ptnk2026_bai3` | ĐTQG PTNK 2026 - Bài 3: Woodlen | full_md | low | `implementation` |
| `dtqg_quangngai2025_b2` | ĐTQG Quảng Ngãi 2025 - Bài 2: Thu hoạch | full_md | unclassified | `unclassified` |
| `dtqg_quangngai2025_b3` | ĐTQG Quảng Ngãi 2025 - Bài 3: Thuê nhân viên | full_md | unclassified | `unclassified` |
| `dtqg_quangngai2025_b4` | ĐTQG Quảng Ngãi 2025 - Bài 4 | full_md | unclassified | `unclassified` |
| `dtqg_quangngai2025_b6` | ĐTQG Quảng Ngãi 2025 - Bài 6 | full_md | low | `graph_traversal` |
| `dtqg_quangngai2026_bai2` | ĐTQG Quảng Ngãi 2026 - Bài 2: RENLUYEN | full_md | unclassified | `unclassified` |
| `dtqg_quangngai2026_bai4` | ĐTQG Quảng Ngãi 2026 - Bài 4: TIEPSUC | full_md | unclassified | `unclassified` |
| `dtqg_quangngai2026_bai5` | ĐTQG Quảng Ngãi 2026 - Bài 5: PHANKHU | full_md | low | `binary_search_answer` |
| `dtqg_quangninh2025_b1` | ĐTQG Quảng Ninh 2025 - Bài 1: Liên minh | full_md | unclassified | `unclassified` |
| `dtqg_quangninh2025_b3` | ĐTQG Quảng Ninh 2025 - Bài 3: Đoạn phủ mạnh | full_md | low | `binary_search_answer` |
| `dtqg_quangninh2026_bai3` | ĐTQG Quảng Ninh 2026 - Bài 3: TRUYỀN TIN | full_md | low | `counting_basic_str` |
| `dtqg_quangninh2026_bai4` | ĐTQG Quảng Ninh 2026 - Bài 4: ROBOT | full_md | unclassified | `unclassified` |
| `dtqg_quangtri2025_b1` | ĐTQG Quảng Trị 2025 - Vòng 1 - Bài 1: Trò chơi tập thể | full_md | low | `implementation` |
| `dtqg_quangtri2025_b2` | ĐTQG Quảng Trị 2025 - Vòng 1 - Bài 2: Hành lang an toàn | full_md | low | `implementation` |
| `dtqg_quangtri2026_bai3` | ĐTQG Quảng Trị 2026 - Bài 3: SUPPLYTREE | full_md | unclassified | `unclassified` |
| `dtqg_quangtri2026_bai5` | ĐTQG Quảng Trị 2026 - Bài 5: SEPA | full_md | unclassified | `unclassified` |
| `dtqg_quangtri2026_bai6` | ĐTQG Quảng Trị 2026 - Bài 6: VINNEXT | full_md | unclassified | `unclassified` |
| `dtqg_sonla2025_b1` | ĐTQG Sơn La 2025 - Bài 1: Số may mắn | full_md | unclassified | `unclassified` |
| `dtqg_sonla2025_b3` | ĐTQG Sơn La 2025 - Bài 3: Những người nổi tiếng | full_md | unclassified | `unclassified` |
| `dtqg_sonla2025_b5` | ĐTQG Sơn La 2025 - Bài 5: Ánh sáng và hoa | full_md | unclassified | `unclassified` |
| `dtqg_sonla2025_b6` | ĐTQG Sơn La 2025 - Bài 6: Tự động hóa | full_md | low | `implementation` |
| `dtqg_sonla2026_bai2` | ĐTQG Sơn La 2026 - Bài 2: Nén mô hình | full_md | unclassified | `unclassified` |
| `dtqg_sonla2026_bai3` | ĐTQG Sơn La 2026 - Bài 3: Dãy con dài nhất | full_md | unclassified | `unclassified` |
| `dtqg_sonla2026_bai6` | ĐTQG Sơn La 2026 - Bài 6: Kiểm tra chất lượng | full_md | unclassified | `unclassified` |
| `dtqg_thainguyen2025_b1` | ĐTQG Thái Nguyên 2025 - Bài 1: Mật khẩu | full_md | low | `counting_basic_str` |
| `dtqg_thainguyen2025_b3` | ĐTQG Thái Nguyên 2025 - Bài 3: Sắp xếp nhân sự | full_md | low | `greedy_sort_interval` |
| `dtqg_thanhhoa2025_bai2` | Chọn ĐTQG Thanh Hoá 2025 - Bài 2: ZEN | full_md | low | `implementation` |
| `dtqg_thanhhoa2025_bai5` | Chọn ĐTQG Thanh Hoá 2025 - Bài 5: SUPERIOR | full_md | unclassified | `unclassified` |
| `dtqg_thanhhoa2026_bai1` | ĐTQG Thanh Hoá 2026 - Bài 1: ĐƯỜNG ĐI | full_md | unclassified | `unclassified` |
| `dtqg_tphcm2025_b1` | ĐTQG TP.HCM 2025 - Ngày 1 - Bài 1: Bản đồ cổ | full_md | unclassified | `unclassified` |
| `dtqg_tphcm2025_b5` | ĐTQG TP.HCM 2025 - Ngày 2 - Bài 2: Ảnh đẹp | full_md | unclassified | `unclassified` |
| `dtqg_tphcm2026_bai1` | ĐTQG TPHCM 2026 - Bài 1: EMBED | full_md | low | `binary_search_answer` |
| `dtqg_tphcm2026_bai3` | ĐTQG TPHCM 2026 - Bài 3: DATACENTER | full_md | unclassified | `unclassified` |
| `dtqg_tphcm2026_bai4` | ĐTQG TPHCM 2026 - Bài 4: NEURON | full_md | low | `implementation` |
| `dtqg_tuyenquang2025_b1` | ĐTQG Tuyên Quang 2025 - Bài 1: Calo | full_md | low | `binary_search_answer` |
| `dtqg_tuyenquang2025_b4` | ĐTQG Tuyên Quang 2025 - Bài 4: Song ca | full_md | low | `dp_basic` |
| `dtqg_tuyenquang2026_bai1` | ĐTQG Tuyên Quang 2026 - Bài 1: Chẵn - lẻ | full_md | unclassified | `unclassified` |
| `dtqg_vinhlong2025_b4` | ĐTQG Vĩnh Long 2025 - Bài 4: In tài liệu | full_md | unclassified | `unclassified` |
| `dtqg_vinhlong2025_b5` | ĐTQG Vĩnh Long 2025 - Bài 5: Dãy con | full_md | unclassified | `unclassified` |
| `dtqg_vinhlong2026_bai1` | ĐTQG Vĩnh Long 2026 - Bài 1: Giải Mã Tín Hiệu - ADIGIT2027 | full_md | unclassified | `unclassified` |
| `dtqg_vinhlong2026_bai6` | ĐTQG Vĩnh Long 2026 - Bài 6: Bảo vệ môi trường - VBUSS27 | full_md | low | `graph_traversal` |
| `hsg12_angiang2026_b1` | HSG12 An Giang 2026 - Bài 1: Biến đổi | full_md | low | `implementation` |
| `hsg12_angiang2026_b3` | HSG12 An Giang 2026 - Bài 3: Dãy con | full_md | unclassified | `unclassified` |
| `hsg12_bacninh2026_b1` | HSG12 Bắc Ninh 2026 - Bài 1: Độ lệch | full_md | unclassified | `unclassified` |
| `hsg12_bacninh2026_b2` | HSG12 Bắc Ninh 2026 - Bài 2: Xóa số | full_md | low | `implementation` |
| `hsg12_bacninh2026_b3` | HSG12 Bắc Ninh 2026 - Bài 3: Mật khẩu | full_md | low | `counting_basic_str` |
| `hsg12_camau2026_b2` | HSG12 Cà Mau 2026 - Bài 2: Hình hộp | full_md | unclassified | `unclassified` |
| `hsg12_cantho2026_b1` | HSG12 Cần Thơ 2026 - Bài 1: Khu vườn | full_md | unclassified | `unclassified` |
| `hsg12_cantho2026_b2` | HSG12 Cần Thơ 2026 - Bài 2: Dãy đèn | full_md | low | `implementation` |
| `hsg12_cantho2026_b3` | HSG12 Cần Thơ 2026 - Bài 3: Dãy số | full_md | low | `implementation` |
| `hsg12_cantho2026_b4` | HSG12 Cần Thơ 2026 - Bài 4: Vòng tròn | full_md | low | `dp_basic` |
| `hsg12_cantho2026_b5` | HSG12 Cần Thơ 2026 - Bài 5: Mạng máy tính | full_md | unclassified | `unclassified` |
| `hsg12_daklak2026_b1` | HSG12 Đắk Lắk 2026 - Bài 1: Phương trình | full_md | unclassified | `unclassified` |
| `hsg12_daklak2026_b2` | HSG12 Đắk Lắk 2026 - Bài 2: Mật khẩu | full_md | low | `counting_basic_str` |
| `hsg12_daklak2026_b3` | HSG12 Đắk Lắk 2026 - Bài 3: Dãy số | full_md | unclassified | `unclassified` |
| `hsg12_daklak2026_b4` | HSG12 Đắk Lắk 2026 - Bài 4: Trò chơi | full_md | unclassified | `unclassified` |
| `hsg12_dienbien2026_b2` | HSG12 Điện Biên 2026 - Bài 2: Cặp số | full_md | unclassified | `unclassified` |
| `hsg12_dongnai2026_banga_b1` | HSG12 Đồng Nai 2026 - Bài 1: Phát quà (Bảng A) | full_md | low | `implementation` |
| `hsg12_dongnai2026_banga_b3` | HSG12 Đồng Nai 2026 - Bài 3: Cảm biến (Bảng A) | full_md | low | `implementation` |
| `hsg12_dongnai2026_banga_b4` | HSG12 Đồng Nai 2026 - Bài 4: Phi tiêu (Bảng A) | full_md | unclassified | `unclassified` |
| `hsg12_dongnai2026_bangb_b1` | HSG12 Đồng Nai 2026 - Bài 1: Số may mắn (Bảng B) | full_md | unclassified | `unclassified` |
| `hsg12_dongnai2026_bangb_b2` | HSG12 Đồng Nai 2026 - Bài 2: Hội trại (Bảng B) | full_md | low | `counting_basic_str` |
| `hsg12_dongnai2026_bangb_b3` | HSG12 Đồng Nai 2026 - Bài 3: Thiết bị bay (Bảng B) | full_md | unclassified | `unclassified` |
| `hsg12_dongthap2026_b2` | HSG12 Đồng Tháp 2026 - Bài 2: Bộ ba số nguyên | full_md | unclassified | `unclassified` |
| `hsg12_dongthap2026_b3` | HSG12 Đồng Tháp 2026 - Bài 3: Kế hoạch xây dựng | full_md | unclassified | `unclassified` |
| `hsg12_dongthap2026_b4` | HSG12 Đồng Tháp 2026 - Bài 4: Hội thảo | full_md | low | `implementation` |
| `hsg12_gialai2026_b3` | HSG12 Gia Lai 2026 - Bài 3: Chọn quà | full_md | unclassified | `unclassified` |
| `hsg12_gialai2026_b4` | HSG12 Gia Lai 2026 - Bài 4: Tải ứng dụng | full_md | unclassified | `unclassified` |
| `hsg12_haiphong2026_b3` | HSG12 Hải Phòng 2026 - Bài 3: Tìm cặp số | full_md | low | `implementation` |
| `hsg12_haiphong2026_b4` | HSG12 Hải Phòng 2026 - Bài 4: Xóa xâu | full_md | low | `counting_basic_str` |
| `hsg12_haiphong2026_b5` | HSG12 Hải Phòng 2026 - Bài 5: Tìm kiếm | full_md | unclassified | `unclassified` |
| `hsg12_haiphong2027_b1` | HSG12 Hải Phòng 2027 - Bài 1: Xâu cân bằng | full_md | low | `counting_basic_str` |
| `hsg12_haiphong2027_b2` | HSG12 Hải Phòng 2027 - Bài 2: Số may mắn | full_md | low | `nt_div_gcd` |
| `hsg12_hanoi2026_b1` | HSG12 Hà Nội 2026 - Bài 1: Trí tuệ nhân tạo | full_md | unclassified | `unclassified` |
| `hsg12_hanoi2026_b2` | HSG12 Hà Nội 2026 - Bài 2: Đèn lồng | full_md | unclassified | `unclassified` |
| `hsg12_hanoi2027_b1` | HSG12 Hà Nội 2027 - Bài 1: Lát sàn | full_md | unclassified | `unclassified` |
| `hsg12_hanoi2027_b2` | HSG12 Hà Nội 2027 - Bài 2: Thanh kiếm | full_md | unclassified | `unclassified` |
| `hsg12_hanoi2027_b5` | HSG12 Hà Nội 2027 - Bài 5: Chia nhóm | full_md | unclassified | `unclassified` |
| `hsg12_hatinh2026_b2` | HSG12 Hà Tĩnh 2026 - Bài 2: Số cặp nhảy | full_md | unclassified | `unclassified` |
| `hsg12_hatinh2026_b3` | HSG12 Hà Tĩnh 2026 - Bài 3: Hành trình cứu trợ | full_md | unclassified | `unclassified` |
| `hsg12_hue2026_b2` | HSG12 Huế 2026 - Bài 2: Bảng số | full_md | low | `implementation` |
| `hsg12_hue2026_b4` | HSG12 Huế 2026 - Bài 4: Trồng cây | full_md | unclassified | `unclassified` |
| `hsg12_hungyen2026_b1` | HSG12 Hưng Yên 2026 - Bài 1: Chia dư k | full_md | unclassified | `unclassified` |
| `hsg12_hungyen2026_b2` | HSG12 Hưng Yên 2026 - Bài 2: Lệch nhỏ nhất | full_md | low | `counting_basic_str` |
| `hsg12_hungyen2026_b3` | HSG12 Hưng Yên 2026 - Bài 3: Số lớn nhất | full_md | low | `counting_basic_str` |
| `hsg12_khanhhoa2026_b1` | HSG12 Khánh Hòa 2026 - Bài 1: Tổng phân số | full_md | unclassified | `unclassified` |
| `hsg12_khanhhoa2026_b2` | HSG12 Khánh Hòa 2026 - Bài 2: Dãy tăng liên tiếp | full_md | low | `implementation` |
| `hsg12_khanhhoa2026_b4` | HSG12 Khánh Hòa 2026 - Bài 4: Mảnh đất trồng cây | full_md | low | `adhoc_constructive_game` |
| `hsg12_lamdong2026_b1` | HSG12 Lâm Đồng 2026 - Bài 1: Xâu con | full_md | low | `counting_basic_str` |
| `hsg12_lamdong2026_b3` | HSG12 Lâm Đồng 2026 - Bài 3: Mật mã | full_md | unclassified | `unclassified` |
| `hsg12_lamdong2026_b4` | HSG12 Lâm Đồng 2026 - Bài 4: Du lịch | full_md | unclassified | `unclassified` |
| `hsg12_laocai2026_b2` | HSG12 Lào Cai 2026 - Bài 2: Tìm chuỗi kí tự | full_md | low | `counting_basic_str` |
| `hsg12_laocai2026_b4` | HSG12 Lào Cai 2026 - Bài 4: Trung vị của dãy số | full_md | unclassified | `unclassified` |
| `hsg12_nghean2026_banga_b2` | HSG12 Nghệ An 2026 - Bài 2: NHIÊN LIỆU (Bảng A) | full_md | unclassified | `unclassified` |
| `hsg12_nghean2026_bangb_b1` | HSG12 Nghệ An 2026 - Bài 1: CHÍNH PHƯƠNG (Bảng B) | full_md | unclassified | `unclassified` |
| `hsg12_nghean2026_bangb_b3` | HSG12 Nghệ An 2026 - Bài 3: NHIÊN LIỆU (Bảng B) | full_md | unclassified | `unclassified` |
| `hsg12_phutho2026_b4` | HSG12 Phú Thọ 2026 - Bài 4: Ăn vặt | full_md | unclassified | `unclassified` |
| `hsg12_quangngai2026_b1` | HSG12 Quảng Ngãi 2026 - Bài 1 | full_md | unclassified | `unclassified` |
| `hsg12_quangngai2026_b3` | HSG12 Quảng Ngãi 2026 - Bài 3 | full_md | unclassified | `unclassified` |
| `hsg12_quangninh2027_b2` | HSG12 Quảng Ninh 2027 - Bài 2: Chuyển hàng | full_md | unclassified | `unclassified` |
| `hsg12_quangtri2026_b1` | HSG12 Quảng Trị 2026 - Bài 1: Trò chơi điện tử | full_md | unclassified | `unclassified` |
| `hsg12_quangtri2026_b2` | HSG12 Quảng Trị 2026 - Bài 2: Thẻ bài | full_md | low | `counting_basic_str` |
| `hsg12_quangtri2026_b3` | HSG12 Quảng Trị 2026 - Bài 3: Phần tử thiếu | full_md | low | `counting_basic_str` |
| `hsg12_quangtri2027_b1` | HSG12 Quảng Trị 2027 - Bài 1: Đêm hoa đăng | full_md | low | `implementation` |
| `hsg12_quangtri2027_b2` | HSG12 Quảng Trị 2027 - Bài 2: Tổng lợi nhuận lớn nhất | full_md | low | `implementation` |
| `hsg12_thainguyen2026_b1` | HSG12 Thái Nguyên 2026 - Bài 1: Hội xuân | full_md | low | `binary_search_answer` |
| `hsg12_thanhhoa2027_b2` | HSG12 Thanh Hóa 2027 - Bài 2: Đội tình nguyện viên | full_md | unclassified | `unclassified` |
| `hsg12_thanhhoa2027_b3` | HSG12 Thanh Hóa 2027 - Bài 3: Nóng lên | full_md | unclassified | `unclassified` |
| `hsg12_tphochiminh2026_b2` | HSG12 Thành phố Hồ Chí Minh 2026 - Bài 2: Lễ hội | full_md | unclassified | `unclassified` |
| `hsg12_tuyenquang2026_b1` | HSG12 Tuyên Quang 2026 - Bài 1: Cặp số chẵn | full_md | unclassified | `unclassified` |
| `hsg12_vinhlong2026_b2` | HSG12 Vĩnh Long 2026 - Bài 2: Chênh lệch | full_md | low | `implementation` |
| `hsg9_angiang2026_b1` | HSG9 An Giang 2026 - Bài 1: Ngôi nhà | full_md | unclassified | `unclassified` |
| `hsg9_angiang2026_b2` | HSG9 An Giang 2026 - Bài 2: Vị trí | full_md | unclassified | `unclassified` |
| `hsg9_angiang2026_b3` | HSG9 An Giang 2026 - Bài 3: Chuẩn hoá | full_md | unclassified | `unclassified` |
| `hsg9_camau2026_b1` | HSG9 Cà Mau 2026 - Bài 1: Xếp phòng | full_md | unclassified | `unclassified` |
| `hsg9_cantho2026_b1` | HSG9 Cần Thơ 2026 - Bài 1: Đáp án đúng | full_md | low | `counting_basic_str` |
| `hsg9_cantho2026_b3` | HSG9 Cần Thơ 2026 - Bài 3: Quà tri ân | full_md | unclassified | `unclassified` |
| `hsg9_cantho2026_b4` | HSG9 Cần Thơ 2026 - Bài 4: Tưới cây | full_md | unclassified | `unclassified` |
| `hsg9_daklak2026_b1` | HSG9 Đắk Lắk 2026 - Bài 1: Hình chữ nhật | full_md | unclassified | `unclassified` |
| `hsg9_daklak2026_b3` | HSG9 Đắk Lắk 2026 - Bài 3: Phần thưởng | full_md | unclassified | `unclassified` |
| `hsg9_daklak2026_b4` | HSG9 Đắk Lắk 2026 - Bài 4: Truy vấn xâu đối xứng | full_md | low | `counting_basic_str` |
| `hsg9_danang2026_b1` | HSG9 Đà Nẵng 2026 - Bài 1: ROBOT | full_md | unclassified | `unclassified` |
| `hsg9_danang2026_b3` | HSG9 Đà Nẵng 2026 - Bài 3: VẬN CHUYỂN | full_md | unclassified | `unclassified` |
| `hsg9_dienbien2026_b1` | HSG9 Điện Biên 2026 - Bài 1: Giai thừa | full_md | unclassified | `unclassified` |
| `hsg9_dienbien2026_b4` | HSG9 Điện Biên 2026 - Bài 4: Đếm cặp | full_md | low | `greedy_sort_interval` |
| `hsg9_gialai2026_b2` | HSG9 Gia Lai 2026 - Bài 2: Xóa tập tin | full_md | low | `counting_basic_str` |
| `hsg9_haiphong2026_b2` | HSG9 Hải Phòng 2026 - Bài 2 | full_md | unclassified | `unclassified` |
| `hsg9_haiphong2026_b4` | HSG9 Hải Phòng 2026 - Bài 4 | full_md | low | `binary_search_answer` |
| `hsg9_haiphong2026_b5` | HSG9 Hải Phòng 2026 - Bài 5 | full_md | unclassified | `unclassified` |
| `hsg9_hanoi2026_b1` | HSG9 Hà Nội 2026 - Bài 1: Chợ xuân | full_md | unclassified | `unclassified` |
| `hsg9_hanoi2026_b2` | HSG9 Hà Nội 2026 - Bài 2: Cân bằng | full_md | low | `counting_basic_str` |
| `hsg9_hanoi2026_b5` | HSG9 Hà Nội 2026 - Bài 5: Bắn súng | full_md | unclassified | `unclassified` |
| `hsg9_hatinh2026_b1` | HSG9 Hà Tĩnh 2026 - Bài 1: Đếm cặp số | full_md | unclassified | `unclassified` |
| `hsg9_hatinh2026_b3` | HSG9 Hà Tĩnh 2026 - Bài 3: Giá trị lớn nhất | full_md | unclassified | `unclassified` |
| `hsg9_hatinh2026_b4` | HSG9 Hà Tĩnh 2026 - Bài 4: Trung vị | full_md | unclassified | `unclassified` |
| `hsg9_hungyen2026_b1` | HSG9 Hưng Yên 2026 - Bài 1: Vườn nhãn | full_md | unclassified | `unclassified` |
| `hsg9_hungyen2026_b4` | HSG9 Hưng Yên 2026 - Bài 4: Khu rừng phi lao | full_md | low | `implementation` |
| `hsg9_hungyen2027_b2` | HSG9 Hưng Yên 2027 - Bài 2: Phần thưởng | full_md | low | `implementation` |
| `hsg9_hungyen2027_b3` | HSG9 Hưng Yên 2027 - Bài 3: Cặp từ đảo chữ | full_md | low | `counting_basic_str` |
| `hsg9_langson2026_b2` | HSG9 Lạng Sơn 2026 - Bài 2: Mật khẩu mạnh | full_md | low | `counting_basic_str` |
| `hsg9_langson2026_b3` | HSG9 Lạng Sơn 2026 - Bài 3: Trạm phát sóng | full_md | low | `implementation` |
| `hsg9_laocai2026_b2` | HSG9 Lào Cai 2026 - Bài 2 | full_md | low | `counting_basic_str` |
| `hsg9_nghean2026_b3` | HSG9 Nghệ An 2026 - Bài 3: Đóng gói sản phẩm | full_md | unclassified | `unclassified` |
| `hsg9_nghean2027_banga_b2` | HSG9 Nghệ An 2027 - Bảng A - Bài 2: Đếm cặp số hạng | full_md | unclassified | `unclassified` |
| `hsg9_nghean2027_banga_b3` | HSG9 Nghệ An 2027 - Bảng A - Bài 3: Thống kê mức sử dụng điện | full_md | unclassified | `unclassified` |
| `hsg9_nghean2027_banga_b4` | HSG9 Nghệ An 2027 - Bảng A - Bài 4: Chọn số trên ba dãy số | full_md | low | `binary_search_basic` |
| `hsg9_nghean2027_bangb_b2` | HSG9 Nghệ An 2027 - Bảng B - Bài 2: Bộ sưu tập thẻ | full_md | unclassified | `unclassified` |
| `hsg9_nghean2027_bangb_b4` | HSG9 Nghệ An 2027 - Bảng B - Bài 4: Thống kê mức sử dụng điện | full_md | unclassified | `unclassified` |
| `hsg9_ninhbinh2026_b1` | HSG9 Ninh Bình 2026 - Bài 1: Hình chữ nhật | full_md | unclassified | `unclassified` |
| `hsg9_phutho2026_b1` | HSG9 Phú Thọ 2026 - Bài 1: Lát sàn | full_md | unclassified | `unclassified` |
| `hsg9_phutho2026_b2` | HSG9 Phú Thọ 2026 - Bài 2: Mật mã | full_md | low | `counting_basic_str` |
| `hsg9_phutho2026_b3` | HSG9 Phú Thọ 2026 - Bài 3: Đếm số cặp nghiệm | full_md | unclassified | `unclassified` |
| `hsg9_phutho2026_b4` | HSG9 Phú Thọ 2026 - Bài 4: Hiệu lớn nhất | full_md | low | `binary_search_answer` |
| `hsg9_quangngai2026_b1` | HSG9 Quảng Ngãi 2026 - Bài 1 | full_md | unclassified | `unclassified` |
| `hsg9_quangngai2026_b2` | HSG9 Quảng Ngãi 2026 - Bài 2 | full_md | unclassified | `unclassified` |
| `hsg9_quangngai2026_b3` | HSG9 Quảng Ngãi 2026 - Bài 3 | full_md | unclassified | `unclassified` |
| `hsg9_quangninh2026_b1` | HSG9 Quảng Ninh 2026 - Bài 1: Tiền công | full_md | unclassified | `unclassified` |
| `hsg9_quangninh2026_b2` | HSG9 Quảng Ninh 2026 - Bài 2: Giá trị | full_md | unclassified | `unclassified` |
| `hsg9_quangtri2026_b2` | HSG9 Quảng Trị 2026 - Bài 2: Đếm từ | full_md | low | `counting_basic_str` |
| `hsg9_quangtri2026_b3` | HSG9 Quảng Trị 2026 - Bài 3: Hộp quà | full_md | low | `implementation` |
| `hsg9_tayninh2026_b1` | HSG9 Tây Ninh 2026 - Bài 1: Chia quả | full_md | unclassified | `unclassified` |
| `hsg9_tayninh2026_b2` | HSG9 Tây Ninh 2026 - Bài 2: Chuỗi lễ hội | full_md | low | `counting_basic_str` |
| `hsg9_thainguyen2026_b2` | HSG9 Thái Nguyên 2026 - Bài 2: Quà tặng Hội xuân | full_md | unclassified | `unclassified` |
| `hsg9_thainguyen2026_b3` | HSG9 Thái Nguyên 2026 - Bài 3: Mật mã Hội xuân | full_md | low | `counting_basic_str` |
| `hsg9_thanhhoa2026_b3` | HSG9 Thanh Hóa 2026 - Bài 3: Dãy số | full_md | low | `binary_search_answer` |
| `hsg9_thanhhoa2027_b1` | HSG9 Thanh Hóa 2027 - Bài 1: Nhật ký trạm đo | full_md | unclassified | `unclassified` |
| `hsg9_thanhhoa2027_b3` | HSG9 Thanh Hóa 2027 - Bài 3: Lịch phòng thực hành | full_md | low | `implementation` |
| `hsg9_tuyenquang2026_b1` | HSG9 Tuyên Quang 2026 - Bài 1: Trò chơi | full_md | unclassified | `unclassified` |
| `hsg9_tuyenquang2026_b4` | HSG9 Tuyên Quang 2026 - Bài 4: Chụp ảnh | full_md | low | `dp_basic` |
| `hsg9_vinhlong2026_b1` | HSG9 Vĩnh Long 2026 - Bài 1: Bài toán năng lượng | full_md | unclassified | `unclassified` |
| `hsg9_vinhlong2026_b2` | HSG9 Vĩnh Long 2026 - Bài 2: Quy hoạch mảnh đất hình thang | full_md | unclassified | `unclassified` |
| `olympic_vnu2026_b2` | Olympic ĐHQGHN 2026 - Bài 2: Xâu nén | full_md | low | `counting_basic_str` |
| `thhv_2026_k10_bai2` | Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 10 - Bài 2: Áo ấm | full_md | unclassified | `unclassified` |
| `thhv_2026_k10_bai3` | Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 10 - Bài 3: Tiệc trên núi | full_md | low | `counting_basic_str` |
| `thhv_2026_k11_bai1` | Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 11 - Bài 1: Đếm đảo | full_md | unclassified | `unclassified` |
| `thhv_2026_k11_bai2` | Trại hè Hùng Vương lần thứ XX Năm 2026 - Khối 11 - Bài 2: Chọn đội | full_md | unclassified | `unclassified` |
| `tht26_kvbt_giaithua` | THT KV Miền Bắc & Trung 2026: Giai thừa | full_md | unclassified | `unclassified` |
| `tht_bk_hcm_26_c2_bai1` | Bài 1: GIAO LƯU TIN HỌC TRẺ | full_md | low | `implementation` |
| `tht_bk_hcm_26_c2_bai2` | Bài 2: HÒA NHỊP ÁNH SÁNG | full_md | low | `counting_basic_str` |
| `tht_bk_hcm_26_c2_bai3` | Bài 3: TRUNG TÂM DỮ LIỆU AI | full_md | unclassified | `unclassified` |
| `tht_miennam_2026_matran` | THT KV Miền Nam 2026: Ma Trận | full_md | low | `adhoc_constructive_game` |
| `ts10_26_db_bai4` | TS10 Điện Biên 2026 - Bài 4: Đếm cặp | full_md | unclassified | `unclassified` |
| `ts10_26_dongnai_bai2` | TS10 Đồng Nai 2026 - Phần II - Bài 1: Thu hoạch lúa | full_md | unclassified | `unclassified` |
| `ts10_26_dongnai_bai3` | TS10 Đồng Nai 2026 - Phần II - Bài 2: Thi đấu cờ vua | full_md | low | `counting_basic_str` |
| `ts10_26_dongnai_bai5` | TS10 Đồng Nai 2026 - Phần II - Bài 4: Dãy chữ số | full_md | unclassified | `unclassified` |
| `ts10_26_ht_bai3` | TS10 Hà Tĩnh 2026 - Bài 3: Hệ thống tưới | full_md | unclassified | `unclassified` |
| `ts10_26_ht_bai4` | TS10 Hà Tĩnh 2026 - Bài 4: Thu năng lượng | full_md | low | `binary_search_answer` |
| `ts10_26_hy_bai3` | TS10 Hưng Yên 2026 – Bài 3: Du lịch | full_md | low | `greedy_sort_interval` |
| `ts10_26_hy_bai4` | TS10 Hưng Yên 2026 – Bài 4: Số Fibonacci | full_md | unclassified | `unclassified` |
| `ts10_26_hy_bai5` | TS10 Hưng Yên 2026 – Bài 5: Trạm tín hiệu | full_md | low | `binary_search_answer` |
| `ts10_angiang2026_bai1` | TS10 An Giang 2026 - Bài 1: Số lớn nhất | full_md | low | `counting_basic_str` |
| `ts10_angiang2026_bai2` | TS10 An Giang 2026 - Bài 2: Dãy số | full_md | unclassified | `unclassified` |
| `ts10_baclieu2025_bai2` | TS10 Bạc Liêu 2025 - Bài 2: NGUYỆN VỌNG TỐI ƯU | full_md | unclassified | `unclassified` |
| `ts10_bacninh2026_bai2` | TS10 Bắc Ninh 2026 - Bài 2: Bức Tranh | full_md | unclassified | `unclassified` |
| `ts10_bacninh2026_bai4` | TS10 Bắc Ninh 2026 - Bài 4: Trao thưởng | full_md | unclassified | `unclassified` |
| `ts10_bariavungtau2025_bai4` | TS10 Bà Rịa - Vũng Tàu 2025 - Bài 4: Ôn tập | full_md | unclassified | `unclassified` |
| `ts10_bentre2025_bai2` | TS10 Bến Tre 2025 - Bài 2: TỔNG LỚN NHẤT | full_md | unclassified | `unclassified` |
| `ts10_bentre2025_bai3` | TS10 Bến Tre 2025 - Bài 3: CHIA GIẤY | full_md | unclassified | `unclassified` |
| `ts10_bentre2025_bai4` | TS10 Bến Tre 2025 - Bài 4: XÂU ĐỐI XỨNG | full_md | low | `counting_basic_str` |
| `ts10_cantho2026_bai1` | TS10 Cần Thơ 2026 - Bài 1: Cước phí | full_md | unclassified | `unclassified` |
| `ts10_cantho2026_bai2` | TS10 Cần Thơ 2026 - Bài 2: Số lượng hàng tồn kho | full_md | unclassified | `unclassified` |
| `ts10_cantho2026_bai3` | TS10 Cần Thơ 2026 - Bài 3: Tam giác | full_md | low | `dp_basic` |
| `ts10_cantho2026_bai4` | TS10 Cần Thơ 2026 - Bài 4: Trạm dừng chân | full_md | unclassified | `unclassified` |
| `ts10_cantho2026_bai5` | TS10 Cần Thơ 2026 - Bài 5: Vé xem phim | full_md | unclassified | `unclassified` |
| `ts10_dalak_01` | TS10 Đăk Lăk 2026 - Bài 1: Tính chẵn lẻ | full_md | low | `adhoc_constructive_game` |
| `ts10_dalak_02` | TS10 Đăk Lăk 2026 - Bài 2: Lễ hội sầu riêng | full_md | low | `counting_basic_str` |
| `ts10_dalak_04` | TS10 Đăk Lăk 2026 - Bài 4: Tưới cây | full_md | low | `binary_search_answer` |
| `ts10_danang2025_bai3` | TS10 Đà Nẵng 2025 - Bài 3: Năng lượng | full_md | low | `implementation` |
| `ts10_danang2026_bai3` | TS10 Đà Nẵng - 2026 - Bài 3: Giao thông | full_md | unclassified | `unclassified` |
| `ts10_danang2026_bai4` | TS10 Đà Nẵng - 2026 - Bài 4: Lễ hội ánh sáng | full_md | unclassified | `unclassified` |
| `ts10_dhkhhue2026_bai1` | TS10 ĐHKH Huế 2026 - Bài 1: Tiền tiết kiệm | full_md | unclassified | `unclassified` |
| `ts10_dhkhhue2026_bai3` | TS10 ĐHKH Huế 2026 - Bài 3: Sữa bò | full_md | unclassified | `unclassified` |
| `ts10_dhsp2025_bai2` | TS10 Chuyên ĐHSP Hà Nội 2025 - Bài 2: TIEPSUC - Chạy tiếp sức | full_md | low | `binary_search_answer` |
| `ts10_dhsphn2026_bai4` | TS10 ĐHSP Hà Nội 2026 - Bài 4: Phòng thủ bầu trời | full_md | low | `implementation` |
| `ts10_dhvinh2026_bai2` | TS10 Đại học Vinh 2026 - Bài 2: World Cup | full_md | low | `counting_basic_str` |
| `ts10_dhvinh2026_bai3` | TS10 Đại học Vinh 2026 - Bài 3: Trạm sạc xe điện | full_md | low | `binary_search_answer` |
| `ts10_dhvinh2026_bai4` | TS10 Đại học Vinh 2026 - Bài 4: Robot thi đấu | full_md | unclassified | `unclassified` |
| `ts10_dongthap2025_bai1` | TS10 Đồng Tháp 2025 - Bài 1: (3,0 điểm) GHÉP SỐ | full_md | unclassified | `unclassified` |
| `ts10_dongthap2025_bai3` | TS10 Đồng Tháp 2025 - Bài 3: (3,0 điểm) ĐO TỐC ĐỘ | full_md | unclassified | `unclassified` |
| `ts10_dongthap2026_bai2` | TS10 Đồng Tháp 2026 - Bài 2: Chiếc giày thất lạc | full_md | unclassified | `unclassified` |
| `ts10_dongthap2026_bai3` | TS10 Đồng Tháp 2026 - Bài 3: Tin nhắn bí mật | full_md | low | `counting_basic_str` |
| `ts10_gialai2026_bai2` | TS10 Gia Lai - 2026 - Bài 2: Xếp sách | full_md | low | `adhoc_constructive_game` |
| `ts10_gialai2026_bai3` | TS10 Gia Lai - 2026 - Bài 3: Mua nước | full_md | unclassified | `unclassified` |
| `ts10_haiduong2025_bai1` | TS10 Hải Dương 2025 - Bài 1: Hành trình ngắn nhất | full_md | unclassified | `unclassified` |
| `ts10_haiduong2025_bai3` | TS10 Hải Dương 2025 - Bài 3: Dãy con lớn nhất | full_md | unclassified | `unclassified` |
| `ts10_haiphong2026_bai1` | TS10 Hải Phòng 2026 - Bài 1 | full_md | low | `dp_basic` |
| `ts10_haiphong2026_bai2` | TS10 Hải Phòng 2026 - Bài 2 | full_md | low | `counting_basic_str` |
| `ts10_haiphong2026_bai3` | TS10 Hải Phòng 2026 - Bài 3 | full_md | unclassified | `unclassified` |
| `ts10_hochiminh2026_bai3` | TS10 TP. Hồ Chí Minh - 2026 - Bài 3: Phân loại | full_md | low | `counting_basic_str` |
| `ts10_khanhhoa2026_bai3` | TS10 Khánh Hoà 2026 - Bài 3: Rung chuông vàng | full_md | low | `implementation` |
| `ts10_khtn2025_bai1` | TS10 Chuyên KHTN Hà Nội 2025 - Bài 1: DIEM | full_md | unclassified | `unclassified` |
| `ts10_khtn2025_bai2` | TS10 Chuyên KHTN Hà Nội 2025 - Bài 2: SODU | full_md | unclassified | `unclassified` |
| `ts10_khtn2025_bai3` | TS10 Chuyên KHTN Hà Nội 2025 - Bài 3: KCNN | full_md | unclassified | `unclassified` |
| `ts10_khtn2025_bai4` | TS10 Chuyên KHTN Hà Nội 2025 - Bài 4: HCN | full_md | unclassified | `unclassified` |
| `ts10_khtn2026_bai2` | TS10 KHTN 2026 - Bài 2: CARD | full_md | low | `implementation` |
| `ts10_khtn2026_bai3` | TS10 KHTN 2026 - Bài 3: TILE | full_md | unclassified | `unclassified` |
| `ts10_khtn2026_bai4` | TS10 KHTN 2026 - Bài 4: LOTO | full_md | low | `counting_basic_str` |
| `ts10_kiengiang2025_bai2` | TS10 Kiên Giang 2025 - Bài 2: Bộ ba số | full_md | unclassified | `unclassified` |
| `ts10_kiengiang2025_bai4` | TS10 Kiên Giang 2025 - Bài 4: Căn hộ | full_md | unclassified | `unclassified` |
| `ts10_lamdong2025_bai2` | TS10 Lâm Đồng 2025 - Bài 2: Chi phí | full_md | unclassified | `unclassified` |
| `ts10_lamdong2025_bai3` | TS10 Lâm Đồng 2025 - Bài 3: Mã số | full_md | unclassified | `unclassified` |
| `ts10_lamdong2026_bai1` | TS10 Lâm Đồng 2026 - Bài 1: Số lớn nhất | full_md | unclassified | `unclassified` |
| `ts10_lamdong2026_bai4` | TS10 Lâm Đồng 2026 - Bài 4: Đếm số | full_md | unclassified | `unclassified` |
| `ts10_langson2026_bai1` | TS10 Lạng Sơn 2026 - Bài 1: Dãy số | full_md | unclassified | `unclassified` |
| `ts10_langson2026_bai2` | TS10 Lạng Sơn 2026 - Bài 2: Xâu kí tự | full_md | low | `counting_basic_str` |
| `ts10_langson2026_bai3` | TS10 Lạng Sơn 2026 - Bài 3: Tiền thưởng | full_md | unclassified | `unclassified` |
| `ts10_laocai2025_bai4` | TS10 Lào Cai 2025 - Bài 4: Mua hàng tiết kiệm | full_md | unclassified | `unclassified` |
| `ts10_laocai2025_bai5` | TS10 Lào Cai 2025 - Bài 5: Luyện tập | full_md | unclassified | `unclassified` |
| `ts10_laocai2026_bai1` | TS10 Lào Cai 2026 - Bài 1: Tứ giác đặc biệt | full_md | unclassified | `unclassified` |
| `ts10_laocai2026_bai2` | TS10 Lào Cai 2026 - Bài 2: Mã tin mã hóa | full_md | low | `counting_basic_str` |
| `ts10_laocai2026_bai5` | TS10 Lào Cai 2026 - Bài 5: Đoạn số k đối xứng | full_md | low | `counting_basic_str` |
| `ts10_namdinh2025_bai5` | TS10 Nam Định 2025 - Bài 5: (2,0 điểm) CHỤP ẢNH | full_md | unclassified | `unclassified` |
| `ts10_nghean2025_bai4` | TS10 Nghệ An 2025 - Bài 4: ĐẦU TƯ TÀI CHÍNH | full_md | low | `implementation` |
| `ts10_nghean2026_bai1` | TS10 Nghệ An 2026 - Bài 1: Số đặc biệt | full_md | unclassified | `unclassified` |
| `ts10_nghean2026_bai3` | TS10 Nghệ An 2026 - Bài 3: Chia hàng ủng hộ | full_md | unclassified | `unclassified` |
| `ts10_ninhbinh2026_bai1` | TS10 Ninh Bình 2026 – Bài 1: Thuê phòng | full_md | unclassified | `unclassified` |
| `ts10_ninhbinh2026_bai3` | TS10 Ninh Bình 2026 – Bài 3: Số đẹp | full_md | unclassified | `unclassified` |
| `ts10_ninhbinh2026_bai5` | TS10 Ninh Bình 2026 – Bài 5: Xây tháp | full_md | unclassified | `unclassified` |
| `ts10_phutho2026_bai1` | TS10 Phú Thọ 2026 - Bài 1:  Tuyến xe buýt | full_md | low | `dp_basic` |
| `ts10_phutho2026_bai3` | TS10 Phú Thọ 2026 - Bài 3: Phân tách mảng | full_md | low | `binary_search_answer` |
| `ts10_phutho2026_bai4` | TS10 Phú Thọ 2026 - Bài 4: Ghép số | full_md | unclassified | `unclassified` |
| `ts10_phuyen2025_bai1` | TS10 Phú Yên 2025 - Bài 1: Tìm cặp số | full_md | unclassified | `unclassified` |
| `ts10_phuyen2025_bai2` | TS10 Phú Yên 2025 - Bài 2: Chuẩn hóa xâu | full_md | low | `implementation` |
| `ts10_phuyen2025_bai3` | TS10 Phú Yên 2025 - Bài 3: Chi phí nhỏ nhất | full_md | unclassified | `unclassified` |
| `ts10_phuyen2025_bai4` | TS10 Phú Yên 2025 - Bài 4: Phân tích số | full_md | unclassified | `unclassified` |
| `ts10_ptnk2025_bai2` | TS10 Phổ thông Năng khiếu 2025 - Bài 2: HÀNH TRÌNH XE ĐIỆN (EVTRIP.*) | full_md | unclassified | `unclassified` |
| `ts10_ptnk2025_bai4` | TS10 Phổ thông Năng khiếu 2025 - Bài 4: TỐI ƯU GIAO DỊCH BLOCKCHAIN (BLOCKOPT.*) | full_md | unclassified | `unclassified` |
| `ts10_quangbinh2025_bai4` | TS10 Quảng Bình 2025 - Bài 4: Robot tìm đường đi | full_md | unclassified | `unclassified` |
| `ts10_quangnam2025_bai1` | TS10 Quảng Nam 2025 - Bài 1: Bàn học sinh | full_md | unclassified | `unclassified` |
| `ts10_quangnam2025_bai2` | TS10 Quảng Nam 2025 - Bài 2: Mật thư | full_md | low | `counting_basic_str` |
| `ts10_quangnam2025_bai3` | TS10 Quảng Nam 2025 - Bài 3: Khai thác gỗ | full_md | unclassified | `unclassified` |
| `ts10_quangngai2026_bai4` | TS10 Quảng Ngãi 2026 - Bài 4 | full_md | unclassified | `unclassified` |
| `ts10_quangninh2026_bai2` | TS10 Quảng Ninh 2026 - Bài 2: Vận chuyển hàng hóa | full_md | unclassified | `unclassified` |
| `ts10_quangtri2025_bai1` | TS10 Quảng Trị 2025 - Bài 1: Bơm nước | full_md | unclassified | `unclassified` |
| `ts10_quangtri2025_bai2` | TS10 Quảng Trị 2025 - Bài 2: Tam giác | full_md | unclassified | `unclassified` |
| `ts10_quangtri2026_bai1` | TS10 Quảng Trị 2026 - Bài 1: Chia sân bóng | full_md | unclassified | `unclassified` |
| `ts10_quangtri2026_bai4` | TS10 Quảng Trị 2026 - Bài 4: Hành trình xe điện | full_md | unclassified | `unclassified` |
| `ts10_tayninh2025_bai2` | TS10 Tây Ninh 2025 - Bài 2: Min3 | full_md | unclassified | `unclassified` |
| `ts10_tayninh2026_bai1` | TS10 Tây Ninh 2026 - Bài 1: Xe buýt | full_md | unclassified | `unclassified` |
| `ts10_tayninh2026_bai2` | TS10 Tây Ninh 2026 - Bài 2:  Giá trị riêng | full_md | unclassified | `unclassified` |
| `ts10_tayninh2026_bai4` | TS10 Tây Ninh 2026 - Bài 4: Phạm vi | full_md | unclassified | `unclassified` |
| `ts10_thanhhoa2026_bai3` | TS10 Thanh Hoá 2026 - Bài 3: Đoạn con đặc biệt | full_md | low | `counting_basic_str` |
| `ts10_thanhhoa2026_bai4` | TS10 Thanh Hoá 2026 - Bài 4: Mua quà | full_md | unclassified | `unclassified` |
| `ts10_tuyenquang2025_bai1` | TS10 Tuyên Quang 2025 - Bài 1: ĐÓNG HỘP | full_md | low | `implementation` |
| `ts10_tuyenquang2025_bai4` | TS10 Tuyên Quang 2025 - Bài 4 | full_md | low | `binary_search_answer` |
| `ts10_vinhlong2026_bai3` | TS10 Vĩnh Long 2026 - Bài 3: Bài toán bộ lọc thông minh | full_md | low | `counting_basic_str` |
| `ts10_vinhlong2026_bai4` | TS10 Vĩnh Long 2026 - Bài 4: Bài toán trợ lý số học | full_md | low | `nt_div_gcd` |
| `ts10_vinhphuc2025_bai1` | TS10 Vĩnh Phúc 2025 - Bài 1: Quà [GIFT] | full_md | unclassified | `unclassified` |
| `ts10_vinhphuc2025_bai2` | TS10 Vĩnh Phúc 2025 - Bài 2: Tàu điện [METRO] | full_md | low | `implementation` |
| `ts10_vinhphuc2025_bai3` | TS10 Vĩnh Phúc 2025 - Bài 3: Trò chơi [GAME] | full_md | low | `counting_basic_str` |
| `ts10_vinhphuc2025_bai4` | TS10 Vĩnh Phúc 2025 - Bài 4: Chọn [SELECT] | full_md | low | `implementation` |
| `voi2005_b1` | VOI 05 Bảng A Bài 1: Phân đoạn | full_md | unclassified | `unclassified` |
| `voi2006_b1` | VOI 06 Bảng A Bài 1: Dãy con dài nhất | full_md | unclassified | `unclassified` |
| `voi2006_b3` | VOI 06 Bảng A Bài 3: Mạng máy tính | full_md | unclassified | `unclassified` |
| `voi2006_b4` | VOI 06 Bảng A Bài 4: Xoá cặp ô | full_md | unclassified | `unclassified` |
| `voi2006_b6` | VOI 06 Bảng B Bài 2: Quân tượng | full_md | unclassified | `unclassified` |
| `voi2006_b7` | VOI 06 Bảng B Bài 3: Kênh xung yếu | full_md | unclassified | `unclassified` |
| `voi2007_b3` | VOI 07 Bài 3: Robot cứu hoả | full_md | unclassified | `unclassified` |
| `voi2008_b1` | VOI 08 Bài 1: Trò chơi với dãy số | full_md | low | `implementation` |
| `voi2009_b2` | VOI 09 Bài 2: Nút st - xung yếu | full_md | unclassified | `unclassified` |
| `voi2010_b2` | VOI 10 Bài 2: Ổn định | full_md | unclassified | `unclassified` |
| `voi2011_b3` | VOI 11 Bài 3: Hàng cây | full_md | low | `dp_basic` |
| `voi2011_b4` | VOI 11 Bài 4: Nối điểm đen trắng | full_md | unclassified | `unclassified` |
| `voi2011_b5` | VOI 11 Bài 5: Trò chơi chẵn lẻ | full_md | unclassified | `unclassified` |
| `voi2011_b6` | VOI 11 Bài 6: Nâng cấp mạng | full_md | unclassified | `unclassified` |
| `voi2012_b1` | VOI 12 Bài 1: Khoảng cách Hamming | full_md | low | `implementation` |
| `voi2012_b4` | VOI 12 Bài 4: Bản vanxơ Fibonacci | full_md | unclassified | `unclassified` |
| `voi2012_b6` | VOI 12 Bài 6: Qua cầu | full_md | low | `implementation` |
| `voi2013_b2` | VOI 13 Bài 2: Trao đổi thông tin | full_md | unclassified | `unclassified` |
| `voi2013_b3` | VOI 13 Bài 3: Mạng truyền thông | full_md | unclassified | `unclassified` |
| `voi2013_b4` | VOI 13 Bài 4: Trộn xâu | full_md | low | `counting_basic_str` |
| `voi2014_b1` | VOI 14 Bài 1: Con đường Tùng-Trúc | full_md | unclassified | `unclassified` |
| `voi2014_b6` | VOI 14 Bài 6: Chọn Công Việc | full_md | unclassified | `unclassified` |
| `voi2015_b3` | VOI 15 Bài 3: Kế hoạch cải tổ | full_md | unclassified | `unclassified` |
| `voi2016_b1` | VOI 16 Bài 1: SEQ198 | full_md | unclassified | `unclassified` |
| `voi2016_b6` | VOI 16 Bài 6: Đốn cây | full_md | unclassified | `unclassified` |
| `voi2017_b1` | VOI 17 Bài 1: Virus | full_md | low | `counting_basic_str` |
| `voi2017_b3` | VOI 17 Bài 3: Trò chơi | full_md | low | `binary_search_answer` |
| `voi2018_b2` | VOI 18 Bài 2: Dòng xe vào bến | full_md | unclassified | `unclassified` |
| `voi2018_b5` | VOI 18 Bài 5: Người đặc biệt | full_md | low | `implementation` |
| `voi2018_b6` | VOI 18 Bài 6: Dãy xấp xỉ tăng | full_md | unclassified | `unclassified` |
| `voi2019_b3` | VOI 19 Bài 3: Số siêu đối xứng | full_md | low | `counting_basic_str` |
| `voi2020_b2` | VOI 20 Bài 2: Đi xe buýt | full_md | unclassified | `unclassified` |
| `voi2020_b4` | VOI 20 Bài 4: Giàn đèn | full_md | low | `implementation` |
| `voi2021_b2` | VOI 21 Bài 2: Mạng truyền thông | full_md | low | `dp_basic` |
| `voi2021_b4` | VOI 21 Bài 4: Phần thưởng | full_md | low | `counting_basic_str` |
| `voi2021_b5` | VOI 21 Bài 5: Rút gọn ma trận | full_md | low | `implementation` |
| `voi2022_b1` | VOI 22 Bài 1: Chọn cặp | full_md | unclassified | `unclassified` |
| `voi2022_b4` | VOI 22 Bài 4: Đoạn số | full_md | unclassified | `unclassified` |
| `voi2023_b1` | VOI 23 Bài 1: Chuỗi ADN | full_md | low | `counting_basic_str` |
| `voi2023_b2` | VOI 23 Bài 2: Thu nhập ổn định | full_md | unclassified | `unclassified` |
| `voi2023_b6` | VOI 23 Bài 6: Canh tác lương thực | full_md | unclassified | `unclassified` |
| `voi2024_b1` | VOI 24 Bài 1: Ba đường truyền điện | full_md | low | `binary_search_answer` |
| `voi2024_b5` | VOI 24 Bài 5: Mạng truyền tin | full_md | low | `implementation` |
| `voi2025_b4` | VOI 25 Bài 4: Vòng tròn | full_md | unclassified | `unclassified` |
| `voi2026_b4` | VOI 26 Bài 4: Tất niên | full_md | unclassified | `unclassified` |
