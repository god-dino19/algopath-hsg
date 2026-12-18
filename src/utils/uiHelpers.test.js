import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPracticeHeatmap,
  extractMarkdownHeadings,
  getCompetitionIdentity,
  slugifyHeading,
} from './uiHelpers.js';

test('getCompetitionIdentity maps known categories and falls back cleanly', () => {
  assert.equal(getCompetitionIdentity(1).code, 'VOI');
  assert.equal(getCompetitionIdentity(11).code, 'ĐTQG');
  assert.equal(getCompetitionIdentity(5).code, 'TS10');
  assert.equal(getCompetitionIdentity(999).code, 'KHÁC');
});

test('extractMarkdownHeadings extracts headings outside code fences and deduplicates IDs', () => {
  const md = [
    '## Mô tả',
    'Some text',
    '```python',
    '# Not a heading inside code',
    '```',
    '## Input',
    '### Sample Input',
    '### Sample Input',
    '## Subtask',
  ].join('\n');

  const headings = extractMarkdownHeadings(md);
  assert.equal(headings.length, 5);
  assert.deepEqual(
    headings.map((h) => ({ id: h.id, level: h.level, text: h.text })),
    [
      { id: 'stmt-mo-ta', level: 2, text: 'Mô tả' },
      { id: 'stmt-input', level: 2, text: 'Input' },
      { id: 'stmt-sample-input', level: 3, text: 'Sample Input' },
      { id: 'stmt-sample-input-2', level: 3, text: 'Sample Input' },
      { id: 'stmt-subtask', level: 2, text: 'Subtask' },
    ]
  );
  assert.equal(slugifyHeading('Độ phức tạp $O(N)$'), 'do-phuc-tap-on');
});

test('buildPracticeHeatmap merges lesson counts, legacy activityDates, and CPPro solvedAt timestamps', () => {
  const endDate = new Date(2026, 11, 18); // 2026-12-18
  const heatmap = buildPracticeHeatmap({
    dailyCounts: { '2026-12-18': 2 },
    activityDates: ['2026-12-17'],
    solvedMap: {
      dtqg_bacninh2026_bai1: { solvedAt: '2026-12-18T10:00:00Z' },
      dtqg_bacninh2026_bai2: { solvedAt: '2026-12-15T10:00:00Z' },
    },
    weeks: 16,
    endDate,
  });

  assert.equal(heatmap.weeks.length, 16);
  const allDays = heatmap.weeks.flatMap((w) => w.days);
  assert.equal(allDays.length, 112);

  const today = allDays.find((d) => d.dateKey === '2026-12-18');
  assert.equal(today.count, 3);
  assert.equal(today.level, 2);
  assert.equal(today.isToday, true);

  const yesterday = allDays.find((d) => d.dateKey === '2026-12-17');
  assert.equal(yesterday.count, 1);

  assert.equal(heatmap.totalActivities, 5);
  assert.equal(heatmap.activeDays, 3);
});

test('buildPracticeHeatmap also merges practiceSolvedMap timestamps from Weekly Practice Hub', () => {
  const endDate = new Date(2026, 11, 18);
  const heatmap = buildPracticeHeatmap({
    practiceSolvedMap: {
      'tin-chap-1-1': { solvedAt: '2026-12-18T08:00:00Z' },
      'ext-cses-1646': { solvedAt: '2026-12-16T08:00:00Z' },
    },
    weeks: 16,
    endDate,
  });

  const allDays = heatmap.weeks.flatMap((w) => w.days);
  assert.equal(allDays.find((d) => d.dateKey === '2026-12-18').count, 1);
  assert.equal(allDays.find((d) => d.dateKey === '2026-12-16').count, 1);
  assert.equal(heatmap.totalActivities, 2);
  assert.equal(heatmap.activeDays, 2);
});

