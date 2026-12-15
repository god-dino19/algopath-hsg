import { useEffect, useMemo, useState } from 'react';
import {
  Gauge,
  Compass,
  Timer,
  Play,
  Pause,
  RotateCcw,
  CheckSquare,
  Square,
  Search,
  AlertTriangle,
  Cpu,
  HardDrive,
} from 'lucide-react';

const N_PRESETS = [
  { label: 'N <= 10', n: 10, bigO: 'O(N!)', algos: 'Hoán vị (next_permutation), Quay lui toàn phần', color: 'text-rose-600 dark:text-rose-400' },
  { label: 'N <= 20', n: 20, bigO: 'O(2^N) hoặc O(2^N · N)', algos: 'Duyệt tập con, Quay lui, Bitmask DP', color: 'text-orange-600 dark:text-orange-400' },
  { label: 'N <= 500', n: 500, bigO: 'O(N^3)', algos: 'QHĐ 3 chiều, Floyd-Warshall', color: 'text-amber-600 dark:text-amber-400' },
  { label: 'N <= 5,000', n: 5000, bigO: 'O(N^2)', algos: 'QHĐ 2 chiều, 2 vòng lặp lồng nhau', color: 'text-yellow-600 dark:text-yellow-400' },
  { label: 'N <= 10^5 - 10^6', n: 200000, bigO: 'O(N log N) hoặc O(N)', algos: 'Sort, Binary Search, Segment Tree, BIT, Two Pointers, Prefix Sum', color: 'text-emerald-600 dark:text-emerald-400' },
  { label: 'N <= 10^7', n: 10000000, bigO: 'O(N)', algos: 'Sàng tuyến tính, duyệt 1 lượt (tránh map/set)', color: 'text-sky-600 dark:text-sky-400' },
  { label: 'N <= 10^18', n: 1e18, bigO: 'O(log N) hoặc O(√N)', algos: 'Lũy thừa nhị phân, Euclid, Công thức toán, Nhân ma trận', color: 'text-blue-600 dark:text-blue-400' },
];

