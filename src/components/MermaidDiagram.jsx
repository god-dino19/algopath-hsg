import { useEffect, useId, useRef, useState } from 'react';
import { GitBranch } from 'lucide-react';

let mermaidModulePromise = null;

function loadMermaid() {
  if (!mermaidModulePromise) {
    mermaidModulePromise = import('mermaid').then((m) => m.default || m);
  }
  return mermaidModulePromise;
}

function getIsDark() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

/**
 * Safely renders a Mermaid diagram with strict securityLevel and DOMParser SVG mounting
 * (no raw innerHTML assignment). Automatically re-renders when Dark/Light mode toggles.
 */
export default function MermaidDiagram({ code, title = 'Sơ đồ luồng thuật toán' }) {
  const uniqueId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const containerRef = useRef(null);
  const [isDark, setIsDark] = useState(getIsDark);
  const [renderState, setRenderState] = useState('loading'); // 'loading' | 'ready' | 'fallback'

  // Sync theme changes on <html class="dark">
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined;
    const observer = new MutationObserver(() => {
      setIsDark(getIsDark());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!code || !code.trim()) return undefined;

    async function renderGraph() {
      try {
        const mermaid = await loadMermaid();
        if (cancelled) return;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isDark ? 'dark' : 'base',
          themeVariables: isDark
            ? {
                primaryColor: '#1f2937',
                primaryTextColor: '#e6edf3',
                primaryBorderColor: '#58a6ff',
                lineColor: '#8b949e',
                secondaryColor: '#161b22',
                tertiaryColor: '#0d1117',
              }
            : {
                primaryColor: '#eff6ff',
                primaryTextColor: '#0f172a',
                primaryBorderColor: '#2563eb',
                lineColor: '#475569',
                secondaryColor: '#f8fafc',
                tertiaryColor: '#ffffff',
              },
          fontFamily: "'Be Vietnam Pro', sans-serif",
          flowchart: {
            useMaxWidth: true,
            htmlLabels: false,
            curve: 'basis',
          },
        });

        const renderId = `mmd-${uniqueId}-${isDark ? 'd' : 'l'}`;
        const { svg } = await mermaid.render(renderId, code.trim());
        if (cancelled || !containerRef.current) return;

        const parser = new DOMParser();
        const doc = parser.parseFromString(svg, 'image/svg+xml');
        const svgEl = doc.querySelector('svg');
        const parseErr = doc.querySelector('parsererror');
        if (!svgEl || parseErr) {
          setRenderState('fallback');
          return;
        }

        // Remove any script elements defensively before mounting SVG node
        svgEl.querySelectorAll('script').forEach((node) => node.remove());
        svgEl.style.maxWidth = '100%';
        svgEl.style.height = 'auto';

        const imported = document.importNode(svgEl, true);
        containerRef.current.replaceChildren(imported);
        setRenderState('ready');
      } catch {
        if (!cancelled) {
          setRenderState('fallback');
        }
      }
    }

    renderGraph();
    return () => {
      cancelled = true;
    };
  }, [code, isDark, uniqueId]);

  if (!code || !code.trim()) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-[#30363D] dark:bg-[#0D1117]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-[#30363D] dark:bg-[#161B22]">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-[#E6EDF3]">
          <GitBranch className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
          <span>{title}</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500 dark:text-[#8B949E]">Mermaid</span>
      </div>

      <div className="algo-scroll overflow-x-auto p-4 sm:p-5">
        <div
          ref={containerRef}
          className={`flex min-h-[120px] items-center justify-center ${
            renderState === 'fallback' ? 'hidden' : 'flex'
          }`}
        />
        {renderState === 'loading' && (
          <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-[#161B22]" />
        )}
        {renderState === 'fallback' && (
          <pre className="overflow-x-auto rounded-lg bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 dark:bg-[#161B22] dark:text-[#E6EDF3]">
            {code.trim()}
          </pre>
        )}
      </div>
    </div>
  );
}
