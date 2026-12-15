import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  FileWarning,
  GitCompare,
  Layers,
  Lightbulb,
  NotebookPen,
  Play,
  PlusCircle,
  Save,
  Sparkles,
  Table2,
  Target,
  X,
} from 'lucide-react';
import { ALL_LESSONS, CURRICULUM, THT_TIPS_LESSONS, STAGES, compareLessonId } from '../data/curriculum';
import CodeBlock from '../components/CodeBlock';
import MathMarkdown from '../components/MathMarkdown';
import MermaidDiagram from '../components/MermaidDiagram';
import ThemisQuiz from '../components/ThemisQuiz';

const lessonModules = import.meta.glob('../data/lessons/*.json');
const visualizerModules = import.meta.glob('../components/visualizers/index.js', { eager: true });

const STATUS_OPTIONS = [
  {
    value: 'not_started',
    label: 'Chưa học',
    icon: Circle,
    activeClass: 'bg-slate-800 text-white border-slate-800 dark:bg-slate-700 dark:border-white/[0.14]',
  },
  {
    value: 'in_progress',
    label: 'Đang học',
    icon: Clock,
    activeClass: 'bg-amber-500 text-slate-900 dark:text-white border-amber-500',
  },
  {
    value: 'completed',
    label: 'Hoàn thành',
    icon: CheckCircle2,
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
  },
];

const ERROR_TYPES = [
  'TLE - Quá thời gian',
  'MLE - Tràn bộ nhớ',
  'WA - Sai thuật toán',
  'Tràn số (int/long long)',
  'Sai biên mảng / File I/O',
];

const PLATFORM_STYLES = {
  CPPro: 'bg-violet-50 text-violet-700 border-violet-200',
  VNOJ: 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 border-blue-200 dark:border-blue-500/30',
  Codeforces: 'bg-emerald-50 dark:bg-[#1B263B] text-emerald-700 dark:text-[#4ADE80] border-emerald-200 dark:border-[#22C55E]/25',
  CSES: 'bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
  LQDOJ: 'bg-amber-50 dark:bg-[#D97706]/15 text-amber-700 dark:text-[#FCD34D] border-amber-200 dark:border-[#D97706]/35',
};

const PRACTICE_DIFF_STYLES = {
  'Dễ': 'bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
  TB: 'bg-amber-50 dark:bg-[#D97706]/15 text-amber-700 dark:text-[#FCD34D] border-amber-200 dark:border-[#D97706]/35',
  'Khá': 'bg-amber-50 dark:bg-[#D97706]/15 text-amber-700 dark:text-[#FBBF24] border-amber-200 dark:border-[#D97706]/35',
  'Khó': 'bg-rose-50 dark:bg-[#DC2626]/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-[#DC2626]/35',
};

function getPracticeDiff(title = '') {
  const m = title.match(/\(Mức độ:\s*([^)]+)\)/i);
  return m ? m[1].trim() : null;
}

function getVisualizerComponent(visualizerType) {
  if (!visualizerType) return null;
  const mod = visualizerModules['../components/visualizers/index.js'] || {};

  const map = {
    prefix_sum: {
      Component: mod.PrefixSumVisualizer,
      title: 'Mô phỏng Mảng cộng dồn (Prefix Sum)',
    },
    PrefixSumVisualizer: {
      Component: mod.PrefixSumVisualizer,
      title: 'Mô phỏng Mảng cộng dồn (Prefix Sum)',
    },
    binary_search: {
      Component: mod.BinarySearchVisualizer,
      title: 'Mô phỏng Tìm kiếm nhị phân (Binary Search)',
    },
    BinarySearchVisualizer: {
      Component: mod.BinarySearchVisualizer,
      title: 'Mô phỏng Tìm kiếm nhị phân (Binary Search)',
    },
    two_pointers: {
      Component: mod.TwoPointersVisualizer,
      title: 'Mô phỏng Hai con trỏ (Two Pointers)',
    },
    TwoPointersVisualizer: {
      Component: mod.TwoPointersVisualizer,
      title: 'Mô phỏng Hai con trỏ (Two Pointers)',
    },
  };

  return map[visualizerType] || null;
}

