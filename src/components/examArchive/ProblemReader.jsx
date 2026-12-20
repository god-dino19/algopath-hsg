import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Columns2,
  Copy,
  ExternalLink,
  FileText,
  List,
  Maximize2,
  Minimize2,
  RefreshCw,
  Send,
  StickyNote,
} from 'lucide-react';
import {
  formatDifficulty,
  formatScore,
  resolveProblemExternalUrl,
  resolveSafeExternalUrl,
} from '../../utils/cppro';
import { MASTERY_OPTIONS } from '../../utils/mastery';
import { fetchJudgeSpec } from '../../utils/judgeSpecsClient';
import { extractMarkdownHeadings } from '../../utils/uiHelpers';
import MarkdownMath from '../MarkdownMath';
import TestStudio from '../testStudio/TestStudio';

function SampleBox({ label, content, testIndex }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/90 px-3.5 py-2 dark:border-[#30363D] dark:bg-[#161B22]">
        <span className="font-mono text-xs font-semibold text-slate-800 dark:text-[#E6EDF3]">
          {label} #{testIndex + 1}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Sao chép ${label} ${testIndex + 1}`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/80 hover:text-slate-900 dark:text-[#C9D1D9] dark:hover:bg-[#30363D]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-700 dark:text-emerald-400">Đã chép</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="algo-scroll flex-1 overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed text-slate-900 dark:text-[#E6EDF3]">
        {content || ''}
      </pre>
    </div>
  );
}

