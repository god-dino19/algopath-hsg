#!/usr/bin/env node
/**
 * AlgoPath HSG - Strict Automated Integrity & Anti-Boilerplate Audit
 * Runs analyze_cppro.mjs and verifies 100% truthfulness, schema parity,
 * referential integrity (slug + code + title), anti-boilerplate, and dual handbook parity.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CPPRO_DIR = path.join(ROOT, 'public', 'data', 'cppro');
const ANALYSIS_DIR = path.join(CPPRO_DIR, 'analysis');

const errors = [];
const warnings = [];

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

// 1. Run analyze_cppro.mjs cleanly
console.log('[verify] 1. Running scripts/analyze_cppro.mjs ...');
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'analyze_cppro.mjs')], {
  cwd: ROOT,
  stdio: 'inherit',
});

// 2. Baseline counts
const examFiles = fs.readdirSync(path.join(CPPRO_DIR, 'exams')).filter((f) => f.endsWith('.json'));
const probFiles = fs.readdirSync(path.join(CPPRO_DIR, 'problems')).filter((f) => f.endsWith('.json'));
assert(examFiles.length === 279, `Expected 279 exams, got ${examFiles.length}`);
assert(probFiles.length === 990, `Expected 990 problems, got ${probFiles.length}`);

// Load problem map for 100% referential integrity
const probMeta = new Map();
for (const pf of probFiles) {
  const slug = pf.replace(/\.json$/, '');
  const j = JSON.parse(fs.readFileSync(path.join(CPPRO_DIR, 'problems', pf), 'utf8'));
  probMeta.set(slug, { code: j.problem_code || slug, title: j.title || '' });
}

// 3. Validate analysis JSONs + schema parity
const summary = JSON.parse(fs.readFileSync(path.join(ANALYSIS_DIR, 'summary.json'), 'utf8'));
const archetypes = JSON.parse(fs.readFileSync(path.join(ANALYSIS_DIR, 'archetypes.json'), 'utf8'));
const problemTags = JSON.parse(fs.readFileSync(path.join(ANALYSIS_DIR, 'problem_tags.json'), 'utf8'));

assert(summary.total_problems_analyzed === 990, `summary.total_problems_analyzed != 990`);
assert(summary.by_tier && typeof summary.by_tier.thcs_ts10 === 'number', 'summary.by_tier missing');
assert(Array.isArray(archetypes) && archetypes.length >= 30, 'archetypes.json must be non-empty array');
assert(Object.keys(problemTags).length === 990, `problem_tags.json expected 990 keys, got ${Object.keys(problemTags).length}`);

const sampleTag = Object.values(problemTags)[0];
assert(
  Array.isArray(sampleTag.archetypes) &&
    'p' in sampleTag &&
    's' in sampleTag &&
    'b' in sampleTag &&
    'c' in sampleTag &&
    'q' in sampleTag &&
    Array.isArray(sampleTag.cats),
  'problem_tags schema mismatch (missing q or cats)'
);

// Check every archetype & its examples
const archSentences = new Map();
for (const a of archetypes) {
  assert(a.id && a.name && a.counts && typeof a.counts.total === 'number', `Archetype ${a.id} missing core fields`);
  assert(Array.isArray(a.pitfalls) && a.pitfalls.length >= 2, `Archetype ${a.id} missing pitfalls`);
  assert(Array.isArray(a.study_protocol) && a.study_protocol.length >= 2, `Archetype ${a.id} missing study_protocol`);
  assert(Array.isArray(a.distinguish_rules) && a.distinguish_rules.length >= 2, `Archetype ${a.id} missing distinguish_rules`);
  assert(Array.isArray(a.constraint_matrix) && a.constraint_matrix.length >= 1, `Archetype ${a.id} missing constraint_matrix`);
  assert(Array.isArray(a.false_triggers) && a.false_triggers.length >= 1, `Archetype ${a.id} missing false_triggers`);
  assert(Array.isArray(a.preconditions) && a.preconditions.length >= 1, `Archetype ${a.id} missing preconditions`);
  assert(Array.isArray(a.story_mappings) && a.story_mappings.length >= 3, `Archetype ${a.id} missing story_mappings`);
  assert(Array.isArray(a.subtask_ladder) && a.subtask_ladder.length >= 2, `Archetype ${a.id} missing subtask_ladder`);
  assert(Array.isArray(a.combo_playbook) && a.combo_playbook.length >= 1, `Archetype ${a.id} missing combo_playbook`);

  for (const ex of a.examples || []) {
    const real = probMeta.get(ex.slug);
    assert(Boolean(real), `archetypes.json (${a.id}): slug "${ex.slug}" does not exist in problems/`);
    if (real) {
      assert(ex.title === real.title, `archetypes.json (${a.id}): title mismatch for ${ex.slug}`);
      assert(ex.code === real.code, `archetypes.json (${a.id}): code mismatch for ${ex.slug}`);
    }
  }

  for (const s of [...(a.pitfalls || []), ...(a.study_protocol || [])]) {
    const norm = s.trim().toLowerCase();
    if (!archSentences.has(norm)) archSentences.set(norm, new Set());
    archSentences.get(norm).add(a.id);
  }
}
for (const [sent, ids] of archSentences.entries()) {
  if (ids.size >= 3) {
    errors.push(`Boilerplate in archetypes (${ids.size}x: ${Array.from(ids).join(',')}): "${sent.slice(0, 80)}"`);
  }
}

// 4. Parse and audit ALL 52 EXAM_INSIGHTS in src/data/insights/stage*.ts
const expectedLessons = fs
  .readdirSync(path.join(ROOT, 'public', 'data', 'lessons'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''))
  .sort();
assert(expectedLessons.length === 52, `Expected 52 lesson JSONs, got ${expectedLessons.length}`);

// Load stage0..stage4 via Node TS stripping (Node 22+ or simple eval transform)
const stageFiles = ['stage0.ts', 'stage1.ts', 'stage2.ts', 'stage3.ts', 'stage4.ts'];
const combinedInsights = {};
const placeholderRx = /\b(TODO|TBD|lorem|placeholder|example_slug)\b/i;

for (const sf of stageFiles) {
  const fullPath = path.join(ROOT, 'src', 'data', 'insights', sf);
  assert(fs.existsSync(fullPath), `Missing ${sf}`);
  const raw = fs.readFileSync(fullPath, 'utf8');
  assert(!placeholderRx.test(raw), `Placeholder text found in ${sf}`);

  // Strip TS import/export type annotations cleanly to evaluate the pure object literal
  const jsBody = raw
    .replace(/^import\s+type\s+[^;]+;\s*/m, '')
    .replace(/export\s+const\s+\w+\s*:\s*Record<string,\s*LessonExamInsight>\s*=\s*/, 'return ');
  const obj = new Function(jsBody)();
  Object.assign(combinedInsights, obj);
}

