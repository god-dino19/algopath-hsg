import localJudgePyRaw from '../../tools/local_judge.py?raw';
import {
  generateBatchTests,
  generateStressKit,
  type GeneratorConfig,
  type StrengthProfile,
  parseProblemHints,
} from './testGenerator';
import type { ZipEntryInput } from './zipBuilder';

export type SubtaskMode = 'sample' | 'brute' | 'checker' | 'perf_only';

export interface SubtaskConfigItem {
  id: string;
  name: string;
  points: number;
  boundN: number;
  testCount: number;
  profile: StrengthProfile;
  timeLimitMs: number;
  mode: SubtaskMode;
}

export interface MaterializedSubtaskTest {
  name: string;
  input: string;
  expected?: string;
}

export interface MaterializedSubtask {
  id: string;
  name: string;
  points: number;
  mode: SubtaskMode;
  time_limit_ms: number;
  tests: MaterializedSubtaskTest[];
}

export function buildAutoSubtasks(
  statementMd = '',
  samples: Array<{ input?: string; in?: string; output?: string; out?: string }> = [],
  baseConfig?: GeneratorConfig
): SubtaskConfigItem[] {
  const sampleCount = Array.isArray(samples) ? samples.length : 0;
  const firstSampleInput = sampleCount > 0 ? String(samples[0]?.input ?? samples[0]?.in ?? '') : '';
  const hints = statementMd || firstSampleInput ? parseProblemHints(statementMd, firstSampleInput) : null;

  const detectedN = hints?.bounds?.n || baseConfig?.n || 1000;
  const smallN = Math.min(20, Math.max(5, Math.floor(detectedN / 10) || 12));
  const midN = Math.min(1000, Math.max(50, Math.min(detectedN, 500)));
  const maxN = Math.max(midN, Math.min(200_000, detectedN));

  const list: SubtaskConfigItem[] = [];
  if (sampleCount > 0) {
    list.push({
      id: 'sub1',
      name: 'Subtask 1 (Test mẫu đề)',
      points: 20,
      boundN: smallN,
      testCount: sampleCount,
      profile: 'edge',
      timeLimitMs: 1000,
      mode: 'sample',
    });
  }

  list.push({
    id: sampleCount > 0 ? 'sub2' : 'sub1',
    name: `Subtask ${sampleCount > 0 ? 2 : 1} (Nhỏ / Đối chiếu Brute)`,
    points: sampleCount > 0 ? 30 : 50,
    boundN: smallN,
    testCount: 10,
    profile: 'adversarial',
    timeLimitMs: 1000,
    mode: 'brute',
  });

  list.push({
    id: sampleCount > 0 ? 'sub3' : 'sub2',
    name: `Subtask ${sampleCount > 0 ? 3 : 2} (Giới hạn lớn / Ép TLE)`,
    points: 50,
    boundN: maxN,
    testCount: 5,
    profile: 'max',
    timeLimitMs: 1000,
    mode: 'perf_only',
  });

  return list;
}

export function materializeSubtasks(
  subtasks: SubtaskConfigItem[],
  samples: Array<{ input?: string; in?: string; output?: string; out?: string }> = [],
  baseConfig: GeneratorConfig
): MaterializedSubtask[] {
  return subtasks.map((sub, sIdx) => {
    if (sub.mode === 'sample' && Array.isArray(samples) && samples.length > 0) {
      return {
        id: sub.id,
        name: sub.name,
        points: sub.points,
        mode: sub.mode,
        time_limit_ms: sub.timeLimitMs,
        tests: samples.map((s, idx) => ({
          name: `sample_${idx + 1}`,
          input: String(s.input ?? s.in ?? ''),
          expected: String(s.output ?? s.out ?? ''),
        })),
      };
    }

    const count = Math.max(1, Math.min(30, Number(sub.testCount) || 5));
    const subCfg: GeneratorConfig = {
      ...baseConfig,
      n: Math.max(1, Math.min(200_000, Number(sub.boundN) || baseConfig.n)),
      profile: sub.profile || baseConfig.profile,
      seed: (Number(baseConfig.seed) || 202605) + (sIdx + 1) * 1000,
    };
    const batch = generateBatchTests(subCfg, count);
    return {
      id: sub.id,
      name: sub.name,
      points: sub.points,
      mode: sub.mode,
      time_limit_ms: sub.timeLimitMs,
      tests: batch.map((item, tIdx) => ({
        name: `${sub.id}_t${String(tIdx + 1).padStart(2, '0')}`,
        input: item.text,
      })),
    };
  });
}

