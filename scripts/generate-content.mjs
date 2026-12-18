import fs from 'node:fs';
import path from 'node:path';
import {
  parseHandbookMarkdown,
  parseLessonsDocs,
  parseTinPractice,
} from '../src/utils/contentParsers.js';

const ROOT = process.cwd();
const LESSONS_DIR = path.join(ROOT, 'public/data/lessons');
const CPPRO_PROBLEMS_DIR = path.join(ROOT, 'public/data/cppro/problems');

fs.mkdirSync(LESSONS_DIR, { recursive: true });

// 1. Parse and emit 52 individual lazy-loaded lesson JSON files
const lessonsMd = fs.readFileSync(path.join(ROOT, 'LESSONS_DOCS.md'), 'utf8');
const lessons = parseLessonsDocs(lessonsMd);

for (const lesson of lessons) {
  const outPath = path.join(LESSONS_DIR, `${lesson.id}.json`);
  fs.writeFileSync(outPath, JSON.stringify(lesson, null, 2), 'utf8');
}

// 2. Parse and emit C++17 Handbook JSON
const handbookMd = fs.readFileSync(path.join(ROOT, 'CAM_NANG_HSG_CPP17.md'), 'utf8');
const handbook = parseHandbookMarkdown(handbookMd);
fs.writeFileSync(
  path.join(ROOT, 'public/data/handbook.json'),
  JSON.stringify(handbook, null, 2),
  'utf8'
);

// 3. Parse and emit Tin.md weekly practice JSON + check CPPro offline overlap
const localCpproSlugs = new Set(
  fs
    .readdirSync(CPPRO_PROBLEMS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
);

const tinText = fs.readFileSync(path.join(ROOT, 'Tin.md'), 'utf8');
const tinPractice = parseTinPractice(tinText, localCpproSlugs);
fs.writeFileSync(
  path.join(ROOT, 'public/data/practice_tin.json'),
  JSON.stringify(tinPractice, null, 2),
  'utf8'
);

// Validation summary
const missingTheory = lessons.filter((l) => !l.theory).map((l) => l.id);
const missingQuiz = lessons.filter((l) => l.themisQuiz.length === 0).map((l) => l.id);
const missingMermaid = lessons.filter((l) => !l.mermaidCode).map((l) => l.id);
const missingLinks = lessons.filter((l) => l.practiceLinks.length === 0).map((l) => l.id);

console.log(
  JSON.stringify(
    {
      lessonsGenerated: lessons.length,
      missingTheory,
      missingQuiz,
      missingMermaid,
      missingLinks,
      totalQuizQuestions: lessons.reduce((acc, l) => acc + l.themisQuiz.length, 0),
      totalLessonPracticeLinks: lessons.reduce((acc, l) => acc + l.practiceLinks.length, 0),
      handbookTemplates: handbook.templates.length,
      handbookReflexRows: handbook.reflexTable.length,
      handbookChecklistItems: handbook.last15Checklist.length,
      tinChapters: tinPractice.chapters.length,
      tinProblems: tinPractice.totalProblems,
    },
    null,
    2
  )
);
