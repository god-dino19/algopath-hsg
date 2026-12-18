import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  HelpCircle,
  KeyRound,
  Lightbulb,
  ListChecks,
  Plus,
  RotateCcw,
  Scale,
  XCircle,
} from 'lucide-react';
import { ALL_LESSONS, buildLessonContent, getLessonById } from '../data/curriculum';
import { EXAM_INSIGHTS } from '../data/examInsights';
import { fetchLessonDetail } from '../utils/staticContentClient';
import MarkdownMath, { CopyableCodeBlock } from './MarkdownMath';
import MermaidDiagram from './MermaidDiagram';
import {
  BinarySearchVisualizer,
  PrefixSumVisualizer,
  TwoPointersVisualizer,
} from './visualizers';

const VISUALIZERS = {
  PrefixSumVisualizer,
  BinarySearchVisualizer,
  TwoPointersVisualizer,
};

const PLATFORM_ACCENT = {
  VNOJ: 'text-blue-700 dark:text-blue-400',
  CSES: 'text-emerald-700 dark:text-emerald-400',
  Codeforces: 'text-amber-700 dark:text-amber-400',
  LQDOJ: 'text-violet-700 dark:text-violet-400',
  MarisaOJ: 'text-cyan-700 dark:text-cyan-400',
};

const MASTERY_OPTIONS = [
  { id: 'not_started', label: 'Chưa học', icon: Circle },
  { id: 'in_progress', label: 'Chưa chắc chắn', icon: Clock },
  { id: 'completed', label: 'Hoàn thành', icon: CheckCircle2 },
];

const TOP_TABS = [
  { id: 'theory', label: 'Lý thuyết gốc', icon: BookOpen },
  { id: 'keywords', label: 'Nhận diện & Từ khóa', icon: KeyRound },
  { id: 'experience', label: 'Kinh nghiệm cấp đề', icon: Award },
  { id: 'traps', label: 'Bẫy & Cách học kỹ', icon: AlertTriangle },
  { id: 'practice', label: 'Đề thật để luyện', icon: ListChecks },
];

