import test from 'node:test';
import assert from 'node:assert/strict';
import { compareOutputs } from './diffChecker.ts';
import { buildZipBytes } from './zipBuilder.ts';
import {
  createDefaultGeneratorConfig,
  generateBatchTests,
  generateSingleTest,
  generateStressKit,
  MAX_PREVIEW_BYTES,
  parseProblemHints,
} from './testGenerator.ts';
import {
  buildCppStarterTemplate,
  CPPRO_MASTERY_STORAGE_KEY,
  loadCpproMasteryMap,
  loadMigratedLessonMastery,
  MASTERY_STORAGE_KEY,
  saveCpproMasteryMap,
  saveLessonMasteryMap,
} from './mastery.ts';
import { CPPRO_TOTAL_PROBLEMS, preprocessStatementMath } from './cppro.js';

function createMockStorage() {
  const map = new Map<string, string>();
  return {
    getItem(k: string) {
      return map.has(k) ? (map.get(k) as string) : null;
    },
    setItem(k: string, v: string) {
      map.set(k, v);
    },
    removeItem(k: string) {
      map.delete(k);
    },
    clear() {
      map.clear();
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    get length() {
      return map.size;
    },
  } as Storage;
}

test('CPPRO_TOTAL_PROBLEMS accurately reflects 990 available JSONs', () => {
  assert.equal(CPPRO_TOTAL_PROBLEMS, 990);
});

test('preprocessStatementMath handles \\(...\\), \\[...\\], \\r\\n, and DMOJ ~ without corrupting code fences', () => {
  const raw = [
    'Đề bài\r\nCho \\(1 \\le N \\le 10^5\\) và ~M~.',
    '\\[ \\sum_{i=1}^N a_i \\]',
    '```cpp',
    'int x = ~mask; // \\(keep\\)',
    '```',
  ].join('\r\n');

  const out = preprocessStatementMath(raw);
  assert.ok(!out.includes('\r'));
  assert.match(out, /\$1 \\le N \\le 10\^5\$/);
  assert.match(out, /\$M\$/);
  assert.match(out, /\$\$\s*\\sum_\{i=1\}\^N a_i\s*\$\$/);
  assert.match(out, /int x = ~mask; \/\/ \\\(keep\\\)/);
});

test('compareOutputs supports ignore_ws, exact, float_1e6, and float_1e9 modes', () => {
  assert.equal(compareOutputs('1 2\n3\n', '1 2  \r\n3\n\n', 'ignore_ws').verdict, 'AC');
  assert.equal(compareOutputs('1 2\n', '1  2\n', 'exact').verdict, 'WA');
  assert.equal(compareOutputs('1 2\n', '1 2\n', 'exact').verdict, 'AC');
  assert.equal(compareOutputs('3.1415926', '3.1415921', 'float_1e6').verdict, 'AC');
  assert.equal(compareOutputs('3.1415926', '3.1415', 'float_1e6').verdict, 'WA');
  assert.equal(compareOutputs('1.0000000004', '1.0000000000', 'float_1e9').verdict, 'AC');
  assert.equal(compareOutputs('1.000001', '1.000000', 'float_1e9').verdict, 'WA');

  const wa = compareOutputs('10\n20\n', '10\n25\n', 'ignore_ws');
  assert.equal(wa.verdict, 'WA');
  assert.equal(wa.firstDiff?.line, 2);
});

test('generateSingleTest is deterministic by seed and enforces >500 KB freeze guard on max profile', () => {
  const base = createDefaultGeneratorConfig();
  const a = generateSingleTest({ ...base, preset: 'array', profile: 'adversarial', seed: 12345, n: 20 });
  const b = generateSingleTest({ ...base, preset: 'array', profile: 'adversarial', seed: 12345, n: 20 });
  assert.equal(a.text, b.text);
  assert.equal(a.truncated, false);

  const huge = generateSingleTest({
    ...base,
    preset: 'array',
    profile: 'max',
    seed: 7,
    n: 120000,
    minVal: -1000000000,
    maxVal: 1000000000,
  });
  assert.ok(huge.byteSize > MAX_PREVIEW_BYTES);
  assert.equal(huge.truncated, true);
  assert.ok(huge.previewText.length < huge.text.length);
});

test('generateSingleTest covers all 8 presets including graph, tree, and Custom DSL', () => {
  const base = createDefaultGeneratorConfig();
  const presets = ['array', 'permutation', 'queries', 'matrix', 'string', 'graph', 'tree', 'dsl'] as const;
  for (const preset of presets) {
    const res = generateSingleTest({
      ...base,
      preset,
      profile: 'edge',
      seed: 99,
      n: 6,
      m: 7,
      q: 4,
      rows: 4,
      cols: 4,
      dslScript: 'int N 5 5\narray N 1 10\nperm N\nstr 6 abc\n',
    });
    assert.ok(res.text.trim().length > 0, `Preset ${preset} produced empty output`);
  }
});

test('parseProblemHints detects constraints and structure hints from Vietnamese statement', () => {
  const hints = parseProblemHints(
    'Cho cây gồm $N$ đỉnh ($1 \\le N \\le 2 \\cdot 10^5$) và $Q$ truy vấn đoạn $[l, r]$. Trọng số âm $-10^9 \\le a_i \\le 10^9$.'
  );
  assert.equal(hints.preset, 'tree');
  assert.equal(hints.bounds.n, 200000);
  assert.ok((hints.bounds.minVal ?? 0) < 0);
});

test('generateBatchTests & buildZipBytes produce a valid uncompressed ZIP archive (PK header)', () => {
  const base = createDefaultGeneratorConfig();
  const files = generateBatchTests({ ...base, preset: 'permutation', profile: 'brute', seed: 10, n: 8 }, 3);
  assert.equal(files.length, 3);
  const buf = buildZipBytes(
    files.map((f, idx) => ({ name: `test_${idx + 1}.inp`, content: f.text }))
  );
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);
  assert.equal(buf[2], 0x03);
  assert.equal(buf[3], 0x04);
});

