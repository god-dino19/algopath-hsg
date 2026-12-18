import { normalizeVietnamese } from './cppro.js';

/**
 * Distinct competition visual identities mapped to CPPro category IDs.
 * Designed for high-contrast legibility in both Light and Dark modes.
 */
const COMPETITION_IDENTITIES = {
  1: {
    id: 1,
    code: 'VOI',
    shortName: 'HSG Quốc gia',
    icon: 'Trophy',
    accent: '#D97706',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700 dark:text-amber-400',
    softBgClass: 'bg-amber-500/10 dark:bg-amber-400/15',
    borderClass: 'border-amber-500/30 dark:border-amber-400/30',
  },
  11: {
    id: 11,
    code: 'ĐTQG',
    shortName: 'Chọn ĐTQG',
    icon: 'Award',
    accent: '#4F46E5',
    dotClass: 'bg-indigo-600 dark:bg-indigo-400',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    softBgClass: 'bg-indigo-500/10 dark:bg-indigo-400/15',
    borderClass: 'border-indigo-500/30 dark:border-indigo-400/30',
  },
  5: {
    id: 5,
    code: 'TS10',
    shortName: 'Tuyển sinh 10',
    icon: 'GraduationCap',
    accent: '#059669',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    softBgClass: 'bg-emerald-500/10 dark:bg-emerald-400/15',
    borderClass: 'border-emerald-500/30 dark:border-emerald-400/30',
  },
  4: {
    id: 4,
    code: 'THPT',
    shortName: 'HSG THPT',
    icon: 'School',
    accent: '#7C3AED',
    dotClass: 'bg-violet-600 dark:bg-violet-400',
    textClass: 'text-violet-700 dark:text-violet-300',
    softBgClass: 'bg-violet-500/10 dark:bg-violet-400/15',
    borderClass: 'border-violet-500/30 dark:border-violet-400/30',
  },
  3: {
    id: 3,
    code: 'THCS',
    shortName: 'HSG THCS',
    icon: 'MapPin',
    accent: '#2563EB',
    dotClass: 'bg-blue-600 dark:bg-blue-400',
    textClass: 'text-blue-700 dark:text-blue-400',
    softBgClass: 'bg-blue-500/10 dark:bg-blue-400/15',
    borderClass: 'border-blue-500/30 dark:border-blue-400/30',
  },
  10: {
    id: 10,
    code: 'THT',
    shortName: 'Tin học trẻ',
    icon: 'Zap',
    accent: '#0891B2',
    dotClass: 'bg-cyan-600 dark:bg-cyan-400',
    textClass: 'text-cyan-700 dark:text-cyan-400',
    softBgClass: 'bg-cyan-500/10 dark:bg-cyan-400/15',
    borderClass: 'border-cyan-500/30 dark:border-cyan-400/30',
  },
  9: {
    id: 9,
    code: 'KHÁC',
    shortName: 'Khác',
    icon: 'FileText',
    accent: '#52525B',
    dotClass: 'bg-zinc-500',
    textClass: 'text-zinc-700 dark:text-zinc-300',
    softBgClass: 'bg-zinc-500/10 dark:bg-zinc-400/15',
    borderClass: 'border-zinc-400/30 dark:border-zinc-500/30',
  },
};

export const COMPETITION_SPOTLIGHT_LIST = [
  { id: 1, name: 'HSG Quốc gia', subtitle: 'VOI chính thức các năm', count: 40 },
  { id: 11, name: 'Chọn đội tuyển HSGQG', subtitle: 'Đề chọn ĐTQG các tỉnh', count: 107 },
  { id: 5, name: 'Tuyển sinh 10 Chuyên', subtitle: 'Đề thi vào 10 chuyên Tin', count: 59 },
  { id: 4, name: 'HSG THPT', subtitle: 'Học sinh giỏi cấp THPT', count: 33 },
  { id: 3, name: 'HSG THCS', subtitle: 'Học sinh giỏi THCS cấp Tỉnh', count: 30 },
  { id: 10, name: 'Tin học trẻ', subtitle: 'Kỳ thi Tin học trẻ', count: 4 },
];

export const WORKSPACE_NAV_META = [
  { id: 'overview', label: 'Tổng quan', group: 'main' },
  { id: 'roadmap', label: 'Lộ trình 52 bài', group: 'main' },
  { id: 'practice', label: 'Bài tập theo tuần', group: 'main' },
  { id: 'exams', label: 'Kho đề thi', group: 'main' },
  { id: 'tht', label: 'Tin học trẻ', group: 'main' },
  { id: 'archetypes', label: 'Từ khóa & Dạng bài', group: 'main' },
  { id: 'handbook', label: 'Cẩm nang C++17', group: 'tools' },
  { id: 'lab', label: 'Phòng Lab', group: 'tools' },
  { id: 'mistakes', label: 'Sổ tay lỗi sai', group: 'tools' },
  { id: 'settings', label: 'Cài đặt', group: 'system' },
];

