import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  parseHandbookMarkdown,
  parseLessonsDocs,
  parseTinPractice,
} from './contentParsers.js';
import { preprocessStatementMath, CPPRO_TOTAL_PROBLEMS } from './cppro.js';
import { tokenizeCode } from './cppHighlight.js';

const ROOT = process.cwd();

test('parseLessonsDocs parses all 52 lessons with complete theory, mermaid, quiz, and practice links', () => {
  const md = fs.readFileSync(path.join(ROOT, 'LESSONS_DOCS.md'), 'utf8');
  const lessons = parseLessonsDocs(md);

  assert.equal(lessons.length, 52);
  assert.equal(lessons[0].id, '0-1');
  assert.equal(lessons[lessons.length - 1].id, '4-12');

  for (const lesson of lessons) {
    assert.ok(lesson.theory.length > 50, `Missing theory in ${lesson.id}`);
    assert.ok(lesson.mermaidCode.length > 10, `Missing mermaidCode in ${lesson.id}`);
    assert.ok(lesson.themisQuiz.length >= 2, `Missing quiz in ${lesson.id}`);
    assert.ok(lesson.practiceLinks.length >= 1, `Missing practiceLinks in ${lesson.id}`);
  }

  const prefixLesson = lessons.find((l) => l.id === '2-2');
  assert.equal(prefixLesson.visualizerType, 'PrefixSumVisualizer');
  assert.ok(prefixLesson.comparison);
  assert.ok(prefixLesson.codeExample.traceTable.length >= 3);
});

test('parseHandbookMarkdown parses personal template, 8 reflex rows, 40 templates across 4 tiers, stress testing, and checklist', () => {
  const md = fs.readFileSync(path.join(ROOT, 'CAM_NANG_HSG_CPP17.md'), 'utf8');
  const handbook = parseHandbookMarkdown(md);

  assert.ok(handbook.personalTemplate.includes('freopen(TASK'));
  assert.equal(handbook.reflexTable.length, 8);
  assert.equal(handbook.templates.length, 40);

  const counts = handbook.templates.reduce((acc, t) => {
    acc[t.tierId] = (acc[t.tierId] || 0) + 1;
    return acc;
  }, {});
  assert.deepEqual(counts, { truong: 10, cum: 11, tinh: 12, voi: 7 });

  assert.ok(handbook.stressTesting.genCpp.includes('mt19937_64'));
  assert.ok(handbook.stressTesting.checkerCpp.includes('fc /w'));
  assert.equal(handbook.themisPitfallGroups.length, 4);
  assert.equal(handbook.last15Checklist.length, 8);
});

test('parseTinPractice normalizes 7 chapters (I..VII), fixes typos, and parses all 349 problems', () => {
  const md = fs.readFileSync(path.join(ROOT, 'Tin.md'), 'utf8');
  const parsed = parseTinPractice(md);

  assert.equal(parsed.chapters.length, 7);
  assert.deepEqual(
    parsed.chapters.map((c) => c.roman),
    ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
  );

  const allSubs = parsed.chapters.flatMap((c) => c.subsections);
  assert.ok(allSubs.every((s) => !s.title.includes('Couting Sort')));

  const allProblems = allSubs.flatMap((s) => s.problems);
  assert.equal(allProblems.length, 349);
});

test('tokenizeCode preserves exact source text and highlights C++17 keywords/comments/strings', () => {
  const src = '#include <bits/stdc++.h>\n// Fast IO\nlong long x = 42;\nstring s = "HSG";';
  const tokens = tokenizeCode(src, 'cpp');

  assert.equal(tokens.map((t) => t.value).join(''), src);
  assert.ok(tokens.some((t) => t.value === 'long' && t.className));
  assert.ok(tokens.some((t) => t.value === '// Fast IO' && t.className));
  assert.ok(tokens.some((t) => t.value === '"HSG"' && t.className));
});

test('preprocessStatementMath converts CPPro HTML math statements cleanly without leaving raw HTML tags', () => {
  assert.equal(CPPRO_TOTAL_PROBLEMS, 990);

  const samplePath = path.join(ROOT, 'public/data/cppro/problems/dtqg_hanoi2025_bangb_b2.json');
  const problem = JSON.parse(fs.readFileSync(samplePath, 'utf8'));
  const converted = preprocessStatementMath(problem.statement_md);

  assert.ok(!converted.includes('<code class="language-math'), 'Should convert math code tags');
  assert.ok(!converted.includes('<p>'), 'Should convert paragraph tags');
  assert.ok(!converted.includes('<td>'), 'Should convert HTML tables to Markdown');
  assert.ok(converted.includes('$'), 'Should contain KaTeX math delimiters');
});
