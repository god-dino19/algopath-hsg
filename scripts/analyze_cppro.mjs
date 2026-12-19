#!/usr/bin/env node
/**
 * AlgoPath HSG - Reproducible CPPro Corpus Analyzer (279 exams, 990 problems)
 * Zero-dependency Node.js ES module.
 *
 * Usage:
 *   node scripts/analyze_cppro.mjs           # Generate JSONs + dual Markdown handbook
 *   node scripts/analyze_cppro.mjs --audit   # Also print Pass audit diagnostics
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CPPRO_DIR = path.join(ROOT, 'public', 'data', 'cppro');
const ANALYSIS_DIR = path.join(CPPRO_DIR, 'analysis');
const DOCS_DIR = path.join(ROOT, 'docs');
const COACHING_PATH = path.join(ROOT, 'scripts', 'data', 'archetype_coaching.json');

const AUDIT_MODE = process.argv.includes('--audit');

// ---------------------------------------------------------------------------
// 1. Text Normalization & LaTeX Helpers
// ---------------------------------------------------------------------------
function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd');
}

function normalizeForMatch(raw) {
  const nfc = String(raw || '').normalize('NFC').toLowerCase();
  const mathNorm = nfc
    .replace(/[~$\r\n]+/g, ' ')
    .replace(/toạ/g, 'tọa')
    .replace(/hoà/g, 'hòa')
    .replace(/thuỷ/g, 'thủy')
    .replace(/\\leqslant|\\leq|\\le/g, '<=')
    .replace(/\\geqslant|\\geq|\\ge/g, '>=')
    .replace(/\\cdot|\\times/g, '*')
    .replace(/10\s*\^\s*\{\s*(\d+)\s*\}/g, '10^$1')
    .replace(/\s+/g, ' ');
  return {
    accented: mathNorm,
    ascii: stripAccents(mathNorm),
  };
}

function cleanSnippet(raw, maxLen = 190) {
  let s = String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/~([^~]+)~/g, '$1')
    .replace(/[#>*_`]/g, ' ')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > maxLen) {
    s = s.slice(0, maxLen - 1).replace(/\s+\S*$/, '') + '…';
  }
  return s;
}

function extractEvidenceQuote(md, regexList) {
  if (!md || typeof md !== 'string') return '';
  const cleaned = md
    .replace(/```[\s\S]*?```/g, '\n')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '');
  const sentences = cleaned
    .split(/(?<=[.!?\n])\s+/)
    .map((s) => cleanSnippet(s, 200))
    .filter((s) => s.length >= 25 && !/^(input|output|ví dụ|sample|dữ liệu|kết quả|ràng buộc|subtask\s*\d*\s*:?$)/i.test(s));

  for (const rx of regexList) {
    for (const sent of sentences) {
      const { accented, ascii } = normalizeForMatch(sent);
      if (rx.test(accented) || rx.test(ascii)) {
        return sent;
      }
    }
  }
  return sentences[0] || cleanSnippet(md, 180);
}

// ---------------------------------------------------------------------------
// 2. Smart Constraint Extraction (Size bounds vs Value bounds vs Modulo)
// ---------------------------------------------------------------------------
function parseNumberLiteral(numStr) {
  const s = String(numStr || '').replace(/[,_\s]/g, '').toLowerCase();
  const powMatch = s.match(/^(\d+(?:\.\d+)?)\s*\*?\s*10\^\{?(\d+)\}?$/);
  if (powMatch) {
    return parseFloat(powMatch[1]) * Math.pow(10, parseInt(powMatch[2], 10));
  }
  const purePow = s.match(/^10\^\{?(\d+)\}?$/);
  if (purePow) {
    return Math.pow(10, parseInt(purePow[1], 10));
  }
  const sci = s.match(/^(\d+(?:\.\d+)?)e(\d+)$/);
  if (sci) {
    return parseFloat(sci[1]) * Math.pow(10, parseInt(sci[2], 10));
  }
  const plain = Number(s);
  return Number.isFinite(plain) ? plain : null;
}

function extractConstraints(md) {
  const { accented } = normalizeForMatch(md);
  // Size variables ONLY (exclude value variables a_i, w_i, x_i, y_i, c_i, v_i, val, cost)
  const sizeVarRegex =
    /(?:\b(?:n|m|q|k|v|e|r|c|h|w|l)\b|\|s\||\|t\||length\s*\(\s*s\s*\))(?:\s*,\s*(?:n|m|q|k|v|e|r|c|h|w|l|\|s\|))*\s*(?:<=|<)\s*((?:\d+(?:\.\d+)?\s*\*\s*)?10\^\d+|\d+(?:\.\d+)?e\d+|\d[\d,]{0,12})/gi;

  let maxSizeBound = null;
  const sizeBounds = [];
  let match;
  while ((match = sizeVarRegex.exec(accented)) !== null) {
    const snippet = match[0];
    // Skip obvious value expressions or modulo expressions
    if (/a_?i|w_?i|x_?i|y_?i|c_?i|val|10\^9\s*\+\s*7|998244353/.test(snippet)) continue;
    const val = parseNumberLiteral(match[1]);
    if (val !== null && val > 0 && val <= 1e19) {
      sizeBounds.push(val);
      if (maxSizeBound === null || val > maxSizeBound) {
        maxSizeBound = val;
      }
    }
  }

  let bucket = 'unknown';
  if (maxSizeBound !== null) {
    if (maxSizeBound <= 22) bucket = 'tiny_<=20';
    else if (maxSizeBound <= 250) bucket = 'small_<=200';
    else if (maxSizeBound <= 5500) bucket = 'quad_<=5000';
    else if (maxSizeBound <= 300000) bucket = 'nlogn_<=2e5';
    else if (maxSizeBound <= 50000000) bucket = 'linear_<=1e6+';
    else bucket = 'math_>=1e9';
  }

  const hasMultitest =
    /\b(?:nhiều bộ test|nhieu bo test|t bộ test|t bo test|đa test|da test|q truy vấn|số lượng bộ test|so luong bo test|t test case|t\s*<=\s*\d+[^.]*(?:bộ test|bo test|test))\b/i.test(
      accented
    );

  let hasModulo = false;
  if (/10\^9\s*\+\s*7|1000000007|10\^9\+7/.test(accented)) hasModulo = '10^9+7';
  else if (/998244353/.test(accented)) hasModulo = '998244353';
  else if (/modulo|chia lấy dư|chia lay du|phần dư|phan du|mod\s*m\b/.test(accented)) hasModulo = 'custom_mod';

  // Extract subtask snippets
  const subtaskSnippets = [];
  const subRegex = /(?:subtask\s*\d+[^\n]{0,120}|(?:\d{1,2}\s*%\s*(?:số\s*test|so\s*test|số\s*điểm|so\s*diem)[^\n]{0,110}))/gi;
  let sm;
  while ((sm = subRegex.exec(md || '')) !== null && subtaskSnippets.length < 6) {
    const cleaned = cleanSnippet(sm[0], 130);
    if (cleaned.length >= 10) subtaskSnippets.push(cleaned);
  }

  return {
    maxSizeBound,
    bucket,
    hasMultitest,
    hasModulo,
    subtaskSnippets,
  };
}

// ---------------------------------------------------------------------------
// 3. Question-Form Extraction
// ---------------------------------------------------------------------------
const QUESTION_FORMS = [
  { id: 'count_ways', label: 'Đếm số cách / số cấu hình / số cặp / số đoạn', rx: /(?:đếm số|dem so|số cách|so cach|có bao nhiêu|co bao nhieu|số lượng cặp|so luong cap|số lượng đoạn|so luong doan|số bộ ba|so bo ba|số dãy con|so day con)/i },
  { id: 'opt_min_max', label: 'Tìm giá trị lớn nhất / nhỏ nhất (tối ưu)', rx: /(?:lớn nhất|lon nhat|nhỏ nhất|nho nhat|tối đa|toi da|tối thiểu|toi thieu|ít nhất|it nhat|nhiều nhất|nhieu nhat|cực đại|cuc dai|cực tiểu|cuc tieu)/i },
  { id: 'minmax_maxmin', label: 'MinMax / MaxMin (lớn nhất có thể nhỏ nhất)', rx: /(?:nhỏ nhất có thể|nho nhat co the|lớn nhất có thể|lon nhat co the|giá trị lớn nhất.*nhỏ nhất|gia tri lon nhat.*nho nhat|giá trị nhỏ nhất.*lớn nhất|cực tiểu hóa.*lớn nhất|cực đại hóa.*nhỏ nhất)/i },
  { id: 'yes_no', label: 'Kiểm tra tồn tại (YES/NO, Có/Không)', rx: /(?:\byes\b.*\bno\b|có thể.*hay không|co the.*hay khong|kiểm tra xem|kiem tra xem|tồn tại.*hay không|ton tai.*hay khong)/i },
  { id: 'constructive', label: 'Xây dựng / Khôi phục nghiệm / In cấu hình', rx: /(?:xây dựng|xay dung|in ra một|in ra mot|chỉ ra một|chi ra mot|truy vết|truy vet|khôi phục|khoi phuc|tìm một cách|tim mot cach|đưa ra một dãy|dua ra mot day)/i },
  { id: 'range_query', label: 'Truy vấn đoạn / điểm (Online / Offline)', rx: /(?:truy vấn|truy van|cập nhật|cap nhat|thay đổi giá trị|thay doi gia tri|\bq\s*<=\s*\d|đoạn\s*\[?\s*l\s*,\s*r\s*\]?)/i },
  { id: 'min_ops', label: 'Biến đổi ít thao tác / ít bước nhất', rx: /(?:ít thao tác nhất|it thao tac nhat|số thao tác ít nhất|so thao tac it nhat|số bước ít nhất|so buoc it nhat|ít phép biến đổi nhất|chi phí ít nhất|chi phi it nhat)/i },
  { id: 'shortest_path', label: 'Đường đi ngắn nhất / Chi phí di chuyển nhỏ nhất', rx: /(?:đường đi ngắn nhất|duong di ngan nhat|thời gian ngắn nhất|thoi gian ngan nhat|khoảng cách ngắn nhất|khoang cach ngan nhat|chi phí di chuyển nhỏ nhất)/i },
  { id: 'partition_schedule', label: 'Chia nhóm / Phân hoạch / Xếp lịch', rx: /(?:chia thành|chia thanh|phân hoạch|phan hoach|xếp lịch|xep lich|chọn.*không giao nhau|khong giao nhau|chia mảng|chia day|chia dãy)/i },
  { id: 'lexicographical', label: 'Thứ tự từ điển nhỏ nhất / lớn nhất', rx: /(?:thứ tự từ điển|thu tu tu dien|lexicograph)/i },
  { id: 'modulo_ans', label: 'Tính tổng / tích / số cách chia dư Modulo', rx: /(?:10\^9\s*\+\s*7|1000000007|998244353|chia lấy dư|chia lay du|modulo)/i },
  { id: 'game_theory', label: 'Trò chơi 2 người chơi tối ưu', rx: /(?:hai người chơi|hai nguoi choi|lượt chơi|luot choi|chơi tối ưu|choi toi uu|người thắng|nguoi thang|chiến lược tối ưu|chien luoc toi uu|alice.*bob|an.*bình)/i },
  { id: 'number_props', label: 'Đếm chữ số / Ước số / Số nguyên tố / Chia hết', rx: /(?:số nguyên tố|so nguyen to|ước số|uoc so|ước chung|uoc chung|bội chung|boi chung|chia hết|chia het|tổng chữ số|tong chu so|chữ số tận cùng)/i },
  { id: 'subseq_substr', label: 'Độ dài xâu con / dãy con dài nhất', rx: /(?:dãy con dài nhất|day con dai nhat|xâu con dài nhất|xau con dai nhat|đoạn con dài nhất|doan con dai nhat|dãy con tăng|day con tang|xâu con chung|xau con chung|xâu đối xứng|xau doi xung)/i },
  { id: 'geometry_ask', label: 'Hình học / Diện tích / Giao điểm / Bao lồi', rx: /(?:tọa độ|toa do|diện tích|dien tich|tam giác|tam giac|đa giác|da giac|bao lồi|bao loi|đoạn thẳng|doan thang|hình tròn|hinh tron|khoảng cách euclid)/i },
];

function extractQuestionForms(norm) {
  const matched = [];
  for (const qf of QUESTION_FORMS) {
    if (qf.rx.test(norm.accented) || qf.rx.test(norm.ascii)) {
      matched.push(qf.id);
    }
  }
  return matched;
}

// ---------------------------------------------------------------------------
// 4. Multi-Label OI Archetype Taxonomy (Weighted + Negative Disambiguation)
// ---------------------------------------------------------------------------
const ARCHETYPE_DEFS = [
  {
    id: 'implementation',
    name: 'Mô phỏng & Cài đặt cẩn thận',
    lesson_ids: ['0-5', '0-6', '0-8', '1-1', '1-2', '1-8'],
    rules: [
      { term: 'mô phỏng quá trình', rx: /mô phỏng|mo phong|quy trình|quy trinh|thực hiện lần lượt|thuc hien lan luot/i, w: 3 },
      { term: 'biến đổi theo quy tắc', rx: /theo quy tắc|theo quy tac|mỗi giây|moi giay|mỗi lượt|moi luot|bước biến đổi|buoc bien doi/i, w: 2 },
      { term: 'xử lý ngày tháng / đồng hồ / bảng điểm', rx: /ngày tháng|thời điểm|thoi diem|đồng hồ|dong ho|xếp hạng|xep hang|bảng điểm|bang diem/i, w: 2.5 },
      { term: 'ma trận / bảng ô vuông', rx: /bảng kích thước|bang kich thuoc|ma trận|ma tran|xoay bảng|lưới ô vuông|luoi o vuong|n hàng và m cột|n hang va m cot/i, w: 2 },
      { term: 'thao tác biến đổi dãy / xâu', rx: /thực hiện thao tác|thuc hien thao tac|mỗi thao tác|moi thao tac|biến đổi dãy|bien doi day|biến đổi chuỗi|bien doi chuoi/i, w: 2.2 },
    ],
  },
  {
    id: 'counting_basic_str',
    name: 'Đếm tần suất, Mảng đánh dấu & Xử lý xâu cơ bản',
    lesson_ids: ['1-3', '1-4', '2-3'],
    rules: [
      { term: 'tần suất / số lần xuất hiện', rx: /tần suất|tan suat|số lần xuất hiện|so lan xuat hien|xuất hiện nhiều nhất|xuat hien nhieu nhat|đếm số lần|dem so lan/i, w: 3.5 },
      { term: 'phân biệt / khác nhau', rx: /giá trị khác nhau|gia tri khac nhau|đôi một khác nhau|doi mot khac nhau|phần tử phân biệt|phan tu phan biet|ký tự khác nhau|ky tu khac nhau/i, w: 2.5 },
      { term: 'xâu ký tự / chuỗi nhị phân / bảng chữ cái', rx: /xâu ký tự|xau ky tu|xâu kí tự|xau ki tu|chuỗi ký tự|chuỗi kí tự|chuoi ky tu|chuoi ki tu|chuỗi nhị phân|chuoi nhi phan|xâu nhị phân|xau nhi phan|chữ cái tiếng anh|chữ cái in thường|chữ cái in hoa|bảng chữ cái/i, w: 2.8 },
      { term: 'xâu đối xứng / đảo ngược / nén xâu', rx: /đối xứng|doi xung|palindrome|đảo ngược xâu|dao nguoc xau|nén xâu|nen xau|xâu con liên tiếp/i, w: 2.2 },
    ],
  },
  {
    id: 'nt_prime_sieve',
    name: 'Số học: Sàng nguyên tố & Phân tích thừa số',
    lesson_ids: ['1-5', '2-1'],
    rules: [
      { term: 'số nguyên tố', rx: /số nguyên tố|so nguyen to|\bprime\b/i, w: 4.5 },
      { term: 'phân tích thừa số nguyên tố', rx: /thừa số nguyên tố|thua so nguyen to|ước nguyên tố|uoc nguyen to/i, w: 4.5 },
      { term: 'số chính phương / hợp số / số siêu nguyên tố', rx: /số chính phương|so chinh phuong|hợp số|hop so|siêu nguyên tố|sieu nguyen to|nguyên tố cùng nhau/i, w: 3 },
      { term: 'đoạn [L, R] số nguyên tố', rx: /trong đoạn.*nguyên tố|trong doan.*nguyen to|từ l đến r.*nguyên tố/i, w: 2.5 },
    ],
  },
  {
    id: 'nt_div_gcd',
    name: 'Số học: Ước–Bội, GCD/LCM & Chia hết',
    lesson_ids: ['1-5', '2-1'],
    rules: [
      { term: 'ước chung lớn nhất (ƯCLN / GCD)', rx: /ước chung lớn nhất|uoc chung lon nhat|ưcln|ucln|\bgcd\b/i, w: 4.5 },
      { term: 'bội chung nhỏ nhất (BCNN / LCM)', rx: /bội chung nhỏ nhất|boi chung nho nhat|\bbcnn\b|\blcm\b/i, w: 4.5 },
      { term: 'ước số / tổng ước / số lượng ước', rx: /ước số|uoc so|ước dương|uoc duong|tổng các ước|tong cac uoc|số lượng ước|so luong uoc|chia hết cho|chia het cho/i, w: 3 },
      { term: 'phân số tối giản / bội số', rx: /phân số tối giản|phan so toi gian|bội của|boi cua|nguyên tố cùng nhau/i, w: 2.5 },
    ],
  },
  {
    id: 'nt_mod_pow',
    name: 'Số học: Lũy thừa nhanh, Đồng dư, Phi Euler & Hệ cơ số',
    lesson_ids: ['0-4', '3-8', '4-10'],
    rules: [
      { term: 'lũy thừa / a^b mod m', rx: /lũy thừa|luy thua|chữ số tận cùng|chu so tan cung|\ba\^b\b|\ba\^n\b|nghịch đảo modulo|nghich dao modulo/i, w: 4 },
      { term: 'đồng dư / phương trình Diophantine / Phi Euler', rx: /đồng dư|diophantine|phi euler|định lý fermat|dinh ly fermat|phần dư trung hoa|\bcrt\b/i, w: 4.5, accentedOnly: true },
      { term: 'hệ cơ số / biểu diễn nhị phân / số học lớn', rx: /hệ cơ số|he co so|hệ nhị phân|he nhi phan|hệ thập lục phân|biểu diễn nhị phân|bieu dien nhi phan|cơ số 2|cơ số 10/i, w: 3 },
      { term: 'phép toán XOR / thao tác bit số học', rx: /\bxor\b|phép xor|phep xor|toán tử bit|toan tu bit|phép and|phép or|bitwise/i, w: 3 },
    ],
  },
  {
    id: 'prefix_diff',
    name: 'Mảng cộng dồn 1D/2D & Mảng hiệu',
    lesson_ids: ['2-2'],
    rules: [
      { term: 'tổng đoạn [L, R] / dãy con liên tiếp', rx: /tổng các phần tử từ|tong cac phan tu tu|tổng đoạn|tong doan|đoạn con liên tiếp.*tổng|doan con lien tiep.*tong|tổng của đoạn|tong cua doan/i, w: 3.5 },
      { term: 'hình chữ nhật con / tổng ma trận con 2D', rx: /hình chữ nhật con|hinh chu nhat con|ma trận con|ma tran con|bảng con|bang con|hình vuông con|hinh vuong con/i, w: 3.5 },
      { term: 'tăng tất cả phần tử trên đoạn [L, R] thêm X', rx: /tăng.*từ.*đến.*thêm|tang.*tu.*den.*them|cộng thêm.*vào đoạn|cong them.*vao doan|mảng hiệu|mang hieu|tăng mỗi phần tử trong đoạn/i, w: 3.5 },
      { term: 'tổng chia hết cho K / tổng bằng S', rx: /tổng chia hết cho|tong chia het cho|tổng bằng k|tong bang k|tổng bằng s|tong bang s|tổng lớn nhất của đoạn/i, w: 3 },
    ],
  },
  {
    id: 'two_pointers',
    name: 'Hai con trỏ & Cửa sổ trượt',
    lesson_ids: ['2-7'],
    rules: [
      { term: 'đoạn con ngắn nhất / dài nhất thỏa điều kiện', rx: /đoạn con ngắn nhất|doan con ngan nhat|đoạn con dài nhất|doan con dai nhat|dãy con liên tiếp dài nhất|dãy con liên tiếp ngắn nhất|xâu con ngắn nhất|xâu con dài nhất/i, w: 4 },
      { term: 'cửa sổ độ dài K / K phần tử liên tiếp', rx: /k phần tử liên tiếp|k phan tu lien tiep|đoạn liên tiếp độ dài k|doan lien tiep do dai k|cửa sổ trượt|cua so truot/i, w: 3.5 },
      { term: 'cặp (i, j) với điều kiện tổng / hiệu', rx: /số cặp.*tổng không vượt quá|so cap.*tong khong vuot qua|hiệu không vượt quá|hieu khong vuot qua|chênh lệch không quá|chenh lech khong qua|không quá k loại|khong qua k loai|đếm số cặp\s*\(?i\s*,\s*j\)?|dem so cap\s*\(?i\s*,\s*j\)?|số cặp chỉ số/i, w: 3.5 },
      { term: 'ghép 2 dãy đã sắp xếp', rx: /hai dãy đã sắp xếp|hai day da sap xep|trộn hai dãy|tron hai day/i, w: 3 },
    ],
  },
  {
    id: 'greedy_sort_interval',
    name: 'Sắp xếp, Tham lam, Xếp lịch & Sweep Line',
    lesson_ids: ['1-7', '2-8', '4-12'],
    rules: [
      { term: 'xếp lịch / đoạn thẳng không giao nhau / phòng họp', rx: /không giao nhau|khong giao nhau|phòng họp|phong hop|xếp lịch|xep lich|thời điểm bắt đầu.*kết thúc|thoi diem bat dau.*ket thuc|thời hạn|deadline/i, w: 4 },
      { term: 'phủ đoạn / gộp khoảng / sweep line', rx: /phủ kín|phu kin|phủ đoạn|phu doan|gộp các đoạn|gop cac doan|số đoạn phủ|điểm chung nhiều nhất|giao nhau nhiều nhất/i, w: 3.5 },
      { term: 'sắp xếp / chọn tham lam tối ưu chi phí', rx: /sắp xếp lại|sap xep lai|sắp xếp tăng dần|sap xep tang dan|trọng lượng.*sức chứa|ghép cặp|ghep cap|chia thành các cặp|đổi chỗ ít nhất|doi cho it nhat/i, w: 2.5 },
      { term: 'tham lam / thứ tự tối ưu', rx: /thứ tự thực hiện|thu tu thuc hien|ưu tiên chọn|uu tien chon|tổng thời gian chờ|tong thoi gian cho/i, w: 3 },
    ],
  },
  {
    id: 'binary_search_basic',
    name: 'Tìm kiếm nhị phân cơ bản (lower_bound / upper_bound)',
    lesson_ids: ['2-5'],
    rules: [
      { term: 'tìm phần tử gần nhất / lớn hơn hoặc bằng X', rx: /phần tử nhỏ nhất lớn hơn|phan tu nho nhat lon hon|phần tử lớn nhất nhỏ hơn|phan tu lon nhat nho hon|gần nhất với|gan nhat voi|lower_bound|upper_bound/i, w: 4 },
      { term: 'đếm phần tử trong đoạn giá trị [L, R]', rx: /nằm trong đoạn \[|nam trong doan \[|có giá trị từ.*đến|co gia tri tu.*den|đếm số phần tử.*không vượt quá|số phần tử thuộc đoạn/i, w: 3 },
      { term: 'truy vấn tìm kiếm trên dãy tăng dần', rx: /dãy tăng dần|day tang dan|dãy không giảm|day khong giam|mảng đã sắp xếp|mang da sap xep/i, w: 2.5 },
    ],
  },
  {
    id: 'binary_search_answer',
    name: 'Chặt nhị phân trên đáp án (MinMax / MaxMin)',
    lesson_ids: ['2-6'],
    rules: [
      { term: 'MinMax / MaxMin (nhỏ nhất có thể / lớn nhất có thể)', rx: /lớn nhất có thể.*nhỏ nhất|nhỏ nhất có thể.*lớn nhất|giá trị lớn nhất.*là nhỏ nhất|giá trị nhỏ nhất.*là lớn nhất|cực tiểu hóa.*lớn nhất|cực đại hóa.*nhỏ nhất|khoảng cách giữa hai.*lớn nhất|khoang cach giua hai.*lon nhat/i, w: 5 },
      { term: 'chia thành K đoạn sao cho tổng lớn nhất nhỏ nhất', rx: /chia.*thành k.*nhỏ nhất|chia.*thanh k.*nho nhat|tốc độ nhỏ nhất|toc do nho nhat|công suất nhỏ nhất|cong suat nho nhat|sức chứa nhỏ nhất|suc chua nho nhat|bán kính nhỏ nhất|ban kinh nho nhat/i, w: 4.5 },
      { term: 'trung bình cộng lớn nhất / trung vị lớn nhất', rx: /trung bình cộng lớn nhất|trung binh cong lon nhat|trung vị lớn nhất|trung vi lon nhat|số thứ k|so thu k|phần tử thứ k|phan tu thu k/i, w: 3.5 },
      { term: 'thời gian tối thiểu để hoàn thành tất cả', rx: /thời gian ngắn nhất để hoàn thành|thoi gian ngan nhat de hoan thanh|số ngày ít nhất để|so ngay it nhat de|cắt gỗ|cat go|lát gạch.*tối đa/i, w: 3.5 },
    ],
  },
  {
    id: 'backtracking_mitm',
    name: 'Đệ quy, Quay lui, Nhánh cận & Meet in the Middle',
    lesson_ids: ['2-9', '2-10'],
    rules: [
      { term: 'liệt kê hoán vị / chỉnh hợp / tổ hợp / tập con', rx: /liệt kê tất cả|liet ke tat ca|tất cả các cách|tat ca cac cach|tất cả hoán vị|tat ca hoan vi|tập con có tổng|tap con co tong/i, w: 3.5 },
      { term: 'quay lui / xếp hậu / mê cung / sudoku', rx: /quay lui|backtrack|nhánh cận|nhanh can|xếp hậu|sudoku|tô màu bản đồ|to mau/i, w: 4 },
      { term: 'Meet in the Middle (N <= 40)', rx: /meet in the middle|chia đôi tập|chia doi tap/i, w: 4.5 },
    ],
  },
  {
    id: 'divide_conquer',
    name: 'Chia để trị (Divide & Conquer)',
    lesson_ids: ['2-10'],
    rules: [
      { term: 'chia để trị / đệ quy chia đôi', rx: /chia để trị|chia de tri|chia đôi|chia doi|cặp điểm gần nhất|cap diem gan nhat/i, w: 4 },
      { term: 'cấu trúc đệ quy tự đồng dạng / fractal / fibword', rx: /xâu fibonacci|xau fibonacci|xây dựng đệ quy|bước thứ k.*nhân đôi|gấp đôi độ dài|ký tự thứ k trong xâu|ky tu thu k trong xau/i, w: 4 },
    ],
  },
  {
    id: 'dp_basic',
    name: 'Quy hoạch động cơ bản (1D & Trạng thái tuyến tính)',
    lesson_ids: ['3-2'],
    rules: [
      { term: 'chọn phần tử không kề nhau / bước nhảy 1..K', rx: /không kề nhau|khong ke nhau|không chọn hai.*liền kề|bước nhảy|buoc nhay|bậc thang|bac thang|nhảy từ.*đến/i, w: 4 },
      { term: 'chia dãy thành các đoạn tối ưu', rx: /chia dãy thành.*đoạn|chia day thanh.*doan|phân hoạch dãy|phan hoach day|tổng chi phí nhỏ nhất.*chia/i, w: 3.5 },
      { term: 'số cách đạt trạng thái / quy hoạch động 1D', rx: /số cách chọn|so cach chon|số cách xếp|so cach xep|số cách đi|so cach di|quy hoạch động|quy hoach dong/i, w: 2.5 },
    ],
  },
  {
    id: 'dp_knapsack',
    name: 'Quy hoạch động Balo (Knapsack & Subset Sum)',
    lesson_ids: ['3-3'],
    rules: [
      { term: 'trọng lượng & giá trị / sức chứa túi (Knapsack)', rx: /trọng lượng.*giá trị|trong luong.*gia tri|khối lượng.*giá trị|khoi luong.*gia tri|sức chứa|suc chua|cái túi|cai tui|ba lô|ba lo|knapsack/i, w: 5 },
      { term: 'tổng chi phí không vượt quá ngân sách / chọn đồ vật', rx: /không vượt quá ngân sách|khong vuot qua ngan sach|ngân sách|ngan sach|số tiền.*giá trị lớn nhất|mua.*tổng giá trị lớn nhất|chọn.*tổng khối lượng không vượt quá/i, w: 4 },
      { term: 'đổi tiền / tổng đúng bằng S (Subset Sum)', rx: /đổi tiền|doi tien|tờ tiền|to tien|mệnh giá|menh gia|tổng đúng bằng|tong dung bang|chia thành 2 phần có tổng chênh lệch nhỏ nhất/i, w: 4.5 },
    ],
  },
  {
    id: 'dp_lis_lcs_str',
    name: 'Quy hoạch động LIS, LCS & DP trên xâu',
    lesson_ids: ['3-3'],
    rules: [
      { term: 'dãy con tăng dài nhất (LIS)', rx: /dãy con tăng|day con tang|dãy con không giảm|day con khong giam|tăng dần dài nhất|tang dan dai nhat|\blis\b/i, w: 5 },
      { term: 'xâu con chung / dãy con chung dài nhất (LCS)', rx: /xâu con chung|xau con chung|dãy con chung|day con chung|\blcs\b/i, w: 5 },
      { term: 'biến đổi xâu (Edit Distance / chèn, xóa, thay ký tự)', rx: /chèn.*xóa.*thay|chen.*xoa.*thay|xóa ít ký tự nhất.*đối xứng|thêm ít ký tự nhất.*đối xứng|edit distance|biến đổi xâu.*thành xâu/i, w: 4.5 },
      { term: 'dãy con (không nhất thiết liên tiếp)', rx: /không nhất thiết liên tiếp|khong nhat thiet lien tiep|xóa một số phần tử|xoa mot so phan tu/i, w: 2.5 },
    ],
  },
  {
    id: 'dp_grid_interval_matrix',
    name: 'QHĐ Lưới 2D, QHĐ Đoạn (Interval DP) & Nhân ma trận',
    lesson_ids: ['3-2', '4-4', '4-10'],
    rules: [
      { term: 'đi từ (1,1) đến (N,M) chỉ đi sang phải / xuống dưới', rx: /sang phải hoặc xuống dưới|sang phai hoac xuong duoi|đi xuống hoặc sang phải|di xuong hoac sang phai|từ ô \(1,\s*1\) đến ô|tu o \(1,\s*1\) den o|ô \(1,1\) đến ô/i, w: 5 },
      { term: 'ghép 2 phần tử kề nhau / QHĐ trên đoạn [L, R]', rx: /ghép hai.*kề nhau|ghep hai.*ke nhau|gộp hai.*liền kề|gop hai.*lien ke|nhân chuỗi ma trận|cắt thanh|cat thanh|xóa đoạn|xoa doan/i, w: 4.5 },
      { term: 'nhân ma trận / truy hồi tuyến tính N <= 10^18', rx: /nhân ma trận|nhan ma tran|fibonacci.*10\^18|hệ thức truy hồi|he thuc truy hoi/i, w: 4.5 },
    ],
  },
  {
    id: 'dp_counting_digit',
    name: 'QHĐ Đếm cấu hình & Digit DP (Chữ số)',
    lesson_ids: ['4-5'],
    rules: [
      { term: 'đếm số nguyên trong đoạn [L, R] theo chữ số (Digit DP)', rx: /tổng các chữ số|tong cac chu so|các chữ số.*trong đoạn|cac chu so.*trong doan|không có hai chữ số liền kề|chữ số đứng cạnh nhau|số nguyên dương từ l đến r|từ a đến b.*chữ số/i, w: 4.5 },
      { term: 'đếm số dãy / số xâu thỏa điều kiện chia dư', rx: /đếm số xâu|dem so xau|đếm số dãy|dem so day|đếm số cách tô màu|dem so cach to mau|đếm số cách xếp|dem so cach xep|số cách chia/i, w: 3 },
    ],
  },
  {
    id: 'dp_bitmask',
    name: 'Quy hoạch động Trạng thái (Bitmask DP)',
    lesson_ids: ['4-4'],
    rules: [
      { term: 'hành trình qua tất cả đỉnh (TSP / Hamilton)', rx: /đi qua tất cả các|di qua tat ca cac|mỗi thành phố đúng một lần|moi thanh pho dung mot lan|mỗi đỉnh đúng một lần|chu trình hamilton|người du lịch|nguoi du lich/i, w: 4.5 },
      { term: 'ghép cặp / phân công N <= 20', rx: /phân công.*công việc|phan cong.*cong viec|bitmask|trạng thái bit|trang thai bit|lát gạch.*2\s*x|lat gach/i, w: 4 },
    ],
  },
  {
    id: 'dp_tree',
    name: 'Quy hoạch động trên Cây (Tree DP & Rerooting)',
    lesson_ids: ['4-3'],
    rules: [
      { term: 'chọn tập đỉnh trên cây / không kề nhau trên cây', rx: /tập độc lập.*cây|tap doc lap.*cay|chọn.*đỉnh trên cây|chon.*dinh tren cay|tô màu các đỉnh của cây|to mau cac dinh cua cay|chia cây thành|chia cay thanh/i, w: 4.5 },
      { term: 'tổng khoảng cách từ mỗi đỉnh đến tất cả đỉnh khác (Rerooting)', rx: /với mỗi đỉnh.*tổng khoảng cách|voi moi dinh.*tong khoang cach|chọn gốc|chon goc|cây con gốc|cay con goc/i, w: 4 },
    ],
  },
  {
    id: 'dp_opt',
    name: 'Tối ưu hóa QHĐ (Deque, CHT / Bao lồi, Chia để trị)',
    lesson_ids: ['3-1', '4-5'],
    rules: [
      { term: 'chi phí bậc hai / hàm tuyến tính ax + b (CHT)', rx: /bao lồi|convex hull trick|\bcht\b|lichao|li chao|bình phương khoảng cách|chi phí.*\(.*-.*\)\^2/i, w: 4.5 },
      { term: 'chia dãy thành K đoạn với N <= 10^5', rx: /chia.*thành k đoạn|chia.*thanh k doan|tối ưu qhđ|toi uu qhd/i, w: 3 },
    ],
  },
  {
    id: 'graph_traversal',
    name: 'Đồ thị: DFS/BFS, Lưới, Liên thông & Hai phía',
    lesson_ids: ['3-4', '3-5'],
    rules: [
      { term: 'thành phần liên thông / vùng liên thông', rx: /thành phần liên thông|thanh phan lien thong|vùng liên thông|vung lien thong|miền liên thông|mien lien thong|liên thông với nhau/i, w: 4.5 },
      { term: 'di chuyển 4/8 hướng trên lưới / mê cung (BFS)', rx: /4 ô kề|4 o ke|bốn ô kề|bon o ke|ô chung cạnh|o chung canh|mê cung|me cung|vật cản|vat can|chướng ngại vật|chuong ngai vat|ô cấm|o cam/i, w: 4 },
      { term: 'đồ thị hai phía / chu trình / tô màu 2 màu', rx: /đồ thị hai phía|do thi hai phia|bipartite|tô 2 màu|to 2 mau|chu trình đơn|chu trinh don|có chu trình/i, w: 4 },
      { term: 'đỉnh và cạnh đồ thị', rx: /đồ thị vô hướng|do thi vo huong|đồ thị có hướng|do thi co huong|n đỉnh và m cạnh|n dinh va m canh|đỉnh.*cạnh nối|mạng lưới.*kênh nối|cổng nối một chiều|trạm.*được nối/i, w: 2.5 },
    ],
  },
  {
    id: 'graph_topo_dag',
    name: 'Đồ thị: Sắp xếp Topo & QHĐ trên DAG',
    lesson_ids: ['3-5'],
    rules: [
      { term: 'đồ thị có hướng không chu trình (DAG) / tiên quyết', rx: /không có chu trình|khong co chu trinh|\bdag\b|sắp xếp topo|sap xep topo|thứ tự topo|thu tu topo|hoàn thành trước khi|hoan thanh truoc khi|phụ thuộc vào|phu thuoc vao|điều kiện tiên quyết/i, w: 4.5 },
      { term: 'đường đi dài nhất trên đồ thị có hướng', rx: /đường đi dài nhất|duong di dai nhat|số đường đi từ.*đến.*có hướng/i, w: 3.5 },
    ],
  },
  {
    id: 'graph_shortest_path',
    name: 'Đồ thị: Đường đi ngắn nhất (Dijkstra, 0-1 BFS, Floyd, Bellman-Ford)',
    lesson_ids: ['3-6'],
    rules: [
      { term: 'đường đi ngắn nhất có trọng số (Dijkstra)', rx: /đường đi ngắn nhất|duong di ngan nhat|tổng trọng số nhỏ nhất|tong trong so nho nhat|thời gian ngắn nhất.*từ.*đến|dijkstra|floyd|bellman/i, w: 5 },
      { term: 'cạnh có trọng số / độ dài / chi phí di chuyển', rx: /cạnh nối.*trọng số|canh noi.*trong so|độ dài đường đi|do dai duong di|tuyến đường.*chi phí|tuyen duong.*chi phi|con đường hai chiều|con duong mot chieu/i, w: 3.5 },
      { term: 'chu trình âm / trọng số âm', rx: /chu trình âm|chu trinh am|trọng số âm|trong so am/i, w: 4.5 },
    ],
  },
  {
    id: 'graph_mst',
    name: 'Đồ thị: Cây khung nhỏ nhất (MST — Kruskal / Prim)',
    lesson_ids: ['3-7'],
    rules: [
      { term: 'cây khung nhỏ nhất (MST)', rx: /cây khung nhỏ nhất|cay khung nho nhat|cây khung lớn nhất|cay khung lon nhat|\bmst\b|kruskal|prim\b/i, w: 5 },
      { term: 'kết nối tất cả thành phố với tổng chi phí nhỏ nhất', rx: /kết nối tất cả|ket noi tat ca|liên thông tất cả|lien thong tat ca|nối thông tất cả|tổng chi phí xây dựng nhỏ nhất|mạng lưới.*chi phí nhỏ nhất/i, w: 4.5 },
    ],
  },
  {
    id: 'graph_tarjan_scc',
    name: 'Đồ thị: Khớp, Cầu & Thành phần liên thông mạnh (Tarjan SCC)',
    lesson_ids: ['4-6'],
    rules: [
      { term: 'đỉnh khớp / cạnh cầu (Articulation / Bridge)', rx: /đỉnh khớp|dinh khop|cạnh cầu|canh cau|cầu nối|xóa một cạnh.*mất liên thông|xóa một đỉnh.*mất liên thông|song liên thông|2-edge/i, w: 5 },
      { term: 'thành phần liên thông mạnh (SCC / Tarjan)', rx: /liên thông mạnh|lien thong manh|\bscc\b|tarjan|kosaraju|từ u đến v và từ v đến u/i, w: 5 },
    ],
  },
  {
    id: 'graph_euler_flow',
    name: 'Đồ thị: Chu trình Euler, Cặp ghép (Matching) & Luồng cực đại',
    lesson_ids: ['4-7'],
    rules: [
      { term: 'chu trình / đường đi Euler (qua mỗi cạnh đúng 1 lần)', rx: /mỗi cạnh đúng một lần|moi canh dung mot lan|chu trình euler|chu trinh euler|đường đi euler|duong di euler/i, w: 5 },
      { term: 'cặp ghép cực đại / luồng cực đại / lát cắt nhỏ nhất', rx: /cặp ghép|cap ghep|ghép cặp cực đại|luồng cực đại|luong cuc dai|max flow|min cut|lát cắt nhỏ nhất|lat cat nho nhat|2-sat|2sat/i, w: 5 },
    ],
  },
  {
    id: 'tree_lca_tour',
    name: 'Cây: Đường kính, LCA / Binary Lifting & Euler Tour / HLD',
    lesson_ids: ['4-1', '4-2', '4-11'],
    rules: [
      { term: 'cây có N đỉnh và N-1 cạnh / N thành phố N-1 đường', rx: /cây gồm\s*n\s*đỉnh|cay gom\s*n\s*dinh|cây có\s*n\s*đỉnh|cay co\s*n\s*dinh|n\s*đỉnh và\s*n\s*-\s*1\s*cạnh|n\s*dinh va\s*n\s*-\s*1\s*canh|n\s*-\s*1\s*(?:con đường|đoạn đường|tuyến đường|cầu nối|dây cáp)|đồ thị dạng cây|do thi dang cay|cây có gốc|cay co goc|cây vô hướng/i, w: 4.2 },
      { term: 'tổ tiên chung gần nhất (LCA) / đường đi trên cây', rx: /tổ tiên chung|to tien chung|\blca\b|đường đi giữa hai đỉnh trên cây|khoảng cách giữa hai đỉnh trên cây|đường kính của cây|duong kinh cua cay/i, w: 5 },
      { term: 'cây con gốc u (Subtree / Euler Tour / HLD)', rx: /cây con gốc|cay con goc|subtree|euler tour|heavy-light|\bhld\b|cập nhật trên đường đi.*cây/i, w: 4.5 },
    ],
  },
  {
    id: 'ds_mono_stack_deque',
    name: 'CTDL: Ngăn xếp đơn điệu (Monotonic Stack) & Hàng đợi đơn điệu (Deque)',
    lesson_ids: ['3-1'],
    rules: [
      { term: 'ngăn xếp / dãy ngoặc đúng', rx: /dãy ngoặc|day ngoac|ngoặc đúng|ngoac dung|dấu ngoặc|dau ngoac|biểu thức hậu tố|ngăn xếp|ngan xep/i, w: 4.5 },
      { term: 'hình chữ nhật lớn nhất (Histogram) / phần tử gần nhất lớn hơn', rx: /hình chữ nhật lớn nhất|hinh chu nhat lon nhat|histogram|gần nhất bên trái.*lớn hơn|gần nhất bên phải.*nhỏ hơn|min.*max.*mọi đoạn con|\\min_\{l\s*<=\s*i\s*<=\s*r\}|\\max_\{l\s*<=\s*i\s*<=\s*r\}/i, w: 4.5 },
      { term: 'tìm min/max trên cửa sổ trượt độ dài K', rx: /nhỏ nhất trong mỗi đoạn độ dài k|lớn nhất trong mỗi đoạn độ dài k|tất cả các đoạn con độ dài k.*lớn nhất/i, w: 4 },
    ],
  },
  {
    id: 'ds_heap_set',
    name: 'CTDL: Priority Queue (Heap) & Set / Map',
    lesson_ids: ['2-3', '2-4'],
    rules: [
      { term: 'hàng đợi ưu tiên / nối dây / chọn nhỏ nhất liên tục', rx: /nối dây|noi day|ghép hai.*nhỏ nhất|hàng đợi ưu tiên|hang doi uu tien|priority_queue|luôn chọn.*lớn nhất.*thêm lại/i, w: 4 },
      { term: 'thêm, xóa và tìm phần tử lớn/nhỏ nhất động', rx: /thêm phần tử.*xóa phần tử|them phan tu.*xoa phan tu|trung vị động|k phần tử lớn nhất|k phan tu lon nhat/i, w: 3.5 },
    ],
  },
  {
    id: 'ds_dsu',
    name: 'CTDL: DSU (Disjoint Set Union / Gộp tập hợp)',
    lesson_ids: ['3-7'],
    rules: [
      { term: 'gộp hai nhóm / kiểm tra cùng nhóm (DSU)', rx: /cùng thành phần liên thông|cung thanh phan lien thong|cùng một nhóm|cung mot nhom|gộp hai nhóm|gop hai nhom|hợp nhất hai tập|disjoint set|\bdsu\b/i, w: 4.5 },
      { term: 'xóa cạnh / thêm cạnh kiểm tra liên thông offline', rx: /xóa dần.*cạnh|xoa dan.*canh|thêm cạnh.*liên thông|them canh.*lien thong|mất liên thông/i, w: 4 },
    ],
  },
  {
    id: 'ds_bit_compress',
    name: 'CTDL: Fenwick Tree (BIT) & Rời rạc hóa',
    lesson_ids: ['2-10', '3-11'],
    rules: [
      { term: 'đếm cặp nghịch thế (Inversion Count)', rx: /nghịch thế|nghich the|cặp nghịch thế|cap nghich the|i < j và a\[?i\]? > a\[?j\]?/i, w: 5 },
      { term: 'đếm phần tử nhỏ hơn / lớn hơn đứng trước', rx: /đếm số phần tử nhỏ hơn.*đứng trước|đứng trước và lớn hơn|rời rạc hóa|roi rac hoa|nén số|fenwick|\bbit\b/i, w: 4 },
    ],
  },
  {
    id: 'ds_segtree_sparse',
    name: 'CTDL: Segment Tree / Lazy Propagation & Sparse Table',
    lesson_ids: ['3-10', '3-12', '3-13'],
    rules: [
      { term: 'truy vấn đoạn [L, R] + cập nhật điểm/đoạn', rx: /truy vấn loại 1.*loại 2|truy van loai 1.*loai 2|cập nhật.*truy vấn|cap nhat.*truy van|cập nhật đoạn|cap nhat doan|gán tất cả.*trong đoạn|tăng tất cả.*trong đoạn.*truy vấn/i, w: 5 },
      { term: 'truy vấn min / max / gcd / tổng đoạn (RMQ / Q truy vấn)', rx: /truy vấn.*\[l,\s*r\]|truy van.*\[l,\s*r\]|giá trị lớn nhất trên đoạn|giá trị nhỏ nhất trên đoạn|segment tree|sparse table|\brmq\b|cây phân đoạn|\bq\s+truy vấn|\bq\s+truy van|mỗi truy vấn gồm/i, w: 3.5 },
    ],
  },
  {
    id: 'ds_trie_sqrt',
    name: 'CTDL: Trie, Chia căn (Sqrt Decomposition) & Thuật toán Mo',
    lesson_ids: ['4-8', '4-11'],
    rules: [
      { term: 'tiền tố chung / XOR lớn nhất (Trie)', rx: /tiền tố chung|tien to chung|cây tiền tố|cay tien to|\btrie\b|xor lớn nhất|xor lon nhat|giá trị xor cực đại/i, w: 5 },
      { term: 'đếm số giá trị phân biệt trên đoạn [L, R] (Mo / Sqrt)', rx: /số giá trị khác nhau trong đoạn|so gia tri khac nhau trong doan|số phần tử phân biệt trong đoạn|chia căn|chia can|thuật toán mo|thuat toan mo/i, w: 4.5 },
    ],
  },
  {
    id: 'string_adv',
    name: 'Xâu nâng cao: Rolling Hash, KMP, Z-Function & Palindrome',
    lesson_ids: ['3-9', '4-8', '4-9'],
    rules: [
      { term: 'khớp mẫu / số lần xâu P xuất hiện trong S (KMP / Z / Hash)', rx: /số lần xâu.*xuất hiện trong|so lan xau.*xuat hien trong|vị trí xuất hiện của xâu|vi tri xuat hien cua xau|tiền tố vừa là hậu tố|chu kỳ của xâu|chu ky cua xau|\bkmp\b|z-function|rolling hash|đếm hậu tố|dem hau to|hậu tố của xâu/i, w: 5 },
      { term: 'xâu con đối xứng dài nhất / đếm xâu đối xứng (Manacher / Hash)', rx: /xâu con đối xứng|xau con doi xung|đoạn con đối xứng|doan con doi xung|manacher|suffix array|mảng hậu tố/i, w: 4.5 },
      { term: 'so sánh 2 xâu con bằng nhau O(1) (Hash)', rx: /hai xâu con.*giống nhau|hai xau con.*giong nhau|xâu con phân biệt|xau con phan biet|lặp lại ít nhất 2 lần/i, w: 4 },
    ],
  },
  {
    id: 'combinatorics_prob',
    name: 'Tổ hợp, Xác suất / Kỳ vọng & Nguyên lý Bù trừ (PIE)',
    lesson_ids: ['3-8', '4-10'],
    rules: [
      { term: 'tổ hợp / chỉnh hợp / hoán vị / Catalan', rx: /tổ hợp|to hop|chỉnh hợp|chinh hop|hoán vị|hoan vi|catalan|bao hàm.*loại trừ|bù trừ|bu tru|nguyên lý dirichlet/i, w: 4 },
      { term: 'xác suất / giá trị kỳ vọng', rx: /xác suất|xac suat|kỳ vọng|ky vong|expected value|ngẫu nhiên chọn/i, w: 5 },
    ],
  },
  {
    id: 'geometry',
    name: 'Hình học tính toán (2D, Diện tích, Giao điểm & Bao lồi)',
    lesson_ids: ['4-12'],
    rules: [
      { term: 'tọa độ Oxy / tam giác / đa giác / diện tích', rx: /hệ trục tọa độ|he truc toa do|hệ tọa độ\s*oxy|he toa do\s*oxy|mặt phẳng oxy|mat phang oxy|mặt phẳng tọa độ|diện tích tam giác|diện tích đa giác|đa giác lồi|da giac loi|bao lồi|bao loi/i, w: 5 },
      { term: 'hình tròn / đoạn thẳng cắt nhau / thẳng hàng', rx: /thẳng hàng|thang hang|đoạn thẳng cắt nhau|doan thang cat nhau|hình tròn|hinh tron|đường tròn|duong tron|bán kính.*tâm|tích có hướng/i, w: 4 },
      { term: 'hình chữ nhật trên mặt phẳng tọa độ', rx: /hình chữ nhật.*tọa độ|hinh chu nhat.*toa do|giao của.*hình chữ nhật|phủ hình chữ nhật/i, w: 4 },
    ],
  },
  {
    id: 'adhoc_constructive_game',
    name: 'Ad-hoc, Xây dựng nghiệm (Constructive) & Lý thuyết trò chơi',
    lesson_ids: ['1-8', '4-12'],
    rules: [
      { term: 'trò chơi 2 người / chiến lược tối ưu / Nim', rx: /hai người chơi|hai nguoi choi|chơi tối ưu|choi toi uu|người thắng cuộc|nguoi thang cuoc|chiến lược tối ưu|trò chơi nim|grundy|alice.*bob|luân phiên.*lượt/i, w: 5 },
      { term: 'xây dựng dãy / cấu hình thỏa điều kiện (Constructive)', rx: /hãy xây dựng một|hay xay dung mot|tìm một hoán vị|tim mot hoan vi|xây dựng bảng|xay dung bang|tìm một cách sắp xếp|in ra một phương án/i, w: 4 },
      { term: 'bất biến / suy luận toán học (Ad-hoc)', rx: /bất biến|bat bien|tính chẵn lẻ|tinh chan le|quy luật|quy luat/i, w: 2.5 },
    ],
  },
];

// ---------------------------------------------------------------------------
// 5. Disambiguation & Scoring Engine (Pass 2 Refined Rules)
// ---------------------------------------------------------------------------
function classifyProblem(prob, constraints, qForms) {
  const md = prob.statement_md || '';
  const title = prob.title || '';
  const fullText = `${title}\n${md}`;
  const norm = normalizeForMatch(fullText);

  // Statement quality classification
  let statementQuality = 'full_md';
  const mdLen = md.trim().length;
  if (mdLen === 0 && prob.statement_pdf_url) {
    statementQuality = 'pdf_only';
  } else if (mdLen === 0) {
    statementQuality = 'empty_or_broken';
  } else if (mdLen < 120) {
    statementQuality = prob.statement_pdf_url ? 'pdf_only' : 'short_md';
  }

  if (statementQuality === 'pdf_only' || statementQuality === 'empty_or_broken') {
    return {
      statement_quality: statementQuality,
      primary: 'unclassified',
      secondary: [],
      matched_triggers: [],
      evidence_quotes: [],
      confidence: 'unclassified',
      scores: {},
    };
  }

  const scores = {};
  const matchedByArch = {};

  for (const arch of ARCHETYPE_DEFS) {
    let score = 0;
    const hits = [];
    for (const rule of arch.rules) {
      const matched = rule.accentedOnly
        ? rule.rx.test(norm.accented)
        : rule.rx.test(norm.accented) || rule.rx.test(norm.ascii);
      if (matched) {
        score += rule.w;
        hits.push(rule);
      }
    }
    if (score > 0) {
      scores[arch.id] = score;
      matchedByArch[arch.id] = hits;
    }
  }

  // --- Negative Disambiguation & Constraint-Aware Adjustments ---
  // 1. Grid DP ("sang phải hoặc xuống dưới") should NOT be mislabeled as graph_shortest_path
  if (scores.dp_grid_interval_matrix >= 4.5 && scores.graph_shortest_path) {
    if (!/dijkstra|trọng số cạnh|đồ thị|n đỉnh/.test(norm.accented)) {
      scores.graph_shortest_path = Math.max(0, scores.graph_shortest_path - 3.5);
    }
  }

  // 2. Small N, Q <= 2000 shouldn't force Segment Tree unless explicit update+range query
  if (scores.ds_segtree_sparse && (constraints.bucket === 'tiny_<=20' || constraints.bucket === 'small_<=200')) {
    if (!/segment tree|cây phân đoạn|cập nhật đoạn/.test(norm.accented)) {
      scores.ds_segtree_sparse = Math.max(0, scores.ds_segtree_sparse - 2.5);
    }
  }
  if (scores.ds_segtree_sparse && (constraints.bucket === 'nlogn_<=2e5' || constraints.bucket === 'linear_<=1e6+')) {
    scores.ds_segtree_sparse += 1.0;
  }

  // 3. Binary strings / base-2 "nhị phân" must NOT trigger binary search (already guarded by phrases, extra safety)
  if (/xâu nhị phân|xau nhi phan|chuỗi nhị phân|hệ nhị phân|biểu diễn nhị phân/.test(norm.accented)) {
    if (scores.binary_search_basic && !/lower_bound|dãy tăng dần|phần tử nhỏ nhất lớn hơn/.test(norm.accented)) {
      scores.binary_search_basic = Math.max(0, scores.binary_search_basic - 2);
    }
  }

  // 4. Printing answer mod 10^9+7 is NOT automatically nt_mod_pow if DP/Combinatorics is present
  if (constraints.hasModulo && scores.nt_mod_pow) {
    const dpOrComb = (scores.dp_basic || 0) + (scores.dp_counting_digit || 0) + (scores.combinatorics_prob || 0) + (scores.dp_grid_interval_matrix || 0);
    if (dpOrComb >= 3 && !/lũy thừa|đồng dư|fermat|phi euler|hệ cơ số|xor/.test(norm.accented)) {
      scores.nt_mod_pow = Math.max(0, scores.nt_mod_pow - 3);
    }
  }

  // 5. Tiny N <= 20 boosts Bitmask DP / Backtracking
  if (constraints.bucket === 'tiny_<=20') {
    if (scores.dp_bitmask) scores.dp_bitmask += 1.5;
    if (scores.backtracking_mitm) scores.backtracking_mitm += 1.5;
  }

  // 6. Tree problems with "cây" + "N-1 cạnh" boost tree_lca_tour / dp_tree over generic graph_traversal
  if (scores.tree_lca_tour >= 4 && scores.graph_traversal) {
    scores.graph_traversal = Math.max(0, scores.graph_traversal - 1.5);
  }

  // 7. Strong MinMax/MaxMin question form boosts binary_search_answer
  if (qForms.includes('minmax_maxmin') && (constraints.bucket === 'nlogn_<=2e5' || constraints.bucket === 'math_>=1e9' || constraints.bucket === 'linear_<=1e6+')) {
    scores.binary_search_answer = (scores.binary_search_answer || 0) + 2.5;
    if (!matchedByArch.binary_search_answer) matchedByArch.binary_search_answer = [];
    if (!matchedByArch.binary_search_answer.some((h) => h.term.includes('MinMax'))) {
      matchedByArch.binary_search_answer.push({
        term: 'MinMax / MaxMin (nhỏ nhất có thể / lớn nhất có thể)',
        rx: /nhỏ nhất có thể|lớn nhất có thể/i,
        w: 2.5,
      });
    }
  }

  // 8. Pure math >= 10^9 without graph/string/dp boosts number theory or binary_search_answer
  if (constraints.bucket === 'math_>=1e9') {
    if (scores.nt_prime_sieve || scores.nt_div_gcd || scores.nt_mod_pow) {
      if (scores.nt_div_gcd) scores.nt_div_gcd += 1.0;
      if (scores.nt_mod_pow) scores.nt_mod_pow += 1.0;
    }
  }

  // Sort positive archetypes
  const ranked = Object.entries(scores)
    .filter(([, sc]) => sc >= 2.0)
    .sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0) {
    return {
      statement_quality: statementQuality,
      primary: 'unclassified',
      secondary: [],
      matched_triggers: [],
      evidence_quotes: [extractEvidenceQuote(md, [])].filter(Boolean),
      confidence: 'unclassified',
      scores,
    };
  }

  const [primaryId, primaryScore] = ranked[0];
  const secondary = ranked
    .slice(1, 4)
    .filter(([, sc]) => sc >= 2.5)
    .map(([id]) => id);

  let confidence = 'low';
  if (primaryScore >= 4.5) confidence = 'high';
  else if (primaryScore >= 3.0) confidence = 'medium';

  const primaryHits = matchedByArch[primaryId] || [];
  const allTriggers = Array.from(
    new Set(
      ranked.slice(0, 3).flatMap(([id]) => (matchedByArch[id] || []).map((r) => r.term))
    )
  ).slice(0, 6);

  const quote = extractEvidenceQuote(
    md,
    primaryHits.map((h) => h.rx)
  );

  return {
    statement_quality: statementQuality,
    primary: primaryId,
    secondary,
    matched_triggers: allTriggers,
    evidence_quotes: quote ? [quote] : [],
    confidence,
    scores,
  };
}

// ---------------------------------------------------------------------------
// 6. N-gram Discovery (Filtering boilerplate stopwords)
// ---------------------------------------------------------------------------
const NGRAM_STOP = new Set([
  'dòng đầu tiên', 'dòng tiếp theo', 'ghi ra', 'file kết quả', 'dữ liệu vào',
  'kết quả ra', 'giới hạn', 'ví dụ', 'input output', 'một số nguyên',
  'các số nguyên', 'số nguyên dương', 'dòng thứ', 'chứa một số', 'chứa hai số',
  'mỗi dòng chứa', 'dòng tiếp theo chứa', 'in ra một số', 'đầu tiên chứa',
  'theo thứ tự', 'trong đó', 'cho một', 'cho trước', 'yêu cầu', 'ràng buộc',
  'một dòng duy nhất', 'dòng duy nhất', 'kết quả gồm', 'dữ liệu gồm',
  'bài toán', 'chương trình', 'thời gian chạy', 'bộ nhớ', 'điểm của bài',
  'số nguyên', 'sample input', 'input sample', 'sample output', 'sample input sample',
  'input sample output', 'sample input sample output', 'nguyên dương', 'số điểm',
  'dữ liệu', 'le le', 'là số', 'hai số', 'tiếp theo', 'hai số nguyên', 'văn bản',
  'có ràng', 'có ràng buộc', 'kết quả', 'không có ràng', 'không có ràng buộc',
  'output note', 'sample output note', 'input sample output note', 'đầu tiên',
  'duy nhất', 'có thể', 'số lượng', 'thứ hai', 'số test', 'có số', 'còn lại',
  'output ghi', 'từ đến', 'cách nhau', 'số tự nhiên', 'input gồm', 'output gồm',
  'phần tử', 'nguyên không âm', 'số nguyên không âm', 'không vượt quá', 'nguyên không',
]);

function extractNgrams(problems) {
  const counts = new Map();
  for (const p of problems) {
    if (!p.statement_md || p.statement_md.length < 100) continue;
    const text = p.statement_md
      .normalize('NFC')
      .toLowerCase()
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/\$[^$]{1,80}\$/g, ' ')
      .replace(/[^a-zà-ỹ0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const words = text.split(' ').filter((w) => w.length >= 2 && !/^\d+$/.test(w));
    const seenInProb = new Set();
    for (let n = 2; n <= 4; n++) {
      for (let i = 0; i + n <= words.length; i++) {
        const gram = words.slice(i, i + n).join(' ');
        if (NGRAM_STOP.has(gram)) continue;
        if (/^(dòng|của|là|và|có|các|một|cho|từ|đến|với|trong|trên|khi|nếu|thì|được|để|này|đó|như|sau|bằng|theo|vào|ra|gồm|chứa|ghi|in)\b/.test(gram)) continue;
        if (/\b(của|là|và|có|các|một|cho|từ|đến|với|trong|trên|khi|nếu|thì|được|để|này|đó|như|sau|vào|ra|gồm|chứa)$/.test(gram)) continue;
        seenInProb.add(gram);
      }
    }
    for (const gram of seenInProb) {
      counts.set(gram, (counts.get(gram) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 80);
}

// ---------------------------------------------------------------------------
// 7. Category -> Tier Mapping
// ---------------------------------------------------------------------------
function categoryToTier(catId) {
  const id = Number(catId);
  if (id === 1 || id === 11) return 'dtqg_voi';
  if (id === 3 || id === 5 || id === 10) return 'thcs_ts10';
  return 'hsg_thpt';
}

// ---------------------------------------------------------------------------
// 8. Main Pipeline
// ---------------------------------------------------------------------------
function main() {
  const categories = JSON.parse(fs.readFileSync(path.join(CPPRO_DIR, 'categories.json'), 'utf8'));
  const catalog = JSON.parse(fs.readFileSync(path.join(CPPRO_DIR, 'catalog.json'), 'utf8'));
  const catNameById = new Map(categories.map((c) => [c.id, c.name]));

  // Load all problems
  const probDir = path.join(CPPRO_DIR, 'problems');
  const probFiles = fs.readdirSync(probDir).filter((f) => f.endsWith('.json')).sort();
  const problemsBySlug = new Map();
  for (const file of probFiles) {
    const slug = file.replace(/\.json$/, '');
    const data = JSON.parse(fs.readFileSync(path.join(probDir, file), 'utf8'));
    problemsBySlug.set(slug, data);
  }

  // Join all exams with problems
  const examDir = path.join(CPPRO_DIR, 'exams');
  const examFiles = fs.readdirSync(examDir).filter((f) => f.endsWith('.json'));

  let totalSlots = 0;
  const missingRefs = [];
  const slugExamsMap = new Map(); // slug -> Array<{ exam_id, exam_title, category_id, category_name, tier, points }>

  for (const exam of catalog) {
    const ef = path.join(examDir, `${exam.id}.json`);
    if (!fs.existsSync(ef)) continue;
    const slots = JSON.parse(fs.readFileSync(ef, 'utf8'));
    const tier = categoryToTier(exam.category);
    const catName = catNameById.get(exam.category) || `Category ${exam.category}`;
    for (const slot of slots) {
      totalSlots += 1;
      const slug = slot.public_slug || slot.problem_code;
      if (!problemsBySlug.has(slug)) {
        missingRefs.push({
          slug,
          exam_id: exam.id,
          exam_title: exam.title,
          category_id: exam.category,
          title: slot.title || slug,
        });
        continue;
      }
      if (!slugExamsMap.has(slug)) slugExamsMap.set(slug, []);
      slugExamsMap.get(slug).push({
        exam_id: exam.id,
        exam_title: exam.title,
        category_id: exam.category,
        category_name: catName,
        tier,
        points: slot.points ?? null,
      });
    }
  }

  // Load optional curated coaching
  let coaching = {};
  if (fs.existsSync(COACHING_PATH)) {
    coaching = JSON.parse(fs.readFileSync(COACHING_PATH, 'utf8'));
  }

  // Classify every unique problem
  const qualityCounts = { full_md: 0, short_md: 0, pdf_only: 0, empty_or_broken: 0 };
  const confidenceCounts = { high: 0, medium: 0, low: 0, unclassified: 0 };
  const tierUniqueSets = { thcs_ts10: new Set(), hsg_thpt: new Set(), dtqg_voi: new Set() };
  const byCategoryCounts = {}; // catId -> { name, exams, unique_problems, archetypes: {} }
  for (const c of categories) {
    byCategoryCounts[c.id] = {
      id: c.id,
      name: c.name,
      exams: catalog.filter((e) => e.category === c.id).length,
      unique_problems: 0,
      archetypes: {},
    };
  }

  const problemRecords = [];
  const problemTagsOutput = {};

  for (const [slug, prob] of problemsBySlug.entries()) {
    const appearances = slugExamsMap.get(slug) || [];
    const tiers = Array.from(new Set(appearances.map((a) => a.tier)));
    if (tiers.length === 0) tiers.push('hsg_thpt');
    for (const t of tiers) tierUniqueSets[t].add(slug);

    const catIds = Array.from(new Set(appearances.map((a) => a.category_id)));
    const constraints = extractConstraints(prob.statement_md || '');
    const norm = normalizeForMatch(`${prob.title || ''}\n${prob.statement_md || ''}`);
    const qForms = extractQuestionForms(norm);
    const cls = classifyProblem(prob, constraints, qForms);

    qualityCounts[cls.statement_quality] += 1;
    confidenceCounts[cls.confidence] += 1;

    const allArchs = cls.primary === 'unclassified' ? [] : [cls.primary, ...cls.secondary];
    for (const cid of catIds) {
      if (byCategoryCounts[cid]) {
        byCategoryCounts[cid].unique_problems += 1;
        for (const aid of allArchs) {
          byCategoryCounts[cid].archetypes[aid] = (byCategoryCounts[cid].archetypes[aid] || 0) + 1;
        }
      }
    }

    problemRecords.push({
      slug,
      problem_code: prob.problem_code || slug,
      title: prob.title || slug,
      appearances,
      tiers,
      catIds,
      constraints,
      qForms,
      cls,
      statement_md: prob.statement_md || '',
      statement_pdf_url: prob.statement_pdf_url || null,
    });

    problemTagsOutput[slug] = {
      p: cls.primary,
      s: cls.secondary,
      t: cls.matched_triggers.slice(0, 4),
      b: constraints.bucket,
      c: cls.confidence,
      q: cls.statement_quality,
      cats: catIds,
      tiers,
      archetypes: allArchs,
      exam_ids: appearances.map((a) => a.exam_id),
    };
  }

  // Co-occurrence matrix (global + per tier)
  const coGlobal = new Map();
  const coByTier = { thcs_ts10: new Map(), hsg_thpt: new Map(), dtqg_voi: new Map() };
  for (const rec of problemRecords) {
    const tags = rec.cls.primary === 'unclassified' ? [] : [rec.cls.primary, ...rec.cls.secondary];
    if (tags.length < 2) continue;
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        const pair = [tags[i], tags[j]].sort().join(' + ');
        coGlobal.set(pair, (coGlobal.get(pair) || 0) + 1);
        for (const tier of rec.tiers) {
          coByTier[tier].set(pair, (coByTier[tier].get(pair) || 0) + 1);
        }
      }
    }
  }
  const topPairs = (map, n = 10) =>
    Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([pair, count]) => ({ pair, count }));

  // Build archetypes.json
  const archetypesOutput = [];
  const archNameById = new Map(ARCHETYPE_DEFS.map((a) => [a.id, a.name]));

  for (const def of ARCHETYPE_DEFS) {
    const primaryRecs = problemRecords.filter((r) => r.cls.primary === def.id);
    const totalRecs = problemRecords.filter(
      (r) => r.cls.primary === def.id || r.cls.secondary.includes(def.id)
    );
    const tierCounts = {
      thcs_ts10: totalRecs.filter((r) => r.tiers.includes('thcs_ts10')).length,
      hsg_thpt: totalRecs.filter((r) => r.tiers.includes('hsg_thpt')).length,
      dtqg_voi: totalRecs.filter((r) => r.tiers.includes('dtqg_voi')).length,
    };

    // Real trigger frequency counts
    const trigCounts = new Map();
    for (const r of totalRecs) {
      const norm = normalizeForMatch(`${r.title}\n${r.statement_md}`);
      for (const rule of def.rules) {
        if (rule.rx.test(norm.accented) || rule.rx.test(norm.ascii)) {
          trigCounts.set(rule.term, (trigCounts.get(rule.term) || 0) + 1);
        }
      }
    }
    const topTriggers = Array.from(trigCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([term, count]) => ({ term, count }));

    // Real constraint distribution
    const bucketDist = {};
    for (const r of totalRecs) {
      bucketDist[r.constraints.bucket] = (bucketDist[r.constraints.bucket] || 0) + 1;
    }

    // Real question forms distribution
    const qfCounts = new Map();
    for (const r of totalRecs) {
      for (const qid of r.qForms) {
        qfCounts.set(qid, (qfCounts.get(qid) || 0) + 1);
      }
    }
    const qfLabelMap = new Map(QUESTION_FORMS.map((q) => [q.id, q.label]));
    const computedQForms = Array.from(qfCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([qid, cnt]) => `${qfLabelMap.get(qid)} (${cnt} bài)`);

    // Select 5-8 diverse verified examples (spanning thcs_ts10 -> hsg_thpt -> dtqg_voi)
    const curated = coaching.archetypes?.[def.id] || {};
    const sortedCandidates = [...primaryRecs, ...totalRecs.filter((r) => r.cls.primary !== def.id)]
      .filter((r) => r.cls.statement_quality === 'full_md')
      .sort((a, b) => {
        const confRank = { high: 3, medium: 2, low: 1, unclassified: 0 };
        const diff = (confRank[b.cls.confidence] || 0) - (confRank[a.cls.confidence] || 0);
        if (diff !== 0) return diff;
        return (b.cls.scores[def.id] || 0) - (a.cls.scores[def.id] || 0);
      });

    const chosen = [];
    const seenSlugs = new Set();
    const pickByTier = (tier, limit) => {
      for (const r of sortedCandidates) {
        if (chosen.length >= 8) break;
        if (seenSlugs.has(r.slug)) continue;
        if (tier && !r.tiers.includes(tier)) continue;
        seenSlugs.add(r.slug);
        chosen.push(r);
        if (--limit <= 0) break;
      }
    };
    pickByTier('thcs_ts10', 2);
    pickByTier('hsg_thpt', 2);
    pickByTier('dtqg_voi', 3);
    pickByTier(null, 8 - chosen.length);

    const examples = chosen.map((r) => {
      const app = r.appearances[0] || { exam_title: 'CPPro Archive', tier: r.tiers[0] || 'hsg_thpt' };
      const quote = r.cls.evidence_quotes[0] || cleanSnippet(r.statement_md, 170);
      const customTrain = curated.example_notes?.[r.slug];
      const whatItTrains =
        customTrain ||
        `Rèn nhận diện ${def.name.toLowerCase()} ở mức ${app.tier === 'dtqg_voi' ? 'ĐTQG/VOI' : app.tier === 'thcs_ts10' ? 'THCS/TS10' : 'HSG THPT'} (${r.constraints.bucket.replace('_', ' ')}).`;
      return {
        slug: r.slug,
        code: r.problem_code,
        title: r.title,
        exam: app.exam_title,
        tier: app.tier,
        evidence_quote: quote,
        what_it_trains: whatItTrains,
        snippet: `“${quote}” — ${whatItTrains}`,
      };
    });

    // Real co-occurrence partners for this archetype
    const rawPartners = Array.from(coGlobal.entries())
      .filter(([pair]) => pair.split(' + ').includes(def.id))
      .map(([pair, count]) => {
        const partnerId = pair.split(' + ').find((x) => x !== def.id);
        return { partner_id: partnerId, partner_name: archNameById.get(partnerId) || partnerId, count };
      })
      .sort((a, b) => b.count - a.count);
    const partnerCountMap = new Map(rawPartners.map((p) => [p.partner_id, p.count]));

    const comboPlaybook = Array.isArray(curated.combo_playbook) && curated.combo_playbook.length > 0
      ? curated.combo_playbook.map((cb) => ({
          partner_id: cb.partner_id,
          partner_name: archNameById.get(cb.partner_id) || cb.partner_name || cb.partner_id,
          count: partnerCountMap.get(cb.partner_id) ?? 0,
          trigger: cb.trigger,
          code_order: cb.code_order,
        }))
      : rawPartners.slice(0, 2).map((p) => ({
          partner_id: p.partner_id,
          partner_name: p.partner_name,
          count: p.count,
          trigger: `Đề kết hợp tín hiệu của ${def.name} cùng ${p.partner_name}.`,
          code_order: `Tiền xử lý ${def.name} trước, sau đó chạy ${p.partner_name} trên cấu trúc đã dựng.`,
        }));

    archetypesOutput.push({
      id: def.id,
      name: def.name,
      lesson_ids: def.lesson_ids,
      counts: {
        primary: primaryRecs.length,
        total: totalRecs.length,
        pct: Number(((totalRecs.length / problemRecords.length) * 100).toFixed(1)),
        ...tierCounts,
      },
      triggers: topTriggers.map((t) => `${t.term} (${t.count} bài)`),
      top_triggers: topTriggers,
      question_forms: curated.question_forms?.length ? curated.question_forms : computedQForms,
      constraint_distribution: bucketDist,
      constraint_matrix: curated.constraint_matrix || [],
      distinguish_rules: curated.distinguish_rules || [],
      false_triggers: curated.false_triggers || [],
      preconditions: curated.preconditions || [],
      story_mappings: curated.story_mappings || [],
      subtask_ladder: curated.subtask_ladder || [],
      combo_playbook: comboPlaybook,
      tier_analysis: curated.tier_analysis || {},
      pitfalls: curated.pitfalls || [],
      study_protocol: curated.study_protocol || [],
      examples,
    });
  }

  archetypesOutput.sort((a, b) => b.counts.total - a.counts.total || b.counts.primary - a.counts.primary);

  // Global top triggers across all rules
  const globalTriggerCounts = [];
  for (const a of archetypesOutput) {
    for (const t of a.top_triggers) {
      globalTriggerCounts.push({ term: t.term, count: t.count, archetype: a.name, archetype_id: a.id });
    }
  }
  globalTriggerCounts.sort((a, b) => b.count - a.count);

  const summaryOutput = {
    generated_at: new Date().toISOString(),
    total_exams: examFiles.length,
    total_slots: totalSlots,
    total_problems_analyzed: problemRecords.length,
    missing_slugs: missingRefs,
    statement_quality: qualityCounts,
    confidence_distribution: confidenceCounts,
    by_tier: {
      thcs_ts10: tierUniqueSets.thcs_ts10.size,
      hsg_thpt: tierUniqueSets.hsg_thpt.size,
      dtqg_voi: tierUniqueSets.dtqg_voi.size,
    },
    by_category: Object.values(byCategoryCounts).filter((c) => c.exams > 0),
    top_triggers: globalTriggerCounts.slice(0, 25),
    co_occurrences: {
      global: topPairs(coGlobal, 12),
      thcs_ts10: topPairs(coByTier.thcs_ts10, 8),
      hsg_thpt: topPairs(coByTier.hsg_thpt, 8),
      dtqg_voi: topPairs(coByTier.dtqg_voi, 8),
    },
    pass_delta: coaching.pass_delta || null,
  };

  // Emit JSON files
  fs.mkdirSync(ANALYSIS_DIR, { recursive: true });
  fs.mkdirSync(DOCS_DIR, { recursive: true });

  fs.writeFileSync(path.join(ANALYSIS_DIR, 'summary.json'), JSON.stringify(summaryOutput, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(ANALYSIS_DIR, 'archetypes.json'), JSON.stringify(archetypesOutput, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(ANALYSIS_DIR, 'problem_tags.json'), JSON.stringify(problemTagsOutput, null, 2) + '\n', 'utf8');

  // Generate Dual Markdown Handbook (byte-identical)
  const handbookMd = buildHandbookMarkdown(summaryOutput, archetypesOutput, problemRecords, archNameById);
  fs.writeFileSync(path.join(DOCS_DIR, 'TU_DIEN_TU_KHOA_VA_DANG_BAI_CPPRO.md'), handbookMd, 'utf8');
  fs.writeFileSync(path.join(ANALYSIS_DIR, 'handbook.md'), handbookMd, 'utf8');

  console.log(
    `[analyze_cppro] Analyzed ${examFiles.length} exams (${totalSlots} slots), ${problemRecords.length} unique problems, ${missingRefs.length} missing refs.`
  );
  console.log(`[analyze_cppro] Quality:`, qualityCounts);
  console.log(`[analyze_cppro] Confidence:`, confidenceCounts);

  if (AUDIT_MODE) {
    console.log('\n=== TOP 15 ARCHETYPES ===');
    for (const a of archetypesOutput.slice(0, 15)) {
      console.log(
        `${a.id.padEnd(24)} primary=${String(a.counts.primary).padStart(3)} total=${String(a.counts.total).padStart(3)} (${a.counts.pct}%) [ts10=${a.counts.thcs_ts10}, hsg=${a.counts.hsg_thpt}, voi=${a.counts.dtqg_voi}]`
      );
    }

    const lowUn = problemRecords.filter((r) => r.cls.confidence === 'low' || r.cls.confidence === 'unclassified');
    console.log(`\n=== LOW / UNCLASSIFIED (${lowUn.length} total, showing first 60) ===`);
    for (const r of lowUn.slice(0, 60)) {
      console.log(
        `${r.slug.padEnd(32)} | ${r.cls.statement_quality.padEnd(10)} | ${r.cls.confidence.padEnd(12)} | ${r.title.slice(0, 45)} | ${cleanSnippet(r.statement_md, 80)}`
      );
    }

    console.log('\n=== TOP 35 RECURRING N-GRAMS ===');
    const ngrams = extractNgrams(problemRecords);
    for (const [gram, cnt] of ngrams.slice(0, 35)) {
      console.log(`${String(cnt).padStart(4)} | ${gram}`);
    }

    console.log('\n=== COLLISION AUDITS ===');
    for (const auditId of ['graph_shortest_path', 'ds_segtree_sparse', 'binary_search_answer', 'nt_mod_pow']) {
      const sample = problemRecords.filter((r) => r.cls.primary === auditId).slice(0, 5);
      console.log(`-- ${auditId} (primary samples) --`);
      for (const s of sample) {
        console.log(`   ${s.slug} | b=${s.constraints.bucket} | triggers=${s.cls.matched_triggers.slice(0, 3).join(', ')} | ${s.title}`);
      }
    }
  }
}

function buildHandbookMarkdown(summary, archetypes, problemRecords, archNameById) {
  const lines = [];
  lines.push('# Từ điển Từ khóa & Dạng bài CPPro (279 Đề thi · 990 Bài thật)');
  lines.push('');
  lines.push('> Tài liệu sinh tự động từ mã nguồn phân tích `scripts/analyze_cppro.mjs` trên toàn bộ kho dữ liệu `public/data/cppro/`. Mọi tần suất, trích dẫn và tên bài đều đối chiếu 100% từ JSON thật.');
  lines.push('');
  lines.push('## Phần 1: Tổng quan kho dữ liệu & Chất lượng đề');
  lines.push('');
  lines.push('| Chỉ số | Giá trị thật |');
  lines.push('|---|---:|');
  lines.push(`| Tổng số đề thi (\`exams/*.json\`) | **${summary.total_exams}** |`);
  lines.push(`| Tổng số lượt bài (slots) trong các đề | **${summary.total_slots}** |`);
  lines.push(`| Số bài toán duy nhất (\`problems/*.json\`) | **${summary.total_problems_analyzed}** |`);
  lines.push(`| Bài thiếu / 404 trên nguồn gốc | **${summary.missing_slugs.length}** (${summary.missing_slugs.map((m) => `\`${m.slug}\``).join(', ') || 'Không có'}) |`);
  lines.push(`| Đề đầy đủ Markdown (\`full_md\`) | **${summary.statement_quality.full_md}** |`);
  lines.push(`| Đề Markdown ngắn (\`short_md\`) | **${summary.statement_quality.short_md}** |`);
  lines.push(`| Đề chỉ có PDF (\`pdf_only\`) | **${summary.statement_quality.pdf_only}** |`);
  lines.push(`| Đề rỗng / lỗi (\`empty_or_broken\`) | **${summary.statement_quality.empty_or_broken}** |`);
  lines.push('');
  lines.push('### Độ tin cậy phân loại');
  lines.push('');
  lines.push(`- **High:** ${summary.confidence_distribution.high} bài (${((summary.confidence_distribution.high / summary.total_problems_analyzed) * 100).toFixed(1)}%)`);
  lines.push(`- **Medium:** ${summary.confidence_distribution.medium} bài (${((summary.confidence_distribution.medium / summary.total_problems_analyzed) * 100).toFixed(1)}%)`);
  lines.push(`- **Low:** ${summary.confidence_distribution.low} bài (${((summary.confidence_distribution.low / summary.total_problems_analyzed) * 100).toFixed(1)}%)`);
  lines.push(`- **Unclassified (không ép gán nhãn):** ${summary.confidence_distribution.unclassified} bài (${((summary.confidence_distribution.unclassified / summary.total_problems_analyzed) * 100).toFixed(1)}%)`);
  if (summary.pass_delta) {
    lines.push('');
    lines.push(`- **Cải thiện Vòng 1 → Vòng 2:** ${summary.pass_delta}`);
  }
  lines.push('');

  lines.push('## Phần 2: Xếp hạng dạng bài toàn cục & Theo từng danh mục');
  lines.push('');
  lines.push('| # | Dạng bài | Primary | Tổng xuất hiện | Tỷ lệ (%) | THCS/TS10 | HSG THPT | ĐTQG/VOI |');
  lines.push('|---:|---|---:|---:|---:|---:|---:|---:|');
  archetypes.forEach((a, idx) => {
    lines.push(
      `| ${idx + 1} | **${a.name}** (\`${a.id}\`) | ${a.counts.primary} | ${a.counts.total} | ${a.counts.pct}% | ${a.counts.thcs_ts10} | ${a.counts.hsg_thpt} | ${a.counts.dtqg_voi} |`
    );
  });
  lines.push('');
  lines.push('### Phân bố theo từng danh mục trong `categories.json`');
  lines.push('');
  lines.push('| Danh mục | Số đề | Số bài duy nhất | Top 3 dạng bài xuất hiện nhiều nhất |');
  lines.push('|---|---:|---:|---|');
  for (const cat of summary.by_category) {
    const top3 = Object.entries(cat.archetypes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, cnt]) => `${archNameById.get(id) || id} (${cnt})`)
      .join('; ');
    lines.push(`| ${cat.name} | ${cat.exams} | ${cat.unique_problems} | ${top3 || '—'} |`);
  }
  lines.push('');

  lines.push('## Phần 3: Bảng tra cứu ngược siêu nhanh');
  lines.push('');
  lines.push('### 3.1. Từ khóa / Cụm từ tín hiệu mạnh → Dạng bài');
  lines.push('');
  lines.push('| Cụm từ khóa thật trong đề | Số bài khớp | Dạng bài đích |');
  lines.push('|---|---:|---|');
  for (const t of summary.top_triggers.slice(0, 20)) {
    lines.push(`| ${t.term} | ${t.count} | ${t.archetype} (\`${t.archetype_id}\`) |`);
  }
  lines.push('');
  lines.push('### 3.2. Giới hạn kích thước `N, M, Q` → Độ phức tạp & Cấu trúc dữ liệu mục tiêu');
  lines.push('');
  lines.push('| Giới hạn `N` (TL = 1s, ~10^8 phép tính C++17) | Độ phức tạp an toàn | Kỹ thuật / CTDL trọng tâm |');
  lines.push('|---|---|---|');
  lines.push('| `N <= 18..20` | `O(2^N * N)`, `O(2^N)` | Quay lui nhánh cận, Bitmask DP, Bao hàm–Loại trừ |');
  lines.push('| `N <= 35..40` | `O(2^(N/2) * N)` | Meet in the Middle (chia đôi tập + sort/two pointers) |');
  lines.push('| `N <= 200..500` | `O(N^3)` | Floyd-Warshall, Interval DP, Nhân ma trận, Luồng |');
  lines.push('| `N <= 3000..5000` | `O(N^2)` | QHĐ 2D, Balo cơ bản, Duyệt cặp có cắt tỉa |');
  lines.push('| `N <= 10^5..2*10^5` | `O(N log N)` hoặc `O(N sqrt N)` | Sort + Greedy, Chặt nhị phân, Dijkstra, BIT/SegTree, Mo, HLD |');
  lines.push('| `N <= 10^6..5*10^6` | `O(N)` hoặc `O(N log log N)` | Mảng cộng dồn, Hai con trỏ, Deque đơn điệu, Sàng Eratosthenes/SPF |');
  lines.push('| `N >= 10^9..10^18` | `O(log N)` hoặc `O(sqrt(N))` | Số học (GCD, lũy thừa nhanh, nhân ma trận), Chặt nhị phân đáp án, Digit DP |');
  lines.push('');

  lines.push('### 3.3. Bảng tra cứu ngược Bẫy từ khóa giả (False Triggers) & Vỏ bọc truyện đề thi');
  lines.push('');
  lines.push('| Cụm từ dễ gây nhầm | Vì sao là bẫy | Hướng xử lý thật |');
  lines.push('|---|---|---|');
  for (const a of archetypes) {
    for (const ft of (a.false_triggers || []).slice(0, 1)) {
      lines.push(`| ${ft.phrase} | ${ft.why_trap} | ${ft.actual_direction} |`);
    }
  }
  lines.push('');
  lines.push('| Vỏ bọc câu chuyện đề thi (Story Disguise) | Mô hình toán học thực sự | Dạng bài |');
  lines.push('|---|---|---|');
  for (const a of archetypes.slice(0, 20)) {
    for (const sm of (a.story_mappings || []).slice(0, 1)) {
      lines.push(`| ${sm.disguise} | ${sm.model} | ${a.name} |`);
    }
  }
  lines.push('');

  lines.push('## Phần 4: Cặp thuật toán hay phối hợp nhất (Co-occurrence & Combo Playbook)');
  lines.push('');
  const renderPairs = (title, pairs) => {
    lines.push(`### ${title}`);
    lines.push('');
    lines.push('| Cặp dạng bài kết hợp | Số bài |');
    lines.push('|---|---:|');
    for (const p of pairs) {
      const pretty = p.pair
        .split(' + ')
        .map((id) => archNameById.get(id) || id)
        .join(' + ');
      lines.push(`| ${pretty} | ${p.count} |`);
    }
    lines.push('');
  };
  renderPairs('Toàn cục (990 bài)', summary.co_occurrences.global);
  renderPairs('THCS & TS10 Chuyên', summary.co_occurrences.thcs_ts10);
  renderPairs('HSG THPT', summary.co_occurrences.hsg_thpt);
  renderPairs('Chọn ĐTQG & VOI', summary.co_occurrences.dtqg_voi);

  lines.push('## Phần 5: Hồ sơ chuyên sâu từng dạng bài');
  lines.push('');
  for (const a of archetypes) {
    lines.push(`### ${a.name} (\`${a.id}\`)`);
    lines.push('');
    lines.push(
      `- **Tần suất:** ${a.counts.total} bài (${a.counts.pct}% kho đề; Primary: ${a.counts.primary} | THCS/TS10: ${a.counts.thcs_ts10} | HSG THPT: ${a.counts.hsg_thpt} | ĐTQG/VOI: ${a.counts.dtqg_voi})`
    );
    lines.push(`- **Bài học liên kết:** ${a.lesson_ids.map((id) => `Bài ${id}`).join(', ')}`);
    if (a.top_triggers.length) {
      lines.push(`- **Từ khóa thật:** ${a.top_triggers.map((t) => `${t.term} (${t.count})`).join(' · ')}`);
    }
    if (a.question_forms.length) {
      lines.push(`- **Dạng câu hỏi thường gặp:** ${a.question_forms.join('; ')}`);
    }
    if (a.distinguish_rules.length) {
      lines.push('- **Phân biệt với dạng dễ nhầm:**');
      for (const r of a.distinguish_rules) {
        lines.push(`  - *vs ${r.vs}:* ${r.signal}`);
      }
    }
    if (a.preconditions?.length) {
      lines.push('- **Điều kiện tiên quyết (Preconditions):**');
      for (const pre of a.preconditions) lines.push(`  - ${pre}`);
    }
    if (a.false_triggers?.length) {
      lines.push('- **Bẫy từ khóa giả (False Triggers):**');
      for (const ft of a.false_triggers) {
        lines.push(`  - *${ft.phrase}:* ${ft.why_trap} → **Hướng thật:** ${ft.actual_direction}`);
      }
    }
    if (a.story_mappings?.length) {
      lines.push('- **Vỏ bọc đề thi (Story Disguises):**');
      for (const sm of a.story_mappings) {
        lines.push(`  - *${sm.disguise}* → ${sm.model}`);
      }
    }
    if (a.subtask_ladder?.length) {
      lines.push('- **Thang ăn điểm Subtask (Subtask Ladder):**');
      for (const sl of a.subtask_ladder) {
        lines.push(`  - **${sl.tier}** (\`${sl.bound}\`, \`${sl.complexity}\`): ${sl.approach}`);
      }
    }
    if (a.combo_playbook?.length) {
      lines.push('- **Combo Playbook (Phối hợp thuật toán):**');
      for (const cb of a.combo_playbook) {
        lines.push(`  - **+ ${cb.partner_name}** (${cb.count} bài thực tế): ${cb.trigger} | *Thứ tự code:* ${cb.code_order}`);
      }
    }
    if (a.tier_analysis && (a.tier_analysis.thcs_ts10 || a.tier_analysis.hsg_thpt || a.tier_analysis.dtqg_voi)) {
      lines.push('- **Biến thể qua 3 cấp đề & chiến thuật Subtask:**');
      if (a.tier_analysis.thcs_ts10) lines.push(`  - *THCS/TS10:* ${a.tier_analysis.thcs_ts10}`);
      if (a.tier_analysis.hsg_thpt) lines.push(`  - *HSG THPT:* ${a.tier_analysis.hsg_thpt}`);
      if (a.tier_analysis.dtqg_voi) lines.push(`  - *ĐTQG/VOI:* ${a.tier_analysis.dtqg_voi}`);
    }
    if (a.pitfalls.length) {
      lines.push('- **Bẫy WA/TLE/RTE hay gặp:**');
      for (const p of a.pitfalls) lines.push(`  - ${p}`);
    }
    if (a.study_protocol.length) {
      lines.push('- **Quy trình luyện sâu:**');
      a.study_protocol.forEach((s, i) => lines.push(`  ${i + 1}. ${s}`));
    }
    if (a.examples.length) {
      lines.push('- **Đề thật CPPro tiêu biểu:**');
      for (const ex of a.examples) {
        lines.push(`  - \`${ex.slug}\` — **${ex.title}** (*${ex.exam}*): ${ex.what_it_trains} | Trích dẫn: *"${ex.evidence_quote}"*`);
      }
    }
    lines.push('');
  }

  lines.push('## Phụ lục minh bạch: Danh sách đề PDF-only, Short Markdown & Chưa gán nhãn');
  lines.push('');
  const transparentList = problemRecords.filter(
    (r) =>
      r.cls.statement_quality !== 'full_md' ||
      r.cls.confidence === 'unclassified' ||
      r.cls.confidence === 'low'
  );
  lines.push(`Tổng số bài cần lưu ý / kiểm tra thủ công: **${transparentList.length}** bài.`);
  lines.push('');
  lines.push('| Slug | Tên bài | Chất lượng đề | Độ tin cậy | Nhãn sơ bộ |');
  lines.push('|---|---|---|---|---|');
  for (const r of transparentList) {
    lines.push(`| \`${r.slug}\` | ${r.title.replace(/\|/g, '/')} | ${r.cls.statement_quality} | ${r.cls.confidence} | \`${r.cls.primary}\` |`);
  }
  lines.push('');
  return lines.join('\n');
}

main();