// Merge additive lessonLayers.ts
const layersPath = path.join(ROOT, 'src', 'data', 'insights', 'lessonLayers.ts');
assert(fs.existsSync(layersPath), 'Missing src/data/insights/lessonLayers.ts');
const layersRaw = fs.readFileSync(layersPath, 'utf8');
assert(!placeholderRx.test(layersRaw), 'Placeholder text found in lessonLayers.ts');
const layersBody = layersRaw
  .replace(/^import\s+type\s+\{[\s\S]*?\}\s+from\s+[^;]+;\s*/m, '')
  .replace(/export\s+interface\s+LessonExtraLayer\s*\{[\s\S]*?\}\s*/m, '')
  .replace(/export\s+const\s+LESSON_EXTRA_LAYERS\s*:\s*Record<string,\s*LessonExtraLayer>\s*=\s*/, 'return ');
const extraLayers = new Function(layersBody)();
for (const lid of expectedLessons) {
  if (combinedInsights[lid] && extraLayers[lid]) {
    Object.assign(combinedInsights[lid], extraLayers[lid]);
  }
}

assert(
  Object.keys(combinedInsights).length === 52,
  `Expected 52 lessons in EXAM_INSIGHTS, got ${Object.keys(combinedInsights).length}`
);

const lessonSentences = new Map();
let totalRealProblemsChecked = 0;

