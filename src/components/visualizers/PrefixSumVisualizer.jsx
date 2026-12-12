import { useCallback, useMemo, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { VisualizerControls } from './VisualizerControls';

const ARRAY_A = [3, 1, 4, 2, 5, 2]; // 1-based: indices 1..6
const FULL_PREFIX = [0, 3, 4, 8, 10, 15, 17]; // P[0..6]
const QUERY_PRESETS = [
  { label: '[2, 5]', l: 2, r: 5 },
  { label: '[1, 4]', l: 1, r: 4 },
  { label: '[3, 6]', l: 3, r: 6 },
  { label: '[4, 4]', l: 4, r: 4 },
];

function buildConstructionSteps() {
  const steps = [
    {
      currentI: null,
      prefixValues: [0, null, null, null, null, null, null],
      formula: 'P[0] = 0',
      explanation:
        'Khởi tạo P[0] = 0 (tổng của 0 phần tử đầu tiên). Giá trị mốc 0 này rất quan trọng để khi truy vấn đoạn bắt đầu từ L = 1, ta vẫn dùng được công thức P[R] - P[0] mà không cần xét trường hợp riêng.',
    },
  ];

  const running = [0, null, null, null, null, null, null];
  for (let i = 1; i <= ARRAY_A.length; i += 1) {
    const prev = running[i - 1];
    const val = ARRAY_A[i - 1];
    const next = prev + val;
    running[i] = next;

    steps.push({
      currentI: i,
      prefixValues: [...running],
      formula: `P[${i}] = P[${i - 1}] + A[${i}] = ${prev} + ${val} = ${next}`,
      explanation: `Tính P[${i}]: lấy tổng cộng dồn trước đó P[${i - 1}] = ${prev} (ô xanh dương) cộng với phần tử hiện tại A[${i}] = ${val} (ô vàng), ta thu được P[${i}] = ${next} (ô xanh lá).`,
    });
  }

  steps.push({
    currentI: null,
    completed: true,
    prefixValues: [...running],
    formula: 'Hoàn thành mảng cộng dồn P[0..6] trong O(N)',
    explanation:
      'Đã xây dựng xong toàn bộ mảng cộng dồn P! Từ giờ, mọi truy vấn tính tổng đoạn [L, R] bất kỳ đều chỉ tốn O(1) với công thức P[R] - P[L - 1]. Hãy chuyển sang tab "Truy vấn đoạn [L, R]" để thử ngay!',
  });

  return steps;
}

function buildQuerySteps(l, r) {
  const segmentValues = ARRAY_A.slice(l - 1, r);
  const sumResult = FULL_PREFIX[r] - FULL_PREFIX[l - 1];

  return [
    {
      stage: 'select_segment',
      explanation: `Ta muốn tính nhanh tổng các phần tử trên đoạn [${l}..${r}] của mảng A: ${segmentValues.join(' + ')}. Thay vì cộng từng phần tử mất O(N), ta sẽ dùng mảng cộng dồn P đã xây sẵn.`,
    },
    {
      stage: 'lookup_prefix',
      explanation: `Tra cứu đúng 2 ô trong mảng P: P[${r}] = ${FULL_PREFIX[r]} (tổng từ 1 đến ${r}) và P[${l - 1}] = ${FULL_PREFIX[l - 1]} (phần tổng thừa từ 1 đến ${l - 1} nằm trước L).`,
    },
    {
      stage: 'compute_result',
      explanation: `Lấy P[${r}] - P[${l - 1}] = ${FULL_PREFIX[r]} - ${FULL_PREFIX[l - 1]} = ${sumResult}. Khớp hoàn toàn với phép cộng trực tiếp (${segmentValues.join(' + ')} = ${sumResult}) nhưng chỉ mất đúng 1 phép trừ O(1)!`,
    },
  ];
}

export function PrefixSumVisualizer() {
  const [activeTab, setActiveTab] = useState('build');
  const [buildStepIndex, setBuildStepIndex] = useState(0);
  const [queryL, setQueryL] = useState(2);
  const [queryR, setQueryR] = useState(5);
  const [queryStepIndex, setQueryStepIndex] = useState(2); // Show instant result by default
  const [isPlaying, setIsPlaying] = useState(false);

  const buildSteps = useMemo(() => buildConstructionSteps(), []);
  const querySteps = useMemo(() => buildQuerySteps(queryL, queryR), [queryL, queryR]);

  const isBuildTab = activeTab === 'build';
  const stepIndex = isBuildTab ? buildStepIndex : queryStepIndex;
  const totalSteps = isBuildTab ? buildSteps.length : querySteps.length;

  const setCurrentStep = useCallback(
    (updater) => {
      if (isBuildTab) {
        setBuildStepIndex(updater);
      } else {
        setQueryStepIndex(updater);
      }
    },
    [isBuildTab],
  );

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, [setCurrentStep]);

  const handleNext = useCallback(() => {
    setCurrentStep((prev) => {
      if (prev >= totalSteps - 1) {
        setIsPlaying(false);
        return prev;
      }
      const next = prev + 1;
      if (next >= totalSteps - 1) {
        setIsPlaying(false);
      }
      return next;
    });
  }, [setCurrentStep, totalSteps]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && stepIndex >= totalSteps - 1) {
        setCurrentStep(0);
        return true;
      }
      return !prev;
    });
  }, [stepIndex, totalSteps, setCurrentStep]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
  }, [setCurrentStep]);

  const handleSwitchTab = (tab) => {
    setIsPlaying(false);
    setActiveTab(tab);
    if (tab === 'query') {
      setQueryStepIndex(2);
    }
  };

  const handleSelectL = (newL) => {
    setIsPlaying(false);
    setQueryL(newL);
    if (newL > queryR) {
      setQueryR(newL);
    }
    setQueryStepIndex(2);
  };

  const handleSelectR = (newR) => {
    setIsPlaying(false);
    setQueryR(newR);
    if (newR < queryL) {
      setQueryL(newR);
    }
    setQueryStepIndex(2);
  };

  const handlePreset = (l, r) => {
    setIsPlaying(false);
    setQueryL(l);
    setQueryR(r);
    setQueryStepIndex(2);
  };

  const currentBuildStep = buildSteps[buildStepIndex];
  const currentQueryStep = querySteps[queryStepIndex];
  const prefixToDisplay = isBuildTab ? currentBuildStep.prefixValues : FULL_PREFIX;
  const querySum = FULL_PREFIX[queryR] - FULL_PREFIX[queryL - 1];
  const showPrefixHighlights = !isBuildTab && queryStepIndex >= 1;

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] shadow-sm">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-3 sm:px-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Trực quan hóa Mảng cộng dồn (Prefix Sum)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Đánh chỉ số 1-based cho mảng A[1..6] và mảng cộng dồn P[0..6]
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] p-1">
          <button
            type="button"
            onClick={() => handleSwitchTab('build')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              isBuildTab
                ? 'bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-[#1B263B] hover:text-slate-900 dark:text-white'
            }`}
          >
            Xây mảng P
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('query')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              !isBuildTab
                ? 'bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-[#1B263B] hover:text-slate-900 dark:text-white'
            }`}
          >
            Truy vấn đoạn [L, R]
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-5 p-4 sm:p-6">
        {/* Query Range Selector (only on query tab) */}
        {!isBuildTab && (
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Chọn L:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <button
                      key={`l-${idx}`}
                      type="button"
                      onClick={() => handleSelectL(idx)}
                      className={`h-7 w-7 rounded-lg border font-mono text-xs font-bold transition ${
                        queryL === idx
                          ? 'border-sky-600 bg-sky-600 text-slate-900 dark:text-white'
                          : 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:bg-[#1B263B]'
                      }`}
                    >
                      {idx}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Chọn R:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <button
                      key={`r-${idx}`}
                      type="button"
                      onClick={() => handleSelectR(idx)}
                      className={`h-7 w-7 rounded-lg border font-mono text-xs font-bold transition ${
                        queryR === idx
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:bg-[#1B263B]'
                      }`}
                    >
                      {idx}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Mẫu nhanh:</span>
              {QUERY_PRESETS.map((preset) => {
                const isSelected = queryL === preset.l && queryR === preset.r;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handlePreset(preset.l, preset.r)}
                    className={`rounded-lg border px-2 py-1 font-mono text-xs font-semibold transition ${
                      isSelected
                        ? 'border-slate-300 dark:border-white/[0.14] bg-slate-800 text-slate-900 dark:text-white'
                        : 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-[#1B263B]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Arrays Grid */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[460px] space-y-3">
            {/* Index Header Row */}
            <div className="grid grid-cols-[64px_repeat(7,minmax(48px,1fr))] items-center gap-2 text-center">
              <div className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Chỉ số i
              </div>
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={`idx-${idx}`} className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                  {idx}
                </div>
              ))}
            </div>

            {/* Array A Row */}
            <div className="grid grid-cols-[64px_repeat(7,minmax(48px,1fr))] items-center gap-2">
              <div className="font-mono text-sm font-bold text-slate-800 dark:text-slate-100">A[i]</div>

              {/* A[0] placeholder */}
              <div className="flex h-12 items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] font-mono text-sm text-slate-600 dark:text-slate-300">
                —
              </div>

              {ARRAY_A.map((val, zeroIdx) => {
                const idx = zeroIdx + 1;
                const isBuildActiveA = isBuildTab && currentBuildStep.currentI === idx;
                const isInQueryRange = !isBuildTab && idx >= queryL && idx <= queryR;

                let cellClass = 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-800 dark:text-slate-100';
                if (isBuildActiveA) {
                  cellClass =
                    'border-amber-500 bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 ring-2 ring-amber-300 dark:ring-amber-500/40 scale-[1.03]';
                } else if (isInQueryRange) {
                  cellClass = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200';
                }

                return (
                  <div
                    key={`a-${idx}`}
                    className={`relative flex h-12 items-center justify-center rounded-xl border-2 font-mono text-base font-bold transition-all duration-200 ${cellClass}`}
                  >
                    {val}
                    {!isBuildTab && idx === queryL && (
                      <span className="absolute -top-2.5 left-1 rounded bg-sky-600 px-1 py-0.5 font-mono text-[10px] leading-none font-bold text-white">
                        L
                      </span>
                    )}
                    {!isBuildTab && idx === queryR && (
                      <span className="absolute -top-2.5 right-1 rounded bg-emerald-600 px-1 py-0.5 font-mono text-[10px] leading-none font-bold text-white">
                        R
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Array P Row */}
            <div className="grid grid-cols-[64px_repeat(7,minmax(48px,1fr))] items-center gap-2">
              <div className="font-mono text-sm font-bold text-slate-800 dark:text-slate-100">P[i]</div>

              {prefixToDisplay.map((val, idx) => {
                const isBuildPrevP = isBuildTab && currentBuildStep.currentI !== null && idx === currentBuildStep.currentI - 1;
                const isBuildCurrP = isBuildTab && currentBuildStep.currentI === idx;
                const isBuildInitP0 = isBuildTab && buildStepIndex === 0 && idx === 0;
                const isQueryPR = showPrefixHighlights && idx === queryR;
                const isQueryPLMinus1 = showPrefixHighlights && idx === queryL - 1;

                let cellClass = 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] text-slate-500 dark:text-slate-400';
                if (val !== null) {
                  cellClass = 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-800 dark:text-slate-100';
                }
                if (isBuildInitP0 || isBuildCurrP || isQueryPR) {
                  cellClass =
                    'border-emerald-500 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-300 dark:ring-emerald-500/40 scale-[1.03]';
                } else if (isBuildPrevP) {
                  cellClass =
                    'border-sky-500 bg-sky-100 dark:bg-sky-500/20 text-sky-900 dark:text-sky-200 ring-2 ring-sky-300 dark:ring-sky-500/40 scale-[1.03]';
                } else if (isQueryPLMinus1) {
                  cellClass =
                    'border-rose-500 bg-rose-100 dark:bg-rose-500/20 text-rose-900 dark:text-rose-200 ring-2 ring-rose-300 dark:ring-rose-500/40 scale-[1.03]';
                }

                return (
                  <div key={`p-${idx}`} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-12 w-full items-center justify-center rounded-xl border-2 font-mono text-base font-bold transition-all duration-200 ${cellClass}`}
                    >
                      {val === null ? '?' : val}
                    </div>
                    <div className="flex min-h-[20px] items-center justify-center">
                      {isBuildPrevP && (
                        <span className="rounded bg-sky-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-900 dark:text-white">
                          P[i-1]
                        </span>
                      )}
                      {isBuildCurrP && (
                        <span className="rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          P[i]
                        </span>
                      )}
                      {isQueryPR && (
                        <span className="rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          P[R]
                        </span>
                      )}
                      {isQueryPLMinus1 && (
                        <span className="rounded bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          P[L-1]
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Formula Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-2.5">
          {isBuildTab ? (
            <>
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Công thức bước hiện tại
              </span>
              <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {currentBuildStep.formula}
              </span>
            </>
          ) : (
            <>
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Kết quả truy vấn [{queryL}, {queryR}]
              </span>
              <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                Tổng({queryL}, {queryR}) ={' '}
                <span className="text-[#2563EB] dark:text-blue-400">P[{queryR}]</span> −{' '}
                <span className="text-rose-600 dark:text-rose-300">P[{queryL - 1}]</span> ={' '}
                <span className="text-[#2563EB] dark:text-blue-400">{FULL_PREFIX[queryR]}</span> −{' '}
                <span className="text-rose-600 dark:text-rose-300">{FULL_PREFIX[queryL - 1]}</span> ={' '}
                <span className="rounded-md bg-emerald-100 dark:bg-emerald-500/20 px-2 py-0.5 text-emerald-900 dark:text-emerald-200">
                  {querySum}
                </span>
              </span>
            </>
          )}
        </div>

        {/* Explanation Box */}
        <div className="rounded-xl border border-amber-300 dark:border-[#D97706]/35 bg-amber-50 dark:bg-[#D97706]/15 p-4">
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-[#FCD34D]">
            <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>Giải thích bước hiện tại</span>
          </div>
          <p className="text-sm leading-relaxed text-amber-900 dark:text-amber-200">
            {isBuildTab ? currentBuildStep.explanation : currentQueryStep.explanation}
          </p>
        </div>
      </div>

      {/* Unified Controls */}
      <VisualizerControls
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        onPrev={handlePrev}
        onNext={handleNext}
        onTogglePlay={handleTogglePlay}
        onReset={handleReset}
      />
    </div>
  );
}
