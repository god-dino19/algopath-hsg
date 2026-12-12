import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

export function VisualizerControls({
  stepIndex,
  totalSteps,
  isPlaying,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
}) {
  const isFirst = stepIndex <= 0;
  const isLast = stepIndex >= totalSteps - 1;

  useEffect(() => {
    if (!isPlaying) return undefined;

    const timerId = window.setInterval(() => {
      onNext();
    }, 900);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isPlaying, onNext]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:bg-[#1B263B] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Bước trước</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:bg-[#1B263B] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>Bước sau</span>
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-semibold transition ${
            isPlaying
              ? 'border-amber-500 bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-500/30'
              : 'border-slate-800 dark:border-white/[0.14] bg-slate-800 text-white hover:bg-slate-700'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" />
              <span>Tạm dừng</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>Chạy tự động</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:bg-[#1B263B]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Làm lại</span>
        </button>
      </div>

      <div className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 sm:text-sm">
        Bước <span className="text-slate-900 dark:text-white">{stepIndex + 1}</span> / {totalSteps}
      </div>
    </div>
  );
}
