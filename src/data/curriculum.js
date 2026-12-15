export function compareLessonId(idA, idB) {
  const [stageA, numA] = String(idA).split('-').map(Number);
  const [stageB, numB] = String(idB).split('-').map(Number);
  if (stageA !== stageB) return stageA - stageB;
  return numA - numB;
}

export const STAGES = [
  {
    "id": 0,
    "name": "Chặng 0: Làm quen C++",
    "count": 8
  },
  {
    "id": 1,
    "name": "Chặng 1: Cấp Trường",
    "count": 8
  },
  {
    "id": 2,
    "name": "Chặng 2: Cấp Cụm",
    "count": 10
  },
  {
    "id": 3,
    "name": "Chặng 3: Cấp Thành phố",
    "count": 14
  },
  {
    "id": 4,
    "name": "Chặng 4: Cấp Quốc gia (VOI)",
    "count": 12
  }
];

export const EXAM_TRACKS = [
  {
    id: 'B',
    label: 'Bảng B (THCS)',
    shortLabel: 'Bảng B',
    badge: 'THCS',
    language: 'C++, Python (ưu tiên C++)',
    description: 'Lập trình cá nhân THCS: Nền tảng C++, Mảng/Xâu, Số học, Sort & Tìm kiếm nhị phân, Prefix Sum, QHĐ cơ bản.',
    stages: [
      {
        title: 'Giai đoạn 1: Nền tảng ngôn ngữ & STL cơ bản',
        ids: ['0-1', '0-2', '0-3', '0-4', '0-5', '0-6', '0-7', '0-8', '1-1', '1-2', '1-3', '1-4', '1-7'],
      },
      {
        title: 'Giai đoạn 2: Chuyên đề trọng tâm Bảng B',
        ids: ['1-5', '1-6', '1-8', '2-1', '2-2', '2-3', '2-5', '2-7', '2-8', '2-9'],
      },
      {
        title: 'Giai đoạn 3: QHĐ cơ bản & Thực chiến Themis',
        ids: ['3-2', '3-3', '3-14'],
      },
    ],
  },
  {
    id: 'C2',
    label: 'Bảng C2 (THPT Không Chuyên)',
    shortLabel: 'Bảng C2',
    badge: 'THPT Không Chuyên',
    language: 'C++, Python (ưu tiên C++)',
    description: 'Toàn bộ nền tảng Bảng B + Tham lam, Hai con trỏ, Chặt nhị phân đáp án, Đồ thị BFS/DFS, QHĐ trung bình.',
    stages: [
      {
        title: 'Giai đoạn 1: Nền tảng & STL cốt lõi',
        ids: ['0-3', '0-4', '0-8', '1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8'],
      },
      {
        title: 'Giai đoạn 2: Tham lam, Hai con trỏ, Chặt nhị phân & Chia để trị',
        ids: ['2-1', '2-2', '2-3', '2-4', '2-5', '2-6', '2-7', '2-8', '2-9', '2-10'],
      },
      {
        title: 'Giai đoạn 3: Đồ thị cơ bản, QHĐ & Thực chiến',
        ids: ['3-1', '3-2', '3-3', '3-4', '3-5', '3-8', '3-14'],
      },
    ],
  },
  {
    id: 'C1',
    label: 'Bảng C1 (THPT Chuyên)',
    shortLabel: 'Bảng C1',
    badge: 'THPT Chuyên',
    language: 'C++ (khuyên dùng số 1), Java, Python',
    description: 'Chuyên sâu & Tối ưu: STL thành thạo, Đồ thị (Dijkstra, Tarjan, LCA), SegTree/BIT/DSU, DP nâng cao, Xâu KMP/Hash.',
    stages: [
      {
        title: 'Giai đoạn 1: STL nâng cao & Kỹ thuật nền tốc độ cao',
        ids: ['1-6', '2-1', '2-2', '2-3', '2-4', '2-5', '2-6', '2-7', '2-8', '2-9', '2-10'],
      },
      {
        title: 'Giai đoạn 2: Đồ thị, Số học Modulo & Cấu trúc dữ liệu',
        ids: ['3-1', '3-2', '3-3', '3-4', '3-5', '3-6', '3-7', '3-8', '3-9', '3-10', '3-11', '3-12', '3-13', '3-14'],
      },
      {
        title: 'Giai đoạn 3: Cây, DP nâng cao, Tarjan, Xâu & Tổ hợp C1',
        ids: ['4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-8', '4-10'],
      },
    ],
  },
];