function formatVariables(variables) {
  if (variables === null || variables === undefined) return '—';
  if (typeof variables === 'string') return variables;
  if (typeof variables === 'object') {
    return Object.entries(variables)
      .map(([k, v]) => `${k} = ${typeof v === 'object' ? JSON.stringify(v) : v}`)
      .join(', ');
  }
  return String(variables);
}

export default function LessonView({
  lessonId,
  onBack,
  onSelectLesson,
  status = 'not_started',
  onChangeStatus,
  note = '',
  onSaveNote,
  savedQuiz,
  onSaveQuiz,
  onAddMistake,
}) {
  const [loadState, setLoadState] = useState({
    loadedId: null,
    lesson: null,
    notFound: false,
  });

  const [uiLessonId, setUiLessonId] = useState(lessonId);
  const [showSolution, setShowSolution] = useState(false);
  const [noteState, setNoteState] = useState({
    syncKey: `${lessonId}::${note || ''}`,
    draft: note || '',
    saveState: 'idle',
  });

  const [showMistakeForm, setShowMistakeForm] = useState(false);
  const [mistakeProblem, setMistakeProblem] = useState('');
  const [mistakeType, setMistakeType] = useState(ERROR_TYPES[0]);
  const [mistakeTakeaway, setMistakeTakeaway] = useState('');
  const [mistakeSavedBanner, setMistakeSavedBanner] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const noteTimerRef = useRef(null);

  // Reset per-lesson UI state cleanly during render when lessonId changes
  const [practiceFilter, setPracticeFilter] = useState('all');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (uiLessonId !== lessonId) {
    setUiLessonId(lessonId);
    setShowSolution(false);
    setShowMistakeForm(false);
    setMistakeSavedBanner(false);
    setCopiedPrompt(false);
    setPracticeFilter('all');
  }

  const expectedNoteSyncKey = `${lessonId}::${note || ''}`;
  const noteDraft =
    noteState.syncKey === expectedNoteSyncKey ? noteState.draft : note || '';
  const saveState =
    noteState.syncKey === expectedNoteSyncKey ? noteState.saveState : 'idle';

  const loading = loadState.loadedId !== lessonId;
  const lesson = loading ? null : loadState.lesson;
  const notFound = loading ? false : loadState.notFound;

  const isThtTip = useMemo(
    () => THT_TIPS_LESSONS.some((item) => item.id === lessonId),
    [lessonId]
  );

  const orderedCurriculum = useMemo(
    () => [...(isThtTip ? THT_TIPS_LESSONS : CURRICULUM)].sort((a, b) => compareLessonId(a.id, b.id)),
    [isThtTip]
  );

  const currentLessonIndex = useMemo(
    () => orderedCurriculum.findIndex((item) => item.id === lessonId),
    [orderedCurriculum, lessonId]
  );

  const prevLesson =
    currentLessonIndex > 0 ? orderedCurriculum[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < orderedCurriculum.length - 1
      ? orderedCurriculum[currentLessonIndex + 1]
      : null;

  const curriculumMeta = useMemo(
    () => ALL_LESSONS.find((item) => item.id === lessonId) || null,
    [lessonId]
  );

  // Load lesson JSON dynamically
  useEffect(() => {
    let cancelled = false;

    const loadLesson = async () => {
      const targetKey = `../data/lessons/${lessonId}.json`;
      const loader = lessonModules[targetKey];

      if (!loader) {
        await Promise.resolve();
        if (!cancelled) {
          setLoadState({ loadedId: lessonId, lesson: null, notFound: true });
        }
        return;
      }

      try {
        const mod = await loader();
        const data = mod?.default || mod;
        if (!cancelled) {
          if (data && typeof data === 'object') {
            setLoadState({ loadedId: lessonId, lesson: data, notFound: false });
          } else {
            setLoadState({ loadedId: lessonId, lesson: null, notFound: true });
          }
        }
      } catch {
        if (!cancelled) {
          setLoadState({ loadedId: lessonId, lesson: null, notFound: true });
        }
      }
    };

    loadLesson();
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  useEffect(() => {
    return () => {
      if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    };
  }, []);

  const stageInfo = useMemo(() => {
    const stageId = curriculumMeta?.stage ?? lesson?.stage;
    return (
      STAGES.find((s) => s.id === stageId || s.name === lesson?.stage) || null
    );
  }, [lesson, curriculumMeta]);

  const handleNoteChange = (nextValue) => {
    setNoteState({
      syncKey: expectedNoteSyncKey,
      draft: nextValue,
      saveState: 'saving',
    });

    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    noteTimerRef.current = setTimeout(() => {
      if (onSaveNote) {
        onSaveNote(nextValue);
      }
      setNoteState({
        syncKey: `${lessonId}::${nextValue}`,
        draft: nextValue,
        saveState: 'saved',
      });
    }, 500);
  };

  const handleManualSaveNote = () => {
    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    if (onSaveNote) {
      onSaveNote(noteDraft);
    }
    setNoteState({
      syncKey: `${lessonId}::${noteDraft}`,
      draft: noteDraft,
      saveState: 'saved',
    });
  };

  const handleOpenMistakeForm = () => {
    setMistakeProblem(lesson?.title || curriculumMeta?.title || `Bài ${lessonId}`);
    setMistakeType(ERROR_TYPES[0]);
    setMistakeTakeaway('');
    setShowMistakeForm(true);
    setMistakeSavedBanner(false);
  };

  const handleSubmitMistake = (e) => {
    e.preventDefault();
    if (!mistakeProblem.trim() || !mistakeTakeaway.trim()) return;

    if (onAddMistake) {
      onAddMistake({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        lessonId,
        problemName: mistakeProblem.trim(),
        errorType: mistakeType,
        takeaway: mistakeTakeaway.trim(),
        createdAt: new Date().toISOString(),
      });
    }

    setMistakeTakeaway('');
    setShowMistakeForm(false);
    setMistakeSavedBanner(true);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="animate-pulse space-y-5">
          <div className="h-14 rounded-[16px] bg-white/[0.08]/80" />
          <div className="h-32 rounded-[16px] bg-white/[0.08]/70" />
          <div className="h-56 rounded-[16px] bg-white/[0.08]/60" />
        </div>
      </div>
    );
  }

  if (notFound || !lesson) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D97706]/35 bg-[#D97706]/15 text-amber-600">
            <FileWarning className="h-7 w-7" />
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Bài học <span className="font-mono text-blue-600">{lessonId}</span> chưa có dữ liệu
          </h2>

          {curriculumMeta && (
            <p className="mt-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
              {curriculumMeta.title}
              {stageInfo ? ` · ${stageInfo.name}` : ''}
            </p>
          )}

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Nội dung chi tiết cho bài học này chưa được tạo. Để thêm bài học, hãy tạo tệp JSON theo
            đúng cấu trúc chuẩn tại đường dẫn sau:
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-2.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 sm:text-sm">
            <span>src/data/lessons/{lessonId}.json</span>
          </div>

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-slate-900 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white transition hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (lesson.isPlaceholder) {
    const placeholderId = lesson.id || lessonId;
    const placeholderTitle = lesson.title || curriculumMeta?.title || `Bài học ${lessonId}`;
    const rawSyllabus =
      lesson.syllabus || curriculumMeta?.syllabus || 'Chưa có mô tả đề cương.';
    const placeholderSyllabus = Array.isArray(rawSyllabus)
      ? rawSyllabus.join(' • ')
      : rawSyllabus;
    const geminiPrompt = `Xuất bài ${placeholderId} - ${placeholderTitle} theo đúng đề cương: ${placeholderSyllabus}`;

    const handleCopyGeminiPrompt = async () => {
      try {
        await navigator.clipboard.writeText(geminiPrompt);
        setCopiedPrompt(true);
        setTimeout(() => setCopiedPrompt(false), 2000);
      } catch {
        // Ignore clipboard errors in restricted environments
      }
    };

    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-100 dark:bg-[#1B263B] hover:text-slate-900 dark:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại Dashboard</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {stageInfo && (
                <span className="rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {stageInfo.name}
                </span>
              )}
              <span className="rounded-lg border border-amber-200 dark:border-[#D97706]/35 bg-amber-50 dark:bg-[#D97706]/15 px-2.5 py-1 font-mono text-xs font-semibold text-amber-700 dark:text-[#FBBF24]">
                {placeholderId} · Đang chờ biên soạn
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 text-blue-600">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                {placeholderTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Bài học này đang ở trạng thái khung chờ. Bạn có thể dùng lệnh bên dưới để đúc nội dung chuẩn JSON.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-5">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
              <BookOpen className="h-4 w-4 text-blue-600" />
              <span>Đề cương kiến thức trọng tâm</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
              {placeholderSyllabus}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Đường dẫn tệp bài học:</div>
            <code className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
              src/data/lessons/{placeholderId}.json
            </code>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCopyGeminiPrompt}
              className={`inline-flex items-center gap-2 rounded-xl border-[1.5px] px-5 py-2.5 text-sm font-semibold transition ${
                copiedPrompt
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-900 bg-slate-900 text-slate-900 dark:text-white hover:bg-slate-800'
              }`}
            >
              {copiedPrompt ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Đã copy lệnh!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy lệnh đúc bài cho Gemini</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const visualizerEntry = getVisualizerComponent(lesson.visualizerType);
  const VisualizerComponent = visualizerEntry?.Component || null;
  const traceTable = Array.isArray(lesson.codeExample?.traceTable)
    ? lesson.codeExample.traceTable
    : [];
  const hasComparison = Boolean(lesson.comparison?.bruteCode);
  const practiceLinks = Array.isArray(lesson.practiceLinks) ? lesson.practiceLinks : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 pb-16">
      {/* Top Navigation & Status Bar */}
      <header className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-100 dark:bg-[#1B263B] hover:text-slate-900 dark:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Trạng thái bài học">
            {STATUS_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeStatus && onChangeStatus(opt.value)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-[1.5px] px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? opt.activeClass
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-50 dark:bg-[#0B1120]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-blue-700">
            Bài {lesson.id || lessonId}
          </span>
          {stageInfo && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1B263B] px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Layers className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>{stageInfo.name}</span>
            </span>
          )}
          {curriculumMeta?.estimatedTime && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <span>{curriculumMeta.estimatedTime}</span>
            </span>
          )}
        </div>

        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {lesson.title || curriculumMeta?.title || `Bài học ${lessonId}`}
        </h1>
      </header>

      {/* KHỐI 1 — Ví dụ đời thường */}
      {lesson.analogy && (
        <section className="rounded-[16px] border border-blue-200 dark:border-blue-500/30 border-l-4 border-l-blue-600 bg-blue-50 dark:bg-blue-500/15 p-5 sm:p-6">
          <div className="mb-2.5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <Lightbulb className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                Khối 1 · Góc nhìn trực quan
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Ví dụ đời thường</h2>
            </div>
          </div>
          <div className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
            <MathMarkdown content={lesson.analogy} />
          </div>
        </section>
      )}

      {/* KHỐI 2 — Kiến thức cốt lõi & Sơ đồ trực quan */}
      <section className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 dark:border-white/[0.06] pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#1B263B] text-indigo-600">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div>
            <span className="text-[11px] font-bold tracking-wider text-indigo-600 uppercase">
              Khối 2 · Lý thuyết trọng tâm
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Kiến thức cốt lõi & Sơ đồ trực quan</h2>
          </div>
        </div>

        <MathMarkdown content={lesson.theory} />

        {lesson.mermaidCode && (
          <div className="mt-5">
            <MermaidDiagram chart={lesson.mermaidCode} />
          </div>
        )}
      </section>

      {/* KHỐI BỔ SUNG — Mô phỏng tương tác */}
      {visualizerEntry && (
        <section className="rounded-[16px] border-[1.5px] border-blue-300 bg-gradient-to-b from-blue-50/70 to-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Play className="h-4 w-4" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
                  <Sparkles className="h-3 w-3" />
                  Tương tác trực quan
                </span>
                <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{visualizerEntry.title}</h2>
              </div>
            </div>
          </div>

          {VisualizerComponent ? (
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-3 sm:p-4">
              <VisualizerComponent />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-blue-300 bg-white/90 dark:bg-[#131C2E]/90 p-5 text-center text-sm text-slate-600 dark:text-slate-300">
              Mô phỏng tương tác (<code className="font-mono text-blue-700">{lesson.visualizerType}</code>) đang
              được khởi tạo từ <code className="font-mono">src/components/visualizers/index.js</code>.
            </div>
          )}
        </section>
      )}

      {/* KHỐI 3 — Code C++ minh họa & Bảng chạy tay (Trace Table) */}
      {lesson.codeExample?.code && (
        <section className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 dark:border-white/[0.06] pb-3.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#1B263B] text-slate-800 dark:text-slate-100">
              <Code2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Khối 3 · Cài đặt chuẩn
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Code C++ minh họa & Bảng chạy tay (Trace Table)
              </h2>
            </div>
          </div>

          <CodeBlock code={lesson.codeExample.code} title="Code C++ minh họa" language="cpp" />

          {traceTable.length > 0 && (
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                <Table2 className="h-4 w-4 text-blue-600" />
                <span>Bảng chạy tay từng bước (Trace Table)</span>
              </div>
              <div className="overflow-x-auto rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">
                      <th className="w-24 px-4 py-3">Bước</th>
                      <th className="px-4 py-3">Trạng thái biến</th>
                      <th className="px-4 py-3">Giải thích / Ghi chú</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white dark:bg-[#131C2E]">
                    {traceTable.map((row, idx) => (
                      <tr key={idx} className="transition hover:bg-blue-50 dark:bg-blue-500/15">
                        <td className="px-4 py-3 align-top font-mono text-xs font-bold text-blue-700">
                          {row.step ?? idx + 1}
                        </td>
                        <td className="px-4 py-3 align-top font-mono text-xs text-slate-800 dark:text-slate-100">
                          {formatVariables(row.variables)}
                        </td>
                        <td className="px-4 py-3 align-top text-slate-700 dark:text-slate-200">{row.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* KHỐI 4 — So sánh Code Trâu vs. Code Tối ưu */}
      {hasComparison && (
        <section className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 dark:border-white/[0.06] pb-3.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D97706]/15 text-amber-600">
              <GitCompare className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[11px] font-bold tracking-wider text-amber-600 uppercase">
                Khối 4 · Tối ưu độ phức tạp
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                So sánh Code Trâu (TLE) vs. Code Tối ưu (AC)
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[16px] border-[1.5px] border-amber-300 dark:border-amber-500/35 bg-amber-50/80 dark:bg-amber-500/10 p-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-amber-900 dark:text-amber-300">Cách 1: Vét cạn (Code Trâu)</span>
                <span className="rounded-md bg-amber-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  TLE
                </span>
              </div>
              <CodeBlock code={lesson.comparison.bruteCode} title="Code Trâu" language="cpp" />
            </div>

            <div className="rounded-[16px] border-[1.5px] border-emerald-300 dark:border-emerald-500/35 bg-emerald-50/80 dark:bg-emerald-500/10 p-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-900 dark:text-emerald-300">Cách 2: Thuật toán Tối ưu</span>
                <span className="rounded-md bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  AC
                </span>
              </div>
              <CodeBlock
                code={lesson.comparison.optimalCode || ''}
                title="Code Tối ưu"
                language="cpp"
              />
            </div>
          </div>

          {lesson.comparison.explanation && (
            <div className="mt-4 rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] p-4">
              <p className="mb-1 text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">
                Phân tích độ phức tạp
              </p>
              <MathMarkdown content={lesson.comparison.explanation} />
            </div>
          )}
        </section>
      )}

      {/* KHỐI 5 — Bài tập mẫu giải chi tiết */}
      {lesson.sampleProblem && (
        <section className="rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 dark:border-white/[0.06] pb-3.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/15 text-emerald-600">
              <Target className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-[11px] font-bold tracking-wider text-emerald-600 uppercase">
                Khối 5 · Áp dụng thực chiến
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Bài tập mẫu giải chi tiết</h2>
            </div>
          </div>

          <div className="rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-4 sm:p-5">
            <p className="mb-2 text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400 uppercase">Đề bài</p>
            <MathMarkdown content={lesson.sampleProblem.statement} />
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowSolution((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl border-[1.5px] px-4 py-2.5 text-sm font-semibold transition ${
                showSolution
                  ? 'border-slate-300 dark:border-white/[0.14] bg-slate-100 dark:bg-[#1B263B] text-slate-800 dark:text-slate-100 hover:bg-white/[0.08]'
                  : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {showSolution ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  <span>Ẩn phân tích & Code mẫu</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  <span>Xem phân tích & Code mẫu</span>
                </>
              )}
            </button>
          </div>

          {showSolution && (
            <div className="mt-5 space-y-4 border-t border-slate-100 dark:border-white/[0.06] pt-5">
              {lesson.sampleProblem.analysis && (
                <div className="rounded-xl border-[1.5px] border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 p-4">
                  <p className="mb-1.5 text-xs font-bold tracking-wide text-blue-700 dark:text-[#4ADE80] uppercase">
                    Phân tích hướng nghĩ
                  </p>
                  <MathMarkdown content={lesson.sampleProblem.analysis} />
                </div>
              )}

              {lesson.sampleProblem.solutionCode && (
                <CodeBlock
                  code={lesson.sampleProblem.solutionCode}
                  title="Lời giải chuẩn (.INP / .OUT)"
                  language="cpp"
                />
              )}
            </div>
          )}
        </section>
      )}

      {/* KHỐI 6 — Góc Bẫy Themis, Thực hành & Ghi chú */}
      <section className="space-y-6 rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-white/[0.06] pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DC2626]/15 text-rose-600">
            <NotebookPen className="h-4.5 w-4.5" />
          </div>
          <div>
            <span className="text-[11px] font-bold tracking-wider text-rose-600 uppercase">
              Khối 6 · Luyện tập & Ghi nhớ
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Góc Bẫy Themis, Thực hành & Ghi chú
            </h2>
          </div>
        </div>

        {/* Trắc nghiệm Bẫy Themis */}
        <div>
          <ThemisQuiz
            questions={lesson.themisQuiz || []}
            savedAnswers={savedQuiz}
            onAnswersChange={(nextAns) => {
              onSaveQuiz?.(nextAns);
              const totalQ = (lesson.themisQuiz || []).length;
              const answeredQ = Object.keys(nextAns || {}).length;
              if (totalQ > 0 && answeredQ >= totalQ && status !== 'completed') {
                onChangeStatus?.(lessonId, 'completed');
              } else if (answeredQ > 0 && status === 'not_started') {
                onChangeStatus?.(lessonId, 'in_progress');
              }
            }}
          />
        </div>

        {/* Danh sách bài tập thực hành */}
        {practiceLinks.length > 0 && (() => {
          const availableDiffs = ['Dễ', 'TB', 'Khá', 'Khó'].filter((d) =>
            practiceLinks.some((l) => getPracticeDiff(l.title) === d)
          );
          const visibleLinks =
            practiceFilter === 'all'
              ? practiceLinks
              : practiceLinks.filter((l) => getPracticeDiff(l.title) === practiceFilter);

          return (
            <div className="border-t border-slate-100 dark:border-white/[0.06] pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Bài tập thực hành đề xuất
                  </h3>
                  <span className="rounded-full bg-slate-100 dark:bg-[#1B263B] border border-slate-200 dark:border-white/[0.08] px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {visibleLinks.length}/{practiceLinks.length}
                  </span>
                </div>

                {availableDiffs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['all', ...availableDiffs].map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setPracticeFilter(diff)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                          practiceFilter === diff
                            ? 'border-slate-900 bg-slate-900 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:bg-[#0B1120]'
                        }`}
                      >
                        {diff === 'all' ? 'Tất cả' : diff}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {visibleLinks.map((link, idx) => {
                  const badgeClass =
                    PLATFORM_STYLES[link.platform] ||
                    'bg-slate-100 dark:bg-[#1B263B] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/[0.08]';
                  const diffLabel = getPracticeDiff(link.title);
                  const diffClass =
                    (diffLabel && PRACTICE_DIFF_STYLES[diffLabel]) ||
                    'bg-slate-100 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]';
                  const cleanTitle = link.title.replace(/\s*\(Mức độ:\s*[^)]+\)\s*/i, '').trim();

                  return (
                    <a
                      key={link.url || idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 px-4 py-3 transition hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50 dark:bg-blue-500/15 hover:shadow-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${badgeClass}`}
                          >
                            {link.platform || 'Online Judge'}
                          </span>
                          {diffLabel && (
                            <span
                              className={`inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold ${diffClass}`}
                            >
                              {diffLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 truncate text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-700">
                          {cleanTitle}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400 transition group-hover:text-blue-600" />
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Ghi chú cá nhân */}
        <div className="border-t border-slate-100 dark:border-white/[0.06] pt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="lesson-personal-note" className="text-sm font-bold text-slate-900 dark:text-white">
              Ghi chú cá nhân
            </label>
            <div className="flex items-center gap-2">
              {saveState === 'saving' && (
                <span className="text-xs text-slate-500 dark:text-slate-400">Đang tự lưu...</span>
              )}
              {saveState === 'saved' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                  <Check className="h-3.5 w-3.5" />
                  Đã lưu
                </span>
              )}
              <button
                type="button"
                onClick={handleManualSaveNote}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:border-blue-300 hover:bg-blue-50 dark:bg-blue-500/15 hover:text-blue-700"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Lưu ghi chú</span>
              </button>
            </div>
          </div>
          <textarea
            id="lesson-personal-note"
            rows={4}
            value={noteDraft}
            onChange={(e) => handleNoteChange(e.target.value)}
            placeholder="Ghi lại công thức quan trọng, lưu ý biên mảng, hoặc những điểm bạn dễ quên ở bài này..."
            className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 p-3.5 text-sm leading-relaxed text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-400 focus:border-blue-500 focus:bg-white dark:bg-[#131C2E] focus:outline-none"
          />
        </div>

        {/* Nút mở form nhanh Ghi lỗi sai vào Sổ tay */}
        <div className="border-t border-slate-100 dark:border-white/[0.06] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Vừa dính lỗi khi nộp bài?</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lưu ngay vào Sổ tay lỗi sai để không bao giờ lặp lại khi đi thi HSG.
              </p>
            </div>
            <button
              type="button"
              onClick={showMistakeForm ? () => setShowMistakeForm(false) : handleOpenMistakeForm}
              className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-rose-200 dark:border-[#DC2626]/35 bg-rose-50 dark:bg-[#DC2626]/15 px-4 py-2 text-sm font-semibold text-rose-700 dark:text-rose-300 transition hover:border-rose-300 hover:bg-rose-100 dark:hover:bg-[#DC2626]/25"
            >
              {showMistakeForm ? (
                <>
                  <X className="h-4 w-4" />
                  <span>Đóng form</span>
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4" />
                  <span>Ghi lỗi sai vào Sổ tay</span>
                </>
              )}
            </button>
          </div>

          {mistakeSavedBanner && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-blue-500/30 bg-emerald-50 dark:bg-blue-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-[#4ADE80]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Đã thêm lỗi sai vào Sổ tay thành công!</span>
            </div>
          )}

          {showMistakeForm && (
            <form
              onSubmit={handleSubmitMistake}
              className="mt-4 space-y-3.5 rounded-[16px] border-[1.5px] border-[#DC2626]/35 bg-[#DC2626]/15 p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Tên bài / Chủ đề
                  </label>
                  <input
                    type="text"
                    required
                    value={mistakeProblem}
                    onChange={(e) => setMistakeProblem(e.target.value)}
                    placeholder="VD: VNOJ - NKSEQ"
                    className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:border-rose-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Loại lỗi
                  </label>
                  <select
                    value={mistakeType}
                    onChange={(e) => setMistakeType(e.target.value)}
                    className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:border-rose-400 focus:outline-none"
                  >
                    {ERROR_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Bài học rút ra
                </label>
                <textarea
                  rows={2}
                  required
                  value={mistakeTakeaway}
                  onChange={(e) => setMistakeTakeaway(e.target.value)}
                  placeholder="Mô tả ngắn nguyên nhân gây lỗi và cách phòng tránh lần sau..."
                  className="w-full rounded-xl border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-3 text-sm text-slate-800 dark:text-slate-100 focus:border-rose-400 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMistakeForm(false)}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:bg-[#0B1120]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                >
                  Lưu vào Sổ tay
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Điều hướng Bài trước / Bài tiếp theo */}
      {(prevLesson || nextLesson) && onSelectLesson && (
        <nav
          aria-label="Điều hướng bài học"
          className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2"
        >
          {prevLesson ? (
            <button
              type="button"
              onClick={() => onSelectLesson(prevLesson.id)}
              className="group flex items-center gap-3 rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-4 text-left shadow-xs transition hover:border-slate-300 dark:border-white/[0.14] hover:shadow-[3px_3px_0px_0px_#1E293B] cursor-pointer"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 transition group-hover:border-blue-200 dark:border-blue-500/30 group-hover:bg-blue-50 dark:bg-blue-500/15 group-hover:text-[#2563EB] dark:text-blue-400">
                <ArrowLeft className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  ← Bài trước
                </div>
                <div className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#2563EB] dark:text-blue-400">
                  <span className="mr-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {prevLesson.id}
                  </span>
                  {prevLesson.title}
                </div>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextLesson ? (
            <button
              type="button"
              onClick={() => onSelectLesson(nextLesson.id)}
              className="group flex items-center justify-end gap-3 rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-4 text-right shadow-xs transition hover:border-slate-300 dark:border-white/[0.14] hover:shadow-[3px_3px_0px_0px_#1E293B] cursor-pointer"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Bài tiếp theo →
                </div>
                <div className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#2563EB] dark:text-blue-400">
                  <span className="mr-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {nextLesson.id}
                  </span>
                  {nextLesson.title}
                </div>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 transition group-hover:border-blue-200 dark:border-blue-500/30 group-hover:bg-blue-50 dark:bg-blue-500/15 group-hover:text-[#2563EB] dark:text-blue-400">
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}
        </nav>
      )}

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Lên đầu trang"
          title="Lên đầu trang"
          className="fixed bottom-6 right-6 z-40 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 dark:border-white/[0.15] bg-white dark:bg-[#131C2E] text-slate-800 dark:text-slate-100 shadow-lg transition hover:-translate-y-0.5 hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] cursor-pointer"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
