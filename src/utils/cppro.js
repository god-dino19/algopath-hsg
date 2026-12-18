export const CPPRO_BASE_URL = '/data/cppro';
export const CPPRO_OJ_ORIGIN = 'https://oj.cppro.vn';
export const CPPRO_SOLVED_STORAGE_KEY = 'algopath_cppro_solved_v1';
export const CPPRO_TOTAL_PROBLEMS = 990;
export const CPPRO_MISSING_NOTE = 'voi2015_b2 không tồn tại trên máy chủ gốc (404)';

/**
 * Normalize Vietnamese text for accent-insensitive, case-insensitive search.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeVietnamese(value) {
  if (value == null) return '';
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

/**
 * Safely extract displayable metadata fields from an exam catalog item.
 * Handles both structured `meta` objects (actual CPPro format) and string `meta`.
 * @param {object} exam
 */
export function getExamMetaSummary(exam) {
  const meta = exam?.meta;
  if (!meta) {
    return {
      year: null,
      examDate: '',
      totalProblems: null,
      contestSlug: exam?.slug || '',
      contestTitle: '',
      solutionUrl: null,
      categoryName: '',
      metaText: '',
    };
  }

  if (typeof meta === 'string') {
    return {
      year: null,
      examDate: '',
      totalProblems: null,
      contestSlug: exam?.slug || '',
      contestTitle: '',
      solutionUrl: null,
      categoryName: '',
      metaText: meta,
    };
  }

  const parts = [];
  if (meta.year) parts.push(`Năm ${meta.year}`);
  if (meta.exam_date) parts.push(meta.exam_date);
  if (typeof meta.total_problems === 'number' && meta.total_problems > 0) {
    parts.push(`${meta.total_problems} bài`);
  }

  return {
    year: meta.year ?? null,
    examDate: meta.exam_date || '',
    totalProblems: typeof meta.total_problems === 'number' ? meta.total_problems : null,
    contestSlug: meta.contest_slug || exam?.slug || '',
    contestTitle: meta.contest_title || '',
    simulationSlug: meta.simulation_slug || '',
    solutionUrl: resolveSafeExternalUrl(meta.solution_url),
    categoryName: meta.category_detail?.name || '',
    metaText: parts.join(' · '),
  };
}

/**
 * Check if an exam matches a normalized search query across title, slug, and meta.
 * @param {object} exam
 * @param {string} normalizedQuery
 * @returns {boolean}
 */