const PATTERNS = [
  {
    id: 'prefix',
    signal: 'Tính tổng / đếm phần tử trên đoạn [L, R] nhiều lần (mảng tĩnh)',
    technique: 'Mảng cộng dồn (Prefix Sum 1D/2D)',
    complexity: 'O(N) chuẩn bị, O(1) mỗi truy vấn',
    trap: 'Dùng chỉ số 1-based để không sai biên L - 1; dùng long long cho mảng tổng.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'diff',
    signal: 'Cập nhật cộng +X lên cả đoạn [L, R] nhiều lần, cuối cùng mới in mảng',
    technique: 'Mảng hiệu (Difference Array)',
    complexity: 'O(1) mỗi cập nhật, O(N) khôi phục',
    trap: 'Nhớ kích thước mảng hiệu phải là N + 2 để cập nhật d[R + 1] -= X an toàn.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'bit-segtree',
    signal: 'Vừa cập nhật phần tử/đoạn vừa truy vấn tổng/min/max liên tục',
    technique: 'Fenwick Tree (BIT) hoặc Segment Tree (+ Lazy)',
    complexity: 'O(log N) mỗi thao tác',
    trap: 'BIT bắt buộc chỉ số >= 1 (lặp vô tận nếu idx = 0); SegTree khai báo size 4*N.',
    track: 'C1 & HSG',
  },
  {
    id: 'two-pointers',
    signal: 'Tìm đoạn con / cặp phần tử thỏa điều kiện đơn điệu trên dãy đã sort hoặc dãy dương',
    technique: 'Hai con trỏ (Two Pointers) / Cửa sổ trượt',
    complexity: 'O(N)',
    trap: 'Nếu mảng có số âm, tính chất đơn điệu của tổng đoạn bị phá vỡ -> phải dùng Prefix Sum + Map.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'bs-answer',
    signal: '"Tìm giá trị LỚN NHẤT của giá trị nhỏ nhất" hoặc "NHỎ NHẤT của lớn nhất"',
    technique: 'Chặt nhị phân theo đáp án (Binary Search on Answer)',
    complexity: 'O(N log(MaxVal))',
    trap: 'Luôn viết mid = lo + (hi - lo) / 2 tránh tràn số; kiểm tra cận hi đủ lớn (1e18).',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'dp',
    signal: 'Đếm số cách, tối ưu có cấu trúc con lặp lại, hoặc chọn/không chọn',
    technique: 'Quy hoạch động (DP) + Mảng lăn tối ưu RAM',
    complexity: 'O(N · W) hoặc O(N^2)',
    trap: 'Duyệt ngược W -> w[i] trong Knapsack 0/1; chú ý chia dư % MOD ở mỗi phép cộng.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'bfs-dij',
    signal: 'Đường đi ngắn nhất / ít bước nhất trên đồ thị hoặc lưới',
    technique: 'BFS (không trọng số) / 0-1 BFS (trọng số 0,1) / Dijkstra (trọng số >= 0)',
    complexity: 'O(V + E) hoặc O((V + E) log V)',
    trap: 'Dijkstra nhớ dòng `if (d > dist[u]) continue;` và dùng `long long` cho `dist`.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'dsu',
    signal: 'Gộp nhóm, kiểm tra 2 đỉnh cùng thành phần liên thông, cây khung nhỏ nhất',
    technique: 'DSU (Disjoint Set Union) + Kruskal',
    complexity: 'O(α(N)) ≈ O(1) mỗi thao tác',
    trap: 'Nhớ khởi tạo `parent[i] = i` và gộp theo kích thước (Union by Size) để không TLE.',
    track: 'C1 & HSG',
  },
  {
    id: 'backtrack-bitmask',
    signal: 'N rất nhỏ (N <= 20), thử mọi cấu hình / tập con / hoán vị',
    technique: 'Quay lui (Backtracking) hoặc Bitmask DP',
    complexity: 'O(2^N) hoặc O(N!)',
    trap: 'Với bitmask trên 32/64 bit, luôn viết `1LL << i` khi i >= 31.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'mitm',
    signal: 'N <= 40, cần chọn tập con có tổng gần S (S <= 10^12)',
    technique: 'Chia đôi tập (Meet in the Middle)',
    complexity: 'O(2^(N/2) · log)',
    trap: '2^40 sẽ TLE, nhưng chia đôi mỗi nửa 20 phần tử chỉ có 10^6 trạng thái.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'mono-stack',
    signal: 'Tìm phần tử lớn hơn/nhỏ hơn gần nhất bên trái/phải, hình chữ nhật max',
    technique: 'Ngăn xếp đơn điệu (Monotonic Stack)',
    complexity: 'O(N)',
    trap: 'Mỗi phần tử chỉ push và pop tối đa 1 lần; nhớ kiểm tra `!st.empty()` trước khi `.top()`.',
    track: 'C2, C1 & HSG',
  },
  {
    id: 'coord-compress',
    signal: 'Giá trị lên tới 10^9 nhưng N <= 10^5 và chỉ quan tâm thứ tự lớn bé',
    technique: 'Nén tọa độ (sort + unique + lower_bound)',
    complexity: 'O(N log N)',
    trap: 'Nhớ dùng `unique` trước khi `lower_bound` để gán chỉ số 1..K gọn sạch.',
    track: 'C2, C1 & HSG',
  },
];