/**
 * Retrieve competition visual identity tokens for a category ID.
 * @param {number | string | null | undefined} categoryId
 */
export function getCompetitionIdentity(categoryId) {
  const numId = Number(categoryId);
  return COMPETITION_IDENTITIES[numId] || COMPETITION_IDENTITIES[9];
}

/**
 * Convert heading text into a stable DOM anchor slug.
 * @param {string} text
 * @returns {string}
 */
export function slugifyHeading(text) {
  const clean = normalizeVietnamese(
    String(text || '')
      .replace(/[`*_~$]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  )
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || 'section';
}

/**
 * Extract Markdown headings (#, ##, ###) outside fenced code blocks
 * with deterministic unique IDs for Table of Contents navigation.
 * @param {string} markdown
 * @returns {Array<{ id: string, level: number, text: string }>}
 */
export function extractMarkdownHeadings(markdown) {
  if (!markdown || typeof markdown !== 'string') return [];

  const lines = markdown.split('\n');
  const headings = [];
  const seenCounts = new Map();
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (
        marker[0] === fenceChar &&
        marker.length >= fenceLen &&
        /^\s*(`{3,}|~{3,})\s*$/.test(line)
      ) {
        inFence = false;
        fenceChar = '';
        fenceLen = 0;
      }
      continue;
    }

    if (inFence) continue;

    const match = line.match(/^\s*(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const level = match[1].length;
    const rawText = match[2]
      .replace(/[`*_]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();

    if (!rawText) continue;

    const baseId = slugifyHeading(rawText);
    const count = seenCounts.get(baseId) || 0;
    seenCounts.set(baseId, count + 1);
    const id = count === 0 ? `stmt-${baseId}` : `stmt-${baseId}-${count + 1}`;

    headings.push({ id, level, text: rawText });
  }

  return headings;
}

/**
 * Format a YYYY-MM-DD key from a local Date object.
 * @param {Date} date
 * @returns {string}
 */
export function toLocalDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Build a 16-week daily practice heatmap merging real lesson progress dates
 * and CPPro problem solve timestamps (`solvedAt`).
 *
 * @param {{
 *   dailyCounts?: Record<string, number>,
 *   activityDates?: string[],
 *   solvedMap?: Record<string, { solvedAt?: string }>,
 *   weeks?: number,
 *   endDate?: Date
 * }} params
 */
export function buildPracticeHeatmap({
  dailyCounts = {},
  activityDates = [],
  solvedMap = {},
  practiceSolvedMap = {},
  passedQuizzes = {},
  weeks = 16,
  endDate = new Date(),
} = {}) {
  const merged = new Map();

  // 1. Add lesson daily counts
  for (const [dateKey, count] of Object.entries(dailyCounts || {})) {
    if (typeof count === 'number' && count > 0) {
      merged.set(dateKey, (merged.get(dateKey) || 0) + count);
    }
  }

  // 2. Backfill legacy activityDates without explicit counts
  for (const dateKey of activityDates || []) {
    if (typeof dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) && !merged.has(dateKey)) {
      merged.set(dateKey, 1);
    }
  }

  // 3. Merge CPPro, Weekly Practice & Passed Quiz timestamps
  for (const sourceMap of [solvedMap, practiceSolvedMap, passedQuizzes]) {
    for (const entry of Object.values(sourceMap || {})) {
      const ts = entry?.solvedAt || entry?.updatedAt || entry?.passedAt || entry?.completedAt;
      if (typeof ts === 'string' && ts.length >= 10) {
        const parsed = new Date(ts);
        const key = Number.isNaN(parsed.getTime()) ? ts.slice(0, 10) : toLocalDateKey(parsed);
        merged.set(key, (merged.get(key) || 0) + 1);
      }
    }
  }

  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  // Align grid end to Saturday (day 6) so every week column has 7 rows (Sun..Sat)
  const totalDays = weeks * 7;
  const start = new Date(end);
  start.setDate(end.getDate() - (totalDays - 1));

  const gridWeeks = [];
  let totalActivities = 0;
  let activeDays = 0;

  const cursor = new Date(start);
  for (let w = 0; w < weeks; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const key = toLocalDateKey(cursor);
      const count = merged.get(key) || 0;
      if (count > 0) {
        totalActivities += count;
        activeDays += 1;
      }
      const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
      const label = `${String(cursor.getDate()).padStart(2, '0')}/${String(
        cursor.getMonth() + 1
      ).padStart(2, '0')}/${cursor.getFullYear()}`;
      days.push({
        dateKey: key,
        label,
        count,
        level,
        isToday: key === toLocalDateKey(end),
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    gridWeeks.push({
      weekIndex: w,
      monthLabel:
        w === 0 || days[0].dateKey.slice(5, 7) !== gridWeeks[w - 1]?.days[0].dateKey.slice(5, 7)
          ? `T${Number(days[0].dateKey.slice(5, 7))}`
          : '',
      days,
    });
  }

  return {
    weeks: gridWeeks,
    totalActivities,
    activeDays,
  };
}
