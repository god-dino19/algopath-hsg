/**
 * Pure parsers for converting the workspace's canonical Markdown sources
 * (LESSONS_DOCS.md, CAM_NANG_HSG_CPP17.md, Tin.md) into structured JSON payloads.
 */

const VISUALIZER_BY_LESSON = {
  '2-2': 'PrefixSumVisualizer',
  '2-5': 'BinarySearchVisualizer',
  '2-6': 'BinarySearchVisualizer',
  '2-7': 'TwoPointersVisualizer',
};

function extractFirstCodeBlock(md) {
  if (!md) return '';
  const m = md.match(/```[^\n]*\n([\s\S]*?)```/);
  return m ? m[1].replace(/\n$/, '') : '';
}

function splitByH4(sectionMd) {
  const result = new Map();
  const matches = [...sectionMd.matchAll(/^####\s+(.+)$/gm)];
  for (let i = 0; i < matches.length; i++) {
    const title = matches[i][1].trim();
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : sectionMd.length;
    result.set(title, sectionMd.slice(start, end).trim());
  }
  return result;
}

function parseTraceTable(md) {
  if (!md) return [];
  const lines = md.split(/\r?\n/);
  const rows = [];
  let inTable = false;
  let headers = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith('|')) {
      if (inTable && rows.length > 0) break;
      continue;
    }
    const cells = line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

    if (!inTable) {
      headers = cells.map((h) => h.toLowerCase());
      inTable = true;
      continue;
    }
    // Skip separator row
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;

    if (cells.length >= 2) {
      rows.push({
        step: cells[headers.indexOf('step')] ?? cells[0] ?? '',
        variables: cells[headers.indexOf('variables')] ?? cells[1] ?? '',
        note: cells[headers.indexOf('note')] ?? cells[2] ?? '',
      });
    }
  }
  return rows;
}

function parseComparison(md) {
  if (!md) return null;
  const codeMatches = [...md.matchAll(/```[^\n]*\n([\s\S]*?)```/g)];
  const bruteCode = codeMatches[0] ? codeMatches[0][1].replace(/\n$/, '') : '';
  const optimalCode = codeMatches[1] ? codeMatches[1][1].replace(/\n$/, '') : '';
  const expMatch = md.match(/\*\*Giải thích:\*\*\s*([\s\S]*)$/);
  const explanation = expMatch ? expMatch[1].trim() : '';

  if (!bruteCode && !optimalCode) return null;
  return { bruteCode, optimalCode, explanation };
}

function parseSampleProblem(md) {
  if (!md) return { statement: '', analysis: '', solutionCode: '' };
  const idxStatement = md.indexOf('**Đề bài:**');
  const idxAnalysis = md.indexOf('**Phân tích:**');
  const idxSolution = md.indexOf('**Code lời giải:**');

  const statement =
    idxStatement !== -1
      ? md
          .slice(
            idxStatement + '**Đề bài:**'.length,
            idxAnalysis !== -1 ? idxAnalysis : idxSolution !== -1 ? idxSolution : md.length
          )
          .trim()
      : '';

  const analysis =
    idxAnalysis !== -1
      ? md
          .slice(
            idxAnalysis + '**Phân tích:**'.length,
            idxSolution !== -1 ? idxSolution : md.length
          )
          .trim()
      : '';

  const solutionSection = idxSolution !== -1 ? md.slice(idxSolution) : '';
  const solutionCode = extractFirstCodeBlock(solutionSection);

  return { statement, analysis, solutionCode };
}

function parseThemisQuiz(md) {
  if (!md) return [];
  const questions = [];
  const blocks = md.split(/(?=^\*\*Câu \d+:\*\*)/m).filter((b) => /^\*\*Câu \d+:\*\*/.test(b.trim()));

  for (const block of blocks) {
    const qMatch = block.match(/^\*\*Câu \d+:\*\*\s*([\s\S]*?)(?=\n-\s+[A-D]\.)/);
    const question = qMatch ? qMatch[1].trim() : '';
    const options = [];
    const optMatches = [...block.matchAll(/^-\s+([A-D])\.\s+(.+)$/gm)];
    for (const om of optMatches) {
      options.push(om[2].trim());
    }

    const ansMatch = block.match(/>\s*\*\*Đáp án đúng:\*\*\s*([A-D])\b/);
    const correctIndex = ansMatch ? Math.max(0, ansMatch[1].charCodeAt(0) - 65) : 0;

    const expMatch = block.match(/>\s*\*\*Giải thích:\*\*\s*([\s\S]*?)$/);
    const explanation = expMatch
      ? expMatch[1]
          .split(/\r?\n/)
          .map((l) => l.replace(/^>\s?/, ''))
          .join('\n')
          .trim()
      : '';

    if (question && options.length >= 2) {
      questions.push({
        question,
        options,
        correctIndex: Math.min(correctIndex, options.length - 1),
        explanation,
      });
    }
  }
  return questions;
}