function ProblemSkeleton() {
  return (
    <div className="animate-pulse space-y-5 p-5 sm:p-6" aria-label="Đang tải đề bài">
      <div className="space-y-2.5">
        <div className="h-4 w-36 rounded bg-slate-200 dark:bg-[#21262D]" />
        <div className="h-7 w-3/4 rounded bg-slate-200 dark:bg-[#21262D]" />
      </div>
      <div className="flex flex-wrap gap-2.5">
        <div className="h-9 w-36 rounded-lg bg-slate-200 dark:bg-[#21262D]" />
        <div className="h-9 w-40 rounded-lg bg-slate-200 dark:bg-[#21262D]" />
      </div>
      <div className="space-y-3 border-t border-slate-200 pt-5 dark:border-[#30363D]">
        <div className="h-4 w-full rounded bg-slate-200 dark:bg-[#21262D]" />
        <div className="h-4 w-11/12 rounded bg-slate-200 dark:bg-[#21262D]" />
        <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-[#21262D]" />
      </div>
    </div>
  );
}

function MasterySelector({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Trạng thái thành thạo bài tập"
      className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-[#30363D] dark:bg-[#0D1117]"
    >
      {MASTERY_OPTIONS.map((opt) => {
        const active = value === opt.id;
        const Icon =
          opt.id === 'mastered' ? CheckCircle2 : opt.id === 'review' ? Clock : Circle;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              active
                ? opt.id === 'mastered'
                  ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-[#0D1117]'
                  : opt.id === 'review'
                    ? 'bg-amber-500 text-white dark:bg-amber-400 dark:text-[#0D1117]'
                    : 'bg-slate-800 text-white dark:bg-[#30363D] dark:text-[#E6EDF3]'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function difficultyToneClass(tone) {
  if (tone === 'emerald') return 'text-emerald-700 dark:text-emerald-400';
  if (tone === 'amber') return 'text-amber-700 dark:text-amber-400';
  if (tone === 'rose') return 'text-rose-700 dark:text-rose-400';
  return 'text-slate-600 dark:text-[#8B949E]';
}

export default function ProblemReader({
  exam,
  examProblems = [],
  masteryMap = {},
  categoryIdentity = null,
  problemSummary,
  problemDetail,
  problemState,
  problemError,
  masteryStatus = 'unlearned',
  onChangeMastery,
  problemNote = '',
  onSaveNote,
  onBackToProblems,
  onRetry,
  onSelectProblem,
  problemIndex,
  totalProblems,
  onPrevProblem,
  onNextProblem,
  focusMode = false,
  onToggleFocusMode,
  onExitFocusMode,
  onOpenSettings,
  onOpenLesson,
}) {
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [splitLayout, setSplitLayout] = useState('split_50'); // 'split_50' | 'split_60' | 'read_only'
  const [mobileTab, setMobileTab] = useState('statement'); // 'statement' | 'studio' | 'notes'
  const [injectedTest, setInjectedTest] = useState(null);
  const [draftNote, setDraftNote] = useState(problemNote);
  const [noteSavedTick, setNoteSavedTick] = useState(false);
  const [judgeSpec, setJudgeSpec] = useState(null);

  const slug = problemSummary?.public_slug || problemDetail?.slug || '';
  const code = problemDetail?.problem_code || problemSummary?.problem_code || slug;
  const title = problemDetail?.title || problemSummary?.title || code;
  const externalUrl = resolveProblemExternalUrl(problemDetail || problemSummary);
  const pdfUrl = resolveSafeExternalUrl(problemDetail?.statement_pdf_url);
  const difficulty = formatDifficulty(problemDetail?.difficulty);
  const scoreDisplay = formatScore(problemDetail?.full_score ?? problemSummary?.points);

  useEffect(() => {
    let alive = true;
    if (!slug) return undefined;
    fetchJudgeSpec(slug).then((spec) => {
      if (alive) setJudgeSpec(spec || null);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  const samples = useMemo(() => {
    if (Array.isArray(problemDetail?.samples) && problemDetail.samples.length > 0) {
      return problemDetail.samples;
    }
    if (Array.isArray(judgeSpec?.samples) && judgeSpec.samples.length > 0) {
      return judgeSpec.samples.map((s) => ({
        input: s.input ?? '',
        output: s.expected ?? s.output ?? '',
      }));
    }
    return [];
  }, [problemDetail, judgeSpec]);

  const noteSyncKey = `${slug}::${problemNote}`;
  const [prevNoteSyncKey, setPrevNoteSyncKey] = useState(noteSyncKey);
  if (noteSyncKey !== prevNoteSyncKey) {
    setPrevNoteSyncKey(noteSyncKey);
    setDraftNote(problemNote || '');
    setNoteSavedTick(false);
  }

  const hasPrev = problemIndex > 0;
  const hasNext = problemIndex >= 0 && problemIndex < totalProblems - 1;

  const tocItems = useMemo(() => {
    if (problemState !== 'ready' || !problemDetail) return [];
    const items = extractMarkdownHeadings(problemDetail.statement_md || '');
    if (samples.length > 0) {
      items.push({ id: 'stmt-samples', level: 2, text: 'Bộ test ví dụ' });
    }
    return items;
  }, [problemState, problemDetail, samples]);

  const currentActiveHeadingId = useMemo(() => {
    if (tocItems.length === 0) return '';
    if (tocItems.some((item) => item.id === activeHeadingId)) return activeHeadingId;
    return tocItems[0].id;
  }, [tocItems, activeHeadingId]);

  // Keyboard shortcuts: F to toggle Focus Mode, Esc to exit Focus Mode
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        onToggleFocusMode?.();
      } else if (e.key === 'Escape' && focusMode) {
        e.preventDefault();
        onExitFocusMode?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode, onToggleFocusMode, onExitFocusMode]);

  const handleJumpToHeading = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveHeadingId(id);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleMasteryChange = (nextStatus) => {
    onChangeMastery?.(slug, nextStatus, {
      examId: exam?.id ?? null,
      title,
      problemCode: code,
    });
  };

  const handleLoadSampleToTest = (sample, idx) => {
    setInjectedTest({
      token: Date.now(),
      name: `Sample #${idx + 1}`,
      input: String(sample.input ?? sample.in ?? ''),
      expected: String(sample.output ?? sample.out ?? ''),
    });
    if (splitLayout === 'read_only') {
      setSplitLayout('split_50');
    }
    setMobileTab('studio');
  };

  const handleSaveNote = () => {
    onSaveNote?.(slug, draftNote);
    setNoteSavedTick(true);
    setTimeout(() => setNoteSavedTick(false), 1800);
  };

  const isSplitDesktop = splitLayout !== 'read_only';
  const showTocRail = tocItems.length > 0 && !isSplitDesktop;

  const notesCard = (
    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#30363D] dark:bg-[#0D1117]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">
          <StickyNote className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <span>Ghi chú tự học / Chỗ hay vấp ({code})</span>
        </div>
        {noteSavedTick && (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Đã lưu
          </span>
        )}
      </div>
      <textarea
        rows={3}
        value={draftNote}
        onChange={(e) => setDraftNote(e.target.value)}
        placeholder="Ghi lại ý tưởng giải, test biên dễ WA hoặc công thức chốt cho bài này..."
        className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
      />
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={handleSaveNote}
          className="min-h-[34px] cursor-pointer rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-[#2563EB]"
        >
          Lưu ghi chú
        </button>
      </div>
    </div>
  );

  return (
    <div className="algo-card flex min-w-0 flex-col overflow-hidden">
      {/* Top Action & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 sm:px-5 dark:border-[#30363D] dark:bg-[#0D1117]">
        <button
          type="button"
          onClick={onBackToProblems}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#C9D1D9] dark:hover:bg-[#21262D] dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">Quay lại danh sách bài</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Desktop Split-Pane Mode Switcher */}
          {problemState === 'ready' && (
            <div
              role="group"
              aria-label="Bố cục đọc đề và lập trình"
              className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 lg:inline-flex dark:border-[#30363D] dark:bg-[#161B22]"
            >
              {[
                { id: 'split_50', label: 'Split 50/50' },
                { id: 'split_60', label: '60/40' },
                { id: 'read_only', label: 'Đọc đề' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSplitLayout(opt.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    splitLayout === opt.id
                      ? 'bg-blue-600 text-white dark:bg-[#2563EB]'
                      : 'text-slate-600 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
                  }`}
                >
                  {opt.id === 'split_50' && <Columns2 className="h-3 w-3" />}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Focus Mode Toggle */}
          {onToggleFocusMode && (
            <button
              type="button"
              onClick={onToggleFocusMode}
              aria-pressed={focusMode}
              data-testid="focus-mode-toggle"
              title="Phím tắt: F (Esc để thoát)"
              className={`hidden cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors lg:inline-flex ${
                focusMode
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
              }`}
            >
              {focusMode ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Thoát tập trung</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Tập trung</span>
                </>
              )}
            </button>
          )}

          {totalProblems > 1 && (
            <div className="flex items-center gap-1.5">
              <span className="mx-1 font-mono text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
                {problemIndex + 1}/{totalProblems}
              </span>
              <button
                type="button"
                onClick={onPrevProblem}
                disabled={!hasPrev}
                aria-label="Bài trước"
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden whitespace-nowrap sm:inline">Trước</span>
              </button>
              <button
                type="button"
                onClick={onNextProblem}
                disabled={!hasNext}
                aria-label="Bài sau"
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]"
              >
                <span className="hidden whitespace-nowrap sm:inline">Sau</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Problem Switcher Strip */}
      {examProblems.length > 1 && onSelectProblem && (
        <div
          data-testid="quick-problem-switcher"
          role="navigation"
          aria-label="Chuyển bài nhanh trong đề thi"
          className="algo-scroll flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 sm:px-5 dark:border-[#30363D] dark:bg-[#161B22]"
        >
          <span className="mr-1 shrink-0 font-mono text-[11px] font-semibold text-slate-400 uppercase dark:text-[#8B949E]">
            Chuyển nhanh:
          </span>
          {examProblems.map((item, idx) => {
            const isCurrent = item.public_slug === slug;
            const st = masteryMap[item.public_slug]?.status || 'unlearned';
            return (
              <button
                key={item.public_slug || idx}
                type="button"
                onClick={() => onSelectProblem(item)}
                aria-current={isCurrent ? 'page' : undefined}
                title={`${item.problem_code} — ${item.title}`}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap transition-colors ${
                  isCurrent
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#2563EB]'
                    : st === 'mastered'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300'
                      : st === 'review'
                        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]'
                }`}
              >
                {st === 'mastered' && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                {st === 'review' && <Clock className="h-3 w-3 shrink-0" />}
                <span>Bài {idx + 1}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Mobile Tab Switcher (Đề bài | Code & Test | Ghi chú) */}
      {problemState === 'ready' && (
        <div
          role="tablist"
          aria-label="Chuyển chế độ xem trên di động"
          className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 p-1 lg:hidden dark:border-[#30363D] dark:bg-[#0D1117]"
        >
          {[
            { id: 'statement', label: 'Đề bài' },
            { id: 'studio', label: 'Code & Test' },
            { id: 'notes', label: 'Ghi chú' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mobileTab === tab.id}
              onClick={() => setMobileTab(tab.id)}
              className={`min-h-[40px] cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                mobileTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-[#8B949E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Loading State */}
      {problemState === 'loading' && <ProblemSkeleton />}

      {/* Network Error State */}
      {problemState === 'error' && (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
          <AlertTriangle className="h-9 w-9 text-rose-500" />
          <div className="max-w-md space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-[#E6EDF3]">
              Không thể tải đề bài
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#8B949E]">{problemError}</p>
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Thử lại</span>
            </button>
            {externalUrl && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
              >
                <span>Mở trên CPPro OJ</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Graceful 404 Fallback (e.g. voi2015_b2) */}
      {problemState === 'not_found' && (
        <div className="p-5 sm:p-6">
          <div className="mb-5 border-b border-slate-200 pb-4 dark:border-[#30363D]">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#8B949E]">
              {categoryIdentity && (
                <>
                  <span className={`font-mono font-bold ${categoryIdentity.textClass}`}>
                    {categoryIdentity.code}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="font-mono font-bold text-slate-900 dark:text-[#E6EDF3]">{code}</span>
              {scoreDisplay && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{scoreDisplay} điểm</span>
                </>
              )}
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
              {title}
            </h2>
          </div>

          <div
            data-testid="cppro-404-fallback"
            className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 dark:border-amber-500/30 dark:bg-amber-950/25"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="min-w-0 flex-1 space-y-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                    Chưa có bản lưu trữ ngoại tuyến cho đề bài này (404 từ máy chủ gốc)
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
                    Tệp đề bài{' '}
                    <code className="rounded bg-amber-100/90 px-1.5 py-0.5 font-mono text-xs text-slate-900 dark:bg-amber-900/40 dark:text-amber-200">
                      {slug}.json
                    </code>{' '}
                    không tồn tại trên kho tĩnh vì trả về 404 từ nguồn gốc. Bạn vẫn có thể đánh dấu trạng thái luyện tập hoặc mở trực tiếp trên CPPro OJ.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <MasterySelector value={masteryStatus} onChange={handleMasteryChange} />
                  {externalUrl && (
                    <a
                      href={externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
                    >
                      <span>Mở trên CPPro OJ</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ready Workspace: Split-Pane (Desktop) / Tabbed (Mobile) */}
      {problemState === 'ready' && problemDetail && (
        <div
          className={`grid min-w-0 grid-cols-1 ${
            isSplitDesktop
              ? splitLayout === 'split_60'
                ? 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
                : 'lg:grid-cols-2'
              : showTocRail
                ? 'xl:grid-cols-[minmax(0,1fr)_220px]'
                : ''
          }`}
        >
          {/* LEFT PANE: Statement + Samples + Notes */}
          <article
            className={`min-w-0 p-4 sm:p-6 ${
              isSplitDesktop
                ? 'lg:max-h-[calc(100vh-170px)] lg:overflow-y-auto lg:border-r lg:border-slate-200 lg:dark:border-[#30363D] algo-scroll'
                : ''
            } ${mobileTab !== 'statement' ? 'hidden lg:block' : 'block'}`}
          >
            {/* Problem Header */}
            <header className="space-y-3.5 border-b border-slate-200 pb-4 dark:border-[#30363D]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-[#8B949E]">
                  {categoryIdentity && (
                    <>
                      <span className={`font-mono font-bold ${categoryIdentity.textClass}`}>
                        {categoryIdentity.code}
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="font-mono font-bold text-slate-900 dark:text-[#E6EDF3]">
                    {code}
                  </span>
                  {difficulty && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${difficultyToneClass(difficulty.tone)}`}>
                        Độ khó: {difficulty.label}
                      </span>
                    </>
                  )}
                  {scoreDisplay && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-600 tabular-nums dark:text-[#C9D1D9]">
                        Điểm: {scoreDisplay}
                      </span>
                    </>
                  )}
                </div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 [text-wrap:balance] sm:text-2xl dark:text-[#E6EDF3]">
                  {title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <MasterySelector value={masteryStatus} onChange={handleMasteryChange} />

                {pdfUrl && (
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-[#58A6FF]" />
                    <span>Xem PDF gốc</span>
                  </a>
                )}

                {externalUrl && (
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E] dark:hover:text-[#E6EDF3]"
                  >
                    <span>Mở trên CPPro OJ</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                )}
              </div>
            </header>

            {/* Statement Markdown + KaTeX */}
            <div className="mt-5 max-w-[74ch]">
              {problemDetail.statement_md ? (
                <MarkdownMath content={problemDetail.statement_md} />
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
                  Đề bài này không có nội dung Markdown trực tiếp.
                  {pdfUrl ? ' Hãy mở tệp đề PDF gốc ở phía trên để đọc đầy đủ.' : ''}
                </div>
              )}
            </div>

            {/* Samples Section with "Nạp vào Test" */}
            {samples.length > 0 && (
              <section
                id="stmt-samples"
                className="mt-7 scroll-mt-20 space-y-4 border-t border-slate-200 pt-5 dark:border-[#30363D]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-[#E6EDF3]">
                    Bộ test ví dụ ({samples.length})
                  </h3>
                </div>
                <div className="space-y-4">
                  {samples.map((sample, idx) => (
                    <div key={idx} className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-500 dark:text-[#8B949E]">
                          Ví dụ #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleLoadSampleToTest(sample, idx)}
                          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#58A6FF] dark:hover:bg-[#21262D]"
                        >
                          <Send className="h-3 w-3" />
                          <span>Nạp vào Test</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <SampleBox
                          label="Input"
                          content={sample.input ?? sample.in ?? ''}
                          testIndex={idx}
                        />
                        <SampleBox
                          label="Output"
                          content={sample.output ?? sample.out ?? ''}
                          testIndex={idx}
                        />
                      </div>
                      {sample.explanation && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
                          <MarkdownMath content={sample.explanation} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Desktop Notes inside statement pane */}
            <div className="hidden lg:block">{notesCard}</div>
          </article>

          {/* Mobile-Only Notes Tab */}
          <div className={`p-4 lg:hidden ${mobileTab === 'notes' ? 'block' : 'hidden'}`}>
            {notesCard}
          </div>

          {/* RIGHT PANE (Desktop Split) / Studio Tab (Mobile): Unified Test & Stress-Test Studio */}
          {(isSplitDesktop || mobileTab === 'studio') && (
            <div
              className={`min-w-0 bg-slate-50/50 p-4 dark:bg-[#0D1117]/40 ${
                isSplitDesktop ? 'lg:max-h-[calc(100vh-170px)] lg:overflow-y-auto algo-scroll' : ''
              } ${mobileTab !== 'studio' ? 'hidden lg:block' : 'block'}`}
            >
              <TestStudio
                draftKey={`cppro-${slug}`}
                problemSlug={slug}
                problemCode={code}
                judgeSpec={judgeSpec}
                statementMd={problemDetail.statement_md || ''}
                samples={samples}
                injectedTest={injectedTest}
                onOpenSettings={onOpenSettings}
                onOpenLesson={onOpenLesson}
              />
            </div>
          )}

          {/* Read-Only Mode Sticky TOC Rail */}
          {showTocRail && (
            <aside
              data-testid="problem-toc"
              aria-label="Mục lục đề bài"
              className="hidden border-l border-slate-200 bg-slate-50/60 p-4 xl:block dark:border-[#30363D] dark:bg-[#0D1117]/50"
            >
              <div className="sticky top-20 space-y-3">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
                  <List className="h-3.5 w-3.5" />
                  <span>Mục lục đề bài</span>
                </div>
                <nav aria-label="Các mục trong đề bài">
                  <ul className="space-y-1">
                    {tocItems.map((item) => {
                      const isActive = currentActiveHeadingId === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleJumpToHeading(item.id)}
                            className={`block w-full cursor-pointer truncate rounded-md py-1.5 pr-2 text-left text-xs transition-colors ${
                              item.level >= 3 ? 'pl-4' : 'pl-2'
                            } ${
                              isActive
                                ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-[#58A6FF]'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
                            }`}
                          >
                            {item.text}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