const EXAM_CHECKLIST_GROUPS = [
  {
    phase: 'Trước thi 1 ngày',
    items: [
      { id: 'pre-1', text: 'Ngủ đủ giấc (7-8 tiếng), giữ đầu óc tỉnh táo.' },
      { id: 'pre-2', text: 'Kiểm tra thể lệ: C++17/20, đọc stdin hay file .INP/.OUT, tên file nộp.' },
    ],
  },
  {
    phase: '10 phút đầu giờ',
    items: [
      { id: 'start-1', text: 'Đọc lướt toàn bộ đề, xếp thứ tự Dễ -> Khó.' },
      { id: 'start-2', text: 'Gạch chân giới hạn N và kiểu dữ liệu (int hay long long) của từng bài.' },
    ],
  },
  {
    phase: 'Khi làm bài',
    items: [
      { id: 'work-1', text: 'Ăn trọn Subtask 1 (vét cạn) của các bài trước khi nghĩ tối ưu.' },
      { id: 'work-2', text: 'Viết mã giả trên giấy và giữ nguyên hàm solveSub1() làm bảo hiểm.' },
    ],
  },
  {
    phase: 'Trước khi nộp mỗi bài',
    items: [
      { id: 'sub-1', text: 'Kiểm tra tên file, freopen(.INP/.OUT), xóa dòng cout/cerr debug.' },
      { id: 'sub-2', text: 'Kiểm tra tràn số (1LL * a * b), chia dư số âm, test biên N = 1.' },
    ],
  },
  {
    phase: '10 phút cuối giờ',
    items: [
      { id: 'end-1', text: 'KHÔNG viết lại thuật toán lớn; chạy lại test mẫu trên đúng file cuối cùng.' },
    ],
  },
];

function evaluateN(val) {
  if (!Number.isFinite(val) || val <= 0) return null;
  if (val <= 10) return N_PRESETS[0];
  if (val <= 20) return N_PRESETS[1];
  if (val <= 500) return N_PRESETS[2];
  if (val <= 5000) return N_PRESETS[3];
  if (val <= 1000000) return N_PRESETS[4];
  if (val <= 10000000) return N_PRESETS[5];
  return N_PRESETS[6];
}

