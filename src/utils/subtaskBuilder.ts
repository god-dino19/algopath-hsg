import {
  generateStressKit,
  parseProblemHints,
  type GeneratorConfig,
  type StrengthProfile,
} from './testGenerator.ts';

export type SubtaskMode = 'sample' | 'brute' | 'checker' | 'perf_only';

export type IoModeKind = 'stdio' | 'file';

export interface IoModeSpec {
  mode: IoModeKind;
  fileName?: string;
}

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

export interface SampleTestItem {
  name: string;
  input: string;
  expected: string;
}

/**
 * Lightweight problem task metadata sent to Local Companion Bridge (127.0.0.1:8787)
 * or exported as tiny `task.json` (< 5 KB). All heavy test generation & disk caching
 * happens locally in Python + C++17 `gen.cpp`.
 */
export interface TaskSpec {
  problemId: string;
  comparator: string;
  ioMode: IoModeSpec;
  seed: number;
  subtasks: SubtaskConfigItem[];
  samples: SampleTestItem[];
  genCpp: string;
  bruteCpp?: string;
  checkerCpp?: string;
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

export function buildTaskSpec(params: {
  problemId: string;
  subtasks: SubtaskConfigItem[];
  samples?: Array<{ input?: string; in?: string; output?: string; out?: string }>;
  genConfig: GeneratorConfig;
  customGenCpp?: string;
  bruteCpp?: string;
  checkerCpp?: string;
  comparator?: string;
  ioMode?: IoModeSpec;
}): TaskSpec {
  const cleanId =
    String(params.problemId || 'TASK')
      .replace(/[^A-Za-z0-9_-]/g, '')
      .toUpperCase() || 'TASK';

  const normalizedComparator =
    params.comparator === 'ignore_ws' ? 'tokens' : params.comparator || 'tokens';

  const sampleItems: SampleTestItem[] = (params.samples || []).map((s, idx) => ({
    name: `sample_${idx + 1}`,
    input: String(s.input ?? s.in ?? ''),
    expected: String(s.output ?? s.out ?? ''),
  }));

  const genCpp =
    params.customGenCpp?.trim() || generateStressKit(params.genConfig, cleanId).genCpp;

  const ioMode: IoModeSpec =
    params.ioMode?.mode === 'file'
      ? {
          mode: 'file',
          fileName: (params.ioMode.fileName || cleanId).replace(/[^A-Za-z0-9_]/g, '') || cleanId,
        }
      : { mode: 'stdio' };

  return {
    problemId: cleanId,
    comparator: normalizedComparator,
    ioMode,
    seed: Number(params.genConfig.seed) || 202605,
    subtasks: params.subtasks,
    samples: sampleItems,
    genCpp,
    ...(params.bruteCpp?.trim() ? { bruteCpp: params.bruteCpp } : {}),
    ...(params.checkerCpp?.trim() ? { checkerCpp: params.checkerCpp } : {}),
  };
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadTaskJson(spec: TaskSpec): void {
  downloadTextFile(`${spec.problemId.toLowerCase()}_task.json`, JSON.stringify(spec, null, 2));
}