export function buildSubtaskZipEntries(params: {
  problemCode: string;
  compareMode: string;
  subtasks: MaterializedSubtask[];
  genConfig: GeneratorConfig;
  mainCpp: string;
  bruteCpp?: string;
  checkerCpp?: string;
}): ZipEntryInput[] {
  const {
    problemCode,
    compareMode,
    subtasks,
    genConfig,
    mainCpp,
    bruteCpp = '',
    checkerCpp = '',
  } = params;

  const cleanCode =
    String(problemCode || 'TASK')
      .replace(/[^A-Za-z0-9_]/g, '')
      .toUpperCase() || 'TASK';

  const entries: ZipEntryInput[] = [];
  const manifestSubtasks = subtasks.map((sub) => {
    const testRefs = sub.tests.map((tc, idx) => {
      const idxStr = String(idx + 1).padStart(2, '0');
      const inpRel = `tests/${sub.id}/test_${idxStr}.inp`;
      entries.push({ name: inpRel, content: tc.input });

      const ref: { name: string; input_file: string; expected_file?: string } = {
        name: tc.name,
        input_file: inpRel,
      };

      if (typeof tc.expected === 'string' && tc.expected !== '') {
        const outRel = `tests/${sub.id}/test_${idxStr}.out`;
        entries.push({ name: outRel, content: tc.expected });
        ref.expected_file = outRel;
      }
      return ref;
    });

    return {
      id: sub.id,
      name: sub.name,
      points: sub.points,
      mode: sub.mode,
      time_limit_ms: sub.time_limit_ms,
      tests: testRefs,
    };
  });

  const normalizedCompare =
    compareMode === 'ignore_ws' ? 'tokens' : compareMode || 'tokens';

  entries.push({
    name: 'subtasks.json',
    content: JSON.stringify(
      {
        problem: cleanCode,
        compare_mode: normalizedCompare,
        subtasks: manifestSubtasks,
      },
      null,
      2
    ),
  });

  const stressKit = generateStressKit(genConfig, cleanCode);
  entries.push({ name: 'gen.cpp', content: stressKit.genCpp });
  entries.push({
    name: 'main.cpp',
    content: mainCpp?.trim() ? mainCpp : '// Dat loi giai C++17 cua ban tai day\n',
  });

  if (bruteCpp?.trim()) {
    entries.push({ name: 'brute.cpp', content: bruteCpp });
  }
  if (checkerCpp?.trim()) {
    entries.push({ name: 'checker.cpp', content: checkerCpp });
  }

  entries.push({ name: 'run_judge.py', content: localJudgePyRaw });

  const judgeArgs = [
    '"run_judge.py"',
    '--dir "."',
    '--main "main.cpp"',
    bruteCpp?.trim() ? '--brute "brute.cpp"' : '',
    checkerCpp?.trim() ? '--checker "checker.cpp"' : '',
    `--compare "${normalizedCompare}"`,
  ]
    .filter(Boolean)
    .join(' ');

  entries.push({
    name: 'run.bat',
    content: [
      '@echo off',
      'chcp 65001 >nul',
      'cd /d "%~dp0"',
      `echo === AlgoPath HSG Local Judge (${cleanCode}) ===`,
      'python --version >nul 2>&1',
      'if %errorlevel%==0 (',
      `  python ${judgeArgs}`,
      '  goto :done',
      ')',
      'py -3 --version >nul 2>&1',
      'if %errorlevel%==0 (',
      `  py -3 ${judgeArgs}`,
      '  goto :done',
      ')',
      'echo [LOI] Khong tim thay Python 3. Hay cai Python 3 tai https://www.python.org/downloads/',
      ':done',
      'echo.',
      'pause',
      '',
    ].join('\r\n'),
  });

  return entries;
}