test('generateStressKit builds C++17 gen/brute and bash/powershell scripts with problem code', () => {
  const base = createDefaultGeneratorConfig();
  const kit = generateStressKit({ ...base, preset: 'graph', n: 10, m: 15, minVal: 1, maxVal: 50 }, 'VOI2026_B1');
  assert.match(kit.genCpp, /mt19937_64/);
  assert.match(kit.bruteCpp, /VOI2026_B1/);
  assert.match(kit.stressSh, /g\+\+ -std=c\+\+17 -O2/);
  assert.match(kit.stressPs1, /g\+\+ -std=c\+\+17 -O2/);
});

test('3-state mastery localStorage migration preserves legacy lesson & CPPro data safely', () => {
  const storage = createMockStorage();
  const migratedLessons = loadMigratedLessonMastery(
    { '0-1': 'completed', '1-2': 'in_progress', '2-1': 'not_started' },
    storage
  );
  assert.equal(migratedLessons['0-1'], 'mastered');
  assert.equal(migratedLessons['1-2'], 'review');
  assert.equal(migratedLessons['2-1'], undefined);

  saveLessonMasteryMap({ '0-1': 'in_progress' }, storage);
  assert.equal(JSON.parse(storage.getItem(MASTERY_STORAGE_KEY) || '{}')['0-1'], 'review');

  const migratedCppro = loadCpproMasteryMap(
    { voi2026_b1: { solvedAt: '2026-01-01T00:00:00Z', examIds: [1] } },
    storage
  );
  assert.equal(migratedCppro.voi2026_b1?.status, 'mastered');

  saveCpproMasteryMap(
    { voi2026_b1: { status: 'review', updatedAt: '2026-01-02T00:00:00Z', examIds: [1] } },
    storage
  );
  assert.equal(
    JSON.parse(storage.getItem(CPPRO_MASTERY_STORAGE_KEY) || '{}').voi2026_b1.status,
    'review'
  );

  const tplWithFile = buildCppStarterTemplate('TASK1', true);
  assert.match(tplWithFile, /freopen\("TASK1\.INP"/);
  const tplStdio = buildCppStarterTemplate('TASK1', false);
  assert.ok(!tplStdio.includes('freopen("TASK1.INP"'));
});
