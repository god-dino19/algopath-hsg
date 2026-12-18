import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { Check, Copy, ExternalLink, ImageOff } from 'lucide-react';
import {
  preprocessStatementMath,
  resolveSafeExternalUrl,
  splitMarkdownWithTables,
} from '../utils/cppro';
import { tokenizeCode } from '../utils/cppHighlight';
import { extractMarkdownHeadings, slugifyHeading } from '../utils/uiHelpers';

export function CopyableCodeBlock({ codeText, language = 'cpp', title = '' }) {
  const [copied, setCopied] = useState(false);
  const tokens = useMemo(() => tokenizeCode(codeText, language), [codeText, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117]">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-100/90 px-3.5 py-1.5 dark:border-[#30363D] dark:bg-[#161B22]">
        <span className="truncate font-mono text-[11px] font-semibold text-slate-600 dark:text-[#8B949E]">
          {title || language || 'text'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Sao chép đoạn mã"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/80 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-[#C9D1D9] dark:hover:bg-[#30363D] dark:hover:text-white dark:focus-visible:outline-[#58A6FF]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-700 dark:text-emerald-400">Đã chép</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Sao chép</span>
            </>
          )}
        </button>
      </div>
      <pre className="algo-scroll overflow-x-auto p-3.5 text-[13px] leading-relaxed text-slate-900 dark:text-[#E6EDF3]">
        <code className="font-mono">
          {tokens.map((tok, i) =>
            tok.className ? (
              <span key={i} className={tok.className}>
                {tok.value}
              </span>
            ) : (
              tok.value
            )
          )}
        </code>
      </pre>
    </div>
  );
}

function ResilientImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  const safeSrc = resolveSafeExternalUrl(src);
  if (!safeSrc) return null;

  if (failed) {
    return (
      <div className="my-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#8B949E]">
        <div className="flex min-w-0 items-center gap-2.5">
          <ImageOff className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate">{alt || 'Hình minh họa đề bài (ngoại tuyến chưa có ảnh)'}</span>
        </div>
        <a
          href={safeSrc}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-600 hover:underline dark:text-[#58A6FF]"
        >
          <span>Mở ảnh gốc</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    );
  }

  return (
    <figure className="my-4">
      <img
        src={safeSrc}
        alt={alt || 'Minh họa đề bài'}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="max-h-[440px] max-w-full rounded-xl border border-slate-200 object-contain dark:border-[#30363D]"
      />
      {alt && !/^Screenshot/i.test(alt) && (
        <figcaption className="mt-1.5 text-xs text-slate-500 dark:text-[#8B949E]">{alt}</figcaption>
      )}
    </figure>
  );
}

const baseMarkdownComponents = {
  p: ({ children }) => (
    <p className="my-3 text-[15px] leading-7 text-slate-700 dark:text-[#C9D1D9]">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1.5 pl-6 text-[15px] leading-7 text-slate-700 dark:text-[#C9D1D9]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1.5 pl-6 text-[15px] leading-7 text-slate-700 dark:text-[#C9D1D9]">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 rounded-xl border border-blue-200/80 bg-blue-50/60 px-4 py-3 text-sm text-slate-700 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-6 border-slate-200 dark:border-[#30363D]" />,
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900 dark:text-[#E6EDF3]">{children}</strong>
  ),
  a: ({ href, children }) => {
    const safeHref = resolveSafeExternalUrl(href);
    if (!safeHref) {
      return <span className="text-slate-600 dark:text-[#C9D1D9]">{children}</span>;
    }
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-blue-600 underline decoration-blue-600/30 underline-offset-2 transition-colors hover:text-blue-700 hover:decoration-blue-600 dark:text-[#58A6FF] dark:hover:text-blue-300"
      >
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => <ResilientImage src={src} alt={alt} />,
  pre: ({ children }) => {
    const child = Array.isArray(children) ? children[0] : children;
    const className = child?.props?.className || '';
    const langMatch = className.match(/language-([\w+-]+)/);
    const language = langMatch ? langMatch[1] : 'text';
    const rawText = child?.props?.children;
    const codeText = Array.isArray(rawText)
      ? rawText.join('')
      : String(rawText ?? '').replace(/\n$/, '');

    return <CopyableCodeBlock codeText={codeText} language={language} />;
  },
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className && className.includes('language-'));
    if (isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] font-medium text-slate-900 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]">
        {children}
      </code>
    );
  },
};