for (const lid of expectedLessons) {
  const ins = combinedInsights[lid];
  assert(Boolean(ins), `Missing EXAM_INSIGHTS["${lid}"]`);
  if (!ins) continue;

  assert(ins.lessonId === lid, `lessonId mismatch for ${lid}`);
  assert(Array.isArray(ins.triggers) && ins.triggers.length >= 4, `Lesson ${lid}: triggers < 4`);
  assert(Array.isArray(ins.questionForms) && ins.questionForms.length >= 3, `Lesson ${lid}: questionForms < 3`);
  assert(Array.isArray(ins.constraints) && ins.constraints.length >= 3, `Lesson ${lid}: constraints < 3`);
  assert(Array.isArray(ins.distinguish) && ins.distinguish.length >= 2, `Lesson ${lid}: distinguish < 2`);
  assert(ins.tiers?.thcs_ts10 && ins.tiers?.hsg_thpt && ins.tiers?.dtqg_voi, `Lesson ${lid}: incomplete tiers`);
  assert(Array.isArray(ins.pitfalls) && ins.pitfalls.length >= 4, `Lesson ${lid}: pitfalls < 4`);
  assert(Array.isArray(ins.studyProtocol) && ins.studyProtocol.length >= 3, `Lesson ${lid}: studyProtocol < 3`);
  assert(Array.isArray(ins.realProblems) && ins.realProblems.length >= 3, `Lesson ${lid}: realProblems < 3`);
  assert(Array.isArray(ins.falseTriggers) && ins.falseTriggers.length >= 1, `Lesson ${lid}: missing falseTriggers`);
  assert(Array.isArray(ins.preconditions) && ins.preconditions.length >= 1, `Lesson ${lid}: missing preconditions`);
  assert(Array.isArray(ins.storyMappings) && ins.storyMappings.length >= 1, `Lesson ${lid}: missing storyMappings`);
  assert(Array.isArray(ins.subtaskLadder) && ins.subtaskLadder.length >= 2, `Lesson ${lid}: missing subtaskLadder`);
  assert(Array.isArray(ins.combos) && ins.combos.length >= 1, `Lesson ${lid}: missing combos`);

  for (const p of ins.realProblems || []) {
    totalRealProblemsChecked += 1;
    const real = probMeta.get(p.slug);
    assert(Boolean(real), `Lesson ${lid}: slug "${p.slug}" NOT FOUND in public/data/cppro/problems/`);
    if (real) {
      assert(
        p.title === real.title,
        `Lesson ${lid}: title mismatch for ${p.slug}\n   got:  "${p.title}"\n   real: "${real.title}"`
      );
      assert(p.code === real.code, `Lesson ${lid}: code mismatch for ${p.slug} (${p.code} vs ${real.code})`);
    }
    assert(Boolean(p.whyItMatches && p.whyItMatches.trim().length >= 15), `Lesson ${lid}: weak whyItMatches for ${p.slug}`);
  }

  const narrs = [
    ...(ins.pitfalls || []),
    ...(ins.studyProtocol || []),
    ...(ins.distinguish || []).map((d) => d.signal),
    ...(ins.preconditions || []),
    ...(ins.falseTriggers || []).map((f) => f.whyTrap),
    ...(ins.storyMappings || []).map((s) => s.disguise),
    ins.tiers?.thcs_ts10 || '',
    ins.tiers?.hsg_thpt || '',
    ins.tiers?.dtqg_voi || '',
  ];
  for (const s of narrs) {
    const norm = String(s).trim().toLowerCase();
    if (norm.length < 25) continue;
    if (!lessonSentences.has(norm)) lessonSentences.set(norm, new Set());
    lessonSentences.get(norm).add(lid);
  }
}

for (const [sent, ids] of lessonSentences.entries()) {
  if (ids.size >= 3) {
    errors.push(`Boilerplate in EXAM_INSIGHTS (${ids.size}x: ${Array.from(ids).join(',')}): "${sent.slice(0, 90)}"`);
  }
}

// 5. Dual Markdown Handbook byte-identical + balanced code fences
const docPath = path.join(ROOT, 'docs', 'TU_DIEN_TU_KHOA_VA_DANG_BAI_CPPRO.md');
const pubPath = path.join(ANALYSIS_DIR, 'handbook.md');
const docBuf = fs.readFileSync(docPath);
const pubBuf = fs.readFileSync(pubPath);
assert(docBuf.equals(pubBuf), 'docs/TU_DIEN_TU_KHOA_VA_DANG_BAI_CPPRO.md and public/data/cppro/analysis/handbook.md are NOT byte-identical');
const mdText = docBuf.toString('utf8');
const fenceCount = (mdText.match(/^```/gm) || []).length;
assert(fenceCount % 2 === 0, `Unbalanced Markdown code fences in handbook (${fenceCount})`);

console.log(`[verify] Checked 52 lessons, ${totalRealProblemsChecked} linked realProblems, ${archetypes.length} archetypes, 279 exams, 990 problems.`);
if (warnings.length) {
  console.warn('[verify] Warnings:', warnings);
}
if (errors.length > 0) {
  console.error(`\n[verify] FAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('[verify] ALL CHECKS PASSED (0 errors)!');