export function ComplexityMemoryEstimator() {
  const [nInput, setNInput] = useState('100000');
  const [rows, setRows] = useState('5000');
  const [cols, setCols] = useState('5000');
  const [dataType, setDataType] = useState('int');

  const nVal = Number(nInput);
  const matchedPreset = useMemo(() => evaluateN(nVal), [nVal]);

  const memoryStats = useMemo(() => {
    const r = Math.max(1, Number(rows) || 1);
    const c = Math.max(1, Number(cols) || 1);
    const totalElements = r * c;
    const bytesPerItem =
      dataType === 'long long' ? 8 : dataType === 'int' ? 4 : dataType === 'bool' ? 1 : 0.125;
    const totalMB = (totalElements * bytesPerItem) / (1024 * 1024);
    return {
      totalElements,
      totalMB,
      isDanger128: totalMB > 110,
      isDanger256: totalMB > 230,
    };
  }, [rows, cols, dataType]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Cột trái: Quy đổi N -> Độ phức tạp */}
      <section className="lg:col-span-6 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Quy đổi giới hạn N → Độ phức tạp (10⁸ phép tính/s)
          </h2>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
            Nhập giá trị N lớn nhất trong đề bài:
          </label>
          <input
            type="number"
            min="1"
            value={nInput}
            onChange={(e) => setNInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#2563EB]"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[10, 20, 500, 5000, 100000, 10000000, 1e18].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setNInput(String(preset))}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-[#1B263B] text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-500/20 border border-slate-200 dark:border-white/[0.08] cursor-pointer"
              >
                {preset >= 1e6 ? `1e${Math.round(Math.log10(preset))}` : preset}
              </button>
            ))}
          </div>
        </div>

        {matchedPreset && (
          <div className="rounded-xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Độ phức tạp tối đa cho phép
            </div>
            <div className={`text-xl font-extrabold font-mono ${matchedPreset.color}`}>
              {matchedPreset.bigO}
            </div>
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <span className="font-bold">Kỹ thuật điển hình:</span> {matchedPreset.algos}
            </div>
          </div>
        )}

        <div className="space-y-1.5 pt-1">
          {N_PRESETS.map((row) => (
            <div
              key={row.label}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B1120]/70 border border-slate-200/80 dark:border-white/[0.06] text-xs"
            >
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200 w-32 shrink-0">
                {row.label}
              </span>
              <span className={`font-mono font-extrabold ${row.color} w-36 shrink-0`}>
                {row.bigO}
              </span>
              <span className="text-slate-600 dark:text-slate-300 flex-1">{row.algos}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Cột phải: Máy tính RAM mảng */}
      <section className="lg:col-span-6 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Máy tính RAM mảng (Chống MLE & Tràn Stack)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Số hàng (hoặc 1 chiều)
            </label>
            <input
              type="number"
              min="1"
              value={rows}
              onChange={(e) => setRows(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Số cột (1 nếu mảng 1D)
            </label>
            <input
              type="number"
              min="1"
              value={cols}
              onChange={(e) => setCols(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Kiểu dữ liệu
            </label>
            <select
              value={dataType}
              onChange={(e) => setDataType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
            >
              <option value="int">int (4 bytes)</option>
              <option value="long long">long long (8 bytes)</option>
              <option value="bool">bool (1 byte)</option>
              <option value="bitset">bitset (1 bit)</option>
            </select>
          </div>
        </div>

        <div
          className={`rounded-xl border p-4 space-y-2 ${
            memoryStats.isDanger128
              ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/35'
              : 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/35'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Tổng dung lượng ước tính:
            </span>
            <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
              {memoryStats.totalMB.toFixed(2)} MB
            </span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {memoryStats.isDanger256
              ? 'CẢNH BÁO ĐỎ: Vượt quá ngưỡng 256 MB! Chắc chắn bị MLE. Hãy dùng Mảng lăn (Rolling Array) hoặc Nén tọa độ.'
              : memoryStats.isDanger128
                ? 'CẢNH BÁO: Vượt 110 MB (nguy cơ MLE nếu đề giới hạn 128 MB). Cân nhắc dùng int thay long long hoặc Mảng lăn.'
                : 'An toàn cho giới hạn 128 MB – 256 MB (nhớ khai báo toàn cục ngoài main() để tránh tràn Stack!).'}
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 dark:bg-[#D97706]/10 border border-amber-200 dark:border-[#D97706]/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <Cpu className="w-4 h-4" />
            Mẹo bỏ túi về RAM:
          </div>
          <ul className="list-disc pl-4 space-y-0.5">
            <li><code className="font-mono">int[10^6]</code> ≈ 4 MB | <code className="font-mono">long long[10^6]</code> ≈ 8 MB.</li>
            <li><code className="font-mono">bool[10^7]</code> ≈ 10 MB, nhưng <code className="font-mono">bitset&lt;10^7&gt;</code> chỉ tốn ≈ 1.2 MB!</li>
            <li>Nếu DP 2 chiều chỉ cần hàng trước: dùng <code className="font-mono">dp[2][MAX]</code> (Mảng lăn) để giảm 99% RAM.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export function PatternFinder() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PATTERNS;
    return PATTERNS.filter(
      (p) =>
        p.signal.toLowerCase().includes(q) ||
        p.technique.toLowerCase().includes(q) ||
        p.trap.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Bảng nhận dạng mẫu bài toán (Đọc dấu hiệu → Chọn ngay thuật toán)
          </h2>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm dấu hiệu (VD: đoạn, đơn điệu, N <= 20)..."
            className="w-full rounded-xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0B1120]/60 p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Dấu hiệu đề bài
              </div>
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300">
                Bảng {item.track}
              </span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{item.signal}</div>
            <div className="text-xs sm:text-sm font-extrabold text-[#2563EB] dark:text-blue-400">
              → {item.technique}{' '}
              <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400">
                ({item.complexity})
              </span>
            </div>
            <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-[#D97706]/10 border border-amber-200/80 dark:border-[#D97706]/25 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{item.trap}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function VirtualExamRoom() {
  const [durationMin, setDurationMin] = useState(45);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [running, setRunning] = useState(false);

  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem('algopath_exam_checklist');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [subtasks, setSubtasks] = useState([
    { name: 'Bài 1', sub1: false, sub2: false, full: false },
    { name: 'Bài 2', sub1: false, sub2: false, full: false },
    { name: 'Bài 3', sub1: false, sub2: false, full: false },
  ]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const selectPreset = (mins) => {
    setRunning(false);
    setDurationMin(mins);
    setSecondsLeft(mins * 60);
  };

  const toggleCheck = (id) => {
    setCheckedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem('algopath_exam_checklist', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleSubtask = (idx, key) => {
    setSubtasks((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: !row[key] } : row))
    );
  };

  const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Cột trái: Đồng hồ + Bảng cày Subtask */}
      <div className="lg:col-span-5 space-y-5">
        <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Đồng hồ Phòng thi & Quy tắc 45 phút
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '45p (Tự nghĩ)', mins: 45 },
              { label: '120p (HSG Trường/Cụm)', mins: 120 },
              { label: '150p (Bảng C2)', mins: 150 },
              { label: '180p (Bảng C1 / HSG Tỉnh)', mins: 180 },
            ].map((p) => (
              <button
                key={p.mins}
                type="button"
                onClick={() => selectPreset(p.mins)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  durationMin === p.mins
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-slate-100 dark:bg-[#1B263B] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/[0.08]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-900 dark:bg-[#0B1120] text-white p-5 text-center space-y-3">
            <div className="font-mono text-4xl font-extrabold tracking-wider">
              {hh}:{mm}:{ss}
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-xs font-bold cursor-pointer"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Tạm dừng' : 'Bắt đầu'}
              </button>
              <button
                type="button"
                onClick={() => selectPreset(durationMin)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Đặt lại
              </button>
            </div>
          </div>
        </section>

        {/* Bảng cày Subtask */}
        <section className="bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Bảng theo dõi chiến thuật Subtask
          </h3>
          <div className="space-y-2">
            {subtasks.map((row, idx) => (
              <div
                key={row.name}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B1120]/70 border border-slate-200 dark:border-white/[0.08] text-xs"
              >
                <span className="font-bold text-slate-800 dark:text-slate-100">{row.name}</span>
                <div className="flex items-center gap-2">
                  {[
                    { key: 'sub1', label: 'Sub 1 (Trâu)' },
                    { key: 'sub2', label: 'Sub 2' },
                    { key: 'full', label: 'Full AC' },
                  ].map((col) => (
                    <button
                      key={col.key}
                      type="button"
                      onClick={() => toggleSubtask(idx, col.key)}
                      className={`px-2 py-1 rounded-md font-bold cursor-pointer border ${
                        row[col.key]
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-[#131C2E] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]'
                      }`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Cột phải: Checklist 5 mốc phòng thi */}
      <section className="lg:col-span-7 bg-white dark:bg-[#131C2E] rounded-2xl border border-slate-200 dark:border-white/[0.1] shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Checklist 5 mốc phòng thi (Tránh mất điểm oan)
          </h2>
          <button
            type="button"
            onClick={() => {
              setCheckedIds({});
              try {
                window.localStorage.removeItem('algopath_exam_checklist');
              } catch {
                // ignore
              }
            }}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            Bỏ chọn tất cả
          </button>
        </div>

        <div className="space-y-4">
          {EXAM_CHECKLIST_GROUPS.map((group) => (
            <div key={group.phase} className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                {group.phase}
              </div>
              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const checked = Boolean(checkedIds[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      className={`w-full flex items-start gap-2.5 text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer ${
                        checked
                          ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 text-slate-500 line-through'
                          : 'bg-slate-50/70 dark:bg-[#0B1120]/60 border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 hover:border-blue-300'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span>{item.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
