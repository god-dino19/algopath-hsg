export type DiffMode = 'ignore_ws' | 'exact' | 'float_1e6' | 'float_1e9';

export interface DiffMismatch {
  line: number;
  tokenIndex?: number;
  expected: string;
  actual: string;
  reason: string;
}

export interface DiffLineEntry {
  line: number;
  expected: string;
  actual: string;
  match: boolean;
}

export interface DiffResult {
  verdict: 'AC' | 'WA';
  mode: DiffMode;
  firstDiff: DiffMismatch | null;
  lineDiffs: DiffLineEntry[];
  totalLines: number;
  truncatedDiffs: boolean;
}

const MAX_DIFF_PREVIEW_LINES = 120;

function normalizeNewlines(text: string): string {
  return String(text ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function splitIgnoreWsLines(text: string): string[] {
  const lines = normalizeNewlines(text)
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''));
  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

function splitTokensWithLine(text: string): Array<{ token: string; line: number; tokenIndex: number }> {
  const lines = normalizeNewlines(text).split('\n');
  const tokens: Array<{ token: string; line: number; tokenIndex: number }> = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].trim().split(/\s+/).filter(Boolean);
    for (let j = 0; j < parts.length; j++) {
      tokens.push({ token: parts[j], line: i + 1, tokenIndex: j + 1 });
    }
  }
  return tokens;
}

function floatsClose(expStr: string, actStr: string, eps: number): boolean {
  if (expStr === actStr) return true;
  const expNum = Number(expStr);
  const actNum = Number(actStr);
  if (!Number.isFinite(expNum) || !Number.isFinite(actNum)) {
    return false;
  }
  const absDiff = Math.abs(expNum - actNum);
  const relLimit = eps * Math.max(1, Math.abs(expNum));
  return absDiff <= relLimit;
}

/**
 * Compare expected vs actual output using OI/Themis standards.
 * Runs 100% offline in browser with zero external dependencies.
 */
export function compareOutputs(
  expectedRaw: string,
  actualRaw: string,
  mode: DiffMode = 'ignore_ws'
): DiffResult {
  const expectedNorm = normalizeNewlines(expectedRaw);
  const actualNorm = normalizeNewlines(actualRaw);

  if (mode === 'float_1e6' || mode === 'float_1e9') {
    const eps = mode === 'float_1e6' ? 1e-6 : 1e-9;
    const expTokens = splitTokensWithLine(expectedNorm);
    const actTokens = splitTokensWithLine(actualNorm);
    const maxLen = Math.max(expTokens.length, actTokens.length);
    let firstDiff: DiffMismatch | null = null;

    for (let i = 0; i < maxLen; i++) {
      const e = expTokens[i];
      const a = actTokens[i];
      if (!e || !a) {
        firstDiff = {
          line: (e || a).line,
          tokenIndex: i + 1,
          expected: e ? e.token : '<EOF>',
          actual: a ? a.token : '<EOF>',
          reason: !e
            ? `Dư dữ liệu đầu ra tại token #${i + 1}`
            : `Thiếu dữ liệu đầu ra tại token #${i + 1}`,
        };
        break;
      }
      if (!floatsClose(e.token, a.token, eps)) {
        firstDiff = {
          line: e.line,
          tokenIndex: i + 1,
          expected: e.token,
          actual: a.token,
          reason: `Sai lệch vượt ngưỡng sai số ${mode === 'float_1e6' ? '1e-6' : '1e-9'} tại dòng ${e.line}, token #${i + 1}`,
        };
        break;
      }
    }

    const expLines = splitIgnoreWsLines(expectedNorm);
    const actLines = splitIgnoreWsLines(actualNorm);
    const totalLines = Math.max(expLines.length, actLines.length);
    const previewCount = Math.min(totalLines, MAX_DIFF_PREVIEW_LINES);
    const lineDiffs: DiffLineEntry[] = [];
    for (let i = 0; i < previewCount; i++) {
      const eLine = expLines[i] ?? '';
      const aLine = actLines[i] ?? '';
      const eParts = eLine.trim().split(/\s+/).filter(Boolean);
      const aParts = aLine.trim().split(/\s+/).filter(Boolean);
      const match =
        eParts.length === aParts.length &&
        eParts.every((tok, idx) => floatsClose(tok, aParts[idx], eps));
      lineDiffs.push({ line: i + 1, expected: eLine, actual: aLine, match });
    }

    return {
      verdict: firstDiff ? 'WA' : 'AC',
      mode,
      firstDiff,
      lineDiffs,
      totalLines,
      truncatedDiffs: totalLines > MAX_DIFF_PREVIEW_LINES,
    };
  }

  const expLines = mode === 'exact' ? expectedNorm.split('\n') : splitIgnoreWsLines(expectedNorm);
  const actLines = mode === 'exact' ? actualNorm.split('\n') : splitIgnoreWsLines(actualNorm);
  const totalLines = Math.max(expLines.length, actLines.length);

  let firstDiff: DiffMismatch | null = null;
  for (let i = 0; i < totalLines; i++) {
    const hasExp = i < expLines.length;
    const hasAct = i < actLines.length;
    const eLine = hasExp ? expLines[i] : '<EOF>';
    const aLine = hasAct ? actLines[i] : '<EOF>';
    if (!hasExp || !hasAct || eLine !== aLine) {
      firstDiff = {
        line: i + 1,
        expected: eLine,
        actual: aLine,
        reason: !hasExp
          ? `Dư dòng đầu ra tại dòng ${i + 1}`
          : !hasAct
            ? `Thiếu dòng đầu ra tại dòng ${i + 1}`
            : `Khác biệt đầu tiên tại dòng ${i + 1}`,
      };
      break;
    }
  }

  const previewCount = Math.min(totalLines, MAX_DIFF_PREVIEW_LINES);
  const lineDiffs: DiffLineEntry[] = [];
  for (let i = 0; i < previewCount; i++) {
    const hasExp = i < expLines.length;
    const hasAct = i < actLines.length;
    const eLine = hasExp ? expLines[i] : '';
    const aLine = hasAct ? actLines[i] : '';
    lineDiffs.push({
      line: i + 1,
      expected: eLine,
      actual: aLine,
      match: hasExp && hasAct && eLine === aLine,
    });
  }

  return {
    verdict: firstDiff ? 'WA' : 'AC',
    mode,
    firstDiff,
    lineDiffs,
    totalLines,
    truncatedDiffs: totalLines > MAX_DIFF_PREVIEW_LINES,
  };
}
