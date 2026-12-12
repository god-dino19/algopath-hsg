import { useCallback, useMemo, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { VisualizerControls } from './VisualizerControls';

const SORTED_ARRAY = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
const QUICK_TARGETS = [
  { value: 23, label: '23 (Mặc định)' },
  { value: 56, label: '56' },
  { value: 10, label: '10 (Không có)' },
  { value: 2, label: '2 (Đầu mảng)' },
  { value: 91, label: '91 (Cuối mảng)' },
];

function buildBinarySearchSteps(target) {
  const steps = [];
  let l = 0;
  let r = SORTED_ARRAY.length - 1;

  steps.push({
    l,
    r,
    mid: null,
    status: 'init',
    comparisonText: `Tìm X = ${target} trên đoạn [${l}..${r}]`,
    explanation: `Bắt đầu tìm kiếm nhị phân giá trị X = ${target} trên mảng đã sắp xếp tăng dần. Khởi tạo đoạn tìm kiếm từ L = ${l} đến R = ${r}.`,
  });

  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    const midVal = SORTED_ARRAY[mid];

    if (midVal === target) {
      steps.push({
        l,
        r,
        mid,
        status: 'found',
        comparisonText: `A[${mid}] = ${midVal} == ${target} → Tìm thấy!`,
        explanation: `Tính Mid = (${l} + ${r}) / 2 = ${mid}. So sánh A[${mid}] = ${midVal} với X = ${target}: bằng nhau! Đã tìm thấy X = ${target} tại chỉ số ${mid}.`,
      });
      return steps;
    }

    if (midVal < target) {
      const nextL = mid + 1;
      steps.push({
        l,
        r,
        mid,
        status: 'go_right',
        comparisonText: `A[${mid}] = ${midVal} < ${target} → Cập nhật L = ${nextL}`,
        explanation: `Tính Mid = (${l} + ${r}) / 2 = ${mid}. Vì A[${mid}] = ${midVal} < ${target} và mảng tăng dần, mọi phần tử ở nửa trái [${l}..${mid}] đều nhỏ hơn ${target}. Ta loại bỏ nửa trái và cập nhật L = Mid + 1 = ${nextL}.`,
      });
      l = nextL;
    } else {
      const nextR = mid - 1;
      steps.push({
        l,
        r,
        mid,
        status: 'go_left',
        comparisonText: `A[${mid}] = ${midVal} > ${target} → Cập nhật R = ${nextR}`,
        explanation: `Tính Mid = (${l} + ${r}) / 2 = ${mid}. Vì A[${mid}] = ${midVal} > ${target} và mảng tăng dần, mọi phần tử ở nửa phải [${mid}..${r}] đều lớn hơn ${target}. Ta loại bỏ nửa phải và cập nhật R = Mid - 1 = ${nextR}.`,
      });
      r = nextR;
    }
  }

  steps.push({
    l,
    r,
    mid: null,
    status: 'not_found',
    comparisonText: `L = ${l} > R = ${r} → Không tìm thấy X = ${target}`,
    explanation: `Lúc này L = ${l} đã vượt quá R = ${r}, nghĩa là khoảng tìm kiếm đã rỗng. Kết luận: không tồn tại giá trị X = ${target} trong mảng!`,
  });

  return steps;
}

