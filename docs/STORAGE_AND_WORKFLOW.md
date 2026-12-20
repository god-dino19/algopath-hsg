# AlgoPath HSG — Kiến Trúc Lưu Trữ Siêu Nhẹ & Quy Trình Chấm Độc Lập

Tài liệu này hướng dẫn cách sử dụng **AlgoPath Local C++17 Companion Judge (`127.0.0.1:8787`)**, quản lý bộ nhớ gọn nhẹ tại `C:\CP_Data\`, mở rộng bộ test độc lập, đồng bộ GitHub (`algopath-tests`), và sao lưu lên Google Drive.

---

## 1. Dùng hằng ngày (1-Click, không cần mở VS Code hay chạy `npm run dev`)

1. Nhấp đúp shortcut **`AlgoPath Local Judge`** ngoài Desktop (hoặc chạy `tools\start_judge.bat`).
2. Mở thẳng **`https://algopath-hsg.vercel.app`** trên Chrome / Edge / Cốc Cốc.
   - **Khi mất mạng (100% Offline):** chạy `tools\start_judge.bat --offline` và mở **`http://127.0.0.1:8787/app/`**.
3. Trong **Kho đề CPPro**, lọc nhanh bằng nút **`Có sẵn gen+brute (38)`** hoặc mở bất kỳ bài nào trong 990 bài (988/990 bài đã tự bóc tách Sample + chế độ I/O).
4. Làm theo **3 bước trong Test Studio**:
   - **Bước 1:** Chọn file `.cpp` trên máy (mặc định mở `C:\CP_Data\my_code\`) hoặc dán code trực tiếp. Bật **`Tự chấm khi Ctrl+S`** để mỗi lần lưu code trong IDE web tự chấm lại ngay.
   - **Bước 2:** Chọn chế độ **`Chạy nhanh`** / **`Stress 50 test`** / **`Full Subtask + Góc cạnh`** rồi bấm **`Chấm ngay`**.
   - **Bước 3:** Xem **Sample Gate**, bảng **Subtask (`AC / WA / TLE / RTE / MLE / PERF OK`)**, chẩn đoán **Judge Coach** nối tới 52 bài học, hoặc dùng **`Copy hack.inp` / `Mở hack.inp` / `Tái tạo test từ seed`**.

---

## 2. Kiến trúc lưu trữ siêu nhẹ `C:\CP_Data\` (ngoài Repo & ngoài OneDrive)

Toàn bộ dữ liệu tạm khi chấm được đặt tại **`C:\CP_Data\`** (có thể đổi bằng biến môi trường `ALGOPATH_DATA_DIR`), **không bao giờ đẩy vào OneDrive hay Git repo**:

| Thư mục | Mục đích | Cơ chế chống đầy ổ |
|---|---|---|
| `C:\CP_Data\cache\` | File `.exe` sinh test đã biên dịch (`-s` strip) & `hack.inp` lỗi mới nhất | **Auto-LRU tối đa 200 MB / 14 ngày** + nút `Dọn sạch ngay` |
| `C:\CP_Data\tmp_run\` | Sandbox chạy tách biệt từng lần chấm (`freopen` an toàn) | **Luôn xóa sạch 100%** ngay trong `finally` sau mỗi lượt chấm |
| `C:\CP_Data\seeds\` | Bản ghi seed `< 1 KB` cho các test lỗi/chậm | Chế độ **Seed-Only** (mặc định BẬT), tái tạo test y hệt khi cần |
| `C:\CP_Data\my_code\` | Thư mục mặc định để lưu code `.cpp` luyện tập (kèm `template.cpp`) | Do bạn quản lý |
| `C:\CP_Data\local_tests\` | Bộ test `gen.cpp + brute.cpp (+ checker.cpp)` bạn tự thêm | Chỉ chứa file text rất nhẹ (`< 10 KB/bài`) |
| `C:\CP_Data\themis_export\` | Gói test Themis `.zip` xuất ra từ web hoặc CLI | Nén `.zip`, **cấm tuyệt đối file `.exe`** |

---

## 3. Thêm bài mới vào kho độc lập (không cần sửa code web)

### Cách A — Ngay trên giao diện Web
1. Mở bài bất kỳ → mở ngăn **`Tùy chỉnh gen.cpp / brute.cpp / checker.cpp / Archetype`**.
2. Bấm **`Copy Prompt tạo gen+brute`** để tạo nhanh `gen.cpp` + `brute.cpp` chuẩn giao diện `gen_common.hpp`.
3. Dán vào ô tương ứng rồi bấm **`Lưu vĩnh viễn vào C:\CP_Data\local_tests`**.

### Cách B — Qua CLI `tools/add_bank_problem.py`
```powershell
# Tạo khung nhanh từ archetype của đề bài:
python tools/add_bank_problem.py ts10_danang2025_bai2

# Nạp sẵn gen.cpp + brute.cpp và kiểm chứng 100% Sample + WA-catch ngay:
python tools/add_bank_problem.py ts10_danang2025_bai2 --gen my_gen.cpp --brute my_brute.cpp --verify

# Thêm thẳng vào repo judge_bank/ (nếu muốn đóng góp vào kho chung):
python tools/add_bank_problem.py ts10_danang2025_bai2 --gen my_gen.cpp --brute my_brute.cpp --to-bank --verify
```

---

## 4. Đồng bộ bộ test cá nhân lên GitHub (`algopath-tests`)

Tạo một repo GitHub riêng (VD: `https://github.com/god-dino19/algopath-tests.git`) để đồng bộ riêng các file text nhẹ trong `C:\CP_Data\local_tests\`:

```powershell
# Kiểm tra hợp lệ (tự động chặn mọi file .inp, .out, .exe, .zip hoặc > 256 KB):
python tools/sync_test_bank.py status

# Đẩy bộ test text nhẹ lên GitHub:
python tools/sync_test_bank.py push --repo https://github.com/god-dino19/algopath-tests.git

# Kéo bộ test về máy khác:
python tools/sync_test_bank.py pull --repo https://github.com/god-dino19/algopath-tests.git
```

*(Có thể đặt biến môi trường `ALGOPATH_TESTS_REPO` để không cần gõ lại `--repo`.)*

---

## 5. Sao lưu Google Drive (Gói Themis `.zip` + Tiến độ học tập `.json`)

- **Xuất gói Themis `.zip` để kéo-thả lên Google Drive:**
  - Trên Web: bấm **`Xuất gói Themis (.zip)`** trong Test Studio.
  - Qua CLI (xuất nhiều bài hoặc toàn bộ 38 bài trong `judge_bank/`):
    ```powershell
    python tools/export_drive_pack.py --problems ts10_danang2025_bai1,hsg12_dienbien2026_b1 --tests-per-sub 3
    python tools/export_drive_pack.py --all-bank --tests-per-sub 2
    ```
  - File `.zip` nằm trong `C:\CP_Data\themis_export\` (chỉ chứa `<CODE>/Test01/<CODE>.INP`, `.OUT`, `seeds/`, `manifest.json` — **0 file `.exe`**).
- **Sao lưu & Khôi phục tiến độ học tập (`.json`):**
  - Bấm nút **`Sao lưu`** ngay trên thanh tiêu đề (hoặc trong **Cài đặt**) để tải tệp `algopath-hsg-backup-YYYY-MM-DD.json` (gồm tiến độ 52 bài học, 990 bài CPPro, ghi chú, lịch sử Judge Coach) rồi lưu lên Google Drive.
  - Khi đổi máy hoặc xóa trình duyệt, bấm **`Khôi phục`** (hỗ trợ cả **Gộp tiến độ** an toàn và **Ghi đè toàn bộ**).
