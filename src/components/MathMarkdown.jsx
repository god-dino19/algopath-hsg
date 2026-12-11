import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

/**
 * Renders Markdown + LaTeX ($...$ and $$...$$) using react-markdown, remark-math, and rehype-katex.
 * Pass `inline` for compact single-line contexts (e.g. quiz options or headings).
 */
export default function MathMarkdown({ content, className = '', inline = false }) {
  if (!content || typeof content !== 'string') return null;

  const components = {
    h1: ({ children }) => (
      <h1 className="mt-5 mb-2.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mt-4 mb-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-7 mb-3 border-l-4 border-[#2563EB] pl-3 text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mt-5 mb-2.5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-50 px-3 py-1.5 text-sm font-extrabold text-emerald-800 dark:border-[#22C55E]/25 dark:bg-[#1B263B]/90 dark:text-emerald-300">
        {children}
      </h4>
    ),
    p: ({ children }) =>
      inline ? (
        <span>{children}</span>
      ) : (
        <p className="leading-relaxed text-slate-700 dark:text-slate-200 [&:not(:last-child)]:mb-3">
          {children}
        </p>
      ),
    strong: ({ children }) => (
      <strong className="font-semibold text-slate-900 dark:text-white">{children}</strong>
    ),
    em: ({ children }) => <em className="italic text-slate-800 dark:text-slate-100">{children}</em>,
    ul: ({ children }) => (
      <ul className="my-2.5 list-disc space-y-1.5 pl-5 text-slate-700 dark:text-slate-200">
        {children}
      </ul>
    ),
    ol: ({ children, ...props }) => (
      <ol
        {...props}
        className="my-2.5 list-decimal space-y-1.5 pl-5 text-slate-700 dark:text-slate-200"
      >
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-3 rounded-r-xl border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-500/15 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200">
        {children}
      </blockquote>
    ),
    pre: ({ children }) => (
      <pre className="my-3.5 overflow-x-auto rounded-2xl border border-slate-300 dark:border-white/[0.14] bg-slate-50 dark:bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-100 shadow-sm sm:text-[13px] [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit">
        {children}
      </pre>
    ),
    code: ({ className: codeClassName, children, ...props }) => {
      const isBlock = Boolean(codeClassName && codeClassName.includes('language-'));
      if (isBlock) {
        return (
          <code className={`font-mono ${codeClassName}`} {...props}>
            {children}
          </code>
        );
      }
      return (
        <code
          className="rounded-md border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1B263B] px-1.5 py-0.5 font-mono text-[0.88em] text-blue-700 dark:text-blue-300"
          {...props}
        >
          {children}
        </code>
      );
    },
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-blue-600 dark:text-blue-400 underline decoration-blue-300 dark:decoration-blue-500/50 underline-offset-2 hover:text-blue-700 dark:hover:text-blue-300"
      >
        {children}
      </a>
    ),
    hr: () => <hr className="my-4 border-slate-200 dark:border-white/[0.08]" />,
  };

  const Wrapper = inline ? 'span' : 'div';

  return (
    <Wrapper className={`math-markdown text-[15px] leading-relaxed ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </Wrapper>
  );
}