export function BinarySearchVisualizer() {
  const [target, setTarget] = useState(23);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = useMemo(() => buildBinarySearchSteps(target), [target]);
  const totalSteps = steps.length;
  const currentStep = steps[Math.min(stepIndex, totalSteps - 1)];

  const handleSelectTarget = (nextTarget) => {
    setIsPlaying(false);
    setTarget(nextTarget);
    setStepIndex(0);
  };

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setStepIndex((prev) => {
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
  }, [totalSteps]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && stepIndex >= totalSteps - 1) {
        setStepIndex(0);
        return true;
      }
      return !prev;
    });
  }, [stepIndex, totalSteps]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const explanationBoxClass =
    currentStep.status === 'found'
      ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
      : currentStep.status === 'not_found'
        ? 'border-rose-200 dark:border-[#DC2626]/35 bg-rose-50 dark:bg-[#DC2626]/15 text-rose-900 dark:text-rose-200'
        : 'border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/15 text-sky-900 dark:text-sky-200';

  const explanationTitleClass =
    currentStep.status === 'found'
      ? 'text-emerald-800 dark:text-[#4ADE80]'
      : currentStep.status === 'not_found'
        ? 'text-rose-800 dark:text-rose-200'
        : 'text-sky-800 dark:text-sky-200';

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-3 sm:px-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Trực quan hóa Tìm kiếm nhị phân (Binary Search)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mảng 10 phần tử đã sắp xếp tăng dần — thu hẹp một nửa không gian tìm kiếm mỗi bước
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-3 py-1.5">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Đang tìm:</span>
          <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">X = {target}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-5 p-4 sm:p-6">
        {/* Quick Target Picker */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] p-3">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Chọn nhanh X:</span>
          {QUICK_TARGETS.map((item) => {
            const active = target === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => handleSelectTarget(item.value)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                  active
                    ? 'border-slate-300 dark:border-white/[0.14] bg-slate-800 text-slate-900 dark:text-white'
                    : 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:bg-[#1B263B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="inline-block rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
              L
            </span>
            <span>Biên trái</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-900 dark:text-white">
              Mid
            </span>
            <span>Phần tử giữa</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block rounded bg-rose-600 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
              R
            </span>
            <span>Biên phải</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-3.5 w-3.5 rounded border border-slate-300 dark:border-white/[0.14] bg-slate-100 dark:bg-[#1B263B] opacity-40" />
            <span>Đã loại bỏ</span>
          </div>
        </div>

        {/* Array Visualization */}
        <div className="overflow-x-auto pb-1">
          <div className="grid min-w-[620px] grid-cols-10 gap-2">
            {SORTED_ARRAY.map((val, idx) => {
              const inRange =
                currentStep.status !== 'not_found' &&
                idx >= currentStep.l &&
                idx <= currentStep.r;
              const isMid = currentStep.mid === idx;
              const isFoundCell = isMid && currentStep.status === 'found';
              const isL = currentStep.l === idx;
              const isR = currentStep.r === idx;

              let boxStyle = 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-900 dark:text-white';
              if (!inRange) {
                boxStyle = 'border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1B263B] text-slate-500 dark:text-slate-400 opacity-30';
              } else if (isFoundCell) {
                boxStyle =
                  'border-emerald-600 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-300 dark:ring-emerald-500/40 scale-[1.04]';
              } else if (isMid) {
                boxStyle =
                  'border-amber-500 bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 ring-2 ring-amber-300 dark:ring-amber-500/40 scale-[1.04]';
              } else {
                boxStyle = 'border-slate-400 dark:border-white/[0.22] bg-white dark:bg-[#131C2E] text-slate-900 dark:text-white';
              }

              return (
                <div key={`bs-${idx}`} className="flex flex-col items-center">
                  {/* Index */}
                  <span className="mb-1 font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {idx}
                  </span>

                  {/* Value Cell */}
                  <div
                    className={`flex h-12 w-full items-center justify-center rounded-xl border-2 font-mono text-base font-bold transition-all duration-200 ${boxStyle}`}
                  >
                    {val}
                  </div>

                  {/* Pointer Badges */}
                  <div className="mt-2 flex min-h-[24px] flex-wrap items-center justify-center gap-1">
                    {isL && (
                      <span className="rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
                        L
                      </span>
                    )}
                    {isMid && (
                      <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-900 dark:text-white shadow-xs">
                        Mid
                      </span>
                    )}
                    {isR && (
                      <span className="rounded bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
                        R
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Comparison Summary Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-2.5">
          <div className="flex items-center gap-3 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 sm:text-sm">
            <span>
              <strong className="text-blue-700">L</strong> = {currentStep.l}
            </span>
            <span>
              <strong className="text-amber-600">Mid</strong> ={' '}
              {currentStep.mid === null ? '—' : currentStep.mid}
            </span>
            <span>
              <strong className="text-rose-600 dark:text-rose-300">R</strong> = {currentStep.r}
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white sm:text-sm">
            {currentStep.comparisonText}
          </span>
        </div>

        {/* Explanation Box */}
        <div className={`rounded-xl border p-4 transition-colors ${explanationBoxClass}`}>
          <div
            className={`mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${explanationTitleClass}`}
          >
            <Lightbulb className="h-4 w-4" />
            <span>Giải thích bước hiện tại</span>
          </div>
          <p className="text-sm leading-relaxed">{currentStep.explanation}</p>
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
