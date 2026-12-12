import { useCallback, useMemo, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { VisualizerControls } from './VisualizerControls';

const ARRAY_DATA = [2, 1, 5, 1, 3, 2, 4];
const LIMIT_S = 7;

function buildTwoPointersSteps() {
  const steps = [];
  let l = 0;
  let currentSum = 0;
  let maxLen = 0;
  let bestRange = null;

  steps.push({
    l: 0,
    r: -1,
    currentSum: 0,
    maxLen: 0,
    bestRange: null,
    isOverflow: false,
    isDone: false,
    explanation: `Khởi tạo cửa sổ rỗng với L = 0, tổng hiện tại = 0 và độ dài lớn nhất = 0. Mục tiêu: tìm đoạn con liên tiếp dài nhất có tổng không vượt quá S = ${LIMIT_S}.`,
  });

  for (let r = 0; r < ARRAY_DATA.length; r += 1) {
    currentSum += ARRAY_DATA[r];

    if (currentSum <= LIMIT_S) {
      const windowLen = r - l + 1;
      const improved = windowLen > maxLen;
      if (improved) {
        maxLen = windowLen;
        bestRange = [l, r];
      }

      steps.push({
        l,
        r,
        currentSum,
        maxLen,
        bestRange,
        isOverflow: false,
        isDone: false,
        explanation: `Mở rộng R sang chỉ số ${r} (thêm A[${r}] = ${ARRAY_DATA[r]}). Tổng hiện tại = ${currentSum} <= ${LIMIT_S} (hợp lệ!). Độ dài cửa sổ [${l}..${r}] là ${windowLen}${
          improved ? `, cập nhật kỷ lục maxLen = ${maxLen}.` : `, giữ nguyên maxLen = ${maxLen}.`
        }`,
      });
    } else {
      steps.push({
        l,
        r,
        currentSum,
        maxLen,
        bestRange,
        isOverflow: true,
        isDone: false,
        explanation: `Mở rộng R sang chỉ số ${r} (thêm A[${r}] = ${ARRAY_DATA[r]}). Tổng hiện tại = ${currentSum} > ${LIMIT_S} (vượt giới hạn!). Khung đỏ báo hiệu ta cần co con trỏ L sang phải để giảm tổng.`,
      });

      while (currentSum > LIMIT_S && l <= r) {
        const removedVal = ARRAY_DATA[l];
        const prevL = l;
        currentSum -= removedVal;
        l += 1;

        if (currentSum > LIMIT_S) {
          steps.push({
            l,
            r,
            currentSum,
            maxLen,
            bestRange,
            isOverflow: true,
            isDone: false,
            explanation: `Co L từ ${prevL} sang ${l} (bỏ A[${prevL}] = ${removedVal}). Tổng còn ${currentSum} vẫn > ${LIMIT_S}, nên tiếp tục dịch L sang phải.`,
          });
        } else {
          const windowLen = r - l + 1;
          const improved = windowLen > maxLen;
          if (improved) {
            maxLen = windowLen;
            bestRange = [l, r];
          }

          steps.push({
            l,
            r,
            currentSum,
            maxLen,
            bestRange,
            isOverflow: false,
            isDone: false,
            explanation: `Co L từ ${prevL} sang ${l} (bỏ A[${prevL}] = ${removedVal}). Tổng giảm xuống ${currentSum} <= ${LIMIT_S} (đã hợp lệ trở lại!). Độ dài cửa sổ [${l}..${r}] là ${windowLen}${
              improved ? `, cập nhật maxLen = ${maxLen}.` : `, giữ nguyên maxLen = ${maxLen}.`
            }`,
          });
        }
      }
    }
  }

  steps.push({
    l,
    r: ARRAY_DATA.length - 1,
    currentSum,
    maxLen,
    bestRange,
    isOverflow: false,
    isDone: true,
    explanation: `Hoàn tất duyệt mảng trong O(N) vì cả L và R chỉ đi về phía trước! Độ dài đoạn con liên tiếp dài nhất có tổng <= ${LIMIT_S} là maxLen = ${maxLen} (ví dụ đoạn [${bestRange[0]}..${bestRange[1]}] gồm [${ARRAY_DATA.slice(bestRange[0], bestRange[1] + 1).join(', ')}]).`,
  });

  return steps;
}

export function TwoPointersVisualizer() {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = useMemo(() => buildTwoPointersSteps(), []);
  const totalSteps = steps.length;
  const currentStep = steps[Math.min(stepIndex, totalSteps - 1)];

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

  const hasWindow = currentStep.r >= currentStep.l;
  const currentWindowLen = hasWindow ? currentStep.r - currentStep.l + 1 : 0;

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-3 sm:px-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Trực quan hóa Hai con trỏ (Two Pointers / Sliding Window)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tìm độ dài đoạn con liên tiếp dài nhất có tổng &le; S = {LIMIT_S}
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-bold ${
            currentStep.isOverflow
              ? 'border-rose-300 dark:border-rose-500/40 bg-rose-100 dark:bg-rose-500/20 text-rose-900 dark:text-rose-200'
              : currentStep.isDone
                ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-900 dark:text-[#4ADE80]'
                : 'border-sky-300 dark:border-sky-500/40 bg-sky-100 dark:bg-sky-500/20 text-sky-900 dark:text-sky-200'
          }`}
        >
          {currentStep.isOverflow
            ? 'Vượt giới hạn → Co L'
            : currentStep.isDone
              ? 'Hoàn thành O(N)'
              : hasWindow
                ? `Cửa sổ [${currentStep.l}..${currentStep.r}] (dài ${currentWindowLen})`
                : 'Chưa mở cửa sổ'}
        </span>
      </div>

      {/* Main Content */}
      <div className="space-y-5 p-4 sm:p-6">
        {/* 3 Live Metric Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div
            className={`rounded-xl border-2 p-3.5 transition-colors ${
              currentStep.isOverflow
                ? 'border-rose-400 bg-rose-50 dark:bg-[#DC2626]/15'
                : 'border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-500/10'
            }`}
          >
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tổng hiện tại (<span className="font-mono">currentSum</span>)
            </div>
            <div
              className={`mt-1 font-mono text-2xl font-extrabold ${
                currentStep.isOverflow ? 'text-rose-700 dark:text-rose-300' : 'text-sky-700 dark:text-sky-200'
              }`}
            >
              {currentStep.currentSum}
            </div>
          </div>

          <div className="rounded-xl border-2 border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] p-3.5">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Giới hạn (<span className="font-mono">S = {LIMIT_S}</span>)
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
              {LIMIT_S}
            </div>
          </div>

          <div className="rounded-xl border-2 border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/15 p-3.5">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Độ dài lớn nhất (<span className="font-mono">maxLen</span>)
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-emerald-700 dark:text-[#4ADE80]">
                {currentStep.maxLen}
              </span>
              {currentStep.bestRange && (
                <span className="font-mono text-xs font-medium text-[#2563EB] dark:text-blue-400">
                  tại [{currentStep.bestRange[0]}..{currentStep.bestRange[1]}]
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Array & Sliding Window Frame */}
        <div
          className={`overflow-x-auto rounded-2xl border-2 p-4 transition-colors duration-200 ${
            currentStep.isOverflow
              ? 'border-rose-400 bg-[#DC2626]/15'
              : hasWindow
                ? 'border-sky-300 bg-sky-50/40'
                : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70'
          }`}
        >
          <div className="grid min-w-[460px] grid-cols-7 gap-2.5">
            {ARRAY_DATA.map((val, idx) => {
              const inWindow = hasWindow && idx >= currentStep.l && idx <= currentStep.r;
              const isL = currentStep.l === idx;
              const isR = currentStep.r === idx;

              let cellClass = 'border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] text-slate-500 dark:text-slate-400';
              if (inWindow && currentStep.isOverflow) {
                cellClass =
                  'border-rose-500 bg-rose-100 dark:bg-rose-500/20 text-rose-900 dark:text-rose-200 ring-2 ring-rose-200 dark:ring-rose-500/30';
              } else if (inWindow) {
                cellClass =
                  'border-sky-500 bg-sky-100 dark:bg-sky-500/20 text-sky-900 dark:text-sky-200 ring-2 ring-sky-200 dark:ring-sky-500/30';
              }

              return (
                <div key={`tp-${idx}`} className="flex flex-col items-center">
                  {/* Index */}
                  <span className="mb-1 font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {idx}
                  </span>

                  {/* Value Cell */}
                  <div
                    className={`flex h-13 w-full items-center justify-center rounded-xl border-2 font-mono text-lg font-bold transition-all duration-200 ${cellClass}`}
                  >
                    {val}
                  </div>

                  {/* Pointer Badges */}
                  <div className="mt-2 flex min-h-[24px] items-center justify-center gap-1">
                    {isL && (
                      <span className="rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
                        L
                      </span>
                    )}
                    {isR && (
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-900 dark:text-white shadow-xs ${
                          currentStep.isOverflow ? 'bg-rose-600' : 'bg-emerald-600'
                        }`}
                      >
                        R
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Explanation Box */}
        <div
          className={`rounded-xl border p-4 transition-colors ${
            currentStep.isOverflow
              ? 'border-rose-300 dark:border-[#DC2626]/35 bg-rose-50 dark:bg-[#DC2626]/15 text-rose-900 dark:text-rose-200'
              : 'border-amber-300 dark:border-[#D97706]/35 bg-amber-50 dark:bg-[#D97706]/15 text-amber-900 dark:text-amber-200'
          }`}
        >
          <div
            className={`mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${
              currentStep.isOverflow ? 'text-rose-800 dark:text-rose-200' : 'text-amber-800 dark:text-[#FCD34D]'
            }`}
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
