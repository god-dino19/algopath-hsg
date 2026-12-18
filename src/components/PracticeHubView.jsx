import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderOpen,
  Globe,
  ListChecks,
  Search,
  X,
} from 'lucide-react';
import { EXTERNAL_COLLECTIONS, EXTERNAL_TOTAL_PROBLEMS } from '../data/externalCollections';
import { normalizeVietnamese } from '../utils/cppro';
import { fetchPracticeTinData } from '../utils/staticContentClient';

const DIFFICULTIES = ['all', 'Dễ', 'TB', 'Khá', 'Khó'];

const DIFF_TEXT_CLASS = {
  Dễ: 'text-emerald-700 dark:text-emerald-400',
  TB: 'text-blue-700 dark:text-blue-400',
  Khá: 'text-amber-700 dark:text-amber-400',
  Khó: 'text-rose-700 dark:text-rose-400',
};

const PLATFORM_TEXT_CLASS = {
  VNOJ: 'text-indigo-700 dark:text-indigo-400',
  CSES: 'text-emerald-700 dark:text-emerald-400',
  Codeforces: 'text-amber-700 dark:text-amber-400',
};

export default function PracticeHubView({
  practiceSolvedMap = {},
  onToggleSolved,
  onOpenLocalCpproSlug,
}) {
  const [sourceTab, setSourceTab] = useState('tin'); // 'tin' | 'external'
  const [tinData, setTinData] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedChapterId, setSelectedChapterId] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unsolved' | 'solved'
  const [platformFilter, setPlatformFilter] = useState('all'); // for external tab
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchPracticeTinData({ signal: controller.signal })
      .then((json) => {
        if (!active) return;
        setTinData(json);
        setLoadState('ready');
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setErrorMsg(err?.message || 'Không thể tải danh sách bài tập theo tuần.');
        setLoadState('error');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const tinStats = useMemo(() => {
    if (!tinData?.chapters) return { total: 349, solved: 0, byChapter: new Map() };
    let total = 0;
    let solved = 0;
    const byChapter = new Map();

    for (const ch of tinData.chapters) {
      let cTotal = 0;
      let cSolved = 0;
      for (const sub of ch.subsections) {
        for (const p of sub.problems) {
          cTotal += 1;
          if (practiceSolvedMap[p.id]) cSolved += 1;
        }
      }
      total += cTotal;
      solved += cSolved;
      byChapter.set(ch.id, { total: cTotal, solved: cSolved });
    }
    return { total, solved, byChapter };
  }, [tinData, practiceSolvedMap]);

  const externalSolvedCount = useMemo(() => {
    let count = 0;
    for (const col of EXTERNAL_COLLECTIONS) {
      for (const p of col.problems) {
        if (practiceSolvedMap[p.id]) count += 1;
      }
    }
    return count;
  }, [practiceSolvedMap]);

  const filteredTinChapters = useMemo(() => {
    if (!tinData?.chapters) return [];
    const normQ = normalizeVietnamese(query.trim());

    return tinData.chapters
      .filter((ch) => selectedChapterId === 'all' || ch.id === selectedChapterId)
      .map((ch) => {
        const filteredSubs = ch.subsections
          .map((sub) => {
            const problems = sub.problems.filter((p) => {
              if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
              const isDone = Boolean(practiceSolvedMap[p.id]);
              if (statusFilter === 'solved' && !isDone) return false;
              if (statusFilter === 'unsolved' && isDone) return false;
              if (!normQ) return true;
              const hay = normalizeVietnamese(
                `${p.title} ${p.slug} ${sub.title} ${ch.title} ${p.difficulty}`
              );
              return hay.includes(normQ);
            });
            return { ...sub, problems };
          })
          .filter((sub) => sub.problems.length > 0);
        return { ...ch, subsections: filteredSubs };
      })
      .filter((ch) => ch.subsections.length > 0);
  }, [tinData, selectedChapterId, difficultyFilter, statusFilter, query, practiceSolvedMap]);

  const filteredExternal = useMemo(() => {
    const normQ = normalizeVietnamese(query.trim());
    return EXTERNAL_COLLECTIONS.map((col) => {
      const problems = col.problems.filter((p) => {
        if (platformFilter !== 'all' && p.platform !== platformFilter) return false;
        if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
        const isDone = Boolean(practiceSolvedMap[p.id]);
        if (statusFilter === 'solved' && !isDone) return false;
        if (statusFilter === 'unsolved' && isDone) return false;
        if (!normQ) return true;
        return normalizeVietnamese(`${p.title} ${p.platform} ${col.topic}`).includes(normQ);
      });
      return { ...col, problems };
    }).filter((col) => col.problems.length > 0);
  }, [platformFilter, difficultyFilter, statusFilter, query, practiceSolvedMap]);

  return (
    <div className="space-y-4">
      {/* Header & Source Switcher */}
      <div className="algo-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              Practice Hub · Đồng bộ Heatmap luyện tập
            </div>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
              Lộ trình Bài tập theo tuần & Tuyển tập VNOJ · CSES · CF
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Đánh dấu bài đã giải để theo dõi tiến độ từng chương và tự động cập nhật biểu đồ Heatmap 16 tuần.
            </p>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="text-[10px] text-zinc-500 uppercase dark:text-zinc-400">Theo tuần</div>
              <div className="font-bold text-emerald-700 dark:text-emerald-400">
                {tinStats.solved}/{tinStats.total}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="text-[10px] text-zinc-500 uppercase dark:text-zinc-400">VNOJ/CSES/CF</div>
              <div className="font-bold text-indigo-700 dark:text-indigo-400">
                {externalSolvedCount}/{EXTERNAL_TOTAL_PROBLEMS}
              </div>
            </div>
          </div>
        </div>

        {/* Source Mode Tabs */}
        <div
          role="tablist"
          aria-label="Nguồn bài tập luyện tập"
          className="mt-5 flex flex-wrap items-center gap-1.5 border-b border-zinc-200 pb-2 dark:border-zinc-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sourceTab === 'tin'}
            onClick={() => setSourceTab('tin')}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              sourceTab === 'tin'
                ? 'bg-blue-600 text-white dark:bg-[#58A6FF] dark:text-[#0D1117]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>Bộ 349 bài theo tuần (Chương I–VII)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sourceTab === 'external'}
            onClick={() => setSourceTab('external')}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              sourceTab === 'external'
                ? 'bg-blue-600 text-white dark:bg-[#58A6FF] dark:text-[#0D1117]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Tuyển tập VNOJ · CSES · Codeforces ({EXTERNAL_TOTAL_PROBLEMS})</span>
          </button>
        </div>

        {/* Shared Filter Controls */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên bài, chủ đề hoặc mã bài..."
                aria-label="Tìm kiếm bài tập"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'unsolved', label: 'Chưa làm' },
                { id: 'solved', label: 'Đã làm' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    statusFilter === st.id
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#58A6FF] dark:text-[#0D1117]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Difficulty filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Độ khó:
              </span>
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`cursor-pointer rounded-md border px-2 py-1 text-xs font-semibold transition-colors ${
                    difficultyFilter === diff
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#58A6FF] dark:text-[#0D1117]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                  }`}
                >
                  {diff === 'all' ? 'Mọi mức' : diff}
                </button>
              ))}
            </div>

            {/* Platform filter when on External tab */}
            {sourceTab === 'external' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {['all', 'VNOJ', 'CSES', 'Codeforces'].map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setPlatformFilter(plat)}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      platformFilter === plat
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                    }`}
                  >
                    {plat === 'all' ? 'Mọi nền tảng' : plat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chapter Filter Strip (Tin.md mode) */}
          {sourceTab === 'tin' && tinData?.chapters && (
            <div className="algo-scroll flex items-center gap-1.5 overflow-x-auto pt-1">
              <button
                type="button"
                onClick={() => setSelectedChapterId('all')}
                className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedChapterId === 'all'
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#58A6FF] dark:text-[#0D1117]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                }`}
              >
                Tất cả 7 chương
              </button>
              {tinData.chapters.map((ch) => {
                const st = tinStats.byChapter.get(ch.id) || { solved: 0, total: 0 };
                const active = selectedChapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#58A6FF] dark:text-[#0D1117]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                    }`}
                  >
                    {ch.roman}. {ch.title}{' '}
                    <span className="font-mono text-[11px] opacity-75 tabular-nums">
                      ({st.solved}/{st.total})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* TIN.MD WEEKLY PRACTICE CONTENT */}
      {sourceTab === 'tin' && (
        <>
          {loadState === 'loading' && (
            <div className="algo-card space-y-3 p-6">
              <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-44 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
            </div>
          )}

          {loadState === 'error' && (
            <div className="algo-card p-6 text-sm text-rose-700 dark:text-rose-400">{errorMsg}</div>
          )}

          {loadState === 'ready' && filteredTinChapters.length === 0 && (
            <div className="algo-card p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Không có bài tập nào khớp bộ lọc hiện tại.
            </div>
          )}

          {loadState === 'ready' &&
            filteredTinChapters.map((ch) => {
              const st = tinStats.byChapter.get(ch.id) || { solved: 0, total: 0 };
              const pct = st.total > 0 ? Math.round((st.solved / st.total) * 100) : 0;

              return (
                <section key={ch.id} className="algo-card overflow-hidden">
                  <div className="border-b border-zinc-200 bg-zinc-50/70 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                        <span className="font-mono text-zinc-500 dark:text-zinc-400">
                          Chương {ch.roman} ·{' '}
                        </span>
                        {ch.title}
                      </h2>
                      <span className="font-mono text-xs font-semibold text-zinc-600 tabular-nums dark:text-zinc-400">
                        {st.solved}/{st.total} bài ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                    {ch.subsections.map((sub) => (
                      <div key={sub.id} className="p-4 sm:p-5">
                        {sub.title && (
                          <h3 className="mb-3 font-mono text-xs font-bold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                            {sub.title}
                          </h3>
                        )}
                        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                          {sub.problems.map((p) => {
                            const isDone = Boolean(practiceSolvedMap[p.id]);
                            return (
                              <div
                                key={p.id}
                                className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() => onToggleSolved?.(p.id)}
                                    aria-label={
                                      isDone
                                        ? `Bỏ đánh dấu đã làm ${p.title}`
                                        : `Đánh dấu đã làm ${p.title}`
                                    }
                                    className="shrink-0 cursor-pointer text-zinc-400 transition-colors hover:text-emerald-600 dark:text-zinc-500 dark:hover:text-emerald-400"
                                  >
                                    {isDone ? (
                                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                      <Circle className="h-5 w-5" />
                                    )}
                                  </button>

                                  <div className="min-w-0 flex-1">
                                    <div
                                      className={`truncate text-sm font-semibold ${
                                        isDone
                                          ? 'text-zinc-400 line-through dark:text-zinc-500'
                                          : 'text-zinc-900 dark:text-zinc-100'
                                      }`}
                                    >
                                      <span className="mr-1.5 font-mono text-xs font-normal text-zinc-400 tabular-nums dark:text-zinc-500">
                                        {p.order}.
                                      </span>
                                      {p.title}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium">
                                      <span
                                        className={`font-semibold ${
                                          DIFF_TEXT_CLASS[p.difficulty] || 'text-zinc-500'
                                        }`}
                                      >
                                        {p.difficulty}
                                      </span>
                                      <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                                        ·
                                      </span>
                                      <span className="font-mono text-zinc-400 dark:text-zinc-500">
                                        {p.slug}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                  {p.hasLocalCppro && onOpenLocalCpproSlug && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenLocalCpproSlug(p.slug)}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                    >
                                      <FolderOpen className="h-3.5 w-3.5" />
                                      <span>Đọc đề offline</span>
                                    </button>
                                  )}
                                  <a
                                    href={p.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                                  >
                                    <span>CPPro OJ</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
        </>
      )}

      {/* EXTERNAL VNOJ / CSES / CODEFORCES CONTENT */}
      {sourceTab === 'external' && (
        <div className="space-y-4">
          {filteredExternal.length === 0 ? (
            <div className="algo-card p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Không có bài tập VNOJ/CSES/Codeforces nào khớp bộ lọc.
            </div>
          ) : (
            filteredExternal.map((col) => (
              <section key={col.id} className="algo-card overflow-hidden">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">{col.topic}</h2>
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {col.stageLabel}
                  </span>
                </div>

                <div className="divide-y divide-zinc-100 p-4 sm:px-5 dark:divide-zinc-800/60">
                  {col.problems.map((p) => {
                    const isDone = Boolean(practiceSolvedMap[p.id]);
                    return (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleSolved?.(p.id)}
                            aria-label={
                              isDone
                                ? `Bỏ đánh dấu đã làm ${p.title}`
                                : `Đánh dấu đã làm ${p.title}`
                            }
                            className="shrink-0 cursor-pointer text-zinc-400 hover:text-emerald-600 dark:text-zinc-500 dark:hover:text-emerald-400"
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Circle className="h-5 w-5" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div
                              className={`truncate text-sm font-semibold ${
                                isDone
                                  ? 'text-zinc-400 line-through dark:text-zinc-500'
                                  : 'text-zinc-900 dark:text-zinc-100'
                              }`}
                            >
                              {p.title}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-medium">
                              <span
                                className={`font-mono font-bold ${
                                  PLATFORM_TEXT_CLASS[p.platform] || 'text-zinc-500'
                                }`}
                              >
                                {p.platform}
                              </span>
                              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                                ·
                              </span>
                              <span className={DIFF_TEXT_CLASS[p.difficulty] || 'text-zinc-500'}>
                                {p.difficulty}
                              </span>
                            </div>
                          </div>
                        </div>

                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                        >
                          <span>Mở trên {p.platform}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
}