export function matchesExamQuery(exam, normalizedQuery) {
  if (!normalizedQuery) return true;
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const meta = exam?.meta;
  const searchableFields = [
    exam?.title,
    exam?.slug,
    typeof meta === 'string' ? meta : null,
    meta && typeof meta === 'object' ? meta.contest_slug : null,
    meta && typeof meta === 'object' ? meta.contest_title : null,
    meta && typeof meta === 'object' ? meta.simulation_slug : null,
    meta && typeof meta === 'object' ? meta.exam_date : null,
    meta && typeof meta === 'object' && meta.year ? String(meta.year) : null,
    meta && typeof meta === 'object' ? meta.category_detail?.name : null,
  ];

  const haystack = normalizeVietnamese(searchableFields.filter(Boolean).join(' '));
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Compute completion stats for an exam using cached problem lists (exact)
 * or recorded mastery/solved examIds (fallback before lazy-loading).
 * Supports both legacy solvedMap and 3-state masteryMap.
 * @param {object} exam
 * @param {Record<string, any>} solvedOrMasteryMap
 * @param {Map<number, Array<{ public_slug: string }>>} examProblemsCache
 */
export function getExamCompletion(exam, solvedOrMasteryMap, examProblemsCache) {
  const isMasteredEntry = (entry) => {
    if (!entry) return false;
    if (typeof entry === 'object' && 'status' in entry) return entry.status === 'mastered';
    return Boolean(entry);
  };
  const isReviewEntry = (entry) =>
    Boolean(entry && typeof entry === 'object' && entry.status === 'review');

  const cachedProblems = examProblemsCache?.get(exam.id);
  if (Array.isArray(cachedProblems)) {
    const total = cachedProblems.length;
    let done = 0;
    let review = 0;
    for (const prob of cachedProblems) {
      const entry = prob?.public_slug ? solvedOrMasteryMap?.[prob.public_slug] : null;
      if (isMasteredEntry(entry)) done += 1;
      else if (isReviewEntry(entry)) review += 1;
    }
    return { done, review, total, isExact: true };
  }

  const total = typeof exam?.meta?.total_problems === 'number' ? exam.meta.total_problems : null;
  let done = 0;
  let review = 0;
  for (const [, entry] of Object.entries(solvedOrMasteryMap || {})) {
    if (entry && Array.isArray(entry.examIds) && entry.examIds.includes(exam.id)) {
      if (isMasteredEntry(entry)) done += 1;
      else if (isReviewEntry(entry)) review += 1;
    }
  }
  return { done, review, total, isExact: false };
}

/**
 * Filter exams by search query, category ID, 3-state mastery filter, and optional archetype tag filter.
 * @param {Array<object>} exams
 * @param {{
 *   query?: string,
 *   categoryId?: number | 'all',
 *   statusFilter?: 'all' | 'unsolved' | 'solved' | 'unlearned' | 'review' | 'mastered',
 *   solvedMap?: Record<string, any>,
 *   masteryMap?: Record<string, any>,
 *   examProblemsCache?: Map<number, Array<any>>,
 *   archetypeFilter?: string,
 *   problemTagsMap?: Record<string, any>
 * }} options
 */
export function filterExams(
  exams,
  {
    query = '',
    categoryId = 'all',
    statusFilter = 'all',
    solvedMap = {},
    masteryMap = null,
    examProblemsCache,
    archetypeFilter = 'all',
    problemTagsMap = null,
  } = {}
) {
  const normalizedQuery = normalizeVietnamese(query);
  const trackingMap = masteryMap || solvedMap;

  return (exams || []).filter((exam) => {
    if (categoryId !== 'all' && Number(exam.category) !== Number(categoryId)) {
      return false;
    }

    if (!matchesExamQuery(exam, normalizedQuery)) {
      return false;
    }

    if (archetypeFilter && archetypeFilter !== 'all' && problemTagsMap) {
      const cachedProblems = examProblemsCache?.get(exam.id);
      if (Array.isArray(cachedProblems)) {
        const hasMatch = cachedProblems.some((p) => {
          const tagInfo = problemTagsMap[p.public_slug];
          const tags = Array.isArray(tagInfo?.archetypes) ? tagInfo.archetypes : [];
          return tags.includes(archetypeFilter);
        });
        if (!hasMatch) return false;
      } else {
        const hasExamMatch = Object.values(problemTagsMap).some(
          (tagInfo) =>
            Array.isArray(tagInfo?.exam_ids) &&
            tagInfo.exam_ids.includes(exam.id) &&
            Array.isArray(tagInfo?.archetypes) &&
            tagInfo.archetypes.includes(archetypeFilter)
        );
        if (!hasExamMatch) return false;
      }
    }

    if (statusFilter === 'all') return true;

    const { done, review, total } = getExamCompletion(exam, trackingMap, examProblemsCache);
    if (statusFilter === 'solved' || statusFilter === 'mastered') {
      return done > 0;
    }
    if (statusFilter === 'review') {
      return review > 0;
    }
    if (statusFilter === 'unsolved' || statusFilter === 'unlearned') {
      if (total != null && total > 0) {
        return done < total;
      }
      return done === 0;
    }
    return true;
  });
}

/**
 * Resolve a safe http/https URL (supporting CPPro relative paths like `/pdf/...` or `/problems/...`).
 * Returns null for empty or unsafe protocols (e.g. `javascript:`).
 * @param {string | null | undefined} rawUrl
 * @param {string} [baseOrigin]
 * @returns {string | null}
 */
export function resolveSafeExternalUrl(rawUrl, baseOrigin = CPPRO_OJ_ORIGIN) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const resolved = trimmed.startsWith('/')
      ? new URL(trimmed, baseOrigin)
      : new URL(trimmed);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    return resolved.href;
  } catch {
    return null;
  }
}

