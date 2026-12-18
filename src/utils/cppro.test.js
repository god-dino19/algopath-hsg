import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CPPRO_SOLVED_STORAGE_KEY,
  filterExams,
  formatDifficulty,
  formatScore,
  getExamCompletion,
  getExamMetaSummary,
  loadSolvedMap,
  matchesExamQuery,
  normalizeVietnamese,
  preprocessStatementMath,
  resolveProblemExternalUrl,
  resolveSafeExternalUrl,
  saveSolvedMap,
  splitMarkdownWithTables,
  toggleSolvedProblem,
} from './cppro.js';

test('normalizeVietnamese removes accents and normalizes đ/Đ', () => {
  assert.equal(normalizeVietnamese('Kỳ thi Chọn ĐTQG Bắc Ninh 2026'), 'ky thi chon dtqg bac ninh 2026');
  assert.equal(normalizeVietnamese('Tuyển sinh vào 10 Tỉnh Đắk Lắk'), 'tuyen sinh vao 10 tinh dak lak');
  assert.equal(normalizeVietnamese(null), '');
});

test('matchesExamQuery matches Vietnamese accents, year, contest_slug, and multi-token queries', () => {
  const exam = {
    id: 134,
    title: 'Kỳ thi chọn ĐTQG Huế năm 2026',
    category: 11,
    slug: null,
    meta: {
      year: 2026,
      exam_date: '10/10/2026',
      contest_slug: 'dtqg_hue2026',
      contest_title: 'Kỳ thi chọn ĐTQG Huế năm 2026',
      total_problems: 4,
    },
  };

  assert.equal(matchesExamQuery(exam, normalizeVietnamese('hue 2026')), true);
  assert.equal(matchesExamQuery(exam, normalizeVietnamese('dtqg_hue')), true);
  assert.equal(matchesExamQuery(exam, normalizeVietnamese('10/10/2026')), true);
  assert.equal(matchesExamQuery(exam, normalizeVietnamese('ha noi')), false);
});

test('getExamMetaSummary safely extracts object meta and string meta', () => {
  const objExam = {
    id: 1,
    title: 'VOI 2026',
    meta: {
      year: 2026,
      exam_date: '26/12/2025',
      total_problems: 6,
      contest_slug: 'voi2026',
      solution_url: 'https://example.com/sol',
      category_detail: { name: 'HSG Quốc gia' },
    },
  };
  const summary = getExamMetaSummary(objExam);
  assert.equal(summary.year, 2026);
  assert.equal(summary.totalProblems, 6);
  assert.equal(summary.metaText, 'Năm 2026 · 26/12/2025 · 6 bài');
  assert.equal(summary.solutionUrl, 'https://example.com/sol');

  const strExam = { id: 2, title: 'Custom', slug: 'custom_1', meta: '2025 · 4 bài' };
  assert.equal(getExamMetaSummary(strExam).metaText, '2025 · 4 bài');
});

test('filterExams filters by category, search query, and solved/unsolved state', () => {
  const exams = [
    { id: 10, title: 'ĐTQG Bắc Ninh 2026', category: 11, meta: { total_problems: 2 } },
    { id: 20, title: 'HSG 12 Hà Nội 2026', category: 4, meta: { total_problems: 3 } },
  ];
  const cache = new Map([
    [10, [{ public_slug: 'bn_1' }, { public_slug: 'bn_2' }]],
    [20, [{ public_slug: 'hn_1' }, { public_slug: 'hn_2' }, { public_slug: 'hn_3' }]],
  ]);
  const solvedMap = {
    bn_1: { solvedAt: '2026-01-01T00:00:00Z', examIds: [10] },
    bn_2: { solvedAt: '2026-01-01T00:00:00Z', examIds: [10] },
  };

  assert.equal(getExamCompletion(exams[0], solvedMap, cache).done, 2);
  assert.equal(getExamCompletion(exams[0], solvedMap, cache).total, 2);
  assert.equal(filterExams(exams, { categoryId: 11, solvedMap, examProblemsCache: cache }).length, 1);
  assert.equal(
    filterExams(exams, { statusFilter: 'solved', solvedMap, examProblemsCache: cache }).map((e) => e.id).join(','),
    '10'
  );
  assert.equal(
    filterExams(exams, { statusFilter: 'unsolved', solvedMap, examProblemsCache: cache }).map((e) => e.id).join(','),
    '20'
  );
});