function MasteryControlGroup({ lessonId, status, onChangeStatus, compact = false }) {
  return (
    <div
      role="group"
      aria-label="Trạng thái làm chủ bài học"
      className="flex flex-wrap items-center gap-1.5"
    >
      {MASTERY_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = status === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChangeStatus?.(lessonId, opt.id)}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border font-semibold whitespace-nowrap transition-colors ${
              compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs'
            } ${
              active
                ? opt.id === 'completed'
                  ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#0D1117]'
                  : opt.id === 'in_progress'
                    ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-500/60 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-slate-700 bg-slate-800 text-white dark:border-[#E6EDF3] dark:bg-[#E6EDF3] dark:text-[#0D1117]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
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

function InlineCodeText({ text }) {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('`') && part.endsWith('`') && part.length >= 2 ? (
          <code
            key={idx}
            className="mx-0.5 rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-mono text-[0.9em] font-medium text-slate-900 dark:border-[#30363D] dark:bg-[#21262D] dark:text-[#E6EDF3]"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        )
      )}
    </>
  );
}

function TraceTableStepper({ traceTable }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);

  if (!Array.isArray(traceTable) || traceTable.length === 0) return null;

  const safeIdx = Math.min(stepIdx, traceTable.length - 1);
  const visibleRows = showAll ? traceTable : traceTable.slice(0, safeIdx + 1);

  return (
    <div className="rounded-xl border border-slate-200 bg-white dark:border-[#30363D] dark:bg-[#0D1117]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-[#E6EDF3]">
          <span>Bảng chạy tay (Dry-Run Trace)</span>
          <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums dark:text-[#8B949E]">
            Bước {showAll ? traceTable.length : safeIdx + 1}/{traceTable.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {!showAll && (
            <>
              <button
                type="button"
                disabled={safeIdx <= 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#30363D] dark:bg-[#21262D] dark:text-[#C9D1D9] dark:hover:bg-[#30363D]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Lùi</span>
              </button>
              <button
                type="button"
                disabled={safeIdx >= traceTable.length - 1}
                onClick={() => setStepIdx((i) => Math.min(traceTable.length - 1, i + 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-blue-500 dark:text-[#0D1117] dark:hover:bg-blue-400"
              >
                <span>Bước tiếp</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setStepIdx(0)}
                aria-label="Chạy lại từ bước đầu"
                className="inline-flex cursor-pointer items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-[#30363D] dark:bg-[#21262D] dark:text-[#8B949E] dark:hover:bg-[#30363D]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#21262D] dark:text-[#C9D1D9] dark:hover:bg-[#30363D]"
          >
            {showAll ? 'Chế độ từng bước' : 'Xem toàn bảng'}
          </button>
        </div>
      </div>

      <div className="algo-scroll overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/60 text-slate-500 dark:border-[#30363D] dark:bg-[#161B22]/60 dark:text-[#8B949E]">
              <th className="w-12 px-3.5 py-2 font-mono font-semibold">#</th>
              <th className="px-3.5 py-2 font-semibold">Bước thực thi</th>
              <th className="px-3.5 py-2 font-semibold">Trạng thái biến</th>
              <th className="px-3.5 py-2 font-semibold">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-[#21262D]">
            {visibleRows.map((row, idx) => {
              const isCurrent = !showAll && idx === safeIdx;
              return (
                <tr
                  key={idx}
                  className={
                    isCurrent
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/30'
                      : 'hover:bg-slate-50/60 dark:hover:bg-[#161B22]/60'
                  }
                >
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-400 tabular-nums dark:text-[#8B949E]">
                    {idx + 1}
                  </td>
                  <td className="px-3.5 py-2.5 font-medium text-slate-900 dark:text-[#E6EDF3]">
                    {row.step}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-[12px] text-blue-700 dark:text-blue-400">
                    {row.variables}
                  </td>
                  <td className="px-3.5 py-2.5 leading-relaxed text-slate-600 dark:text-[#8B949E]">
                    {row.note}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ThemisQuizSection({ quiz, lessonId, quizRecord, onQuizPassed }) {
  const [selected, setSelected] = useState({});

  if (!Array.isArray(quiz) || quiz.length === 0) return null;

  const answeredCount = Object.keys(selected).length;
  const correctCount = quiz.reduce(
    (acc, q, idx) => (selected[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const allAnswered = answeredCount === quiz.length;

  const handleSelect = (qIdx, optIdx) => {
    if (selected[qIdx] !== undefined) return;
    const next = { ...selected, [qIdx]: optIdx };
    setSelected(next);

    if (Object.keys(next).length === quiz.length) {
      const totalCorrect = quiz.reduce(
        (acc, q, idx) => (next[idx] === q.correctIndex ? acc + 1 : acc),
        0
      );
      onQuizPassed?.(lessonId, totalCorrect, quiz.length);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-[#30363D] dark:bg-[#0D1117]/80">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
            Kiểm tra phản xạ phòng thi Themis ({quiz.length} câu)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
            Đã trả lời: {answeredCount}/{quiz.length} · Đúng: {correctCount}/{quiz.length}
            {quizRecord?.passed ? ` · Kỷ lục: ${quizRecord.score}/${quizRecord.total}` : ''}
          </p>
        </div>

        {answeredCount > 0 && (
          <button
            type="button"
            onClick={() => setSelected({})}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Làm lại</span>
          </button>
        )}
      </div>

      {allAnswered && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
            correctCount === quiz.length
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300'
          }`}
        >
          <span>
            {correctCount === quiz.length
              ? `Xuất sắc! Bạn trả lời đúng tuyệt đối ${correctCount}/${quiz.length} câu hỏi phòng thi.`
              : `Hoàn thành ${correctCount}/${quiz.length} câu đúng. Hãy đọc kỹ phần giải thích để tránh bẫy Themis.`}
          </span>
        </div>
      )}

      <div className="space-y-4">
        {quiz.map((q, qIdx) => {
          const picked = selected[qIdx];
          const isAnswered = picked !== undefined;
          const isRight = picked === q.correctIndex;

          return (
            <div
              key={qIdx}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-[#30363D] dark:bg-[#0D1117]"
            >
              <div className="mb-3 flex items-start gap-2.5">
                <span className="mt-0.5 font-mono text-xs font-bold text-slate-400 tabular-nums dark:text-[#8B949E]">
                  Q{qIdx + 1}
                </span>
                <div className="min-w-0 flex-1 text-sm leading-relaxed font-semibold text-slate-900 dark:text-[#E6EDF3]">
                  <InlineCodeText text={q.question} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, oIdx) => {
                  const letter = String.fromCharCode(65 + oIdx);
                  const isChosen = picked === oIdx;
                  const isCorrectOpt = oIdx === q.correctIndex;

                  let optStyle =
                    'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50/40 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:border-blue-500';

                  if (isAnswered) {
                    if (isCorrectOpt) {
                      optStyle =
                        'border-emerald-500 bg-emerald-50/90 text-emerald-950 dark:border-emerald-500/60 dark:bg-emerald-950/40 dark:text-emerald-200';
                    } else if (isChosen && !isCorrectOpt) {
                      optStyle =
                        'border-rose-500 bg-rose-50/90 text-rose-950 dark:border-rose-500/60 dark:bg-rose-950/40 dark:text-rose-200';
                    } else {
                      optStyle =
                        'border-slate-200/70 bg-slate-50/40 text-slate-400 dark:border-[#21262D] dark:bg-[#0D1117]/60 dark:text-[#8B949E]/60';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(qIdx, oIdx)}
                      className={`flex min-h-[42px] w-full items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${optStyle}`}
                    >
                      <span className="mt-0.5 shrink-0 font-mono text-xs font-bold">{letter}.</span>
                      <span className="min-w-0 flex-1 leading-relaxed">
                        <InlineCodeText text={opt} />
                      </span>
                      {isAnswered && isCorrectOpt && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {isAnswered && isChosen && !isCorrectOpt && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && q.explanation && (
                <div
                  className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                    isRight
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                  }`}
                >
                  <span className="font-bold">{isRight ? 'Chính xác: ' : 'Giải thích: '}</span>
                  <InlineCodeText text={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EmptyInsightPlaceholder({ lessonId, title, detail }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 dark:border-[#30363D] dark:bg-[#0D1117]/60">
      <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
        Chờ dữ liệu phân tích thật · Bài {lessonId}
      </div>
      <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">{title}</h3>
      <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-[#8B949E]">
        {detail}
      </p>
      <div className="mt-3 font-mono text-[11px] text-slate-500 dark:text-[#8B949E]">
        Nguồn nạp tự động: <code>src/data/examInsights.ts</code> → <code>EXAM_INSIGHTS[&quot;{lessonId}&quot;]</code>
      </div>
    </div>
  );
}

export default function LessonView({
  lessonId,
  onBack,
  status = 'not_started',
  onChangeStatus,
  note = '',
  onSaveNote,
  onAddMistake,
  onOpenLesson,
  onOpenCpproSlug,
  quizRecord = null,
  onQuizPassed,
}) {
  const lesson = getLessonById(lessonId);
  const fallbackContent = useMemo(() => buildLessonContent(lesson), [lesson]);
  const insight = EXAM_INSIGHTS[lessonId] || null;

  const [detail, setDetail] = useState(null);
  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'ready' | 'fallback'
  const [activeTopTab, setActiveTopTab] = useState('theory');
  const [theorySubTab, setTheorySubTab] = useState('core'); // 'core' | 'code' | 'compare' | 'quiz'
  const [showSolution, setShowSolution] = useState(false);

  const [draftNote, setDraftNote] = useState(note);
  const [prevNoteProp, setPrevNoteProp] = useState(note);
  const [savedNotice, setSavedNotice] = useState(false);
  const [mistakeAdded, setMistakeAdded] = useState(false);

  if (note !== prevNoteProp) {
    setPrevNoteProp(note);
    setDraftNote(note);
  }

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchLessonDetail(lessonId, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        setDetail(data);
        setLoadState('ready');
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setDetail(null);
        setLoadState('fallback');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [lessonId]);

  const currentIdx = useMemo(
    () => ALL_LESSONS.findIndex((l) => l.id === lessonId),
    [lessonId]
  );
  const prevLesson = currentIdx > 0 ? ALL_LESSONS[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < ALL_LESSONS.length - 1 ? ALL_LESSONS[currentIdx + 1] : null;

  if (!lesson) {
    return (
      <div className="algo-card p-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại lộ trình
        </button>
        <p className="mt-4 text-sm text-slate-600 dark:text-[#8B949E]">
          Không tìm thấy bài học này.
        </p>
      </div>
    );
  }

  const visualizerKey = detail?.visualizerType || lesson.visualizerType;
  const Visualizer = visualizerKey ? VISUALIZERS[visualizerKey] : null;

  const theoryText = detail?.theory || fallbackContent?.theory || '';
  const codeText = detail?.codeExample?.code || fallbackContent?.code || '';
  const traceTable = detail?.codeExample?.traceTable || [];
  const comparison = detail?.comparison || null;
  const sampleProblem = detail?.sampleProblem || null;
  const themisQuiz = detail?.themisQuiz || [];
  const practiceLinks = detail?.practiceLinks || [];

  const theorySubTabs = [
    { id: 'core', label: 'Lý thuyết & Sơ đồ', icon: BookOpen },
    { id: 'code', label: 'Code & Trace', icon: Code2 },
    ...(comparison ? [{ id: 'compare', label: 'Vét cạn vs Tối ưu', icon: Scale }] : []),
    ...(themisQuiz.length > 0
      ? [
          {
            id: 'quiz',
            label: `Quiz Themis (${themisQuiz.length})`,
            icon: HelpCircle,
            passed: Boolean(quizRecord?.passed),
          },
        ]
      : []),
  ];

  const handleSaveNote = () => {
    onSaveNote?.(lessonId, draftNote);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleQuickMistake = () => {
    onAddMistake?.({
      lessonId,
      type: 'WA',
      title: `Lưu ý bài ${lesson.id}`,
      detail: draftNote.trim() || `Ôn lại bẫy phòng thi của bài ${lesson.title}`,
    });
    setMistakeAdded(true);
    setTimeout(() => setMistakeAdded(false), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Main Lesson Shell */}
      <div className="algo-card p-5 sm:p-7">
        {/* Top Action Bar with 3-State Mastery Selector */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#30363D]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-[#C9D1D9] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>Quay lại lộ trình</span>
            </button>

            {onOpenLesson && (
              <div className="flex items-center gap-1 border-l border-slate-200 pl-2 dark:border-[#30363D]">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && onOpenLesson(prevLesson.id)}
                  title={prevLesson ? `Bài trước: ${prevLesson.id}` : 'Đầu lộ trình'}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Bài trước</span>
                </button>
                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && onOpenLesson(nextLesson.id)}
                  title={nextLesson ? `Bài tiếp: ${nextLesson.id}` : 'Cuối lộ trình'}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
                >
                  <span className="hidden sm:inline">Bài tiếp</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <MasteryControlGroup
            lessonId={lessonId}
            status={status}
            onChangeStatus={onChangeStatus}
          />
        </div>

        {/* Lesson Identity */}
        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-[#8B949E]">
          <span className="font-mono font-bold text-blue-700 dark:text-blue-400">{lesson.id}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.stageTitle}</span>
          {quizRecord?.passed && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                Quiz {quizRecord.score}/{quizRecord.total}
              </span>
            </>
          )}
        </div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-[#E6EDF3]">
          {detail?.title || lesson.title}
        </h1>

        {/* 5 Primary Lesson Tabs */}
        <div
          role="tablist"
          aria-label="Các mục học chuyên sâu của bài học"
          className="algo-scroll mt-5 flex items-center gap-1 overflow-x-auto border-b border-slate-200 pb-2 dark:border-[#30363D]"
        >
          {TOP_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTopTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTopTab(tab.id)}
                className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-[#0D1117]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Loading Skeleton */}
        {loadState === 'loading' ? (
          <div className="mt-6 space-y-4">
            <div className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-[#21262D]" />
            <div className="h-44 animate-pulse rounded-xl bg-slate-100 dark:bg-[#21262D]" />
            <div className="h-32 animate-pulse rounded-xl bg-slate-100 dark:bg-[#21262D]" />
          </div>
        ) : (
          <div className="mt-5">
            {/* TAB 1: Lý thuyết gốc (Theory & Diagram | Code & Trace | Brute vs Optimal | Themis Quiz) */}
            {activeTopTab === 'theory' && (
              <div className="space-y-5">
                <div className="algo-scroll flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/80 p-1.5 dark:border-[#30363D] dark:bg-[#0D1117]/70">
                  {theorySubTabs.map((sub) => {
                    const Icon = sub.icon;
                    const active = theorySubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setTheorySubTab(sub.id)}
                        className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200 dark:bg-[#161B22] dark:text-blue-400 dark:ring-[#30363D]'
                            : 'text-slate-600 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{sub.label}</span>
                        {sub.passed && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {theorySubTab === 'core' && (
                  <div className="space-y-6">
                    {detail?.analogy && (
                      <div className="flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 dark:border-blue-500/30 dark:bg-blue-950/20">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-white text-amber-600 dark:border-blue-500/40 dark:bg-[#161B22] dark:text-amber-400">
                          <Lightbulb className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
                            Trực quan đời thực
                          </div>
                          <p className="text-sm leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
                            {detail.analogy}
                          </p>
                        </div>
                      </div>
                    )}

                    {Visualizer && (
                      <div className="overflow-x-auto">
                        <Visualizer />
                      </div>
                    )}

                    <div className="max-w-[74ch]">
                      <MarkdownMath content={theoryText} />
                    </div>

                    {detail?.mermaidCode && (
                      <MermaidDiagram
                        code={detail.mermaidCode}
                        title={`Sơ đồ luồng thuật toán · Bài ${lesson.id}`}
                      />
                    )}

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setTheorySubTab('code')}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-[#0D1117] dark:hover:bg-blue-400"
                      >
                        <span>Xem Code C++17 & Bảng Trace</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {theorySubTab === 'code' && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="mb-1 text-base font-bold text-slate-900 dark:text-[#E6EDF3]">
                        Code C++17 minh họa chuẩn phòng thi
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-[#8B949E]">
                        Sao chép nhanh hoặc chạy tay từng bước theo bảng Trace ngay bên dưới.
                      </p>
                      <CopyableCodeBlock
                        codeText={codeText}
                        language="cpp"
                        title={`lesson_${lesson.id.replace('-', '_')}.cpp`}
                      />
                    </div>

                    <TraceTableStepper traceTable={traceTable} />
                  </div>
                )}

                {theorySubTab === 'compare' && comparison && (
                  <div className="space-y-4">
                    {comparison.explanation && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4 text-sm leading-relaxed text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117]/70 dark:text-[#C9D1D9]">
                        <span className="font-bold text-slate-900 dark:text-[#E6EDF3]">
                          So sánh độ phức tạp:{' '}
                        </span>
                        {comparison.explanation}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                      <div className="min-w-0">
                        <div className="mb-1 font-mono text-xs font-bold text-rose-700 dark:text-rose-400">
                          CÁCH 1 · VÉT CẠN (BRUTE FORCE / DỄ TLE)
                        </div>
                        <CopyableCodeBlock
                          codeText={comparison.bruteCode}
                          language="cpp"
                          title="brute.cpp"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="mb-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          CÁCH 2 · TỐI ƯU (OPTIMAL / CHUẨN AC)
                        </div>
                        <CopyableCodeBlock
                          codeText={comparison.optimalCode}
                          language="cpp"
                          title="optimal.cpp"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {theorySubTab === 'quiz' && (
                  <ThemisQuizSection
                    quiz={themisQuiz}
                    lessonId={lessonId}
                    quizRecord={quizRecord}
                    onQuizPassed={onQuizPassed}
                  />
                )}
              </div>
            )}

            {/* TAB 2: Nhận diện & Từ khóa */}
            {activeTopTab === 'keywords' && (
              <div className="space-y-4">
                {insight && (insight.triggers?.length > 0 || insight.questionForms?.length > 0) ? (
                  <>
                    {insight.triggers?.length > 0 && (
                      <div className="space-y-2.5">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                          Từ khóa & Dấu hiệu nhận diện trong đề thi thật
                        </h2>
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                          {insight.triggers.map((tr, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-slate-800 dark:border-[#30363D] dark:bg-[#0D1117]/70 dark:text-[#E6EDF3]"
                            >
                              {tr}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {insight.questionForms?.length > 0 && (
                      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#30363D] dark:bg-[#0D1117]">
                        <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-[#C9D1D9]">
                          Dạng câu hỏi & Yêu cầu đề bài thường gặp
                        </h3>
                        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
                          {insight.questionForms.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {insight.distinguish?.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-[#C9D1D9]">
                          Phân biệt với dạng dễ nhầm
                        </h3>
                        <div className="space-y-2">
                          {insight.distinguish.map((d, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
                            >
                              <span className="font-semibold text-slate-900 dark:text-[#E6EDF3]">
                                vs {d.vs}:{' '}
                              </span>
                              <span>{d.signal}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Compact Collapsible Deep-Coaching Cards (Preconditions, False Triggers, Story Mappings) */}
                    <div className="space-y-2">
                      {insight.preconditions?.length > 0 && (
                        <details open className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                          <summary className="cursor-pointer text-xs font-bold tracking-wider text-slate-700 uppercase select-none dark:text-[#E6EDF3]">
                            Điều kiện tiên quyết (Preconditions)
                          </summary>
                          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
                            {insight.preconditions.map((pre, i) => (
                              <li key={i}>{pre}</li>
                            ))}
                          </ul>
                        </details>
                      )}

                      {insight.falseTriggers?.length > 0 && (
                        <details className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-500/30 dark:bg-amber-950/20">
                          <summary className="cursor-pointer text-xs font-bold tracking-wider text-amber-800 uppercase select-none dark:text-amber-300">
                            Bẫy từ khóa giả (False Triggers)
                          </summary>
                          <div className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-[#C9D1D9]">
                            {insight.falseTriggers.map((ft, i) => (
                              <div key={i} className="rounded-lg border border-amber-200/80 bg-white/80 p-2.5 dark:border-amber-500/20 dark:bg-[#161B22]">
                                <div className="font-semibold text-amber-900 dark:text-amber-200">“{ft.phrase}”</div>
                                <div className="mt-0.5">{ft.whyTrap}</div>
                                <div className="mt-0.5 font-semibold text-blue-700 dark:text-[#58A6FF]">→ {ft.actualDirection}</div>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}

                      {insight.storyMappings?.length > 0 && (
                        <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                          <summary className="cursor-pointer text-xs font-bold tracking-wider text-slate-700 uppercase select-none dark:text-[#E6EDF3]">
                            Vỏ bọc câu chuyện đề thi (Story Mappings)
                          </summary>
                          <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-[#C9D1D9]">
                            {insight.storyMappings.map((sm, i) => (
                              <li key={i} className="rounded-lg border border-slate-200 bg-white p-2 dark:border-[#30363D] dark:bg-[#161B22]">
                                <span className="font-semibold text-slate-900 dark:text-[#E6EDF3]">{sm.disguise}</span>
                                <span className="mx-1.5 text-slate-400">→</span>
                                <span>{sm.model}</span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                  </>
                ) : (
                  <EmptyInsightPlaceholder
                    lessonId={lessonId}
                    title="Chưa có dữ liệu từ khóa từ kho 990 đề thật"
                    detail="Cấu trúc nhận diện từ khóa & trích dẫn đề thi cho bài học này đã sẵn sàng."
                  />
                )}
              </div>
            )}

            {/* TAB 3: Kinh nghiệm cấp đề */}
            {activeTopTab === 'experience' && (
              <div className="space-y-4">
                {insight && (insight.constraints?.length > 0 || insight.tiers) ? (
                  <>
                    {insight.constraints?.length > 0 && (
                      <div className="algo-scroll overflow-x-auto rounded-xl border border-slate-200 dark:border-[#30363D]">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 dark:bg-[#0D1117] dark:text-[#8B949E]">
                            <tr>
                              <th className="px-3 py-2 font-semibold">Giới hạn</th>
                              <th className="px-3 py-2 font-semibold">Độ phức tạp mục tiêu</th>
                              <th className="px-3 py-2 font-semibold">Ghi chú C++17</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-[#30363D]">
                            {insight.constraints.map((row, idx) => (
                              <tr key={idx}>
                                <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-[#E6EDF3]">
                                  {row.bound}
                                </td>
                                <td className="px-3 py-2 font-mono text-blue-700 dark:text-[#58A6FF]">
                                  {row.targetComplexity}
                                </td>
                                <td className="px-3 py-2 text-slate-600 dark:text-[#C9D1D9]">
                                  {row.note}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {insight.tiers && (
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {[
                          { key: 'thcs_ts10', label: 'THCS & TS10 Chuyên' },
                          { key: 'hsg_thpt', label: 'HSG THPT' },
                          { key: 'dtqg_voi', label: 'Chọn ĐTQG & VOI' },
                        ]
                          .filter((t) => insight.tiers[t.key])
                          .map((t) => (
                            <div
                              key={t.key}
                              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#30363D] dark:bg-[#0D1117]"
                            >
                              <div className="font-mono text-xs font-bold text-blue-700 uppercase dark:text-blue-400">
                                {t.label}
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
                                {insight.tiers[t.key]}
                              </p>
                            </div>
                          ))}
                      </div>
                    )}

                    {/* Collapsible Subtask Ladder & Combos */}
                    <div className="space-y-2">
                      {insight.subtaskLadder?.length > 0 && (
                        <details open className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                          <summary className="cursor-pointer text-xs font-bold tracking-wider text-slate-700 uppercase select-none dark:text-[#E6EDF3]">
                            Thang ăn điểm Subtask (Subtask Ladder)
                          </summary>
                          <div className="mt-2 space-y-1.5 text-xs">
                            {insight.subtaskLadder.map((sl, i) => (
                              <div key={i} className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-[#30363D] dark:bg-[#161B22]">
                                <span className="font-bold text-slate-900 dark:text-[#E6EDF3]">{sl.tier}</span>
                                <span className="font-mono text-[11px] text-blue-700 dark:text-[#58A6FF]">{sl.bound} · {sl.complexity}</span>
                                <p className="w-full text-slate-600 dark:text-[#C9D1D9]">{sl.approach}</p>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}

                      {insight.combos?.length > 0 && (
                        <details className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-500/30 dark:bg-emerald-950/20">
                          <summary className="cursor-pointer text-xs font-bold tracking-wider text-emerald-800 uppercase select-none dark:text-emerald-300">
                            Phối hợp bài học (Combo Playbook)
                          </summary>
                          <div className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-[#C9D1D9]">
                            {insight.combos.map((cb, i) => (
                              <div key={i} className="rounded-lg border border-emerald-200/80 bg-white/80 p-2.5 dark:border-emerald-500/20 dark:bg-[#161B22]">
                                <div className="font-mono font-bold text-emerald-900 dark:text-emerald-200">
                                  Kết hợp Bài {cb.partnerLesson}
                                </div>
                                <div className="mt-0.5">{cb.trigger}</div>
                                <div className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-[#8B949E]">
                                  Thứ tự code: {cb.codeOrder}
                                </div>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </div>
                  </>
                ) : (
                  <EmptyInsightPlaceholder
                    lessonId={lessonId}
                    title="Chưa có phân bổ theo cấp đề (TS10 · HSG · ĐTQG · VOI)"
                    detail="Mục này hiển thị thống kê giới hạn và biến thể đề theo từng cấp thi."
                  />
                )}
              </div>
            )}

            {/* TAB 4: Bẫy & Cách học kỹ */}
            {activeTopTab === 'traps' && (
              <div className="space-y-4">
                {insight && (insight.pitfalls?.length > 0 || insight.studyProtocol?.length > 0) ? (
                  <>
                    {insight.pitfalls?.length > 0 && (
                      <div className="space-y-2.5">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                          Bẫy WA / TLE / RTE hay gặp trong phòng thi
                        </h2>
                        <ul className="space-y-2">
                          {insight.pitfalls.map((trap, idx) => (
                            <li
                              key={idx}
                              className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-sm leading-relaxed text-slate-800 dark:border-amber-500/30 dark:bg-amber-950/20 dark:text-[#E6EDF3]"
                            >
                              {trap}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {insight.studyProtocol?.length > 0 && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/20">
                        <h3 className="text-xs font-bold tracking-wider text-emerald-800 uppercase dark:text-emerald-300">
                          Quy trình luyện sâu để không quên
                        </h3>
                        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
                          {insight.studyProtocol.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </>
                ) : (
                  <EmptyInsightPlaceholder
                    lessonId={lessonId}
                    title="Chưa có dữ liệu bẫy chuyên sâu từ phân tích kho đề"
                    detail="Bạn vẫn có thể tự ghi lại các bẫy Themis vừa gặp ở khung Ghi chú cá nhân bên dưới."
                  />
                )}
              </div>
            )}

            {/* TAB 5: Đề thật để luyện (Linked CPPro from EXAM_INSIGHTS + Sample Problem + OJ Links) */}
            {activeTopTab === 'practice' && (
              <div className="space-y-6">
                {/* Linked real CPPro problems from EXAM_INSIGHTS */}
                {insight?.realProblems?.length > 0 ? (
                  <div className="space-y-2.5">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                      Đề thi thật trong Kho CPPro ({insight.realProblems.length} bài)
                    </h2>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {insight.realProblems.map((prob) => (
                        <button
                          key={prob.slug}
                          type="button"
                          onClick={() => onOpenCpproSlug?.(prob.slug)}
                          className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/40 dark:border-[#30363D] dark:bg-[#0D1117] dark:hover:border-blue-500"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-blue-700 dark:text-blue-400">
                              <span>{prob.code || prob.slug}</span>
                              {prob.examTitle && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate text-slate-500 dark:text-[#8B949E]">
                                    {prob.examTitle}
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="truncate text-sm font-semibold text-slate-900 dark:text-[#E6EDF3]">
                              {prob.title}
                            </div>
                            {prob.whyItMatches && (
                              <div className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-[#8B949E]">
                                {prob.whyItMatches}
                              </div>
                            )}
                          </div>
                          <FolderOpen className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-600 dark:text-[#8B949E] dark:group-hover:text-blue-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <EmptyInsightPlaceholder
                    lessonId={lessonId}
                    title="Danh sách đề CPPro gắn thẻ tự động chưa được sinh"
                    detail="Hãy luyện ngay Bài tập mẫu và tuyển tập OJ bên dưới."
                  />
                )}

                {/* Existing Sample Problem */}
                {sampleProblem && (
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-[#30363D] dark:bg-[#0D1117]">
                    <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
                      Bài tập mẫu chuẩn Themis
                    </div>

                    {sampleProblem.statement && (
                      <div className="max-w-[74ch]">
                        <MarkdownMath content={sampleProblem.statement} />
                      </div>
                    )}

                    {sampleProblem.analysis && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-[#30363D] dark:bg-[#161B22]">
                        <div className="mb-1 text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">
                          Phân tích hướng giải
                        </div>
                        <MarkdownMath content={sampleProblem.analysis} />
                      </div>
                    )}

                    {sampleProblem.solutionCode && (
                      <div>
                        <button
                          type="button"
                          onClick={() => setShowSolution((v) => !v)}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
                        >
                          {showSolution ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>Ẩn lời giải mẫu C++17</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              <span>Xem lời giải mẫu C++17</span>
                            </>
                          )}
                        </button>

                        {showSolution && (
                          <CopyableCodeBlock
                            codeText={sampleProblem.solutionCode}
                            language="cpp"
                            title={`solution_${lesson.id.replace('-', '_')}.cpp`}
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Existing External OJ Practice Links */}
                {practiceLinks.length > 0 && (
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                        Bài tập thực hành đề xuất (VNOJ · CSES · Codeforces · LQDOJ)
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-[#8B949E]">
                        Làm tối thiểu 2–3 bài ngay sau khi đọc lý thuyết để ghi nhớ phản xạ cài đặt.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {practiceLinks.map((link, idx) => (
                        <a
                          key={idx}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-blue-400 hover:bg-blue-50/40 dark:border-[#30363D] dark:bg-[#0D1117] dark:hover:border-blue-500"
                        >
                          <div className="min-w-0">
                            <div
                              className={`font-mono text-[11px] font-bold ${
                                PLATFORM_ACCENT[link.platform] || 'text-slate-500 dark:text-[#8B949E]'
                              }`}
                            >
                              {link.platform}
                            </div>
                            <div className="truncate text-sm font-semibold text-slate-900 dark:text-[#E6EDF3]">
                              {link.title}
                            </div>
                          </div>
                          <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-600 dark:text-[#8B949E] dark:group-hover:text-blue-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bottom 3-State Mastery & Navigation Bar */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-[#30363D]">
          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-700 dark:text-[#C9D1D9]">
              Đánh dấu mức độ nắm vững bài {lesson.id}:
            </div>
            <MasteryControlGroup
              lessonId={lessonId}
              status={status}
              onChangeStatus={onChangeStatus}
              compact
            />
          </div>

          {onOpenLesson && (
            <div className="flex items-center gap-2">
              {prevLesson && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(prevLesson.id)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Bài {prevLesson.id}</span>
                </button>
              )}
              {nextLesson && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(nextLesson.id)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-[#0D1117] dark:hover:bg-blue-400"
                >
                  <span>Bài {nextLesson.id}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Personal Notes & Quick Mistake Entry */}
      <div className="algo-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
            Ghi chú cá nhân cho bài {lesson.id}
          </h2>
          {onAddMistake && (
            <button
              type="button"
              onClick={handleQuickMistake}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{mistakeAdded ? 'Đã thêm vào Sổ tay lỗi sai' : 'Ghi vào Sổ tay lỗi sai'}</span>
            </button>
          )}
        </div>
        <textarea
          value={draftNote}
          onChange={(e) => setDraftNote(e.target.value)}
          rows={3}
          placeholder="Ghi lại công thức cần nhớ, giới hạn mảng, hoặc bẫy Themis bạn vừa gặp..."
          className="mt-3 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3] dark:placeholder:text-[#8B949E]"
        />
        <div className="mt-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleSaveNote}
            className="min-h-[38px] cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-[#0D1117] dark:hover:bg-blue-400"
          >
            Lưu ghi chú
          </button>
          {savedNotice && (
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Đã lưu vào trình duyệt
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
