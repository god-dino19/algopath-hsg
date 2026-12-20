import { useState } from 'react';
import { Check, Copy, ExternalLink, Info, Terminal } from 'lucide-react';
import judgeBankIds from '../../data/judgeBankIds.json';

const BANK_SET = new Set(judgeBankIds);

async function copyToClipboardSafe(text) {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function detectIoInfo(problemDetail, judgeSpec) {
  // 1. Prioritize judgeSpec
  if (judgeSpec?.ioMode === 'freopen' && (judgeSpec?.inputFile || judgeSpec?.outputFile)) {
    const base = (judgeSpec.inputFile || judgeSpec.outputFile || 'TENBAI').split('.')[0].toUpperCase();
    return {
      mode: 'freopen',
      inputFile: judgeSpec.inputFile || `${base}.INP`,
      outputFile: judgeSpec.outputFile || `${base}.OUT`,
    };
  }
  if (judgeSpec?.ioMode === 'stdio') {
    return { mode: 'stdio', inputFile: '', outputFile: '' };
  }

  // 2. Check problem metadata
  if (problemDetail?.input_file || problemDetail?.output_file || problemDetail?.io_mode === 'freopen') {
    const base = String(problemDetail.input_file || problemDetail.output_file || problemDetail.problem_code || 'TENBAI')
      .split('.')[0]
      .toUpperCase();
    return {
      mode: 'freopen',
      inputFile: problemDetail.input_file || `${base}.INP`,
      outputFile: problemDetail.output_file || `${base}.OUT`,
    };
  }

  // 3. Fallback: search .INP / .OUT in statement_md
  const stmt = String(problemDetail?.statement_md || '');
  const inpMatch = stmt.match(/\b([A-Za-z0-9_]+)\.INP\b/i);
  const outMatch = stmt.match(/\b([A-Za-z0-9_]+)\.OUT\b/i);
  if (inpMatch || outMatch) {
    const base = (inpMatch?.[1] || outMatch?.[1] || 'TENBAI').toUpperCase();
    return {
      mode: 'freopen',
      inputFile: `${base}.INP`,
      outputFile: `${base}.OUT`,
    };
  }

  return { mode: 'stdio', inputFile: '', outputFile: '' };
}

function CommandRow({ label, badge, command, copiedKey, onCopy, rowKey }) {
  const isCopied = copiedKey === rowKey;
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:flex-row sm:items-center sm:justify-between dark:border-[#30363D] dark:bg-[#0D1117]">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
          <span>{label}</span>
          {badge && (
            <span className="rounded bg-blue-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-[#58A6FF]">
              {badge}
            </span>
          )}
        </div>
        <div className="algo-scroll overflow-x-auto pb-0.5">
          <code className="block font-mono text-xs font-semibold whitespace-nowrap text-slate-900 dark:text-[#E6EDF3]">
            {command}
          </code>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onCopy(rowKey, command)}
        className="inline-flex min-h-[32px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
      >
        {isCopied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-emerald-700 dark:text-emerald-400">Đã copy</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}

export default function CpjGuideCard({
  problemId,
  problemDetail = null,
  judgeSpec = null,
  externalUrl = '',
}) {
  const [copiedKey, setCopiedKey] = useState('');

  if (!problemId) return null;

  const hasBank = BANK_SET.has(problemId);
  const io = detectIoInfo(problemDetail, judgeSpec);
  const rawUrl = externalUrl || problemDetail?.source_url || '';
  const safeExternalUrl =
    typeof rawUrl === 'string' && /^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : '';

  const handleCopy = async (key, text) => {
    const ok = await copyToClipboardSafe(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    }
  };

  const testCombo = hasBank
    ? `cpj sample ${problemId}\ncpj stress ${problemId}`
    : `cpj sample ${problemId}\ncpj perf ${problemId}`;

  return (
    <div data-testid="cpj-guide-card" className="space-y-3">
      {/* Ô 1: Chạy & chấm trên VS Code (cpj) */}
      <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">
            <Terminal className="h-4 w-4 text-blue-600 dark:text-[#58A6FF]" />
            <span>Chạy &amp; chấm trên VS Code (cpj)</span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('combo', testCombo)}
            className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-950/40 dark:text-[#58A6FF]"
          >
            {copiedKey === 'combo' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'combo' ? 'Đã copy' : 'Copy bộ lệnh test'}</span>
          </button>
        </div>

        <div className="space-y-2">
          <CommandRow
            rowKey="init"
            label="Tạo file & khung code"
            command={`cpj init ${problemId}`}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />
          <CommandRow
            rowKey="sample"
            label="Chấm Sample"
            command={`cpj sample ${problemId}`}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />
          {hasBank ? (
            <CommandRow
              rowKey="stress"
              label="Kiểm thử sâu"
              badge="Có sẵn gen + brute"
              command={`cpj stress ${problemId}`}
              copiedKey={copiedKey}
              onCopy={handleCopy}
            />
          ) : (
            <>
              <CommandRow
                rowKey="perf"
                label="Kiểm thử sâu"
                badge="Test biên & TLE — 14 bộ sinh tự động"
                command={`cpj perf ${problemId}`}
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <CommandRow
                rowKey="add-brute"
                label="Tạo khung thêm brute.cpp riêng"
                command={`cpj add-brute ${problemId}`}
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-500 dark:text-[#8B949E]">
          <span>
            Dọn file tạm:{' '}
            <code className="font-mono font-semibold text-slate-700 dark:text-[#C9D1D9]">cpj clean</code>
          </span>
          <button
            type="button"
            onClick={() => handleCopy('clean', 'cpj clean')}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-semibold text-slate-600 hover:bg-slate-100 dark:text-[#8B949E] dark:hover:bg-[#21262D]"
          >
            {copiedKey === 'clean' ? (
              <>
                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Đã copy</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Ô 2: Hướng dẫn I/O & nộp bài */}
      <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">
          <Info className="h-4 w-4 text-blue-600 dark:text-[#58A6FF]" />
          <span>Hướng dẫn I/O &amp; nộp bài</span>
        </div>

        {io.mode === 'freopen' ? (
          <p className="text-xs leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
            Bài dùng <strong>file I/O</strong> (<code className="font-mono font-semibold">{io.inputFile}</code> /{' '}
            <code className="font-mono font-semibold">{io.outputFile}</code>): giữ nguyên 2 dòng{' '}
            <code className="font-mono">freopen(...)</code> khi chấm <code className="font-mono">cpj sample</code> và thi
            Themis; nếu nộp lên OJ chấm <code className="font-mono">stdio</code> thì comment (
            <code className="font-mono">//</code>) 2 dòng đó lại.
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
            Bài dùng <strong>stdio</strong> (<code className="font-mono">cin</code> / <code className="font-mono">cout</code>):
            không cần <code className="font-mono">freopen</code>; có thể dùng{' '}
            <code className="font-mono">cpj sample {problemId}</code> hoặc dán Sample vào <strong>CPH</strong> (
            <code className="font-mono">Ctrl + Alt + B</code>) trong VS Code.
          </p>
        )}

        {safeExternalUrl && (
          <a
            href={safeExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
          >
            <span>Mở nộp bài trên OJ gốc</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </section>
    </div>
  );
}
