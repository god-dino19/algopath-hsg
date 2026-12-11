import { useEffect, useMemo, useRef, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import 'highlight.js/styles/github-dark.css';
import { Check, Code2, Copy } from 'lucide-react';

hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('c++', cpp);

export default function CodeBlock({ code = '', title, language = 'cpp' }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const highlightedHtml = useMemo(() => {
    const source = typeof code === 'string' ? code : String(code ?? '');
    if (!source) return '';

    try {
      const normalizedLang = language?.toLowerCase() || 'cpp';
      if (hljs.getLanguage(normalizedLang)) {
        return hljs.highlight(source, { language: normalizedLang }).value;
      }
      return hljs.highlight(source, { language: 'cpp' }).value;
    } catch {
      return source
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
  }, [code, language]);

  const handleCopy = async () => {
    const text = typeof code === 'string' ? code : String(code ?? '');
    if (!text) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-[16px] border-[1.5px] border-white/[0.08] bg-[#192134] shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0F172A] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Code2 className="h-4 w-4 shrink-0 text-blue-600" />
          <span className="truncate text-sm font-semibold text-slate-100">
            {title || 'Mã nguồn C++'}
          </span>
          <span className="shrink-0 rounded-md border border-white/[0.08] bg-[#192134] px-1.5 py-0.5 font-mono text-[11px] font-medium uppercase text-slate-400">
            {language}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
            copied
              ? 'border-emerald-300 bg-[#22C55E]/15 text-[#22C55E]'
              : 'border-white/[0.08] bg-[#192134] text-slate-300 hover:border-white/[0.14] hover:bg-[#10242E] hover:text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Đã chép!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto bg-[#192134]">
        <pre className="m-0 p-4 font-mono text-[13.5px] leading-relaxed text-slate-100">
          <code
            className={`hljs language-${language} !bg-transparent !p-0`}
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
        </pre>
      </div>
    </div>
  );
}
