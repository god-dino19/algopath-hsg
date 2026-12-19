import test from 'node:test';
import assert from 'node:assert/strict';
import { compareOutputs } from './diffChecker.ts';
import {
  createDefaultGeneratorConfig,
  generateStressKit,
  parseProblemHints,
} from './testGenerator.ts';
import { buildAutoSubtasks, buildTaskSpec } from './subtaskBuilder.ts';
import {
  COACH_HISTORY_STORAGE_KEY,
  diagnoseFromQuickVerdict,
  diagnoseFromReport,
  getWeakSpotSummary,
  loadCoachHistory,
  recordCoachOutcome,
  translateGppError,
} from './judgeCoach.ts';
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

test('parseProblemHints detects constraints and structure hints from Vietnamese statement', () => {
  const hints = parseProblemHints(
    'Cho cây gồm $N$ đỉnh ($1 \\le N \\le 2 \\cdot 10^5$) và $Q$ truy vấn đoạn $[l, r]$. Trọng số âm $-10^9 \\le a_i \\le 10^9$.'
  );
  assert.equal(hints.preset, 'tree');
  assert.equal(hints.bounds.n, 200000);
  assert.ok((hints.bounds.minVal ?? 0) < 0);
});

test('generateStressKit & buildTaskSpec create compact metadata with gen.cpp & ioMode', () => {
  const base = createDefaultGeneratorConfig();
  const kit = generateStressKit({ ...base, preset: 'graph', n: 100000 }, 'VOI2026_B1');
  assert.match(kit.genCpp, /mt19937_64/);
  assert.match(kit.genCpp, /boundN/);
  assert.match(kit.bruteCpp, /VOI2026_B1/);

  const subs = buildAutoSubtasks('Cho $N \\le 10^5$.', [{ input: '3\n1 2 3\n', output: '6\n' }], base);
  const spec = buildTaskSpec({
    problemId: 'VOI2026_B1',
    subtasks: subs,
    samples: [{ input: '3\n1 2 3\n', output: '6\n' }],
    genConfig: base,
    comparator: 'ignore_ws',
    ioMode: { mode: 'file', fileName: 'VOI2026' },
  });
  assert.equal(spec.problemId, 'VOI2026_B1');
  assert.equal(spec.comparator, 'tokens');
  assert.equal(spec.ioMode.mode, 'file');
  assert.equal(spec.ioMode.fileName, 'VOI2026');
  assert.ok(JSON.stringify(spec).length < 5000);
});

test('judgeCoach diagnoses Mode 1 reports, Mode 2 quick verdicts, CE translation, and Weak-Spot history', () => {
  assert.match(translateGppError("main.cpp:5:5: error: 'cnt' was not declared in this scope"), /cnt/);

  const tleDiag = diagnoseFromReport(
    {
      ok: true,
      verdict: 'TLE',
      verified_score: 50,
      perf_only_score: 0,
      total_points: 100,
      subtasks: [
        { id: 'sub1', name: 'Sub 1', points: 50, boundN: 100, verdict: 'AC', max_runtime_ms: 12, passed_tests: 5, total_tests: 5 },
        { id: 'sub2', name: 'Sub 2', points: 50, boundN: 100000, verdict: 'TLE', max_runtime_ms: 1005, passed_tests: 0, total_tests: 5 },
      ],
    },
    { problemId: 'TEST1', archetypeId: 'prefix_diff' }
  );
  assert.ok(tleDiag);
  assert.ok(tleDiag.signals.includes('complexity_tle'));
  assert.equal(tleDiag.recommendedLessons[0]?.id, '2-2');

  const quickWa = diagnoseFromQuickVerdict('WA_SMALL', { problemId: 'TEST2' });
  assert.ok(quickWa.signals.includes('overflow_or_edge_wa'));

  const storage = createMockStorage();
  recordCoachOutcome({ problemId: 'P1', score: 50, verdict: 'TLE', weakSignals: ['complexity_tle'], source: 'local' }, storage);
  recordCoachOutcome({ problemId: 'P2', score: 0, verdict: 'TLE', weakSignals: ['complexity_tle'], source: 'quick' }, storage);
  const hist = loadCoachHistory(storage);
  assert.ok(storage.getItem(COACH_HISTORY_STORAGE_KEY));
  const summary = getWeakSpotSummary(hist);
  assert.equal(summary[0]?.signal, 'complexity_tle');
  assert.equal(summary[0]?.count, 2);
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