/**
 * Build the CPPro OJ URL for a problem, preferring explicit `source_url`, then `problem_url`, then slug.
 * @param {{ source_url?: string, problem_url?: string, public_slug?: string, slug?: string } | null} problem
 * @returns {string | null}
 */
export function resolveProblemExternalUrl(problem) {
  if (!problem) return null;
  const fromSource = resolveSafeExternalUrl(problem.source_url);
  if (fromSource) return fromSource;
  const fromProblemUrl = resolveSafeExternalUrl(problem.problem_url);
  if (fromProblemUrl) return fromProblemUrl;
  const slug = problem.public_slug || problem.slug;
  if (slug) {
    return resolveSafeExternalUrl(`/problems/${encodeURIComponent(slug)}`);
  }
  return null;
}

function decodeBasicHtmlEntities(text) {
  return String(text || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function convertInlineHtmlToMarkdown(html) {
  let out = String(html || '');

  // 1) Math display & inline <code class="language-math ...">
  out = out.replace(
    /<code\s+[^>]*class=["'][^"']*math-display[^"']*["'][^>]*>([\s\S]*?)<\/code>/gi,
    (_, expr) => `\n\n$$\n${decodeBasicHtmlEntities(expr).trim()}\n$$\n\n`
  );
  out = out.replace(
    /<code\s+[^>]*class=["'][^"']*math-inline[^"']*["'][^>]*>([\s\S]*?)<\/code>/gi,
    (_, expr) => `$${decodeBasicHtmlEntities(expr).trim()}$`
  );

  // 2) Preformatted code blocks
  out = out.replace(
    /<pre[^>]*>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi,
    (_, code) => `\n\n\`\`\`text\n${decodeBasicHtmlEntities(code).replace(/\n$/, '')}\n\`\`\`\n\n`
  );

  // 3) Regular inline <code>
  out = out.replace(
    /<code[^>]*>([\s\S]*?)<\/code>/gi,
    (_, code) => `\`${decodeBasicHtmlEntities(code).replace(/`/g, '')}\``
  );

  // 4) Subscript / Superscript
  out = out.replace(/<sup[^>]*>([\s\S]*?)<\/sup>/gi, (_, inner) => `$^{${inner.trim()}}$`);
  out = out.replace(/<sub[^>]*>([\s\S]*?)<\/sub>/gi, (_, inner) => `$_{${inner.trim()}}$`);

  // 5) Bold / Italic / Span / Line breaks
  out = out.replace(
    /<em[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong>\s*<\/em>/gi,
    (_, inner) => `***${inner.trim()}***`
  );
  out = out.replace(
    /<strong[^>]*>\s*<em[^>]*>([\s\S]*?)<\/em>\s*<\/strong>/gi,
    (_, inner) => `***${inner.trim()}***`
  );
  out = out.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, (_, inner) => `**${inner.trim()}**`);
  out = out.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, (_, inner) => `*${inner.trim()}*`);
  out = out.replace(/<\/?span[^>]*>/gi, '');
  out = out.replace(/<br\s*\/?>/gi, '  \n');

  return out;
}

function convertHtmlTableToPipeTable(tableHtml) {
  const rows = [];
  const trMatches = [...tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  for (const tr of trMatches) {
    const cells = [];
    const cellMatches = [...tr[1].matchAll(/<(th|td)[^>]*>([\s\S]*?)<\/\1>/gi)];
    for (const cm of cellMatches) {
      const cleaned = convertInlineHtmlToMarkdown(cm[2])
        .replace(/<\/?p[^>]*>/gi, ' ')
        .replace(/\s*\n\s*/g, ' ')
        .replace(/\|/g, '\\|')
        .trim();
      cells.push(cleaned);
    }
    if (cells.length > 0) rows.push(cells);
  }
  if (rows.length === 0) return '';
  const colCount = Math.max(...rows.map((r) => r.length));
  const pad = (r) => {
    const copy = [...r];
    while (copy.length < colCount) copy.push('');
    return copy;
  };
  const header = pad(rows[0]);
  const sep = Array(colCount).fill('---');
  const body = rows.slice(1).map(pad);
  const lines = [
    `| ${header.join(' | ')} |`,
    `| ${sep.join(' | ')} |`,
    ...body.map((r) => `| ${r.join(' | ')} |`),
  ];
  return `\n\n${lines.join('\n')}\n\n`;
}

function convertBlockHtmlChunk(chunk) {
  if (!/<(?:p|ul|ol|li|strong|em|code|table|tr|th|td|br|sub|sup|pre|span)\b/i.test(chunk)) {
    return chunk;
  }

  let out = chunk;

  // Convert HTML tables first into Markdown pipe tables
  out = out.replace(/<table[^>]*>[\s\S]*?<\/table>/gi, (m) => convertHtmlTableToPipeTable(m));

  // Convert inline HTML tags (math-inline, math-display, code, strong, em, br, sup, sub)
  out = convertInlineHtmlToMarkdown(out);

  // Convert ordered lists
  out = out.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner) => {
    let idx = 0;
    const items = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => {
      idx += 1;
      return `${idx}. ${m[1].replace(/<\/?p[^>]*>/gi, '').replace(/\n+/g, ' ').trim()}`;
    });
    return `\n\n${items.join('\n')}\n\n`;
  });

  // Convert unordered lists
  out = out.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner) => {
    const items = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(
      (m) => `- ${m[1].replace(/<\/?p[^>]*>/gi, '').replace(/\n+/g, ' ').trim()}`
    );
    return `\n\n${items.join('\n')}\n\n`;
  });

  // Convert standalone <p>...</p> and any remaining <li>
  out = out.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `- ${inner.trim()}\n`);
  out = out.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, inner) => `\n\n${inner.trim()}\n\n`);
  out = out.replace(/<\/?(?:p|ul|ol|thead|tbody|tr|th|td|table)[^>]*>/gi, '');

  return out.replace(/\n{3,}/g, '\n\n');
}