test('preprocessStatementMath converts DMOJ ~ and ~~ math while preserving code fences and inline code', () => {
  const input = [
    'Cho dãy ~a~ gồm ~N~ phần tử với `a~b` giữ nguyên.',
    '~~\\gcd(a, b) = 1~~',
    '```cpp',
    'int x = ~mask; // keep tilde in code',
    '```',
    'Ngoài code: ~1 \\le N \\le 10^5~.',
  ].join('\n');

  const output = preprocessStatementMath(input);
  assert.match(output, /Cho dãy \$a\$ gồm \$N\$ phần tử với `a~b` giữ nguyên\./);
  assert.match(output, /\$\$\\gcd\(a, b\) = 1\$\$/);
  assert.match(output, /int x = ~mask; \/\/ keep tilde in code/);
  assert.match(output, /Ngoài code: \$1 \\le N \\le 10\^5\$\./);
});

test('splitMarkdownWithTables parses pipe tables with alignments and ignores tables in code fences', () => {
  const md = [
    'Intro text',
    '',
    '| $u$ | $v$ | Value |',
    '|---|:---:|---:|',
    '| 1 | 2 | 10 |',
    '| 2 | 3 | 20 |',
    '',
    '```text',
    '| a | b |',
    '|---|---|',
    '| 1 | 2 |',
    '```',
  ].join('\n');

  const blocks = splitMarkdownWithTables(md);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'markdown');
  assert.equal(blocks[1].type, 'table');
  assert.deepEqual(blocks[1].headers, ['$u$', '$v$', 'Value']);
  assert.deepEqual(blocks[1].alignments, ['left', 'center', 'right']);
  assert.equal(blocks[1].rows.length, 2);
  assert.equal(blocks[2].type, 'markdown');
  assert.match(blocks[2].content, /\| a \| b \|/);
});

test('URL helpers resolve CPPro relative paths and reject unsafe schemes', () => {
  assert.equal(
    resolveSafeExternalUrl('/pdf/sample.pdf'),
    'https://oj.cppro.vn/pdf/sample.pdf'
  );
  assert.equal(resolveSafeExternalUrl('javascript:alert(1)'), null);
  assert.equal(resolveSafeExternalUrl(''), null);
  assert.equal(
    resolveProblemExternalUrl({ problem_url: '/problems/voi2015_b2', public_slug: 'voi2015_b2' }),
    'https://oj.cppro.vn/problems/voi2015_b2'
  );
});

test('localStorage helpers read/write algopath_cppro_solved_v1 safely across formats', () => {
  const backing = new Map();
  const mockStorage = {
    getItem: (k) => (backing.has(k) ? backing.get(k) : null),
    setItem: (k, v) => backing.set(k, v),
  };

  // Supports array format
  backing.set(CPPRO_SOLVED_STORAGE_KEY, JSON.stringify(['voi2026_b1', 'dtqg_hue2026_b1']));
  let loaded = loadSolvedMap(mockStorage);
  assert.ok(loaded.voi2026_b1);
  assert.ok(loaded.dtqg_hue2026_b1);

  // Toggle off and on
  loaded = toggleSolvedProblem(loaded, 'voi2026_b1', 136);
  assert.equal(loaded.voi2026_b1, undefined);
  loaded = toggleSolvedProblem(loaded, 'dtqg_bacninh2026_bai1', 150);
  assert.deepEqual(loaded.dtqg_bacninh2026_bai1.examIds, [150]);

  assert.equal(saveSolvedMap(loaded, mockStorage), true);
  const reloaded = loadSolvedMap(mockStorage);
  assert.deepEqual(reloaded.dtqg_bacninh2026_bai1.examIds, [150]);

  // Handles corrupt JSON gracefully
  backing.set(CPPRO_SOLVED_STORAGE_KEY, '{not-valid-json');
  assert.deepEqual(loadSolvedMap(mockStorage), {});
});

test('formatDifficulty and formatScore format clean labels', () => {
  assert.deepEqual(formatDifficulty('easy'), { label: 'Dễ', tone: 'emerald' });
  assert.deepEqual(formatDifficulty('hard'), { label: 'Khó', tone: 'rose' });
  assert.equal(formatScore('1600.00'), '1600');
  assert.equal(formatScore(70.5), '70.5');
  assert.equal(formatScore(null), null);
});
