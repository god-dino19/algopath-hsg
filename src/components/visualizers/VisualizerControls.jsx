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
    <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Bước trước</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>Bước sau</span>
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-semibold transition ${
            isPlaying
              ? 'border-amber-500 bg-amber-100 text-amber-900 hover:bg-amber-200'
              : 'border-slate-800 bg-slate-800 text-white hover:bg-slate-700'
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Làm lại</span>
        </button>
      </div>

      <div className="font-mono text-xs font-semibold text-slate-600 sm:text-sm">
        Bước <span className="text-slate-900">{stepIndex + 1}</span> / {totalSteps}
      </div>
    </div>
  );
}