const inlineCellComponents = {
  ...baseMarkdownComponents,
  p: ({ children }) => <span>{children}</span>,
};

function alignClass(alignment) {
  if (alignment === 'center') return 'text-center';
  if (alignment === 'right') return 'text-right';
  return 'text-left';
}

function createHeadingComponents(headingIds) {
  let cursor = 0;
  const nextId = () => {
    if (cursor < headingIds.length) {
      return headingIds[cursor++];
    }
    return undefined;
  };

  return {
    ...baseMarkdownComponents,
    h1: ({ children }) => (
      <h2
        id={nextId()}
        className="mt-6 mb-3 scroll-mt-20 text-xl font-extrabold tracking-tight text-slate-900 first:mt-0 dark:text-[#E6EDF3]"
      >
        {children}
      </h2>
    ),
    h2: ({ children }) => (
      <h3
        id={nextId()}
        className="mt-6 mb-2.5 scroll-mt-20 border-b border-slate-200 pb-1.5 text-lg font-bold tracking-tight text-slate-900 first:mt-0 dark:border-[#30363D] dark:text-[#E6EDF3]"
      >
        {children}
      </h3>
    ),
    h3: ({ children }) => (
      <h4
        id={nextId()}
        className="mt-5 mb-2 scroll-mt-20 text-base font-bold text-slate-900 first:mt-0 dark:text-[#E6EDF3]"
      >
        {children}
      </h4>
    ),
  };
}

export default function MarkdownMath({ content, className = '' }) {
  const blocksWithHeadingIds = useMemo(() => {
    const preprocessed = preprocessStatementMath(content || '');
    const blocks = splitMarkdownWithTables(preprocessed);
    const seenCounts = new Map();

    return blocks.map((block) => {
      if (block.type !== 'markdown') return block;
      const headings = extractMarkdownHeadings(block.content);
      const headingIds = headings.map((h) => {
        const base = slugifyHeading(h.text);
        const count = seenCounts.get(base) || 0;
        seenCounts.set(base, count + 1);
        return count === 0 ? `stmt-${base}` : `stmt-${base}-${count + 1}`;
      });
      return { ...block, headingIds };
    });
  }, [content]);

  if (!content) return null;

  return (
    <div className={`min-w-0 break-words ${className}`}>
      {blocksWithHeadingIds.map((block, index) => {
        if (block.type === 'table') {
          return (
            <div
              key={`table-${index}`}
              className="algo-scroll my-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-[#30363D]"
            >
              <table className="w-full border-collapse text-sm">
                <thead className="bg-slate-50 dark:bg-[#0D1117]">
                  <tr>
                    {block.headers.map((header, hIdx) => (
                      <th
                        key={hIdx}
                        className={`border-b border-slate-200 px-3.5 py-2.5 font-semibold text-slate-900 dark:border-[#30363D] dark:text-[#E6EDF3] ${alignClass(
                          block.alignments[hIdx]
                        )}`}
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkMath]}
                          rehypePlugins={[[rehypeKatex, { strict: false }]]}
                          components={inlineCellComponents}
                        >
                          {header}
                        </ReactMarkdown>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 bg-white dark:divide-[#30363D] dark:bg-[#161B22]">
                  {block.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#0D1117]/60"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3.5 py-2 font-normal text-slate-700 tabular-nums dark:text-[#C9D1D9] ${alignClass(
                            block.alignments[cIdx]
                          )}`}
                        >
                          <ReactMarkdown
                            remarkPlugins={[remarkMath]}
                            rehypePlugins={[[rehypeKatex, { strict: false }]]}
                            components={inlineCellComponents}
                          >
                            {cell}
                          </ReactMarkdown>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        const components = createHeadingComponents(block.headingIds || []);
        return (
          <ReactMarkdown
            key={`md-${index}`}
            remarkPlugins={[remarkMath]}
            rehypePlugins={[[rehypeKatex, { strict: false }]]}
            components={components}
          >
            {block.content}
          </ReactMarkdown>
        );
      })}
    </div>
  );
}
