import type {
  FalseTriggerItem,
  LessonComboItem,
  StoryMappingItem,
  SubtaskLadderItem,
} from '../examInsights';

export interface LessonExtraLayer {
  falseTriggers: FalseTriggerItem[];
  preconditions: string[];
  storyMappings: StoryMappingItem[];
  subtaskLadder: SubtaskLadderItem[];
  combos: LessonComboItem[];
}

export const LESSON_EXTRA_LAYERS: Record<string, LessonExtraLayer> = {
  '0-1': {
    falseTriggers: [{ phrase: 'xuất từng bước kiểm tra trên màn hình', whyTrap: 'Thêm lời dẫn hoặc endl làm WA/TLE ngay trên Themis.', actualDirection: "Chỉ in đúng giá trị đáp án kết thúc bằng '\\n'." }],
    preconditions: ['Biên dịch sạch bằng g++ -O2 -std=c++17 -Wall -Wextra không cảnh báo.'],
    storyMappings: [{ disguise: 'Tính nhanh hóa đơn / diện tích sân trường 1 dòng', model: 'Đọc biến, tính biểu thức C++ chuẩn và xuất 1 dòng duy nhất.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'Giá trị nhỏ <= 10^4', approach: 'Tính trực tiếp công thức và in ra màn hình.', complexity: 'O(1)' },
      { tier: 'Sub 2', bound: 'Output nhiều dòng <= 10^5', approach: "Dùng '\\n' thay std::endl và Fast I/O.", complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '0-3', trigger: 'Đề yêu cầu chấm bằng file .INP/.OUT trên Themis.', codeOrder: 'Bọc freopen trong if (fopen(...)) ở đầu hàm main().' }],
  },
  '0-2': {
    falseTriggers: [{ phrase: 'mọi số đầu vào <= 10^9 nên dùng int là đủ', whyTrap: 'Tích 2 số 10^9 đạt 10^18 làm tràn int 32-bit ngay lập tức.', actualDirection: 'Dùng long long cho mọi biến tổng, tích và biểu thức trung gian (1LL * a * b).' }],
    preconditions: ['Ước lượng giá trị lớn nhất của MỌI phép nhân/cộng dồn trước khi chọn kiểu dữ liệu.'],
    storyMappings: [{ disguise: 'Tính tổng tiền thưởng cộng dồn của N = 10^9 ngày', model: 'Công thức n * (n + 1) / 2 bằng long long hoặc __int128.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'a, b <= 10^4', approach: 'Kiểu int đủ chứa tích.', complexity: 'O(1)' },
      { tier: 'Sub 2', bound: 'a, b <= 10^9', approach: 'Chuyển sang long long và gắn hậu tố LL cho hằng số.', complexity: 'O(1)' },
      { tier: 'Sub 3', bound: 'a * b với a, b <= 10^18', approach: 'Ép (__int128)a * b trước khi chia dư.', complexity: 'O(1)' },
    ],
    combos: [{ partnerLesson: '3-8', trigger: 'Nhân hai số 64-bit dưới modulo M > 3*10^9.', codeOrder: 'Viết mulMod dùng __int128 để không tràn long long.' }],
  },
  '0-3': {
    falseTriggers: [{ phrase: 'trộn lẫn scanf/printf và cin/cout cho tiện', whyTrap: 'Sau khi gọi sync_with_stdio(false), trộn luồng làm loạn hoàn toàn thứ tự in.', actualDirection: 'Chỉ dùng thuần cin/cout kết hợp Fast I/O.' }],
    preconditions: ['Tắt đồng bộ stdio ở đầu main() và không dùng while (!cin.eof()).'],
    storyMappings: [{ disguise: 'Đọc bảng điểm nhiều dòng không cho trước số thí sinh', model: 'Vòng lặp while (cin >> x) đọc sạch đến EOF.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 10^4', approach: 'cin/cout mặc định vẫn kịp 1 giây.', complexity: 'O(N)' },
      { tier: 'Sub 2', bound: 'N <= 10^6', approach: "Bắt buộc ios::sync_with_stdio(false); cin.tie(nullptr); và '\\n'.", complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '1-4', trigger: 'Đọc dòng văn bản có khoảng trắng ngay sau số nguyên.', codeOrder: 'Dùng getline(cin >> ws, s) để nuốt sạch ký tự xuống dòng.' }],
  },
  '0-4': {
    falseTriggers: [{ phrase: 'kiểm tra chẵn lẻ bằng x % 2 == 1 trên số âm', whyTrap: 'Trong C++, (-3) % 2 == -1 nên x % 2 == 1 trả về false.', actualDirection: 'Dùng (x & 1) != 0 hoặc x % 2 != 0.' }],
    preconditions: ['Bọc ngoặc đơn quanh mọi toán tử bit (&, |, ^) vì độ ưu tiên thấp hơn == và !=.'],
    storyMappings: [{ disguise: 'Dãy N thẻ bài có đúng 1 thẻ bị mất cặp, tìm mã thẻ lẻ', model: 'XOR toàn bộ mảng (a ^ a = 0) trong O(N) thời gian, O(1) RAM.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'k < 31', approach: 'Dịch bit 1 << k trên int.', complexity: 'O(1)' },
      { tier: 'Sub 2', bound: 'k <= 60', approach: 'Bắt buộc dùng 1LL << k trên long long.', complexity: 'O(1)' },
    ],
    combos: [{ partnerLesson: '4-4', trigger: 'Biểu diễn tập con N <= 20 phần tử bằng số nguyên.', codeOrder: 'Dùng các phép get/set/toggle bit làm lõi cho Bitmask DP.' }],
  },
  '0-5': {
    falseTriggers: [{ phrase: 'viết gộp 1 <= x <= 100 trong if', whyTrap: 'C++ đánh giá (1 <= x) thành 0 hoặc 1 rồi so <= 100 -> luôn đúng.', actualDirection: 'Viết tách rõ 1 <= x && x <= 100.' }],
    preconditions: ['Các nhánh if / else if phải phủ kín mọi trường hợp biên và đặt nhánh hẹp lên trước.'],
    storyMappings: [{ disguise: 'Tính cước taxi / tiền điện theo từng khung bậc thang', model: 'Trừ lũy tiến theo từng mốc bậc thang bằng chuỗi if-else.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'Ít mốc điều kiện', approach: 'Phân nhánh if-else trực tiếp.', complexity: 'O(1)' },
      { tier: 'Sub 2', bound: 'Nhiều khung bậc thang', approach: 'Lưu mảng ngưỡng + đơn giá rồi duyệt gọn.', complexity: 'O(K)' },
    ],
    combos: [{ partnerLesson: '0-8', trigger: 'Phân loại và xếp hạng đối tượng theo nhiều tiêu chí.', codeOrder: 'Đưa logic so sánh rẽ nhánh vào comparator của struct.' }],
  },
  '0-6': {
    falseTriggers: [{ phrase: 'vòng while (n > 0) đếm chữ số nhưng quên test n = 0', whyTrap: 'Khi n = 0 vòng lặp không chạy lần nào nên đếm ra 0 chữ số.', actualDirection: 'Xử lý riêng n == 0 hoặc dùng do-while.' }],
    preconditions: ['Mọi vòng while phải có đại lượng đơn điệu tiến tới điều kiện dừng.'],
    storyMappings: [{ disguise: 'Giảm một số theo quy tắc Collatz / chia dần cho tới khi bằng 1', model: 'Vòng lặp while có biến đếm bước và kiểm soát tràn số 3*n + 1.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 1000', approach: 'Hai vòng for lồng nhau duyệt cặp.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 10^6', approach: 'Rút gọn còn 1 vòng lặp tuyến tính O(N).', complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '1-8', trigger: 'Vòng lặp lồng nhau bị TLE ở subtask lớn.', codeOrder: 'Giữ nguyên vòng lặp làm brute.cpp rồi tối ưu giảm bậc.' }],
  },
  '0-7': {
    falseTriggers: [{ phrase: 'truyền vector<int> a vào hàm không có dấu &', whyTrap: 'Mỗi lần gọi hàm sẽ copy toàn bộ vector O(N) khiến vòng lặp thành O(N^2) TLE.', actualDirection: 'Luôn truyền const vector<int>& a (hoặc vector<int>& a nếu cần sửa).' }],
    preconditions: ['Biến/mảng toàn cục phải được reset đúng phần 1..n khi có nhiều bộ test T.'],
    storyMappings: [{ disguise: 'Kiểm tra hàng loạt số nguyên có thỏa cùng 3 tiêu chí toán học', model: 'Tách 3 hàm bool riêng biệt gọi ghép trong main().' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: '1 bộ test', approach: 'Tách hàm kiểm tra sạch, mảng toàn cục.', complexity: 'O(N)' },
      { tier: 'Sub 2', bound: 'T <= 10^4 bộ test', approach: 'Tách hàm solve() độc lập, chỉ reset đúng kích thước n mỗi test.', complexity: 'O(sum(N))' },
    ],
    combos: [{ partnerLesson: '2-9', trigger: 'Hàm gọi lại chính nó để duyệt nhánh cây trạng thái.', codeOrder: 'Chuyển từ hàm thường sang đệ quy quay lui kèm điều kiện dừng.' }],
  },
  '0-8': {
    falseTriggers: [{ phrase: 'viết comparator a.score <= b.score để giữ phần tử bằng nhau', whyTrap: 'Vi phạm Strict Weak Ordering làm std::sort đọc ngoài vùng nhớ và crash.', actualDirection: 'Bắt buộc dùng < (hoặc >) và tie-break bằng a.id < b.id.' }],
    preconditions: ['Với mọi phần tử x, hàm so sánh cmp(x, x) phải trả về false.'],
    storyMappings: [{ disguise: 'Bảng xếp hạng đội thi theo điểm giảm dần, hòa thì theo thời gian nộp tăng dần', model: 'struct Team { int score, time, id; } + std::sort với comparator 3 tầng.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 1000', approach: 'Sắp xếp chọn thủ công trên nhiều mảng song song.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5', approach: 'Gom thành struct + std::sort O(N log N).', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '2-8', trigger: 'Bài tham lam cần sắp xếp đoạn thẳng hoặc công việc theo tỉ số.', codeOrder: 'Đóng gói struct Item -> viết comparator nhân chéo -> quét tham lam.' }],
  },
  '1-1': {
    falseTriggers: [{ phrase: 'khởi tạo maxVal = 0 trước khi duyệt mảng tìm max', whyTrap: 'Mảng toàn số âm sẽ trả sai về 0 thay vì phần tử âm lớn nhất.', actualDirection: 'Khởi tạo maxVal = a[1] hoặc -4e18.' }],
    preconditions: ['Khai báo mảng tĩnh toàn cục kích thước MAXN + 5 và thống nhất chỉ số 1..N.'],
    storyMappings: [{ disguise: 'Xoay vòng băng chuyền N sản phẩm sang phải K <= 10^18 vị trí', model: 'Lấy k = K % N rồi dùng 3 lần std::reverse trong O(N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, K <= 2000', approach: 'Dịch từng bước 1 vị trí K lần.', complexity: 'O(N * K)' },
      { tier: 'Sub 2', bound: 'N <= 10^6, K <= 10^18', approach: 'Rút gọn K %= N và truy cập trực tiếp theo công thức chỉ số vòng.', complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '2-2', trigger: 'Cần tính tổng đoạn liên tiếp trên mảng nhiều lần.', codeOrder: 'Dựng mảng cộng dồn pref[i] = pref[i-1] + a[i] ngay trên mảng 1-based.' }],
  },
  '1-2': {
    falseTriggers: [{ phrase: 'khai báo a[1005][1005] khi đề chỉ cho N * M <= 10^6', whyTrap: 'Test hình chữ nhật dẹt N = 10^6, M = 1 sẽ làm tràn mảng RTE ngay.', actualDirection: 'Dùng vector<vector<int>> a(N + 1, vector<int>(M + 1)) hoặc mảng phẳng 1D.' }],
    preconditions: ['Kiểm tra đủ 4 biên 1 <= nx <= N && 1 <= ny <= M trước khi đọc a[nx][ny].'],
    storyMappings: [{ disguise: 'Dò mìn 8 hướng xung quanh từng ô trên bản đồ trò chơi Minesweeper', model: 'Duyệt 8 hướng bằng mảng dx[8], dy[8] và đếm ô chứa ký tự *.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, M <= 100', approach: 'Mảng 2 chiều tĩnh + kiểm tra từng hướng.', complexity: 'O(N * M)' },
      { tier: 'Sub 2', bound: 'N * M <= 10^6 (bất kỳ tỉ lệ)', approach: 'Vector động 2D hoặc mảng phẳng [i * M + j].', complexity: 'O(N * M)' },
    ],
    combos: [{ partnerLesson: '3-4', trigger: 'Cần tìm đường đi ngắn nhất vượt chướng ngại vật trên lưới.', codeOrder: 'Giữ nguyên lưới + mảng hướng dx[], dy[] rồi đưa vào hàng đợi BFS.' }],
  },
  '1-3': {
    falseTriggers: [{ phrase: 'dùng memset(cnt, 0, sizeof(cnt)) 10^6 cho T = 10^4 bộ test', whyTrap: '10^4 * 10^6 = 10^10 byte xóa bộ nhớ gây TLE nặng dù thuật toán O(N).', actualDirection: 'Chỉ reset đúng các phần tử a[i] đã dùng hoặc dùng mảng đánh dấu timestamp.' }],
    preconditions: ['Miền giá trị khóa nằm gọn trong [0..10^6] (hoặc cộng OFFSET nếu có số âm nhỏ).'],
    storyMappings: [{ disguise: 'Tìm mã hàng xuất hiện nhiều lần nhất trong kho N sản phẩm', model: 'Mảng đếm tần suất tĩnh cnt[a[i]]++ và quét tìm argmax.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Đếm tần suất từng phần tử bằng 2 vòng lặp.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 10^6, 0 <= a_i <= 10^6', approach: 'Mảng đếm tĩnh O(1) toàn cục.', complexity: 'O(N + maxA)' },
    ],
    combos: [{ partnerLesson: '2-3', trigger: 'Giá trị phần tử tăng lên |a_i| <= 10^9.', codeOrder: 'Thay mảng đếm tĩnh bằng std::map hoặc sort + đếm nhóm.' }],
  },
  '1-4': {
    falseTriggers: [{ phrase: 'cộng xâu bằng s = s + ch trong vòng lặp 10^5 lần', whyTrap: 'Mỗi phép + tạo bản sao mới của cả xâu -> TLE O(N^2).', actualDirection: 'Luôn dùng s.push_back(ch) hoặc s += ch.' }],
    preconditions: ['Xử lý sạch ký tự \\r (CRLF) khi đọc dòng từ file chấm tạo trên Windows.'],
    storyMappings: [{ disguise: 'Tách toàn bộ các số nguyên ẩn xen kẽ trong một bức mật thư chữ cái', model: 'Quét tuyến tính gom các chữ số liên tiếp, bỏ số 0 đầu rồi so sánh theo độ dài.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: '|S| <= 1000', approach: 'Xử lý chuỗi và substr() trực tiếp.', complexity: 'O(|S|^2)' },
      { tier: 'Sub 2', bound: '|S| <= 10^6', approach: 'Quét 1 lượt bằng push_back/+= và mảng tần suất 256.', complexity: 'O(|S|)' },
    ],
    combos: [{ partnerLesson: '3-9', trigger: 'Cần so sánh nhanh 2 xâu con bất kỳ khi |S| <= 10^5.', codeOrder: 'Nâng cấp từ duyệt xâu cơ bản sang Double Rolling Hash O(1).' }],
  },
  '1-5': {
    falseTriggers: [{ phrase: 'kiểm tra n nguyên tố bằng vòng lặp i <= sqrt(n) cho Q = 10^5 số', whyTrap: 'Q * sqrt(maxA) vượt 10^8 gây TLE.', actualDirection: 'Khi có nhiều truy vấn <= 10^6, chuyển sang Sàng Eratosthenes / SPF (2-1).' }],
    preconditions: ['Dùng điều kiện 1LL * i * i <= n và nhớ xử lý phần dư n > 1 sau vòng phân tích thừa số.'],
    storyMappings: [{ disguise: 'Rút gọn phân số A/B về tối giản và tìm mẫu chung nhỏ nhất', model: 'Chia cả tử mẫu cho std::gcd(A, B); mẫu chung = b1 / gcd(b1, b2) * b2.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 10^6', approach: 'Duyệt ước trực tiếp tới N.', complexity: 'O(N)' },
      { tier: 'Sub 2', bound: 'N <= 10^12', approach: 'Duyệt ước / phân tích thừa số tới sqrt(N) bằng long long.', complexity: 'O(sqrt(N))' },
    ],
    combos: [{ partnerLesson: '2-1', trigger: 'Cần phân tích thừa số cho cả mảng 10^5 số <= 10^6.', codeOrder: 'Sàng SPF 1 lần rồi chia lặp bằng spf[x] trong O(log x).' }],
  },
  '1-6': {
    falseTriggers: [{ phrase: 'N <= 10^4 nên O(N^2) luôn chạy kịp 1 giây', whyTrap: 'Nếu có T = 100 bộ test độc lập hoặc dùng std::map trong vòng trong -> vẫn TLE.', actualDirection: 'Tính tổng số phép tính qua cả T bộ test và nhân hệ số hằng số của CTDL.' }],
    preconditions: ['Nhớ 2 mốc vàng: ~10^8 phép toán cơ bản/giây và 10^6 long long = 8 MB RAM.'],
    storyMappings: [{ disguise: 'Đề chia 4 Subtask: N <= 20, N <= 500, N <= 5000, N <= 2*10^5', model: 'Ánh xạ thẳng sang: 2^N -> N^3 -> N^2 -> N log N.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 500', approach: 'Cài nhanh O(N^3) ăn điểm bảo hiểm.', complexity: 'O(N^3)' },
      { tier: 'Sub 2', bound: 'N <= 5000', approach: 'Hạ bậc xuống O(N^2) kiểm soát RAM <= 256 MB.', complexity: 'O(N^2)' },
      { tier: 'Sub 3', bound: 'N <= 2*10^5', approach: 'Thiết kế thuật toán O(N log N) hoặc O(N).', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '3-14', trigger: 'Kiểm chứng tốc độ thật của code trên test cực đại.', codeOrder: 'Dùng Test Generator (profile max) chạy đo thời gian thật trên Local Judge.' }],
  },
  '1-7': {
    falseTriggers: [{ phrase: 'viết i < v.size() - 1 khi vector có thể rỗng', whyTrap: 'v.size() là size_t không dấu -> 0 - 1 tràn thành 1.8*10^19 gây RTE.', actualDirection: 'Luôn viết i + 1 < (int)v.size().' }],
    preconditions: ['Phải gọi std::sort trước khi gọi std::unique và nhớ xóa đuôi rác bằng v.erase().'],
    storyMappings: [{ disguise: 'Tìm cặp điểm gần nhau nhất trên trục số 1 chiều', model: 'Sort mảng tăng dần rồi lấy min(a[i] - a[i-1]) trong O(N log N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Duyệt mọi cặp (i, j) tính |a[i] - a[j]|.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5', approach: 'std::sort rồi quét 1 lượt phần tử kề nhau.', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '2-5', trigger: 'Sau khi sắp xếp cần trả lời Q truy vấn tìm kiếm.', codeOrder: 'Sort vector 1 lần -> dùng lower_bound / upper_bound O(log N).' }],
  },
  '1-8': {
    falseTriggers: [{ phrase: 'thấy N = 10^5 liền bỏ qua không viết brute.cpp', whyTrap: 'Mất cả điểm Subtask 1 lẫn công cụ đối chiếu Stress Test khi code tối ưu bị WA.', actualDirection: 'Luôn ưu tiên 5 phút viết brute.cpp đúng 100% trước.' }],
    preconditions: ['Với bài bộ ba (i < j < k), thử cố định phần tử ở giữa j để tách độc lập trái và phải.'],
    storyMappings: [{ disguise: 'Tìm bộ ba chỉ số i < j < k tối đa hóa a[i] - a[j] + a[k]', model: 'Cố định j, ghép prefMax[j-1] với suffMax[j+1] trong O(N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 200', approach: '3 vòng for duyệt thẳng (i, j, k).', complexity: 'O(N^3)' },
      { tier: 'Sub 2', bound: 'N <= 3000', approach: 'Cố định 2 biến, tính trực tiếp biến thứ 3.', complexity: 'O(N^2)' },
      { tier: 'Sub 3', bound: 'N <= 2*10^5', approach: 'Cố định biến giữa j + tiền tố/hậu tố.', complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '3-14', trigger: 'Kiểm chứng thuật toán tối ưu vừa giảm bậc có sai biên không.', codeOrder: 'Chạy Stress Test so sánh bản O(N) với bản brute O(N^3) trên N <= 30.' }],
  },
  '2-1': {
    falseTriggers: [{ phrase: 'sàng toàn bộ đến R = 10^12', whyTrap: 'Mảng 10^12 không thể cấp phát nổi trên RAM 256 MB.', actualDirection: 'Dùng Sàng đoạn [L, R] khi R - L <= 10^6.' }],
    preconditions: ['Bắt đầu gạch bội từ 1LL * i * i và loại riêng 0, 1.'],
    storyMappings: [{ disguise: 'Đếm số lượng số siêu nguyên tố / T-prime trong Q đoạn [L, R]', model: 'Sàng Eratosthenes + mảng cộng dồn trả lời mỗi truy vấn O(1).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'Q <= 1000, R <= 10^5', approach: 'Kiểm tra nguyên tố từng số O(sqrt(x)).', complexity: 'O(Q * R^1.5)' },
      { tier: 'Sub 2', bound: 'Q <= 10^5, R <= 10^6', approach: 'Sàng Eratosthenes / SPF + cộng dồn.', complexity: 'O(R log log R + Q)' },
      { tier: 'Sub 3', bound: 'R <= 10^12, R - L <= 10^6', approach: 'Sàng đoạn [L, R] bằng nguyên tố <= 10^6.', complexity: 'O((R-L) log log R)' },
    ],
    combos: [{ partnerLesson: '2-2', trigger: 'Hỏi số lượng số nguyên tố trên Q đoạn [L, R].', codeOrder: 'Sàng nguyên tố -> dựng mảng cộng dồn prefPrime[] -> trả lời O(1).' }],
  },
  '2-2': {
    falseTriggers: [{ phrase: 'hỏi tổng đoạn xen kẽ cập nhật phần tử', whyTrap: 'Mảng cộng dồn tĩnh phải xây lại O(N) sau mỗi cập nhật.', actualDirection: 'Chuyển sang Fenwick Tree (3-11) hoặc Segment Tree (3-12).' }],
    preconditions: ['Chỉ số 1-based, mảng long long, nhớ khởi tạo cnt[0] = 1 khi đếm đoạn tổng bằng S.'],
    storyMappings: [{ disguise: 'N đợt tăng lương cho nhân viên từ phòng L đến phòng R, hỏi lương cuối cùng', model: 'Mảng hiệu diff[L] += X; diff[R + 1] -= X rồi cộng dồn 1 lượt.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'Cập nhật / tính tổng bằng vòng for trực tiếp.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'N, Q <= 10^6 (1D)', approach: 'Prefix Sum / Difference Array 1D.', complexity: 'O(N + Q)' },
      { tier: 'Sub 3', bound: 'N, M <= 2000 (2D)', approach: 'Prefix Sum 2D / Difference Array 2D với công thức 4 góc.', complexity: 'O(N * M + Q)' },
    ],
    combos: [{ partnerLesson: '2-3', trigger: 'Đếm đoạn tổng bằng S trên mảng có số âm.', codeOrder: 'Duyệt pref[i], cộng cnt[pref[i] - S] từ std::map rồi tăng cnt[pref[i]].' }],
  },
  '2-3': {
    falseTriggers: [{ phrase: 'gọi ms.erase(x) để xóa 1 phần tử trong multiset', whyTrap: 'Xóa sạch mọi bản sao của x thay vì 1 phần tử duy nhất.', actualDirection: 'Viết auto it = ms.find(x); if (it != ms.end()) ms.erase(it);.' }],
    preconditions: ['Dùng hàm thành viên s.lower_bound(x) O(log N), cấm std::lower_bound(s.begin(), ...).'],
    storyMappings: [{ disguise: 'Xếp mỗi vị khách vào chiếc bàn còn trống có sức chứa nhỏ nhất >= số người', model: 'std::multiset lưu sức chứa bàn -> s.lower_bound(need) rồi xóa đúng iterator đó.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Mảng + cờ đánh dấu used[], quét tuyến tính tìm phần tử phù hợp.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5', approach: 'std::multiset + s.lower_bound() O(log N) mỗi bước.', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '2-8', trigger: 'Ghép cặp tham lam động với tài nguyên có sẵn.', codeOrder: 'Sort yêu cầu -> dùng multiset tra cứu và xóa tài nguyên phù hợp nhất.' }],
  },
  '2-4': {
    falseTriggers: [{ phrase: 'khai báo priority_queue<int> pq để lấy phần tử NHỎ NHẤT', whyTrap: 'Mặc định priority_queue là Max-Heap.', actualDirection: 'Dùng priority_queue<ll, vector<ll>, greater<ll>> pq.' }],
    preconditions: ['Luôn kiểm tra !pq.empty() trước khi gọi top()/pop() và dùng long long cho tổng chi phí.'],
    storyMappings: [{ disguise: 'Gộp N đống cát thành 1 đống sao cho tổng công sức là nhỏ nhất', model: 'Min-Heap rút 2 đống nhỏ nhất cộng lại và đẩy tổng vào lại Heap.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Mỗi bước sort lại mảng lấy 2 phần tử nhỏ nhất.', complexity: 'O(N^2 log N)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5', approach: 'Min-Heap priority_queue O(N log N).', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '3-6', trigger: 'Tìm đỉnh có dist[u] nhỏ nhất ở mỗi bước Dijkstra.', codeOrder: 'Đẩy pair<ll, int>(dist, u) vào Min-Heap và bỏ qua trạng thái cũ.' }],
  },
  '2-5': {
    falseTriggers: [{ phrase: 'gọi lower_bound trên mảng chưa sắp xếp', whyTrap: 'Kết quả hoàn toàn sai nhưng không báo lỗi biên dịch hay runtime.', actualDirection: 'Bắt buộc std::sort mảng trước khi chặt nhị phân.' }],
    preconditions: ['Mảng tra cứu phải không giảm; kiểm tra it != end() trước khi giải tham chiếu.'],
    storyMappings: [{ disguise: 'Đếm số ngôi nhà nằm trong tầm phủ sóng [x - R, x + R] của từng trạm', model: 'Sort tọa độ nhà -> upper_bound(x + R) - lower_bound(x - R).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'Đếm trực tiếp bằng vòng lặp.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'N, Q <= 2*10^5', approach: 'Sort + lower_bound / upper_bound.', complexity: 'O((N + Q) log N)' },
    ],
    combos: [{ partnerLesson: '3-3', trigger: 'Tối ưu LIS từ O(N^2) xuống O(N log N).', codeOrder: 'Duy trì mảng tail[] tăng dần và tìm vị trí thay bằng lower_bound.' }],
  },
  '2-6': {
    falseTriggers: [{ phrase: 'dùng while (hi - lo > 1e-9) cho chặt nhị phân số thực khi hi = 10^9', whyTrap: 'Sai số dấu phẩy động làm hi - lo không bao giờ nhỏ hơn 1e-9 -> lặp vô hạn TLE.', actualDirection: 'Chạy cố định 80–100 vòng for.' }],
    preconditions: ['Hàm check(mid) phải đơn điệu tuyệt đối và cận trên hi đủ lớn cho đáp án tối đa.'],
    storyMappings: [{ disguise: 'Tìm chiều dài thanh gỗ lớn nhất sao cho cắt được ít nhất K thanh bằng nhau', model: 'Chặt nhị phân độ dài L; check(L) cộng sum(a[i] / L) >= K.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'Đáp án <= 1000', approach: 'Thử từng giá trị đáp án tăng dần.', complexity: 'O(MaxAns * N)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5, Đáp án <= 10^18', approach: 'Chặt nhị phân nguyên [lo, hi] với mid = lo + (hi - lo) / 2.', complexity: 'O(N log 10^18)' },
    ],
    combos: [{ partnerLesson: '3-4', trigger: 'Tìm ngưỡng độ cao nhỏ nhất để đi được từ (1,1) đến (N,M).', codeOrder: 'Chặt nhị phân ngưỡng H bên ngoài, chạy BFS kiểm tra liên thông bên trong.' }],
  },
  '2-7': {
    falseTriggers: [{ phrase: 'trượt cửa sổ tìm đoạn tổng <= S khi mảng có số âm', whyTrap: 'Mất tính đơn điệu nên bỏ sót đoạn tối ưu.', actualDirection: 'Đổi sang Prefix Sum + Monotonic Deque / Binary Search.' }],
    preconditions: ['Điều kiện hợp lệ của đoạn liên tiếp [L, R] phải đơn điệu khi dịch L và R.'],
    storyMappings: [{ disguise: 'Chọn dãy liên tiếp nhiều bài hát nhất không lặp lại bài nào', model: 'Cửa sổ trượt [L, R] + mảng đánh dấu lastPos[] / cnt[] <= 1.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Duyệt mọi cặp (L, R) kiểm tra điều kiện.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 10^6', approach: 'Hai con trỏ L, R tiến một chiều (hoặc atMost(K) - atMost(K-1)).', complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '1-3', trigger: 'Đếm số đoạn chứa đúng K giá trị khác nhau.', codeOrder: 'Duy trì mảng tần suất cnt[] bên trong cửa sổ [L, R] và viết hàm atMost(K).' }],
  },
  '2-8': {
    falseTriggers: [{ phrase: 'xếp lịch phòng họp bằng cách sort theo độ dài đoạn ngắn nhất', whyTrap: 'Một đoạn ngắn nằm đúng giao điểm 2 đoạn dài hơn sẽ phá hỏng nghiệm tối ưu.', actualDirection: 'Bắt buộc sort theo thời điểm kết thúc r tăng dần.' }],
    preconditions: ['Phải chứng minh được Exchange Argument hoặc kiểm chứng bằng brute.cpp trên N <= 8.'],
    storyMappings: [{ disguise: 'Sắp xếp thứ tự sửa N chiếc xe (mỗi xe mất t_i phút, phạt w_i đồng/phút chờ)', model: 'Smith Rule: sort theo 1LL * a.w * b.t > 1LL * b.w * a.t.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 10', approach: 'Duyệt hoán vị tìm thứ tự tối ưu (dùng làm brute.cpp).', complexity: 'O(N!)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5', approach: 'Sort theo comparator Exchange Argument rồi quét 1 lượt.', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '2-4', trigger: 'Tham lam có hoàn tác (Regret Greedy) khi gặp hạn chót.', codeOrder: 'Sort theo deadline -> đẩy thời lượng vào Max-Heap -> loại lớn nhất nếu vượt hạn.' }],
  },
  '2-9': {
    falseTriggers: [{ phrase: 'gọi next_permutation mà quên sắp xếp mảng tăng dần trước', whyTrap: 'Chỉ sinh các hoán vị đứng sau cấu hình hiện tại, bỏ sót phần đầu.', actualDirection: 'Luôn sort(p, p + n) trước vòng do { ... } while (next_permutation(...)).' }],
    preconditions: ['N <= 10 cho O(N!), N <= 22 cho O(2^N); luôn hoàn tác trạng thái sau đệ quy.'],
    storyMappings: [{ disguise: 'Chọn nhóm đồ vật từ N <= 20 món thỏa điều kiện mâu thuẫn phức tạp', model: 'Duyệt bitmask O(2^N) hoặc quay lui cắt nhánh sớm.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 10', approach: 'Sinh hoán vị O(N!).', complexity: 'O(N!)' },
      { tier: 'Sub 2', bound: 'N <= 20..22', approach: 'Duyệt bitmask O(2^N) hoặc nhánh cận chặt.', complexity: 'O(2^N)' },
    ],
    combos: [{ partnerLesson: '2-10', trigger: 'Giới hạn tăng lên N = 30..40 khiến O(2^N) TLE.', codeOrder: 'Tách làm 2 nửa <= 20 và chuyển sang Meet in the Middle.' }],
  },
  '2-10': {
    falseTriggers: [{ phrase: 'nén tọa độ mảng A nhưng quên nén chung các giá trị truy vấn Q', whyTrap: 'Truy vấn tìm giá trị không có trong vals[] bị lệch chỉ số hoặc trượt biên.', actualDirection: 'Đưa TẤT CẢ giá trị xuất hiện ở cả mảng lẫn truy vấn vào vals[] trước khi sort + unique.' }],
    preconditions: ['Meet in the Middle cần N <= 40; Nén tọa độ nhớ cộng +1 nếu đưa vào BIT 1-based.'],
    storyMappings: [{ disguise: 'Đếm số cách chọn tập con trong 40 thẻ điểm có tổng <= S <= 10^15', model: 'Meet in the Middle: sinh 2 nửa <= 20, sort nửa phải, dùng upper_bound.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 20', approach: 'Duyệt bitmask trực tiếp O(2^N).', complexity: 'O(2^N)' },
      { tier: 'Sub 2', bound: 'N <= 40', approach: 'Meet in the Middle chia đôi 20 + 20.', complexity: 'O(2^(N/2) * N)' },
    ],
    combos: [{ partnerLesson: '3-11', trigger: 'Đưa giá trị |a_i| <= 10^9 vào Fenwick Tree.', codeOrder: 'Nén tọa độ về [1..N] -> gọi bit.update(id, 1).' }],
  },
  '3-1': {
    falseTriggers: [{ phrase: 'dùng cùng dấu <= cho cả biên trái L[i] và biên phải R[i]', whyTrap: 'Hai phần tử bằng nhau sẽ cùng nhận chung 1 đoạn con dẫn đến đếm trùng.', actualDirection: 'Trái dùng strictly (<), phải dùng non-strictly (<=).' }],
    preconditions: ['Deque lưu chỉ số (index) để kiểm tra hết hạn dq.front() <= i - K.'],
    storyMappings: [{ disguise: 'Tìm diện tích kho bãi hình chữ nhật lớn nhất không dính cột chắn trong nhà xưởng', model: 'Histogram 2D: cập nhật chiều cao h[j] theo từng hàng + Monotonic Stack O(M).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Duyệt mọi đoạn con [L, R] tính min/max.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 10^6', approach: 'Monotonic Stack (L[i], R[i]) hoặc Monotonic Deque (cửa sổ K).', complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '3-2', trigger: 'Chuyển trạng thái DP lấy min trên đoạn trượt [i - K, i - 1].', codeOrder: 'Duy trì Monotonic Deque song song vòng lặp DP để đạt O(N).' }],
  },
  '3-2': {
    falseTriggers: [{ phrase: 'lưu toàn bộ bảng dp[5000][5000] kiểu long long trên giới hạn 128 MB', whyTrap: '2.5*10^7 * 8 byte = 200 MB -> MLE ngay.', actualDirection: 'Tối ưu mảng lăn 2 hàng dp[2][M] chỉ tốn 80 KB.' }],
    preconditions: ['Thứ tự tính trạng thái phải tuân theo DAG (trạng thái nhỏ tính xong trước trạng thái lớn).'],
    storyMappings: [{ disguise: 'Đi từ ô (1,1) đến (N,M) nhặt nhiều quà nhất, chỉ được sang phải hoặc xuống dưới', model: 'Grid DP dp[i][j] = max(dp[i-1][j], dp[i][j-1]) + a[i][j].' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 20', approach: 'Đệ quy thử mọi nhánh đi.', complexity: 'O(2^N)' },
      { tier: 'Sub 2', bound: 'N, M <= 2000', approach: 'DP 2D Bottom-Up (tối ưu 2 hàng nếu không cần truy vết).', complexity: 'O(N * M)' },
    ],
    combos: [{ partnerLesson: '2-2', trigger: 'Tổng chuyển trạng thái trên đoạn liên tiếp của hàng DP trước.', codeOrder: 'Dựng mảng cộng dồn hàng prev[] để mỗi bước chuyển giảm từ O(N) xuống O(1).' }],
  },
  '3-3': {
    falseTriggers: [{ phrase: 'in trực tiếp mảng tail[] làm dãy con tăng dài nhất LIS', whyTrap: 'tail[] bị ghi đè liên tục nên không đảm bảo thứ tự chỉ số gốc của dãy.', actualDirection: 'Lưu thêm tailIdx[] và mảng cha prevIdx[] để truy vết ngược từ cuối.' }],
    preconditions: ['0/1 Knapsack duyệt ngược w từ W về w_i; Unbounded Knapsack duyệt xuôi w từ w_i lên W.'],
    storyMappings: [{ disguise: 'Xóa ít ký tự nhất khỏi xâu S để phần còn lại đọc xuôi ngược như nhau', model: 'Đáp án = |S| - LCS(S, reverse(S)).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 20', approach: 'Duyệt bitmask O(2^N).', complexity: 'O(2^N)' },
      { tier: 'Sub 2', bound: 'LIS N <= 3000 / Balo W <= 10^4', approach: 'DP chuẩn O(N^2) / O(N*W).', complexity: 'O(N^2)' },
      { tier: 'Sub 3', bound: 'LIS N <= 2*10^5 / Balo W <= 10^9', approach: 'LIS O(N log N) / Balo đảo chiều theo giá trị / bitset.', complexity: 'O(N log N) / O(N*sumV)' },
    ],
    combos: [{ partnerLesson: '2-5', trigger: 'Tăng tốc tìm vị trí trong LIS.', codeOrder: 'Dùng lower_bound (tăng ngặt) hoặc upper_bound (không giảm) trên tail[].' }],
  },
  '3-4': {
    falseTriggers: [{ phrase: 'đánh dấu visited[u] sau khi POP khỏi queue BFS', whyTrap: 'Cùng 1 đỉnh bị đẩy vào queue nhiều lần làm phình bộ nhớ và TLE.', actualDirection: 'Đánh dấu dist[v] = dist[u] + 1 NGAY KHI PUSH vào queue.' }],
    preconditions: ['BFS cho cạnh đồng nhất 1; 0-1 BFS dùng deque cho cạnh chỉ gồm trọng số {0, 1}.'],
    storyMappings: [{ disguise: 'Lan truyền tín hiệu từ nhiều trạm phát cùng lúc trên lưới thành phố', model: 'Multi-source BFS đẩy toàn bộ trạm phát vào queue ngay đầu với dist = 0.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'V <= 100', approach: 'Ma trận kề + BFS cơ bản.', complexity: 'O(V^2)' },
      { tier: 'Sub 2', bound: 'V, E <= 2*10^5', approach: 'Danh sách kề + BFS / Multi-source BFS / 0-1 BFS.', complexity: 'O(V + E)' },
    ],
    combos: [{ partnerLesson: '2-6', trigger: 'Tìm mức ngưỡng nhỏ nhất để vẫn có đường đi trên lưới.', codeOrder: 'Chặt nhị phân ngưỡng X -> BFS chỉ đi qua ô <= X.' }],
  },
  '3-5': {
    falseTriggers: [{ phrase: 'kiểm tra chu trình đồ thị CÓ HƯỚNG bằng chỉ mỗi mảng visited[v] && v != par', whyTrap: 'Hai nhánh đổ vào cùng 1 đỉnh trên DAG sẽ bị báo nhầm là chu trình.', actualDirection: 'Dùng Kahn Topo (topo.size() < N) hoặc DFS 3 màu (0/1/2).' }],
    preconditions: ['Đồ thị không chu trình (DAG) mới có thứ tự Topo hợp lệ.'],
    storyMappings: [{ disguise: 'Phân nhóm học sinh vào 2 phòng thi sao cho cặp hay chép bài không chung phòng', model: 'BFS tô 2 màu kiểm tra đồ thị hai phía trên mọi thành phần liên thông.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'V <= 10', approach: 'Thử hoán vị kiểm tra mọi cạnh u trước v.', complexity: 'O(V! * E)' },
      { tier: 'Sub 2', bound: 'V, E <= 2*10^5', approach: 'Thuật toán Kahn (indeg[] + queue/Min-Heap) + DP trên DAG.', complexity: 'O(V + E)' },
    ],
    combos: [{ partnerLesson: '4-6', trigger: 'Đồ thị có hướng ban đầu chứa chu trình.', codeOrder: 'Nén SCC bằng Tarjan -> tạo DAG -> chạy Kahn + DP.' }],
  },
  '3-6': {
    falseTriggers: [{ phrase: 'chạy Dijkstra khi có cạnh trọng số âm', whyTrap: 'Đỉnh đã pop khỏi Min-Heap có thể được thư giãn giảm tiếp -> WA.', actualDirection: 'Dùng Bellman-Ford (hoặc SPFA nếu đồ thị thưa không có test hack).' }],
    preconditions: ['Mọi cạnh w >= 0, dùng INF = 4e18 và bắt buộc có if (d != dist[u]) continue;.'],
    storyMappings: [{ disguise: 'Du lịch giữa các thành phố, có K phiếu giảm giá 100% cho K chuyến bay', model: 'Dijkstra phân tầng dist[u][k] với 0 <= k <= K.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'V <= 300', approach: 'Floyd-Warshall vòng k ngoài cùng.', complexity: 'O(V^3)' },
      { tier: 'Sub 2', bound: 'V, E <= 2*10^5, K = 0', approach: 'Dijkstra chuẩn Min-Heap.', complexity: 'O((V+E) log V)' },
      { tier: 'Sub 3', bound: 'K <= 10 phiếu miễn phí', approach: 'Dijkstra phân tầng dist[u][k].', complexity: 'O(K(V+E) log(KV))' },
    ],
    combos: [{ partnerLesson: '2-4', trigger: 'Tối ưu trích xuất đỉnh ngắn nhất.', codeOrder: 'Dùng Min-Heap priority_queue<pair<ll, int>, ..., greater<>>.' }],
  },
  '3-7': {
    falseTriggers: [{ phrase: 'chạy Kruskal trên đồ thị đầy đủ N = 3000 điểm Oxy', whyTrap: 'Tạo 4.5*10^6 cạnh rồi sort tốn > 100 MB và dễ TLE.', actualDirection: 'Dùng Prim O(N^2) tính khoảng cách trực tiếp không cần lưu mảng cạnh.' }],
    preconditions: ['DSU unite() phải return false khi u == v; MST phải đủ N - 1 cạnh mới liên thông.'],
    storyMappings: [{ disguise: 'Cắt dần các tuyến cáp mạng, hỏi sau mỗi lần cắt có bao nhiêu cụm còn kết nối', model: 'Đọc toàn bộ truy vấn rồi đảo ngược thời gian thêm cạnh bằng DSU.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'BFS/DFS đếm thành phần sau mỗi bước.', complexity: 'O(Q * (N + M))' },
      { tier: 'Sub 2', bound: 'V, E <= 2*10^5', approach: 'DSU nén đường đi + gộp kích thước / Kruskal MST.', complexity: 'O(E log E)' },
    ],
    combos: [{ partnerLesson: '4-1', trigger: 'Hỏi cạnh lớn nhất trên đường đi giữa u và v trong MST.', codeOrder: 'Xây cây MST bằng Kruskal -> chạy Binary Lifting LCA lưu maxEdge[u][j].' }],
  },
  '3-8': {
    falseTriggers: [{ phrase: 'dùng powMod(B, M - 2, M) khi M = 10^9 (hợp số)', whyTrap: 'Fermat nhỏ chỉ đúng khi M là số nguyên tố.', actualDirection: 'Dùng Euclid mở rộng (nếu gcd(B, M) = 1) hoặc tam giác Pascal.' }],
    preconditions: ['Luôn lấy a %= mod ở đầu hàm powMod và xử lý hiệu âm ((a - b) % mod + mod) % mod.'],
    storyMappings: [{ disguise: 'Tính xác suất thắng trò chơi dưới dạng phân số tối giản P * Q^(-1) mod (10^9+7)', model: 'Tính P * powMod(Q, MOD - 2, MOD) % MOD.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 3000', approach: 'Tam giác Pascal C[i][j] O(N^2).', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 10^6, mod nguyên tố', approach: 'Tiền xử lý fact[] và invFact[] ngược trong O(N).', complexity: 'O(N + Q)' },
    ],
    combos: [{ partnerLesson: '4-10', trigger: 'Khử cấu hình vi phạm bằng cộng trừ xen kẽ.', codeOrder: 'Dựng sẵn nCr() -> áp dụng Nguyên lý Bao hàm – Loại trừ (PIE).' }],
  },
  '3-9': {
    falseTriggers: [{ phrase: 'dùng Rolling Hash 1 modulo 10^9+7 với base = 31 cố định', whyTrap: 'Dễ bị đụng độ trên bộ test mạnh ĐTQG/VOI.', actualDirection: 'Dùng Double Rolling Hash (2 cặp base/mod độc lập).' }],
    preconditions: ['Ánh xạ ký tự từ 1 (c - \'a\' + 1) để tránh "a" và "aa" đều có hash 0.'],
    storyMappings: [{ disguise: 'Kiểm tra Q cặp đoạn văn bản S[l1..r1] và S[l2..r2] có giống hệt nhau không', model: 'Double Rolling Hash getHash(l, r) trả lời O(1).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: '|S| <= 1000', approach: 'So sánh trực tiếp substr() từng cặp.', complexity: 'O(|S|^2)' },
      { tier: 'Sub 2', bound: '|S| <= 2*10^5', approach: 'Double Rolling Hash O(1) (+ Binary Search nếu tìm LCP/Palindrome).', complexity: 'O(|S| log |S|)' },
    ],
    combos: [{ partnerLesson: '2-6', trigger: 'Tìm độ dài xâu con chung liên tiếp dài nhất của 2 xâu S và T.', codeOrder: 'Chặt nhị phân độ dài L -> đưa hash đoạn độ dài L của S vào bảng -> kiểm tra T.' }],
  },
  '3-10': {
    falseTriggers: [{ phrase: 'dùng Sparse Table chồng lấn O(1) để tính TỔNG đoạn [L, R]', whyTrap: 'Phần giao của 2 đoạn 2^k bị cộng hai lần làm sai tổng.', actualDirection: 'Dùng Prefix Sum O(1) cho tổng tĩnh; chỉ dùng Sparse Table cho min/max/gcd/AND/OR.' }],
    preconditions: ['Mảng hoàn toàn tĩnh và phép gộp có tính lũy đẳng f(x, x) = x.'],
    storyMappings: [{ disguise: 'Q <= 10^6 truy vấn hỏi độ cao lớn nhất trên đoạn đường tĩnh [L, R]', model: 'Sparse Table st[k][i] trả lời mỗi truy vấn trong O(1) bằng __lg(len).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'Duyệt for từ L đến R tìm max/gcd.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5, Q <= 10^6', approach: 'Sparse Table st[k][i] (k ở chiều ngoài tối ưu cache).', complexity: 'O(N log N + Q)' },
    ],
    combos: [{ partnerLesson: '2-5', trigger: 'Đếm số đoạn con bắt đầu tại i có GCD == K.', codeOrder: 'Với mỗi i cố định, chặt nhị phân biên trái và biên phải trên Sparse Table GCD.' }],
  },
  '3-11': {
    falseTriggers: [{ phrase: 'truyền idx = 0 vào bit.update(0, val)', whyTrap: '0 + (0 & -0) == 0 tạo vòng lặp vô hạn -> TLE ngay.', actualDirection: 'Bắt buộc dùng chỉ số 1-based (>= 1) sau khi nén tọa độ.' }],
    preconditions: ['Phép toán có tính nghịch đảo (cộng/trừ hoặc XOR) hoặc chỉ truy vấn tiền tố [1..x].'],
    storyMappings: [{ disguise: 'Đếm số lần đổi chỗ kề nhau tối thiểu để sắp xếp dãy tăng dần', model: 'Đúng bằng số cặp nghịch thế -> Nén tọa độ + BIT O(N log N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Hai vòng lặp đếm cặp i < j, a[i] > a[j].', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5', approach: 'Nén tọa độ + BIT (hoặc Binary Lifting tìm thứ K trên BIT).', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '4-2', trigger: 'Cập nhật điểm và hỏi tổng trên cây con gốc u.', codeOrder: 'Euler Tour ánh xạ cây con sang [tin[u], tout[u]] -> truy vấn trên BIT.' }],
  },
  '3-12': {
    falseTriggers: [{ phrase: 'khai báo mảng st[2 * N] cho Segment Tree đệ quy', whyTrap: 'Khi N không phải lũy thừa của 2, chỉ số nút lá có thể vượt 2*N -> RTE.', actualDirection: 'Luôn cấp phát st[4 * N + 5].' }],
    preconditions: ['Hàm merge(Node L, Node R) có tính kết hợp và định nghĩa đúng phần tử trung hòa NEUTRAL.'],
    storyMappings: [{ disguise: 'Cập nhật điểm 1 ngày và hỏi chuỗi ngày liên tiếp có tổng lợi nhuận cao nhất trong [L, R]', model: 'Segment Tree struct Node (sum, pref, suff, best).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'Chạy Kadane trực tiếp trên đoạn [L, R] mỗi truy vấn.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'N, Q <= 2*10^5', approach: 'Segment Tree cập nhật điểm + hàm merge(L, R).', complexity: 'O((N + Q) log N)' },
    ],
    combos: [{ partnerLesson: '3-2', trigger: 'Chuyển trạng thái DP lấy max trên đoạn giá trị đã nén.', codeOrder: 'Thay vòng j bằng st.query(1, val - 1) rồi cập nhật st.update(val, dp[i]).' }],
  },
  '3-13': {
    falseTriggers: [{ phrase: 'dùng lazySet[id] == 0 làm dấu hiệu chưa có lệnh gán', whyTrap: 'Khi đề cho phép gán cả đoạn về giá trị 0, lệnh gán bị bỏ qua -> WA.', actualDirection: 'Dùng thêm mảng bool hasSet[4 * N] riêng biệt.' }],
    preconditions: ['Gọi pushDown(id, l, r) ở ĐẦU cả update() và query(); nhớ nhân độ dài (r - l + 1) cho truy vấn tổng.'],
    storyMappings: [{ disguise: 'Tăng/gán đồng loạt giá bán cho sản phẩm từ L đến R và hỏi tổng/max tức thời', model: 'Lazy Segment Tree tách hàm applyNode() và ưu tiên Gán trước Cộng sau.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'Cập nhật và hỏi bằng vòng lặp trực tiếp.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'N, Q <= 2*10^5 (chỉ cộng đoạn)', approach: 'Lazy Segment Tree 1 nhãn add[].', complexity: 'O((N + Q) log N)' },
      { tier: 'Sub 3', bound: 'Cả gán và cộng đoạn', approach: 'Lazy Segment Tree 2 nhãn (hasSet/setVal + addVal).', complexity: 'O((N + Q) log N)' },
    ],
    combos: [{ partnerLesson: '4-11', trigger: 'Cập nhật giá trị trên cả đường đi (u, v) của cây.', codeOrder: 'Phân rã HLD thành O(log N) đoạn liên tiếp -> cập nhật bằng Lazy SegTree.' }],
  },
  '3-14': {
    falseTriggers: [{ phrase: 'dùng hàm rand() % 1000000 trong gen.cpp trên Windows', whyTrap: 'Trên Windows MinGW, RAND_MAX chỉ bằng 32767 nên không bao giờ sinh số lớn hơn.', actualDirection: 'Luôn dùng mt19937_64 rng(seed) và uniform_int_distribution<ll>.' }],
    preconditions: ['Luôn có brute.cpp đúng 100% trên test nhỏ trước khi tin vào code tối ưu.'],
    storyMappings: [{ disguise: 'Code tối ưu qua hết ví dụ đề nhưng nộp Themis chỉ được 40/100 điểm', model: 'Dùng Stress Test sinh 1000 test nhỏ tìm counterexample hack.inp trong 3 giây.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: '15 phút đầu', approach: 'Code brute.cpp ăn chắc 20–30% điểm Subtask 1.', complexity: 'O(2^N) / O(N^2)' },
      { tier: 'Sub 2', bound: '30 phút tiếp', approach: 'Code bản tối ưu + đối chiếu với brute.cpp bằng Local Judge.', complexity: 'O(N log N)' },
    ],
    combos: [{ partnerLesson: '2-9', trigger: 'Cần tạo oracle brute.cpp nhanh cho bài khó.', codeOrder: 'Dùng quay lui/bitmask làm brute.cpp -> chạy tools/local_judge.py tìm hack.inp.' }],
  },
  '4-1': {
    falseTriggers: [{ phrase: 'dùng 2 lần BFS tìm đường kính trên cây có trọng số cạnh ÂM', whyTrap: 'BFS/DFS xa nhất chỉ đúng khi mọi trọng số >= 0.', actualDirection: 'Dùng Tree DP lưu 2 nhánh sâu nhất đi xuống tại mỗi đỉnh.' }],
    preconditions: ['Đặt depth[root] = 1 (depth[0] = 0), LOG >= 19 cho N <= 2*10^5, xây bảng bằng BFS chống tràn stack.'],
    storyMappings: [{ disguise: 'Hỏi khoảng cách và tuyến đường hẹp nhất giữa Q cặp thành phố trên mạng dạng cây', model: 'Binary Lifting lưu song song up[u][j] và minEdge[u][j] trong O(log N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'Mỗi truy vấn nhảy từng bước lên cha.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'N, Q <= 2*10^5', approach: 'Binary Lifting LCA O((N + Q) log N) hoặc Euler + Sparse Table O(1).', complexity: 'O((N + Q) log N)' },
    ],
    combos: [{ partnerLesson: '3-7', trigger: 'Tìm cạnh lớn nhất nhỏ nhất trên đường đi đồ thị vô hướng.', codeOrder: 'Xây MST bằng Kruskal -> dựng Binary Lifting LCA trên cây MST.' }],
  },
  '4-2': {
    falseTriggers: [{ phrase: 'gán trực tiếp a[u] vào Segment Tree mà quên ánh xạ qua tin[u]', whyTrap: 'Chỉ số đỉnh u không liên tiếp trong cây con -> query [tin[u], tout[u]] đọc sai đỉnh.', actualDirection: 'Luôn gán flat[tin[u]] = a[u] trước khi build BIT/SegTree.' }],
    preconditions: ['Chỉ tăng timer khi VÀO đỉnh để kích thước mảng phẳng đúng bằng N.'],
    storyMappings: [{ disguise: 'Tăng lương toàn bộ cấp dưới của quản lý u và hỏi tổng lương phòng ban v', model: 'Euler Tour [tin[u], tout[u]] + Lazy Segment Tree.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'DFS trực tiếp trên cây con mỗi truy vấn.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'N, Q <= 2*10^5', approach: 'Euler Tour tin/tout + BIT hoặc Lazy Segment Tree.', complexity: 'O((N + Q) log N)' },
    ],
    combos: [{ partnerLesson: '3-13', trigger: 'Cập nhật đồng loạt trên cả cây con gốc u.', codeOrder: 'Euler Tour tạo đoạn [tin[u], tout[u]] -> gọi Lazy SegTree update/query.' }],
  },
  '4-3': {
    falseTriggers: [{ phrase: 'trong Tree Knapsack duyệt i = 0..K, j = 0..K không chặn theo sz[u]', whyTrap: 'Độ phức tạp vọt lên O(N * K^2) gây TLE ngay ở N = 2000, K = 500.', actualDirection: 'Chặn cận trên bằng min(sz[u], K) và min(sz[v], K) để đạt O(N * K).' }],
    preconditions: ['Dùng mảng tạm tmp[] khi gộp nhánh con trong Tree Knapsack; dùng prefix/suffix con trong Rerooting.'],
    storyMappings: [{ disguise: 'Tính tổng khoảng cách từ từng thành phố đến tất cả thành phố còn lại trên mạng cây', model: 'Rerooting DP 2 lượt DFS trong O(N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Chạy DFS đặt từng đỉnh làm gốc.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5', approach: 'Tree DP post-order + Rerooting pre-order.', complexity: 'O(N)' },
    ],
    combos: [{ partnerLesson: '3-3', trigger: 'Chọn đúng K đỉnh liên thông trên cây tối ưu tổng điểm.', codeOrder: 'Tree Knapsack gộp nhánh con với chặn kích thước sz[u].' }],
  },
  '4-4': {
    falseTriggers: [{ phrase: 'duyệt l tăng dần 1..N trong Interval DP thay vì duyệt độ dài len', whyTrap: 'Trạng thái dp[k+1][r] chưa được tính xong khi tính dp[l][r] -> WA.', actualDirection: 'Vòng ngoài cùng BẮT BUỘC là for (int len = 2; len <= n; ++len).' }],
    preconditions: ['Bitmask DP đặt chiều mask ở ngoài dp[mask][u]; Interval DP vòng tròn nhân đôi mảng 2*N.'],
    storyMappings: [{ disguise: 'Gộp N túi đồ xếp thành vòng tròn với chi phí mỗi lần gộp bằng tổng 2 túi kề', model: 'Nhân đôi mảng 2*N + Interval DP O(N^3).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 10', approach: 'Quay lui thử mọi thứ tự (dùng làm brute.cpp).', complexity: 'O(N!)' },
      { tier: 'Sub 2', bound: 'Bitmask N <= 20 / Interval N <= 500', approach: 'dp[mask][u] hoặc dp[l][r] duyệt theo len.', complexity: 'O(2^N * N) / O(N^3)' },
    ],
    combos: [{ partnerLesson: '3-6', trigger: 'Đi qua K <= 18 điểm trên đồ thị lớn N <= 10^5.', codeOrder: 'Chạy K lần Dijkstra tính khoảng cách từng cặp -> chạy TSP Bitmask DP.' }],
  },
  '4-5': {
    falseTriggers: [{ phrase: 'lưu bảng memo Digit DP dùng chung cho cả trạng thái tight == 1', whyTrap: 'Kết quả của solve(R) bị dính sang solve(L-1) do tight phụ thuộc cận trên.', actualDirection: 'Chỉ đọc/ghi memo khi !tight (hoặc reset bảng giữa 2 lần gọi).' }],
    preconditions: ['CHT cần biểu thức tuyến tính a_j * x_i + b_j và dùng __int128 chống tràn giao điểm.'],
    storyMappings: [{ disguise: 'Đếm số lượng số từ L đến R <= 10^18 không chứa 2 chữ số giống nhau đứng cạnh', model: 'Digit DP dfs(pos, tight, started, lastDigit).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'R <= 10^6 / N <= 2000', approach: 'Duyệt từng số kiểm tra / DP O(N^2) thường.', complexity: 'O(R) / O(N^2)' },
      { tier: 'Sub 2', bound: 'R <= 10^18 / N <= 10^5', approach: 'Digit DP / Li Chao Tree / D&C DP Optimization.', complexity: 'O(log R * S) / O(N log N)' },
    ],
    combos: [{ partnerLesson: '3-1', trigger: 'Tối ưu DP 1D trên cửa sổ trượt cố định.', codeOrder: 'Dùng Monotonic Deque trước khi cần đến CHT/Li Chao.' }],
  },
  '4-6': {
    falseTriggers: [{ phrase: 'cập nhật low[u] từ đỉnh v đã pop khỏi stack trong Tarjan SCC', whyTrap: 'Cạnh chéo nối sang SCC khác làm gộp nhầm 2 SCC tách biệt.', actualDirection: 'Chỉ cập nhật low[u] = min(low[u], num[v]) khi inStack[v] == true.' }],
    preconditions: ['Đồ thị vô hướng có đa cạnh phải phân biệt bằng parentEdgeId; đỉnh gốc là khớp khi >= 2 nhánh con DFS.'],
    storyMappings: [{ disguise: 'Xác định các tuyến cầu bị hỏng sẽ cô lập khu vực dân cư', model: 'Tarjan vô hướng tìm Bridge (low[v] > num[u]) O(V + E).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'V, E <= 500', approach: 'Thử xóa từng cạnh/đỉnh rồi chạy DFS kiểm tra.', complexity: 'O(E * (V + E))' },
      { tier: 'Sub 2', bound: 'V, E <= 2*10^5', approach: 'Tarjan 1 lượt DFS tìm Khớp/Cầu/SCC + nén DAG.', complexity: 'O(V + E)' },
    ],
    combos: [{ partnerLesson: '3-5', trigger: 'Chạy DP sau khi đã nén các thành phần liên thông mạnh.', codeOrder: 'Tarjan SCC -> dựng DAG không cạnh trùng -> Topo + DP.' }],
  },
  '4-7': {
    falseTriggers: [{ phrase: 'quên kiểm tra đồ thị chứa cạnh có liên thông không trong bài Euler', whyTrap: 'Hai chu trình rời nhau đều có bậc chẵn nhưng không có 1 hành trình Euler chung.', actualDirection: 'Kiểm tra path.size() == E + 1 sau khi chạy Hierholzer.' }],
    preconditions: ['2-SAT: vô nghiệm khi tồn tại x có sccId[2x] == sccId[2x+1]; trong Tarjan, x = true khi sccId[2x+1] < sccId[2x].'],
    storyMappings: [{ disguise: 'Chọn giá trị Đúng/Sai cho N công tắc thỏa M điều kiện dạng "hoặc A hoặc B"', model: '2-SAT: mỗi mệnh đề (u OR v) tạo 2 cạnh kéo theo (~u -> v) và (~v -> u).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 20', approach: 'Duyệt bitmask 2^N kiểm tra toàn bộ M mệnh đề.', complexity: 'O(2^N * M)' },
      { tier: 'Sub 2', bound: 'V, E <= 2*10^5', approach: 'Hierholzer (Euler) / Tarjan SCC (2-SAT).', complexity: 'O(V + E)' },
    ],
    combos: [{ partnerLesson: '4-6', trigger: 'Giải hệ kéo theo 2-SAT trong thời gian tuyến tính.', codeOrder: 'Dựng đồ thị kéo theo 2N đỉnh -> chạy Tarjan SCC -> gán nghiệm theo sccId.' }],
  },
  '4-8': {
    falseTriggers: [{ phrase: 'quên chèn prefXor[0] = 0 vào Trie nhị phân khi tìm Max XOR đoạn con', whyTrap: 'Bỏ sót mọi đoạn con bắt đầu từ vị trí 1 ([1..r]).', actualDirection: 'Luôn gọi insert(0) vào Trie trước vòng lặp i = 1..N.' }],
    preconditions: ['Cấp phát Trie tĩnh theo TỔNG độ dài xâu sum(|S|), tuyệt đối không dùng new Node().'],
    storyMappings: [{ disguise: 'Tìm đoạn con liên tiếp có tổng XOR lớn nhất trong mảng 2*10^5 số', model: 'prefXor[] + Trie nhị phân 30 bit đi nhánh bit đối.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 2000', approach: 'Duyệt mọi cặp (i, j) tính XOR hoặc khớp mẫu trực tiếp.', complexity: 'O(N^2)' },
      { tier: 'Sub 2', bound: 'N <= 2*10^5, sum|S| <= 10^6', approach: 'Trie tĩnh / KMP / Z-Function tuyến tính.', complexity: 'O(sum|S|) / O(30N)' },
    ],
    combos: [{ partnerLesson: '2-2', trigger: 'Biến XOR đoạn [L, R] thành XOR của 2 tiền tố.', codeOrder: 'Tính prefXor[i] = prefXor[i-1] ^ a[i] -> tra cứu trên Trie nhị phân.' }],
  },
  '4-9': {
    falseTriggers: [{ phrase: 'dùng std::sort trong vòng nhân đôi Suffix Array cho |S| = 3*10^5', whyTrap: 'O(N log^2 N) dễ sát trần hoặc TLE trên bộ test lớn.', actualDirection: 'Dùng Counting Sort (Radix Sort) đạt O(N log N) mượt mà.' }],
    preconditions: ['Thêm ký tự lính canh nhỏ nhất vào cuối xâu trước khi xây Suffix Array; dùng long long cho N*(N+1)/2 - sum(LCP).'],
    storyMappings: [{ disguise: 'Đếm số xâu con phân biệt hoặc tìm xâu con lặp lại >= K lần dài nhất', model: 'Suffix Array + Kasai LCP + Monotonic Deque trên mảng LCP.' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: '|S| <= 1000', approach: 'Sinh mọi xâu con đưa vào std::set.', complexity: 'O(|S|^2 log |S|)' },
      { tier: 'Sub 2', bound: '|S| <= 2*10^5', approach: 'Manacher O(|S|) / Suffix Array + Kasai LCP O(|S| log |S|).', complexity: 'O(|S| log |S|)' },
    ],
    combos: [{ partnerLesson: '3-10', trigger: 'Hỏi LCP giữa 2 hậu tố bất kỳ trong O(1).', codeOrder: 'Xây Suffix Array + mảng LCP -> dựng Sparse Table RMQ trên mảng LCP.' }],
  },
  '4-10': {
    falseTriggers: [{ phrase: 'duyệt lấy Max XOR trong XOR Basis từ bit 0 lên bit 59', whyTrap: 'Bit thấp không thể bù lại bit cao hơn -> kết quả không cực đại.', actualDirection: 'Bắt buộc tham lam từ bit cao nhất 59 xuống 0: ans = max(ans, ans ^ basis[b]).' }],
    preconditions: ['PIE kiểm tra tràn LCM trước khi nhân; Nhân ma trận đặt vòng i-k-j để tối ưu cache.'],
    storyMappings: [{ disguise: 'Đếm số cách đi độ dài K <= 10^18 bước giữa 2 đỉnh trên đồ thị <= 100 đỉnh', model: 'Lũy thừa ma trận kề M^K trong O(N^3 log K).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'K <= 10^5', approach: 'DP từng bước O(K * N^2).', complexity: 'O(K * N^2)' },
      { tier: 'Sub 2', bound: 'K <= 10^18', approach: 'Nhân ma trận O(N^3 log K) / PIE O(2^K) / XOR Basis O(60N).', complexity: 'O(N^3 log K)' },
    ],
    combos: [{ partnerLesson: '3-8', trigger: 'Phép nhân ma trận và PIE cần chia dư 10^9+7.', codeOrder: 'Dùng chuẩn modulo an toàn trong struct Matrix::operator*.' }],
  },
  '4-11': {
    falseTriggers: [{ phrase: 'trong Small-to-Large viết s[u] = s[v] thay vì s[u].swap(s[v])', whyTrap: 'Toán tử gán copy toàn bộ set O(N) phá hủy hoàn toàn độ phức tạp O(N log^2 N).', actualDirection: 'Bắt buộc dùng std::swap(s[u], s[v]) chạy trong O(1).' }],
    preconditions: ['Mo mở rộng L/R trước khi thu hẹp; HLD đẩy nhánh nặng đi trước để mỗi chuỗi nặng nằm liên tiếp.'],
    storyMappings: [{ disguise: 'Cập nhật trọng số trên đường đi (u, v) của cây và hỏi max trên đường đi (x, y)', model: 'Heavy-Light Decomposition (HLD) + Lazy Segment Tree O(Q log^2 N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N, Q <= 2000', approach: 'Duyệt trực tiếp đoạn hoặc nhảy từng bước trên cây.', complexity: 'O(N * Q)' },
      { tier: 'Sub 2', bound: 'Offline không cập nhật N, Q <= 10^5', approach: 'Thuật toán Mo zic-zac / Small-to-Large.', complexity: 'O((N+Q) sqrt(N))' },
      { tier: 'Sub 3', bound: 'Online trên đường đi cây', approach: 'HLD + Lazy Segment Tree.', complexity: 'O(Q log^2 N)' },
    ],
    combos: [{ partnerLesson: '4-2', trigger: 'Áp dụng Thuật toán Mo trên cây con.', codeOrder: 'Euler Tour trải phẳng cây -> chạy Mo trên các đoạn [tin[u], tout[u]].' }],
  },
  '4-12': {
    falseTriggers: [{ phrase: 'sắp xếp góc cực bằng double atan2() khi tọa độ tới 10^9', whyTrap: 'Sai số dấu phẩy động làm đảo thứ tự các điểm gần thẳng hàng.', actualDirection: 'Dùng Andrew Monotone Chain chỉ cần sort (x, y) và tích có hướng nguyên.' }],
    preconditions: ['Shoelace giữ nguyên 2*Area (không chia 2 sớm); Persistent SegTree cấp phát >= 25*N nút.'],
    storyMappings: [{ disguise: 'Hỏi phần tử nhỏ thứ K trong đoạn [L, R] của mảng tĩnh với Q <= 10^5', model: 'Persistent Segment Tree: hiệu cây root[R] và root[L-1] đi xuống O(log N).' }],
    subtaskLadder: [
      { tier: 'Sub 1', bound: 'N <= 1000', approach: 'Duyệt trực tiếp đa giác / sort lại đoạn [L, R] mỗi truy vấn.', complexity: 'O(Q * N log N)' },
      { tier: 'Sub 2', bound: 'N, Q <= 10^5', approach: 'Monotone Chain / Sweep Line + SegTree / Persistent IT / Nim-Grundy.', complexity: 'O((N + Q) log N)' },
    ],
    combos: [{ partnerLesson: '2-10', trigger: 'Nén tọa độ Y cho Sweep Line diện tích hình chữ nhật hoặc Persistent IT.', codeOrder: 'Nén tọa độ trước -> quản lý trên Segment Tree / Persistent IT.' }],
  },
};