export function getTrackLessonIds(trackId) {
  const track = EXAM_TRACKS.find((t) => t.id === trackId);
  if (!track) return [];
  const seen = new Set();
  const ids = [];
  for (const st of track.stages) {
    for (const id of st.ids) {
      if (!seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    }
  }
  return ids;
}

export const CURRICULUM = [
  {
    "id": "0-1",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Cài đặt môi trường & Chương trình C++ đầu tiên",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "25 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "0-2",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Biến, Kiểu dữ liệu (int, long long, double, char) & Bẫy tràn số cục bộ",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "25 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "0-3",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Nhập xuất chuẩn (cin/cout), Fast I/O, setprecision & Đọc/ghi file .INP/.OUT",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "25 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "0-4",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Toán tử số học, Chia dư số âm, Logic & Thao tác Bit cơ bản (&, |, ^, <<, >>)",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "25 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "0-5",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Cấu trúc rẽ nhánh (if-else, switch-case, toán tử 3 ngôi, lỗi = vs ==)",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "0-6",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Vòng lặp (for, while, do-while, break/continue) & Vòng lặp lồng nhau",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "0-7",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Hàm (void, hàm trả về), Biến toàn cục vs cục bộ & Truyền tham chiếu (&)",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "0-8",
    "stage": 0,
    "stageName": "Chặng 0: Làm quen C++",
    "title": "Kiểu cấu trúc struct, mảng struct, viết hàm so sánh cmp & Tổ chức code sạch",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-1",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Mảng 1 chiều tĩnh toàn cục, chỉ số 1-based & Thao tác min/max, chèn/xóa, xoay mảng",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-2",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Mảng 2 chiều (Ma trận), đường chéo & Kỹ thuật mảng hướng dx[], dy[] (4/8 hướng)",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-3",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Mảng đánh dấu tần suất (Counting Array), đếm phân phối & Giới hạn bộ nhớ",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-4",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Xâu ký tự std::string (getline + cin.ignore(), ASCII, đối xứng, chuyển đổi số)",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-5",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Số học sơ cấp (Kiểm tra nguyên tố O(√N), ước số, thừa số, Euclid ƯCLN/BCNN)",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "40 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-6",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Đánh giá độ phức tạp Big-O, quy tắc 10^8 phép tính/giây & Ước lượng RAM tránh TLE/MLE",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "40 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-7",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Làm quen STL (vector, lỗi size() - 1, sort O(N log N) & Comparator chuẩn)",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "40 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "1-8",
    "stage": 1,
    "stageName": "Chặng 1: Cấp Trường",
    "title": "Tư duy Vét cạn (Brute Force), mô phỏng đề bài & Tối ưu giảm bậc vòng lặp",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "40 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-1",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Sàng số nguyên tố Eratosthenes, sàng đoạn [L, R] & Sàng ước nguyên tố nhỏ nhất (SPF)",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-2",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Mảng cộng dồn 1D/2D (Prefix Sum) & Mảng hiệu (Difference Array)",
    "visualizerType": "prefix_sum",
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-3",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "STL cốt lõi: pair, tuple, set, multiset, map & bẫy unordered_map",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-4",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Hàng đợi ưu tiên (priority_queue Max/Min-Heap), bài toán nối dây & Xóa lười (Lazy Deletion)",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-5",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Tìm kiếm nhị phân trên mảng (lower_bound, upper_bound, tránh tràn mid)",
    "visualizerType": "binary_search",
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-6",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Chặt nhị phân trên đáp án (Binary Search on Answer) & Chặt nhị phân số thực",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-7",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Kỹ thuật Hai con trỏ (Two Pointers) & Cửa sổ trượt (Sliding Window)",
    "visualizerType": "two_pointers",
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-8",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Thuật toán Tham lam (Greedy) & Chứng minh bằng phép hoán đổi (Exchange Argument)",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động (Chứng minh bằng Exchange Argument)",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-9",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Đệ quy, Quay lui (Backtracking), Nhánh cận & Duyệt Bitmask O(2^N) vét Subtask",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "2-10",
    "stage": 2,
    "stageName": "Chặng 2: Cấp Cụm",
    "title": "Chia để trị (Divide & Conquer), Nén tọa độ & Chia đôi tập (Meet in the Middle)",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-1",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Ngăn xếp đơn điệu (Monotonic Stack - Histogram) & Hàng đợi đơn điệu (Monotonic Deque)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-2",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Quy hoạch động cơ bản: QHĐ 1D, QHĐ trên lưới (Grid DP) & Top-down / Bottom-up",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-3",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Quy hoạch động kinh điển: Cái túi (0/1 & Unbounded Knapsack), LIS O(N log N), LCS & Truy vết",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-4",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Biểu diễn Đồ thị & Duyệt DFS, BFS (BFS lưới, BFS đa nguồn, 0-1 BFS bằng deque)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-5",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Ứng dụng Đồ thị: Thành phần liên thông, Đồ thị hai phía, Chu trình & Topo Sort (Kahn/DFS)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-6",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Đường đi ngắn nhất: Dijkstra (Min-Heap), Floyd-Warshall & Bellman-Ford (chu trình âm)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-7",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Tập hợp rời nhau (DSU nén đường đi, gộp kích thước) & Cây khung nhỏ nhất (Kruskal/Prim)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-8",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Số học đồng dư: Lũy thừa nhị phân, Nghịch đảo Modulo (Fermat nhỏ) & Tổ hợp C(n, k) mod M",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-9",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Xử lý xâu trung cấp: Băm xâu hai Modulo (Double Rolling Hash) chống đụng độ",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "55 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-10",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Bảng thưa (Sparse Table) cho truy vấn RMQ tĩnh O(1)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "65 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-11",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Cây chỉ số nhị phân (Fenwick Tree / BIT), bẫy chỉ số 0 & Đếm nghịch thế",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "65 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-12",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Cây phân đoạn (Segment Tree) cơ bản (mảng 4*N, cập nhật điểm, gộp struct Node)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "65 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-13",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Cây phân đoạn kết hợp Cập nhật lười (Lazy Propagation) xử lý cập nhật đoạn",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "65 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "3-14",
    "stage": 3,
    "stageName": "Chặng 3: Cấp Thành phố",
    "title": "Kỹ năng phòng thi Themis, 10 bẫy 0 điểm & Tự viết Stress Testing (mt19937_64)",
    "visualizerType": null,
    "difficulty": "Nâng cao",
    "estimatedTime": "65 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-1",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Thuật toán trên Cây: Đường kính cây & Tổ tiên chung gần nhất (LCA - Binary Lifting)",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-2",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Trải phẳng cây (Euler Tour tin/tout) & Truy vấn cây con bằng BIT/Segment Tree",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-3",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Quy hoạch động trên Cây (Tree DP, Rerooting DP, Knapsack on Tree)",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-4",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Quy hoạch động nâng cao: Bitmask DP (TSP) & QHĐ trên đoạn (Interval DP)",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-5",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Quy hoạch động Chữ số (Digit DP) & Tối ưu hóa QHĐ (Deque, Chia để trị, Bao lồi CHT)",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-6",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Đồ thị nâng cao: Tìm Khớp, Cầu & Thành phần liên thông mạnh (Tarjan SCC nén DAG)",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-7",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Chu trình/Đường đi Euler (Hierholzer) & Bài toán 2-SAT",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-8",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Xâu nâng cao (Phần 1): Cây tiền tố Trie (Xâu & Nhị phân XOR), KMP & Z-function",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-9",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Xâu nâng cao (Phần 2): Thuật toán Manacher & Mảng hậu tố (Suffix Array + LCP)",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-10",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Toán nâng cao: Nguyên lý Bao hàm – Loại trừ (PIE), Nhân ma trận & Cơ sở XOR",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-11",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Kỹ thuật VOI: Chia căn (Sqrt Decomposition), Thuật toán Mo, Gộp nhỏ sang lớn & HLD",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  },
  {
    "id": "4-12",
    "stage": 4,
    "stageName": "Chặng 4: Cấp Quốc gia (VOI)",
    "title": "Chuyên đề mở rộng VOI: Hình học 2D (Sweep Line, Bao lồi), Trò chơi Nim & Persistent IT",
    "visualizerType": null,
    "difficulty": "VOI",
    "estimatedTime": "75 phút",
    "syllabus": [
      "1. Bản chất & Khi nào dùng",
      "2. Cú pháp / Cơ chế hoạt động",
      "3. Quy tắc vàng & Bẫy phòng thi Themis"
    ]
  }
];

export const THT_TIPS_LESSONS = [
  {
    "id": "5-1",
    "stage": "tht",
    "stageName": "Cẩm nang Tin học trẻ & Mẹo thực chiến",
    "title": "Chiến lược Đa bảng Tin học trẻ (Bảng B, C2, C1), Lộ trình 3 giai đoạn & C++ vs Python",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "30 phút",
    "syllabus": [
      "1. Bản chất & Phân cấp Bảng B / C2 / C1",
      "2. Lộ trình 3 giai đoạn & Chọn ngôn ngữ",
      "3. Mẹo chọn bài & Quy tắc vàng phòng thi"
    ]
  },
  {
    "id": "5-2",
    "stage": "tht",
    "stageName": "Cẩm nang Tin học trẻ & Mẹo thực chiến",
    "title": "Tư duy Top-Down 4 bước, Quy đổi N → Độ phức tạp & Mẹo ước lượng RAM (Mảng lăn)",
    "visualizerType": null,
    "difficulty": "Cơ bản",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Quy trình 4 bước giải bài không hoảng loạn",
      "2. Bảng quy đổi N sang Big-O & Thuật toán",
      "3. Mẹo ước lượng RAM & Kỹ thuật Mảng lăn"
    ]
  },
  {
    "id": "5-3",
    "stage": "tht",
    "stageName": "Cẩm nang Tin học trẻ & Mẹo thực chiến",
    "title": "Bí kíp Nhận dạng mẫu bài toán (Pattern Recognition) & 15 Dấu hiệu đề thi kinh điển",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "40 phút",
    "syllabus": [
      "1. Tư duy đọc từ khóa đề → Chọn thuật toán",
      "2. 15 Dấu hiệu kinh điển & Cặp bẫy dễ nhầm",
      "3. Quy trình kiểm chứng nhanh trước khi code"
    ]
  },
  {
    "id": "5-4",
    "stage": "tht",
    "stageName": "Cẩm nang Tin học trẻ & Mẹo thực chiến",
    "title": "Nghệ thuật cày Subtask, Quy tắc 45 phút & Checklist 5 mốc phòng thi không mất điểm oan",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "35 phút",
    "syllabus": [
      "1. Chiến thuật cày điểm Subtask từng phần",
      "2. Quy tắc 45 phút & Quản lý thời gian thi",
      "3. Checklist 5 mốc trước, trong và cuối giờ thi"
    ]
  },
  {
    "id": "5-5",
    "stage": "tht",
    "stageName": "Cẩm nang Tin học trẻ & Mẹo thực chiến",
    "title": "Kho 20+ Mẹo & Bẫy C++ thi đấu: Tràn số, OBOE, Modulo âm, Fast I/O, Sai số & Stack Overflow",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "45 phút",
    "syllabus": [
      "1. Nhóm bẫy số học (Tràn int, Modulo âm, Double)",
      "2. Nhóm bẫy bộ nhớ & chỉ số (OBOE, Stack, memset)",
      "3. Nhóm mẹo tối ưu tốc độ & I/O chuẩn Themis"
    ]
  },
  {
    "id": "5-6",
    "stage": "tht",
    "stageName": "Cẩm nang Tin học trẻ & Mẹo thực chiến",
    "title": "Phương pháp tự học đỉnh cao: Active Recall, Spaced Repetition (1-3-7-14), Rubber Duck & Stress Test",
    "visualizerType": null,
    "difficulty": "Trung bình",
    "estimatedTime": "40 phút",
    "syllabus": [
      "1. Thoát ảo giác đã biết bằng Active Recall & 1-3-7-14",
      "2. Deconstruct Problem & Rubber Duck Debugging",
      "3. Tự viết Stress Test (mt19937) tìm test sai trong 5s"
    ]
  }
];

export const ALL_LESSONS = [...CURRICULUM, ...THT_TIPS_LESSONS];
