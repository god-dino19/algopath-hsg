import { useEffect, useId, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { AlertTriangle, Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

let mermaidInitialized = false;

function ensureMermaidInit() {
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: "'Inter', system-ui, sans-serif",
    });
    mermaidInitialized = true;
  }
}

export default function MermaidDiagram({ chart }) {
  const rawId = useId();
  const baseId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const renderCountRef = useRef(0);

  const [svg, setSvg] = useState('');
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!chart || typeof chart !== 'string' || !chart.trim()) {
      return undefined;
    }

    const renderChart = async () => {
      ensureMermaidInit();
      renderCountRef.current += 1;
      const uniqueId = `${baseId}-${renderCountRef.current}`;

      try {
        const result = await mermaid.render(uniqueId, chart.trim());
        if (!cancelled) {
          setSvg(result?.svg || '');
          setError(null);
        }
      } catch (err) {
        // Clean up any stray error node Mermaid may have appended to the body
        const stray = document.getElementById(`d${uniqueId}`) || document.getElementById(uniqueId);
        if (stray && stray.parentNode) {
          stray.parentNode.removeChild(stray);
        }
        if (!cancelled) {
          setSvg('');
          setError(err?.message || 'Cú pháp sơ đồ Mermaid không hợp lệ.');
        }
      }
    };

    renderChart();

    return () => {
      cancelled = true;
    };
  }, [chart, baseId]);

  if (!chart || !chart.trim()) {
    return null;
  }

  const handleZoomIn = () => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))));
  const handleResetZoom = () => setZoom(1);

  if (error) {
    return (
      <div className="rounded-[16px] border-[1.5px] border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-[#D97706]/15 p-4 text-amber-900 dark:text-amber-200">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-[#FCD34D]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>Không thể vẽ sơ đồ Mermaid (lỗi cú pháp)</span>
        </div>
        <p className="mb-3 text-xs text-amber-800/90 dark:text-[#FCD34D]/90">{error}</p>
        <pre className="overflow-x-auto rounded-xl border border-[#D97706]/35 bg-white/90 dark:bg-[#131C2E]/90 p-3 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-200">
          <code>{chart}</code>
        </pre>
      </div>
    );
  }

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/70 px-4 py-2.5">
      <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
        Sơ đồ trực quan
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleZoomOut}
          title="Thu nhỏ"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-1.5 text-slate-600 dark:text-slate-300 transition hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-100 dark:bg-[#1B263B] hover:text-slate-900 dark:text-white"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleResetZoom}
          title="Đặt lại tỉ lệ 100%"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 transition hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-100 dark:bg-[#1B263B] hover:text-slate-900 dark:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{Math.round(zoom * 100)}%</span>
        </button>
        <button
          type="button"
          onClick={handleZoomIn}
          title="Phóng to"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] p-1.5 text-slate-600 dark:text-slate-300 transition hover:border-slate-300 dark:border-white/[0.14] hover:bg-slate-100 dark:bg-[#1B263B] hover:text-slate-900 dark:text-white"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          title={isExpanded ? 'Thu gọn khung' : 'Phóng to toàn màn hình'}
          className="ml-1 inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-blue-300 hover:bg-blue-50 dark:bg-blue-500/15 hover:text-blue-700"
        >
          {isExpanded ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Thu gọn</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Phóng to</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  const diagramCanvas = (
    <div className="overflow-x-auto bg-white dark:bg-[#131C2E] p-5">
      {svg ? (
        <div
          className="mx-auto flex w-max min-w-full justify-center transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
          }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-32 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          Đang vẽ sơ đồ...
        </div>
      )}
    </div>
  );

  if (isExpanded) {
    return (
      <>
        <div className="overflow-hidden rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E]">
          {toolbar}
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Sơ đồ đang được mở ở chế độ phóng to.
          </div>
        </div>

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setIsExpanded(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-[16px] border-[1.5px] border-slate-300 dark:border-white/[0.14] bg-white dark:bg-[#131C2E] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {toolbar}
            <div className="flex-1 overflow-auto">{diagramCanvas}</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="overflow-hidden rounded-[16px] border-[1.5px] border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131C2E] shadow-xs">
      {toolbar}
      {diagramCanvas}
    </div>
  );
}