/**
 * Normalize CPPro & lesson statements for KaTeX/remark-math rendering:
 * 1) Normalizes CRLF (`\r\n`) to `\n`.
 * 2) Safely converts HTML-formatted CPPro statements (`<code class="language-math ...">`,
 *    `<p>`, `<ul>`, `<li>`, `<table>`, `<strong>`, `<em>`, `<br>`) to clean Markdown/KaTeX.
 * 3) Converts LaTeX delimiters `\[...\]` -> `$$...$$`, `\(...\)` -> `$...$`, and
 *    DMOJ-style math delimiters (`~~...~~`, `~...~`) to `$$...$$` / `$...$`.
 * Preserves fenced code blocks and inline backtick code spans untouched.
 * @param {string} markdown
 * @returns {string}
 */
export function preprocessStatementMath(markdown) {
  if (!markdown || typeof markdown !== 'string') return '';

  const normalizedInput = markdown.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Split into alternating non-fenced chunks and verbatim fenced code blocks
  const lines = normalizedInput.split('\n');
  const segments = [];
  let buffer = [];
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  const flush = (isCodeFence) => {
    if (buffer.length > 0) {
      segments.push({ isCodeFence, text: buffer.join('\n') });
      buffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        flush(false);
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
        buffer.push(line);
      } else if (
        marker[0] === fenceChar &&
        marker.length >= fenceLen &&
        /^\s*(`{3,}|~{3,})\s*$/.test(line)
      ) {
        buffer.push(line);
        flush(true);
        inFence = false;
        fenceChar = '';
        fenceLen = 0;
      } else {
        buffer.push(line);
      }
      continue;
    }

    buffer.push(line);
  }
  flush(inFence);

  return segments
    .map((seg) => {
      if (seg.isCodeFence) return seg.text;
      const htmlConverted = convertBlockHtmlChunk(seg.text);
      const latexConverted = convertLatexBracketDelimiters(htmlConverted);
      return latexConverted
        .split('\n')
        .map((line) => convertTildeMathInLine(line))
        .join('\n');
    })
    .join('\n');
}

/**
 * Convert `\[...\]` and `\(...\)` LaTeX math delimiters outside inline code backticks.
 * @param {string} text
 * @returns {string}
 */
function convertLatexBracketDelimiters(text) {
  if (!text.includes('\\(') && !text.includes('\\[')) return text;

  const parts = text.split(/(`+[^`]*`+)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      let out = part.replace(/\\\[([\s\S]+?)\\\]/g, (_, expr) => {
        const trimmed = expr.trim();
        return trimmed ? `\n\n$$\n${trimmed}\n$$\n\n` : '';
      });
      out = out.replace(/\\\((.+?)\\\)/g, (_, expr) => {
        const trimmed = expr.trim();
        return trimmed ? `$${trimmed}$` : '';
      });
      return out;
    })
    .join('');
}

/**
 * Convert `~~...~~` and `~...~` math outside inline code backticks on a single non-fenced line.
 * @param {string} line
 * @returns {string}
 */
function convertTildeMathInLine(line) {
  if (!line.includes('~')) return line;

  const segments = line.split(/(`+[^`]*`+)/g);
  return segments
    .map((seg, idx) => {
      if (idx % 2 === 1) return seg;
      let converted = seg.replace(/~~([^~\n]+?)~~/g, (_, expr) => {
        const trimmed = expr.trim();
        if (!trimmed) return `~~${expr}~~`;
        return `$$${trimmed}$$`;
      });
      converted = converted.replace(/(?<!\\)~([^~\n]+?)~/g, (match, expr) => {
        if (!expr.trim()) return match;
        return `$${expr}$`;
      });
      return converted;
    })
    .join('');
}

/**
 * Split a Markdown document into standard markdown chunks and parsed GFM pipe-table blocks,
 * skipping fenced code blocks so tables inside code blocks are preserved verbatim.
 * @param {string} markdown
 * @returns {Array<{ type: 'markdown', content: string } | { type: 'table', headers: string[], alignments: Array<'left'|'center'|'right'>, rows: string[][] }>}
 */
export function splitMarkdownWithTables(markdown) {
  if (!markdown || typeof markdown !== 'string') return [];

  const lines = markdown.split('\n');
  const blocks = [];
  let mdBuffer = [];
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  const flushMarkdown = () => {
    if (mdBuffer.length > 0) {
      blocks.push({ type: 'markdown', content: mdBuffer.join('\n') });
      mdBuffer = [];
    }
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
        inFence = false;
        fenceChar = '';
        fenceLen = 0;
      }
      mdBuffer.push(line);
      i += 1;
      continue;
    }

    if (!inFence && i + 1 < lines.length && isPipeRow(line) && isTableDelimiterRow(lines[i + 1])) {
      const headers = parsePipeRow(line);
      const alignments = parseTableAlignments(lines[i + 1]);
      if (headers.length > 0 && headers.length === alignments.length) {
        flushMarkdown();
        const rows = [];
        i += 2;
        while (i < lines.length && isPipeRow(lines[i]) && lines[i].trim() !== '') {
          const cells = parsePipeRow(lines[i]);
          while (cells.length < headers.length) cells.push('');
          rows.push(cells.slice(0, headers.length));
          i += 1;
        }
        blocks.push({ type: 'table', headers, alignments, rows });
        continue;
      }
    }

    mdBuffer.push(line);
    i += 1;
  }

  flushMarkdown();
  return blocks;
}

function isPipeRow(line) {
  const trimmed = line.trim();
  return trimmed.includes('|') && trimmed.length >= 3;
}

function isTableDelimiterRow(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('-')) return false;
  const cells = parsePipeRow(trimmed);
  if (cells.length === 0) return false;
  return cells.every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}

function parsePipeRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
}

function parseTableAlignments(line) {
  return parsePipeRow(line).map((cell) => {
    const t = cell.trim();
    const left = t.startsWith(':');
    const right = t.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
}

/**
 * Safely read solved CPPro problems from localStorage (`algopath_cppro_solved_v1`).
 * Accepts either a JSON array of slugs or an object map `{ [slug]: true | { solvedAt, examIds } }`.
 * @param {Storage | null} [storage]
 * @returns {Record<string, { solvedAt: string, examIds: number[] }>}
 */
export function loadSolvedMap(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return {};
  try {
    const raw = storage.getItem(CPPRO_SOLVED_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      const normalized = {};
      for (const item of parsed) {
        if (typeof item === 'string' && item.trim()) {
          normalized[item.trim()] = { solvedAt: '', examIds: [] };
        }
      }
      return normalized;
    }

    if (parsed && typeof parsed === 'object') {
      const normalized = {};
      for (const [slug, val] of Object.entries(parsed)) {
        if (!slug || !val) continue;
        if (val === true) {
          normalized[slug] = { solvedAt: '', examIds: [] };
        } else if (typeof val === 'object') {
          normalized[slug] = {
            solvedAt: typeof val.solvedAt === 'string' ? val.solvedAt : '',
            examIds: Array.isArray(val.examIds)
              ? val.examIds.filter((id) => typeof id === 'number')
              : [],
          };
        }
      }
      return normalized;
    }
    return {};
  } catch {
    return {};
  }
}

/**
 * Safely persist solved CPPro problems to localStorage (`algopath_cppro_solved_v1`).
 * @param {Record<string, { solvedAt: string, examIds: number[] }>} solvedMap
 * @param {Storage | null} [storage]
 * @returns {boolean}
 */
export function saveSolvedMap(
  solvedMap,
  storage = typeof window !== 'undefined' ? window.localStorage : null
) {
  if (!storage) return false;
  try {
    storage.setItem(CPPRO_SOLVED_STORAGE_KEY, JSON.stringify(solvedMap));
    return true;
  } catch {
    return false;
  }
}

/**
 * Immutable toggle for marking/unmarking a problem slug as solved.
 * @param {Record<string, { solvedAt: string, examIds: number[] }>} solvedMap
 * @param {string} slug
 * @param {number | null} [examId]
 * @returns {Record<string, { solvedAt: string, examIds: number[] }>}
 */
export function toggleSolvedProblem(solvedMap, slug, examId = null) {
  if (!slug) return solvedMap;
  const next = { ...solvedMap };
  if (next[slug]) {
    delete next[slug];
  } else {
    next[slug] = {
      solvedAt: new Date().toISOString(),
      examIds: typeof examId === 'number' ? [examId] : [],
    };
  }
  return next;
}

/**
 * Format difficulty badge metadata consistently across the UI.
 * @param {string | null | undefined} difficulty
 */
export function formatDifficulty(difficulty) {
  const key = String(difficulty || '').toLowerCase().trim();
  if (key === 'easy' || key === 'de') {
    return { label: 'Dễ', tone: 'emerald' };
  }
  if (key === 'medium' || key === 'trung binh') {
    return { label: 'Trung bình', tone: 'amber' };
  }
  if (key === 'hard' || key === 'kho') {
    return { label: 'Khó', tone: 'rose' };
  }
  if (key === 'very_hard' || key === 'insane') {
    return { label: 'Rất khó', tone: 'rose' };
  }
  if (!key) return null;
  return { label: difficulty, tone: 'slate' };
}

/**
 * Format score display cleanly (removes trailing .00).
 * @param {string | number | null | undefined} score
 * @returns {string | null}
 */
export function formatScore(score) {
  if (score == null || score === '') return null;
  const num = Number(score);
  if (Number.isNaN(num)) return String(score);
  if (Number.isInteger(num)) return String(num);
  return num.toFixed(2).replace(/\.?0+$/, '');
}