function parsePracticeLinks(md) {
  if (!md) return [];
  const links = [];
  const matches = [...md.matchAll(/^-\s+\[([^\]]+)\]\((https?:\/\/[^)]+)\)(?:\s*\(([^)]+)\))?/gm)];
  for (const m of matches) {
    links.push({
      title: m[1].trim(),
      url: m[2].trim(),
      platform: (m[3] || 'OJ').trim(),
    });
  }
  return links;
}

/**
 * Parse LESSONS_DOCS.md into an array of 52 structured Lesson JSON objects
 * strictly conforming to the GEMINI.md schema.
 */
export function parseLessonsDocs(markdown) {
  if (!markdown || typeof markdown !== 'string') return [];

  const matches = [...markdown.matchAll(/^### \[(\d+-\d+)\]\s+(.+)$/gm)];
  const lessons = [];

  for (let i = 0; i < matches.length; i++) {
    const id = matches[i][1].trim();
    const title = matches[i][2].trim();
    const stage = Number(id.split('-')[0]) || 0;
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : markdown.length;

    // Strip trailing horizontal rules / next stage heading (`## Chặng ...`)
    let body = markdown.slice(start, end);
    body = body.replace(/\n---\s*\n##\s+Chặng[\s\S]*$/, '').replace(/\n---\s*$/, '').trim();

    const sections = splitByH4(body);

    const analogy = sections.get('Liên hệ trực quan') || '';
    const theory = sections.get('Lý thuyết') || '';
    const mermaidCode = extractFirstCodeBlock(sections.get('Sơ đồ luồng') || '');
    const codeSection = sections.get('Code minh họa') || '';
    const codeExample = {
      code: extractFirstCodeBlock(codeSection),
      traceTable: parseTraceTable(codeSection),
    };
    const comparison = parseComparison(sections.get('So sánh Brute-force & Tối ưu') || '');
    const sampleProblem = parseSampleProblem(sections.get('Bài toán mẫu') || '');
    const themisQuiz = parseThemisQuiz(sections.get('Câu hỏi kiểm tra (Themis Quiz)') || '');
    const practiceLinks = parsePracticeLinks(sections.get('Bài tập thực hành') || '');

    lessons.push({
      id,
      title,
      stage,
      visualizerType: VISUALIZER_BY_LESSON[id] || null,
      analogy,
      theory,
      mermaidCode,
      codeExample,
      comparison,
      sampleProblem,
      themisQuiz,
      practiceLinks,
    });
  }

  return lessons;
}

/**
 * Parse CAM_NANG_HSG_CPP17.md into a structured handbook payload.
 */
export function parseHandbookMarkdown(markdown) {
  if (!markdown || typeof markdown !== 'string') {
    return {
      personalTemplate: '',
      reflexTable: [],
      templates: [],
      stressTesting: { genCpp: '', checkerCpp: '' },
      themisPitfallGroups: [],
      last15Checklist: [],
    };
  }

  const p1Idx = markdown.indexOf('## PHẦN 1:');
  const p2Idx = markdown.indexOf('## PHẦN 2:');
  const p3Idx = markdown.indexOf('## PHẦN 3:');
  const p4Idx = markdown.indexOf('## PHẦN 4:');
  const p5Idx = markdown.indexOf('## PHẦN 5:');

  const part1 = p1Idx !== -1 && p2Idx !== -1 ? markdown.slice(p1Idx, p2Idx) : '';
  const part2 = p2Idx !== -1 && p3Idx !== -1 ? markdown.slice(p2Idx, p3Idx) : '';
  const part3 = p3Idx !== -1 && p4Idx !== -1 ? markdown.slice(p3Idx, p4Idx) : '';
  const part4 = p4Idx !== -1 && p5Idx !== -1 ? markdown.slice(p4Idx, p5Idx) : '';
  const part5 = p5Idx !== -1 ? markdown.slice(p5Idx) : '';

  // Part 1: Personal template
  const personalTemplate = extractFirstCodeBlock(part1);

  // Part 2: Reflex table
  const reflexTable = [];
  for (const rawLine of part2.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith('|')) continue;
    const cells = line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());
    if (cells.length < 3) continue;
    if (/^Giới hạn/i.test(cells[0]) || cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
    reflexTable.push({
      limit: cells[0],
      complexity: cells[1].replace(/^`|`$/g, ''),
      algorithms: cells[2],
    });
  }

  // Part 3: 40 templates across 4 tiers
  const tierMetaList = [
    { match: 'Cấp Trường', id: 'truong', label: 'Cấp Trường', code: 'TRƯỜNG' },
    { match: 'Cấp Cụm', id: 'cum', label: 'Cấp Cụm', code: 'CỤM' },
    { match: 'Cấp Thành phố', id: 'tinh', label: 'Cấp Tỉnh / TP', code: 'TỈNH' },
    { match: 'Cấp Quốc gia', id: 'voi', label: 'Quốc gia (VOI)', code: 'VOI' },
  ];

  const tierPositions = [...part3.matchAll(/^###\s+(.+)$/gm)].map((m) => {
    const raw = m[1].trim();
    const meta = tierMetaList.find((t) => raw.includes(t.match)) || {
      id: 'other',
      label: raw,
      code: 'KHÁC',
    };
    return { index: m.index, ...meta };
  });

  const templateMatches = [...part3.matchAll(/^####\s+(\d+)\.\s+(.+)$/gm)];
  const templates = [];

  for (let i = 0; i < templateMatches.length; i++) {
    const num = Number(templateMatches[i][1]);
    const rawHeading = templateMatches[i][2].trim();
    const isHot = rawHeading.includes('Tủ') || rawHeading.includes('🔥');
    const cleanTitle = rawHeading
      .replace(/🔥/g, '')
      .replace(/`\[[^\]]+\]`/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const start = templateMatches[i].index + templateMatches[i][0].length;
    const end = i + 1 < templateMatches.length ? templateMatches[i + 1].index : part3.length;
    const block = part3.slice(start, end);

    // Find enclosing tier
    let tier = tierPositions[0] || { id: 'truong', label: 'Cấp Trường', code: 'TRƯỜNG' };
    for (const tp of tierPositions) {
      if (tp.index < templateMatches[i].index) tier = tp;
    }

    const topicMatch = block.match(/^-\s+\*\*Chuyên đề:\*\*\s*(.+)$/m);
    const signalMatch = block.match(/^-\s+\*\*Dấu hiệu nhận diện[^:]*:\*\*\s*(.+)$/m);
    const compMatch = block.match(/^-\s+\*\*Độ phức tạp:\*\*\s*`?([^`\n]+)`?$/m);
    const usageMatch = block.match(/^-\s+\*\*Cách gọi[^:]*:\*\*\s*(.+)$/m);

    const pitfalls = [];
    const pitfallSection = block.match(/-\s+\*\*Bẫy 0 điểm Themis:\*\*\s*\n([\s\S]*?)(?=\n```)/);
    if (pitfallSection) {
      for (const line of pitfallSection[1].split(/\r?\n/)) {
        const pm = line.match(/^\s*-\s+(.+)$/);
        if (pm) pitfalls.push(pm[1].trim());
      }
    }

    const code = extractFirstCodeBlock(block);

    templates.push({
      id: `tpl-${num}`,
      number: num,
      tierId: tier.id,
      tierLabel: tier.label,
      tierCode: tier.code,
      title: cleanTitle,
      isHot,
      topic: topicMatch ? topicMatch[1].trim() : '',
      signal: signalMatch ? signalMatch[1].trim() : '',
      complexity: compMatch ? compMatch[1].trim() : '',
      usage: usageMatch ? usageMatch[1].trim() : '',
      pitfalls,
      code,
    });
  }

  // Part 4: Stress Testing
  const genIdx = part4.indexOf('### 4.1.');
  const chkIdx = part4.indexOf('### 4.2.');
  const genCpp =
    genIdx !== -1 ? extractFirstCodeBlock(part4.slice(genIdx, chkIdx !== -1 ? chkIdx : part4.length)) : '';
  const checkerCpp = chkIdx !== -1 ? extractFirstCodeBlock(part4.slice(chkIdx)) : '';

  // Part 5: Pitfalls + Checklist
  const themisPitfallGroups = [];
  const last15Checklist = [];
  const p5Sections = [...part5.matchAll(/^###\s+(.+)$/gm)];
  for (let i = 0; i < p5Sections.length; i++) {
    const heading = p5Sections[i][1].trim();
    const start = p5Sections[i].index + p5Sections[i][0].length;
    const end = i + 1 < p5Sections.length ? p5Sections[i + 1].index : part5.length;
    const secBody = part5.slice(start, end);

    if (heading.toLowerCase().includes('checklist')) {
      let itemIdx = 0;
      for (const line of secBody.split(/\r?\n/)) {
        const cm = line.match(/^-\s+\[\s*\]\s+\*\*(.+?)\*\*\s*(?:—|-)\s*(.+)$/);
        if (cm) {
          itemIdx++;
          last15Checklist.push({
            id: `chk-${itemIdx}`,
            title: cm[1].replace(/^\d+\.\s*/, '').trim(),
            detail: cm[2].trim(),
          });
        }
      }
    } else {
      const items = [];
      for (const line of secBody.split(/\r?\n/)) {
        const bm = line.match(/^-\s+(.+)$/);
        if (bm) items.push(bm[1].trim());
      }
      if (items.length > 0) {
        themisPitfallGroups.push({ title: heading, items });
      }
    }
  }

  return {
    personalTemplate,
    reflexTable,
    templates,
    stressTesting: { genCpp, checkerCpp },
    themisPitfallGroups,
    last15Checklist,
  };
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/**
 * Parse Tin.md into structured chapters, subsections, and 349 practice problems.
 * Normalizes duplicate Roman numeral typos (e.g. duplicate VI -> VII) and links
 * slugs that exist locally in the CPPro static archive.
 */
export function parseTinPractice(text, localCpproSlugSet = new Set()) {
  if (!text || typeof text !== 'string') return { chapters: [], totalProblems: 0 };

  const lines = text.split(/\r?\n/);
  const chapters = [];
  let currentChapter = null;
  let currentSub = null;
  let totalProblems = 0;
  let globalIdx = 0;

  const ensureSub = () => {
    if (!currentChapter) {
      currentChapter = {
        id: 'chap-1',
        roman: 'I',
        title: 'Luyện tập cơ bản',
        subsections: [],
      };
      chapters.push(currentChapter);
    }
    if (!currentSub) {
      currentSub = {
        id: `${currentChapter.id}-main`,
        title: '',
        problems: [],
      };
      currentChapter.subsections.push(currentSub);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Chapter heading: "I.Test kiến thức" or "VI. Sort + Two pointer"
    const chapMatch = line.match(/^([IVX]+)\.\s*(.+)$/);
    if (chapMatch) {
      const chapNum = chapters.length + 1;
      const roman = ROMAN_NUMERALS[chapNum - 1] || String(chapNum);
      currentChapter = {
        id: `chap-${chapNum}`,
        roman,
        title: chapMatch[2].trim(),
        subsections: [],
      };
      chapters.push(currentChapter);
      currentSub = null;
      continue;
    }

    // Subsection heading: "a. Mảng 1D"
    const subMatch = line.match(/^([a-z])\.\s+(.+)$/);
    if (subMatch && !line.includes('->')) {
      if (!currentChapter) ensureSub();
      currentSub = {
        id: `${currentChapter.id}-${subMatch[1]}`,
        label: subMatch[1],
        title: subMatch[2].trim(),
        problems: [],
      };
      currentChapter.subsections.push(currentSub);
      continue;
    }

    // Problem row: "14. Couting Sort (Dễ) -> https://oj.cppro.vn/..."
    const probMatch = line.match(/^(\d+)\.\s+(.+?)\s*\(([^)]+)\)\s*->\s*(https?:\/\/\S+)$/);
    if (probMatch) {
      ensureSub();
      globalIdx++;
      totalProblems++;
      const rawTitle = probMatch[2].trim().replace(/^Couting Sort$/i, 'Counting Sort');
      const difficulty = probMatch[3].trim();
      const url = probMatch[4].trim();
      const slugMatch = url.match(/\/(?:problems?|problem)\/([^\s/?#]+)/);
      const slug = slugMatch ? slugMatch[1] : `tin-${globalIdx}`;

      currentSub.problems.push({
        id: `tin-${currentChapter.id}-${globalIdx}`,
        order: Number(probMatch[1]),
        title: rawTitle,
        difficulty,
        url,
        slug,
        hasLocalCppro: localCpproSlugSet.has(slug),
      });
    }
  }

  return { chapters, totalProblems };
}
