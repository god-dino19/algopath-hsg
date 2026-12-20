export type MasteryState = 'unlearned' | 'review' | 'mastered';
export type LegacyLessonStatus = 'not_started' | 'in_progress' | 'completed';

export const MASTERY_STORAGE_KEY = 'algopath_mastery_v1';
export const CPPRO_MASTERY_STORAGE_KEY = 'algopath_cppro_mastery_v1';
export const CPPRO_NOTES_STORAGE_KEY = 'algopath_cppro_notes_v1';
export const CODE_DRAFTS_STORAGE_KEY = 'algopath_code_drafts_v1';

export interface CpproMasteryEntry {
  status: MasteryState;
  updatedAt: string;
  examIds: number[];
  title?: string;
  problemCode?: string;
}

export const MASTERY_OPTIONS: Array<{
  id: MasteryState;
  legacyId: LegacyLessonStatus;
  label: string;
  shortLabel: string;
}> = [
  { id: 'unlearned', legacyId: 'not_started', label: 'Chưa học', shortLabel: 'Chưa học' },
  { id: 'review', legacyId: 'in_progress', label: 'Chưa chắc chắn', shortLabel: 'Cần ôn' },
  { id: 'mastered', legacyId: 'completed', label: 'Hoàn thành', shortLabel: 'Hoàn thành' },
];

export function lessonStatusToMastery(status: string | undefined | null): MasteryState {
  if (status === 'completed' || status === 'mastered') return 'mastered';
  if (status === 'in_progress' || status === 'review') return 'review';
  return 'unlearned';
}

export function masteryToLessonStatus(mastery: MasteryState | string): LegacyLessonStatus {
  if (mastery === 'mastered' || mastery === 'completed') return 'completed';
  if (mastery === 'review' || mastery === 'in_progress') return 'in_progress';
  return 'not_started';
}

export function getMasteryLabel(state: MasteryState | LegacyLessonStatus | undefined): string {
  const m = lessonStatusToMastery(state);
  if (m === 'mastered') return 'Hoàn thành';
  if (m === 'review') return 'Chưa chắc chắn';
  return 'Chưa học';
}

/**
 * Safe localStorage migration for lesson 3-state mastery (`algopath_mastery_v1`),
 * reading legacy `algopath_progress_v1` without losing completed or in-progress records.
 */
export function loadMigratedLessonMastery(
  legacyProgressMap: Record<string, string> = {},
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): Record<string, MasteryState> {
  const merged: Record<string, MasteryState> = {};

  for (const [id, st] of Object.entries(legacyProgressMap || {})) {
    const mapped = lessonStatusToMastery(st);
    if (mapped !== 'unlearned') merged[id] = mapped;
  }

  if (!storage) return merged;
  try {
    const raw = storage.getItem(MASTERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [id, st] of Object.entries(parsed)) {
          const mapped = lessonStatusToMastery(String(st));
          merged[id] = mapped;
        }
      }
    }
  } catch {
    // Ignore corrupt storage
  }
  return merged;
}

export function saveLessonMasteryMap(
  progressMap: Record<string, string>,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    const out: Record<string, MasteryState> = {};
    for (const [id, st] of Object.entries(progressMap || {})) {
      out[id] = lessonStatusToMastery(st);
    }
    storage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(out));
    return true;
  } catch {
    return false;
  }
}

/**
 * Safe migration for CPPro 3-state mastery (`algopath_cppro_mastery_v1`),
 * automatically importing existing `algopath_cppro_solved_v1` entries as `mastered`.
 */
export function loadCpproMasteryMap(
  legacySolvedMap: Record<string, { solvedAt?: string; examIds?: number[] }> = {},
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): Record<string, CpproMasteryEntry> {
  const merged: Record<string, CpproMasteryEntry> = {};

  for (const [slug, entry] of Object.entries(legacySolvedMap || {})) {
    if (!slug) continue;
    merged[slug] = {
      status: 'mastered',
      updatedAt: typeof entry?.solvedAt === 'string' ? entry.solvedAt : '',
      examIds: Array.isArray(entry?.examIds) ? entry.examIds : [],
    };
  }

  if (!storage) return merged;
  try {
    const raw = storage.getItem(CPPRO_MASTERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [slug, val] of Object.entries(parsed)) {
          if (!slug || !val || typeof val !== 'object') continue;
          const v = val as Record<string, unknown>;
          const status = lessonStatusToMastery(String(v.status || ''));
          if (status === 'unlearned') {
            delete merged[slug];
          } else {
            merged[slug] = {
              status,
              updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : '',
              examIds: Array.isArray(v.examIds)
                ? v.examIds.filter((id): id is number => typeof id === 'number')
                : [],
              title: typeof v.title === 'string' ? v.title : undefined,
              problemCode: typeof v.problemCode === 'string' ? v.problemCode : undefined,
            };
          }
        }
      }
    }
  } catch {
    // Ignore storage error
  }
  return merged;
}

export function saveCpproMasteryMap(
  map: Record<string, CpproMasteryEntry>,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CPPRO_MASTERY_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

export function masteryMapToLegacySolvedMap(
  masteryMap: Record<string, CpproMasteryEntry>
): Record<string, { solvedAt: string; examIds: number[] }> {
  const out: Record<string, { solvedAt: string; examIds: number[] }> = {};
  for (const [slug, entry] of Object.entries(masteryMap || {})) {
    if (entry?.status === 'mastered') {
      out[slug] = {
        solvedAt: entry.updatedAt || '',
        examIds: Array.isArray(entry.examIds) ? entry.examIds : [],
      };
    }
  }
  return out;
}

export function loadCpproNotesMap(
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): Record<string, string> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(CPPRO_NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCpproNotesMap(
  notes: Record<string, string>,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CPPRO_NOTES_STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

const MAX_DRAFTS_SAVED = 60;
const MAX_SINGLE_DRAFT_CHARS = 40_000;

export function loadCodeDraft(
  key: string,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): string | null {
  if (!storage || !key) return null;
  try {
    const raw = storage.getItem(CODE_DRAFTS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const entry = parsed?.[key];
    return typeof entry?.code === 'string' ? entry.code : null;
  } catch {
    return null;
  }
}

export function saveCodeDraft(
  key: string,
  code: string,
  storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null
): boolean {
  if (!storage || !key) return false;
  try {
    const raw = storage.getItem(CODE_DRAFTS_STORAGE_KEY);
    const parsed: Record<string, { code: string; updatedAt: number }> =
      raw && typeof JSON.parse(raw) === 'object' ? JSON.parse(raw) : {};
    parsed[key] = {
      code: String(code || '').slice(0, MAX_SINGLE_DRAFT_CHARS),
      updatedAt: Date.now(),
    };
    const keys = Object.keys(parsed);
    if (keys.length > MAX_DRAFTS_SAVED) {
      keys
        .sort((a, b) => (parsed[a]?.updatedAt || 0) - (parsed[b]?.updatedAt || 0))
        .slice(0, keys.length - MAX_DRAFTS_SAVED)
        .forEach((oldKey) => {
          delete parsed[oldKey];
        });
    }
    storage.setItem(CODE_DRAFTS_STORAGE_KEY, JSON.stringify(parsed));
    return true;
  } catch {
    return false;
  }
}
