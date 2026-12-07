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
      fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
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
      <div className="rounded-[16px] border-[1.5px] border-amber-300 bg-amber-50/90 p-4 text-amber-950">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Không thể vẽ sơ đồ Mermaid (lỗi cú pháp)</span>
        </div>
        <p className="mb-3 text-xs text-amber-800/90">{error}</p>
        <pre className="overflow-x-auto rounded-xl border border-amber-200 bg-white/90 p-3 font-mono text-xs leading-relaxed text-slate-700">
          <code>{chart}</code>
        </pre>
      </div>
    );
  }

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
      <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        Sơ đồ trực quan
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleZoomOut}
          title="Thu nhỏ"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleResetZoom}
          title="Đặt lại tỉ lệ 100%"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{Math.round(zoom * 100)}%</span>
        </button>
        <button
          type="button"
          onClick={handleZoomIn}
          title="Phóng to"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          title={isExpanded ? 'Thu gọn khung' : 'Phóng to toàn màn hình'}
          className="ml-1 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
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
    <div className="overflow-x-auto bg-white p-5">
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
        <div className="flex h-32 items-center justify-center text-sm text-slate-400">
          Đang vẽ sơ đồ...
        </div>
      )}
    </div>
  );

  if (isExpanded) {
    return (
      <>
        <div className="overflow-hidden rounded-[16px] border-[1.5px] border-slate-200 bg-white">
          {toolbar}
          <div className="p-6 text-center text-sm text-slate-500">
            Sơ đồ đang được mở ở chế độ phóng to.
          </div>
        </div>

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setIsExpanded(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-[16px] border-[1.5px] border-slate-300 bg-white shadow-2xl"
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
    <div className="overflow-hidden rounded-[16px] border-[1.5px] border-slate-200 bg-white shadow-xs">
      {toolbar}
      {diagramCanvas}
    </div>
  );
}
