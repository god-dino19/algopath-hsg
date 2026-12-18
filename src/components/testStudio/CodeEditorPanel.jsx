import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileCode2, RotateCcw, Sparkles } from 'lucide-react';
import { buildCppStarterTemplate, loadCodeDraft, saveCodeDraft } from '../../utils/mastery';

const CODE_SLOTS = [
  { id: 'main', label: 'main.cpp', required: true },
  { id: 'brute', label: 'brute.cpp', required: false },
  { id: 'checker', label: 'checker.cpp', required: false },
];

const CHECKER_TEMPLATE = `#include <bits/stdc++.h>
using namespace std;

// Tham so: argv[1] = inp, argv[2] = main_out, argv[3] = ref_out
// Tra ve 0 = AC, khac 0 = WA (ghi ly do ra cerr)
int main(int argc, char* argv[]) {
    if (argc < 3) return 1;
    ifstream fin(argv[1]), fout(argv[2]);
    // Kiem tra output hop le tai day...
    return 0;
}
`;

export default function CodeEditorPanel({
  draftKey = 'lab-sandbox',
  problemCode = 'TASK',
  code,
  onChangeCode,
  bruteCode = '',
  onChangeBruteCode,
  checkerCode = '',
  onChangeCheckerCode,
}) {
  const [activeSlot, setActiveSlot] = useState('main');
  const [useFreopen, setUseFreopen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveTick, setSaveTick] = useState('');
  const gutterRef = useRef(null);
  const textareaRef = useRef(null);

  // Load saved drafts per slot when problem/draftKey changes
  useEffect(() => {
    const savedMain = loadCodeDraft(`${draftKey}::main`) ?? loadCodeDraft(draftKey);
    onChangeCode(savedMain !== null ? savedMain : buildCppStarterTemplate(problemCode, false));

    if (onChangeBruteCode) {
      const savedBrute = loadCodeDraft(`${draftKey}::brute`);
      onChangeBruteCode(savedBrute !== null ? savedBrute : '');
    }
    if (onChangeCheckerCode) {
      const savedChecker = loadCodeDraft(`${draftKey}::checker`);
      onChangeCheckerCode(savedChecker !== null ? savedChecker : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey, problemCode]);

  // Debounced autosave for all slots
  useEffect(() => {
    if (!draftKey) return undefined;
    const timer = setTimeout(() => {
      const okMain = saveCodeDraft(`${draftKey}::main`, code);
      if (onChangeBruteCode) saveCodeDraft(`${draftKey}::brute`, bruteCode);
      if (onChangeCheckerCode) saveCodeDraft(`${draftKey}::checker`, checkerCode);
      if (okMain) {
        setSaveTick('Đã tự lưu');
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [draftKey, code, bruteCode, checkerCode, onChangeBruteCode, onChangeCheckerCode]);

  const currentCode =
    activeSlot === 'brute' ? bruteCode : activeSlot === 'checker' ? checkerCode : code;
  const setCurrentCode = (val) => {
    if (activeSlot === 'brute' && onChangeBruteCode) {
      onChangeBruteCode(val);
    } else if (activeSlot === 'checker' && onChangeCheckerCode) {
      onChangeCheckerCode(val);
    } else {
      onChangeCode(val);
    }
  };

  const lineCount = useMemo(() => Math.max(12, String(currentCode || '').split('\n').length), [currentCode]);

  const handleScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const nextVal = `${currentCode.slice(0, start)}    ${currentCode.slice(end)}`;
      setCurrentCode(nextVal);
      requestAnimationFrame(() => {
        el.selectionStart = start + 4;
        el.selectionEnd = start + 4;
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleToggleFreopen = () => {
    const nextFreopen = !useFreopen;
    setUseFreopen(nextFreopen);
    const clean = String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'TASK';
    if (nextFreopen && !code.includes('freopen(')) {
      const injected = code.replace(
        /cin\.tie\(nullptr\);/,
        `cin.tie(nullptr);\n    if (fopen("${clean}.INP", "r")) {\n        freopen("${clean}.INP", "r", stdin);\n        freopen("${clean}.OUT", "w", stdout);\n    }`
      );
      onChangeCode(injected !== code ? injected : buildCppStarterTemplate(clean, true));
    } else if (!nextFreopen && code.includes('freopen(')) {
      const cleaned = code.replace(
        /\n\s*if \(fopen\([^)]+\)\) \{\s*freopen\([^)]+\);\s*freopen\([^)]+\);\s*\}/,
        ''
      );
      onChangeCode(cleaned);
    }
  };

  const handleFormat = () => {
    const formatted = String(currentCode || '')
      .replace(/\r\n/g, '\n')
      .replace(/\t/g, '    ')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .trimEnd()
      .concat('\n');
    setCurrentCode(formatted);
  };

  const handleReset = () => {
    if (activeSlot === 'brute') {
      setCurrentCode(buildCppStarterTemplate(`${problemCode}_BRUTE`, false));
    } else if (activeSlot === 'checker') {
      setCurrentCode(CHECKER_TEMPLATE);
    } else {
      setCurrentCode(buildCppStarterTemplate(problemCode, useFreopen));
    }
  };

  const cleanCodeName = String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'TASK';

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-[#30363D] dark:bg-[#0D1117]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="flex flex-wrap items-center gap-1.5">
          <FileCode2 className="h-4 w-4 text-blue-600 dark:text-[#58A6FF]" />
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 dark:border-[#30363D] dark:bg-[#0D1117]">
            {CODE_SLOTS.map((slot) => {
              const isSlotActive = activeSlot === slot.id;
              const hasContent =
                slot.id === 'main'
                  ? Boolean(code?.trim())
                  : slot.id === 'brute'
                    ? Boolean(bruteCode?.trim())
                    : Boolean(checkerCode?.trim());
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setActiveSlot(slot.id)}
                  className={`cursor-pointer rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                    isSlotActive
                      ? 'bg-blue-600 text-white dark:bg-[#2563EB]'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-[#8B949E] dark:hover:bg-[#161B22]'
                  }`}
                >
                  {slot.id === 'main' ? `${cleanCodeName}.cpp` : slot.label}
                  {!slot.required && hasContent && !isSlotActive && (
                    <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-slate-500 dark:text-[#8B949E]">C++17</span>
          {saveTick && (
            <span className="hidden font-mono text-[11px] text-emerald-600 sm:inline dark:text-emerald-400">
              · {saveTick}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleFreopen}
            aria-pressed={useFreopen}
            className={`cursor-pointer rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
              useFreopen
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-[#58A6FF] dark:bg-blue-950/40 dark:text-[#58A6FF]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
            }`}
          >
            freopen {cleanCodeName}.INP
          </button>

          <button
            type="button"
            onClick={handleFormat}
            title="Chuẩn hóa khoảng trắng cuối dòng & tab"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#30363D]"
          >
            <Sparkles className="h-3 w-3" />
            <span className="hidden sm:inline">Format</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#30363D]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Chép</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Khôi phục khung C++17 mặc định"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#30363D]"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      <div className="relative flex h-[280px] sm:h-[320px]">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-11 shrink-0 overflow-hidden border-r border-slate-200 bg-slate-50 py-3 pr-2.5 text-right font-mono text-[12px] leading-6 text-slate-400 select-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#6E7681]"
        >
          {Array.from({ length: lineCount }).map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={currentCode}
          onChange={(e) => setCurrentCode(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={
            activeSlot === 'brute'
              ? '// Dán code vét cạn brute.cpp (tùy chọn) để tự động đối chiếu AC/WA cho các subtask nhỏ...'
              : activeSlot === 'checker'
                ? '// Dán code checker.cpp (tùy chọn) cho bài có nhiều đáp án đúng...'
                : ''
          }
          aria-label={`Trình soạn thảo mã C++17 (${activeSlot}) cho ${cleanCodeName}`}
          className="algo-scroll h-full w-full resize-none overflow-x-auto whitespace-pre bg-white px-3.5 py-3 font-mono text-[13px] leading-6 text-slate-900 focus:outline-none dark:bg-[#0D1117] dark:text-[#E6EDF3]"
        />
      </div>
    </div>
  );
}
