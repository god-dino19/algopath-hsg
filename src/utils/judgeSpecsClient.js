/**
 * Lazy-loaded client for public/data/judge_specs/ (index.json + 16 shards).
 * Keeps main JS bundle tiny while giving all ~990 problems instant samples,
 * ioMode, checkerMode, and archetype classification.
 */

export const ARCHETYPE_LIST_14 = [
  { id: 'single_vars', label: 'Biến đơn / Số học (single_vars)', desc: 'N, M, K biên min/max, tràn 10^18, nguyên tố cùng nhau' },
  { id: 't_testcases', label: 'Nhiều bộ test T (t_testcases)', desc: 'Nhiều T nhỏ + tổng N lớn chống O(T*N)' },
  { id: 'array_1d', label: 'Mảng 1 chiều (array_1d)', desc: 'Ngẫu nhiên, tăng/giảm, bằng nhau, âm/0, tràn 10^9' },
  { id: 'two_arrays', label: 'Hai mảng A, B (two_arrays)', desc: 'Lệch độ dài, trùng lặp, đã sắp xếp / chưa sắp xếp' },
  { id: 'matrix_2d', label: 'Ma trận / Lưới 2D (matrix_2d)', desc: '1xN, Nx1, bàn cờ, toàn #/., trọng số biên lớn' },
  { id: 'string_ops', label: 'Xâu ký tự (string_ops)', desc: 'Lặp 1 ký tự, xen kẽ, palindrome, biên a/z' },
  { id: 'range_queries', label: 'Truy vấn đoạn Q (range_queries)', desc: 'Toàn đoạn [1,N], điểm [i,i], cập nhật chồng lấn' },
  { id: 'graph_unweighted', label: 'Đồ thị không trọng số (graph_unweighted)', desc: 'Liên thông, rời rạc, đường thẳng, sao, chu trình' },
  { id: 'graph_weighted', label: 'Đồ thị có trọng số (graph_weighted)', desc: 'Chống Dijkstra sai, cạnh 0, tràn đường đi 64-bit' },
  { id: 'tree', label: 'Cây (tree)', desc: 'Ngẫu nhiên, đường thẳng sâu (bẫy stack), hình sao, nhị phân' },
  { id: 'intervals_pairs', label: 'Đoạn / Cặp [l, r] (intervals_pairs)', desc: 'Lồng nhau, rời nhau, trùng đầu mút, tiếp xúc' },
  { id: 'knapsack_dp', label: 'QHĐ Cái túi (knapsack_dp)', desc: 'Sức chứa W khít, vượt trọng lượng, bẫy tham lam' },
  { id: 'geometry_points', label: 'Hình học tọa độ (geometry_points)', desc: 'Thẳng hàng, trùng điểm, bao lồi, tràn tích có hướng' },
  { id: 'custom_template', label: 'Tùy chỉnh (custom_template)', desc: 'Khung mẫu chuẩn gen_common.hpp cho format đặc thù' },
];

let indexPromise = null;
const shardPromises = new Map();

export async function fetchJudgeSpecsIndex() {
  if (!indexPromise) {
    indexPromise = fetch('/data/judge_specs/index.json')
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
  }
  return indexPromise;
}

export async function fetchJudgeSpec(problemId) {
  if (!problemId) return null;
  const idx = await fetchJudgeSpecsIndex();
  const entry = idx?.problems?.[problemId];
  if (!entry?.s) return null;
  const shardKey = entry.s;
  if (!shardPromises.has(shardKey)) {
    shardPromises.set(
      shardKey,
      fetch(`/data/judge_specs/shards/${shardKey}.json`)
        .then((res) => (res.ok ? res.json() : {}))
        .catch(() => ({}))
    );
  }
  const shard = await shardPromises.get(shardKey);
  return shard?.[problemId] || null;
}

export function buildGenBrutePrompt(problemId, statementMd = '', spec = null) {
  const ioMode = spec?.ioMode || 'stdio';
  const ioHint =
    ioMode === 'freopen'
      ? `File I/O Themis: ${spec?.inputFile || `${problemId}.INP`} / ${spec?.outputFile || `${problemId}.OUT`} (LƯU Ý: gen.cpp và brute.cpp luôn đọc/ghi stdin/stdout để Local Judge pipe tự động!)`
      : 'Standard I/O (stdin / stdout)';
  const arch = spec?.archetype || 'custom_template';
  const trimmedStmt = String(statementMd || '').trim().slice(0, 3200);

  return [
    `Hãy viết bộ test độc lập C++17 (gồm \`gen.cpp\` và \`brute.cpp\`) cho bài HSG \`${problemId}\`.`,
    '',
    '### Yêu cầu kỹ thuật bắt buộc:',
    '1. `gen.cpp` dùng `#include "gen_common.hpp"` (có sẵn `parse_args`, `make_rng`, `rnd_ll`), nhận CLI `--sub <1|2|3> --seed <số> [--corner 1]`, in đúng định dạng đề bài ra `stdout`.',
    '   - `--sub 1`: kích thước nhỏ (N <= 15..50) để `brute.cpp` chạy cực nhanh khi Stress Test.',
    '   - `--sub 2`: kích thước vừa.',
    '   - `--sub 3`: kích thước tối đa theo đề (kiểm tra TLE & tràn `long long`).',
    '2. `brute.cpp` đọc từ `stdin`, in ra `stdout`, cài đặt thuật toán vét cạn/chuẩn 100% đúng với mọi sample trong đề.',
    `3. Chế độ I/O của đề: ${ioHint}. Archetype gợi ý: \`${arch}\`.`,
    '',
    '### Đề bài:',
    trimmedStmt || '(Dán đề bài vào đây)',
  ].join('\n');
}
