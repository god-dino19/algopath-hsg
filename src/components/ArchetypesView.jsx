import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Download,
  FileJson,
  FileText,
  FolderSearch,
  Search,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import { normalizeVietnamese } from '../utils/cppro';
import {
  fetchAnalysisArchetypes,
  fetchAnalysisSummary,
  fetchProblemTags,
} from '../utils/cpproClient';
import ReflexTrainer30s from './ReflexTrainer30s';

const TIERS = [
  { id: 'all', label: 'Tất cả cấp thi' },
  { id: 'thcs_ts10', label: 'THCS & TS10 Chuyên' },
  { id: 'hsg_thpt', label: 'HSG THPT' },
  { id: 'dtqg_voi', label: 'Chọn ĐTQG & VOI' },
];

export default function ArchetypesView({ onOpenProblemSlug, onOpenLesson }) {
  const [state, setState] = useState('loading'); // 'loading' | 'ready' | 'empty'
  const [summary, setSummary] = useState(null);
  const [archetypes, setArchetypes] = useState([]);
  const [problemTags, setProblemTags] = useState(null);

  const [subMode, setSubMode] = useState('atlas'); // 'atlas' | 'reflex'
  const [selectedTier, setSelectedTier] = useState('all');
  const [keywordQuery, setKeywordQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetchAnalysisSummary({ signal: controller.signal }).catch(() => ({ status: 'not_found', data: null })),
      fetchAnalysisArchetypes({ signal: controller.signal }).catch(() => ({ status: 'not_found', data: null })),
      fetchProblemTags({ signal: controller.signal }).catch(() => ({ status: 'not_found', data: null })),
    ]).then(([sumRes, archRes, tagsRes]) => {
      if (controller.signal.aborted) return;
      if (archRes?.status === 'ok' && Array.isArray(archRes.data) && archRes.data.length > 0) {
        setSummary(sumRes?.status === 'ok' ? sumRes.data : null);
        setArchetypes(archRes.data);
        setProblemTags(tagsRes?.status === 'ok' ? tagsRes.data : null);
        setSelectedId(archRes.data[0]?.id || null);
        setState('ready');
      } else {
        setState('empty');
      }
    });
    return () => controller.abort();
  }, []);

  const getTierCount = (arch, tier) => {
    if (tier === 'all') return arch?.counts?.total ?? 0;
    return arch?.counts?.[tier] ?? 0;
  };

  const filteredArchetypes = useMemo(() => {
    const norm = normalizeVietnamese(keywordQuery);
    const list = archetypes.filter((arch) => {
      if (selectedTier !== 'all' && getTierCount(arch, selectedTier) <= 0) return false;
      if (!norm) return true;
      const fields = [
        arch.name,
        arch.id,
        ...(arch.triggers || []),
        ...(arch.top_triggers || []).map((t) => t.term),
        ...(arch.question_forms || []),
        ...(arch.false_triggers || []).flatMap((f) => [f.phrase, f.why_trap, f.actual_direction]),
        ...(arch.story_mappings || []).flatMap((s) => [s.disguise, s.model]),
        ...(arch.pitfalls || []),
      ];
      return normalizeVietnamese(fields.join(' ')).includes(norm);
    });
    return list.sort((a, b) => getTierCount(b, selectedTier) - getTierCount(a, selectedTier));
  }, [archetypes, selectedTier, keywordQuery]);

  const maxCount = useMemo(
    () => Math.max(1, ...filteredArchetypes.map((a) => getTierCount(a, selectedTier))),
    [filteredArchetypes, selectedTier]
  );

  const activeArchetype = useMemo(
    () =>
      filteredArchetypes.find((a) => a.id === selectedId) ||
      filteredArchetypes[0] ||
      null,
    [filteredArchetypes, selectedId]
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="algo-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
              CPPro Analysis · Pattern & Trigger Atlas
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-[#E6EDF3]">
              Từ khóa & Dạng bài (Phân tích đề thi thật)
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#8B949E]">
              Tra cứu ngược từ dấu hiệu đề bài sang dạng thuật toán, bảng độ phức tạp theo giới hạn và danh sách đề thi CPPro tương ứng.
            </p>
          </div>

          {state === 'ready' && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/data/cppro/analysis/handbook.md"
                download
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
              >
                <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-[#58A6FF]" />
                <span>Tải handbook.md</span>
                <Download className="h-3 w-3" />
              </a>
              <a
                href="/data/cppro/analysis/archetypes.json"
                download
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
              >
                <FileJson className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>archetypes.json</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Loading */}
      {state === 'loading' && (
        <div className="algo-card animate-pulse space-y-3 p-6">
          <div className="h-5 w-1/3 rounded bg-slate-200 dark:bg-[#21262D]" />
          <div className="h-24 w-full rounded-xl bg-slate-100 dark:bg-[#0D1117]" />
        </div>
      )}

      {/* Honest Empty State when local analysis script hasn't been run yet */}
      {state === 'empty' && (
        <div
          data-testid="archetypes-empty-state"
          className="algo-card flex flex-col items-center justify-center px-6 py-12 text-center"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#58A6FF]">
            <FolderSearch className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-[#E6EDF3]">
            Chưa có dữ liệu phân tích 990 bài CPPro
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-[#8B949E]">
            Giao diện đã sẵn sàng tự động đọc và hiển thị thống kê thật ngay khi script phân tích cục bộ xuất các tệp JSON vào thư mục{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-900 dark:bg-[#0D1117] dark:text-[#E6EDF3]">
              public/data/cppro/analysis/
            </code>
            . Ứng dụng không bịa số liệu giả.
          </p>

          <div className="mt-5 grid w-full max-w-2xl grid-cols-1 gap-2.5 text-left sm:grid-cols-3">
            {[
              { file: 'summary.json', desc: 'Tổng quan số bài, phân bố theo cấp thi & năm' },
              { file: 'archetypes.json', desc: 'Từ khóa nhận diện, bẫy & bài mẫu theo từng dạng' },
              { file: 'problem_tags.json', desc: 'Ánh xạ slug → dạng bài cho bộ lọc Kho đề thi' },
            ].map((item) => (
              <div
                key={item.file}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#30363D] dark:bg-[#0D1117]"
              >
                <div className="font-mono text-xs font-bold text-blue-600 dark:text-[#58A6FF]">
                  {item.file}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#8B949E]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data-Ready Interactive Explorer */}
      {state === 'ready' && (
        <>
          {/* Sub-Tabs: Tra cứu & Từ điển | Luyện phản xạ 30s */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-[#30363D] dark:bg-[#0D1117]">
            <button
              type="button"
              onClick={() => setSubMode('atlas')}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                subMode === 'atlas'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#161B22] dark:text-[#58A6FF]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Tra cứu & Từ điển</span>
            </button>
            <button
              type="button"
              onClick={() => setSubMode('reflex')}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                subMode === 'reflex'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#161B22] dark:text-[#58A6FF]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
              }`}
            >
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              <span>Luyện phản xạ 30s</span>
            </button>
          </div>

          {subMode === 'reflex' ? (
            <ReflexTrainer30s
              archetypes={archetypes}
              problemTags={problemTags || {}}
              onOpenProblemSlug={onOpenProblemSlug}
            />
          ) : (
            <>
          {/* Summary KPI Strip + Filters */}
          <div className="algo-card space-y-4 p-4 sm:p-5">
            {summary && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-[#8B949E]">
                    Bài đã phân tích
                  </div>
                  <div className="mt-0.5 font-mono text-lg font-extrabold text-slate-900 tabular-nums dark:text-[#E6EDF3]">
                    {summary.total_problems_analyzed ?? Object.keys(problemTags || {}).length}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-[#8B949E]">
                    THCS / TS10
                  </div>
                  <div className="mt-0.5 font-mono text-lg font-extrabold text-emerald-700 tabular-nums dark:text-emerald-400">
                    {summary.by_tier?.thcs_ts10 ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-[#8B949E]">
                    HSG THPT
                  </div>
                  <div className="mt-0.5 font-mono text-lg font-extrabold text-blue-700 tabular-nums dark:text-[#58A6FF]">
                    {summary.by_tier?.hsg_thpt ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-[#8B949E]">
                    ĐTQG / VOI
                  </div>
                  <div className="mt-0.5 font-mono text-lg font-extrabold text-amber-700 tabular-nums dark:text-amber-400">
                    {summary.by_tier?.dtqg_voi ?? 0}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={keywordQuery}
                  onChange={(e) => setKeywordQuery(e.target.value)}
                  placeholder="Tra cứu ngược từ khóa đề bài (VD: nhỏ nhất, đoạn con, truy vấn, cây)..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
                />
              </div>

              <div className="algo-scroll flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-[#30363D] dark:bg-[#0D1117]">
                {TIERS.map((tier) => {
                  const active = selectedTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTier(tier.id)}
                      className={`shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-blue-600 text-white dark:bg-[#2563EB]'
                          : 'text-slate-600 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
                      }`}
                    >
                      {tier.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Master-Detail Archetype Frequency & Guide */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            {/* Ranked Frequency Bars */}
            <div className="algo-card overflow-hidden lg:col-span-5">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                <span className="text-xs font-bold text-slate-900 dark:text-[#E6EDF3]">
                  Xếp hạng tần suất dạng bài
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-[#8B949E]">
                  {filteredArchetypes.length} dạng
                </span>
              </div>
              <div className="divide-y divide-slate-200/80 dark:divide-[#30363D]">
                {filteredArchetypes.map((arch) => {
                  const count = getTierCount(arch, selectedTier);
                  const pct = Math.round((count / maxCount) * 100);
                  const isActive = activeArchetype?.id === arch.id;
                  return (
                    <button
                      key={arch.id}
                      type="button"
                      onClick={() => setSelectedId(arch.id)}
                      className={`block w-full cursor-pointer px-4 py-3 text-left transition-colors ${
                        isActive
                          ? 'bg-blue-50/80 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-[#0D1117]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900 dark:text-[#E6EDF3]">
                          {arch.name}
                        </span>
                        <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-[#58A6FF]">
                          {count} bài
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#21262D]">
                        <div
                          className="h-full rounded-full bg-blue-600 dark:bg-[#58A6FF]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Archetype Detail Panel */}
            <div className="algo-card p-5 sm:p-6 lg:col-span-7">
              {activeArchetype ? (
                <div className="space-y-5">
                  <div className="border-b border-slate-200 pb-4 dark:border-[#30363D]">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-blue-600 dark:text-[#58A6FF]">
                      <Tag className="h-3.5 w-3.5" />
                      <span>{activeArchetype.id}</span>
                    </div>
                    <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-[#E6EDF3]">
                      {activeArchetype.name}
                    </h2>
                    {Array.isArray(activeArchetype.lesson_ids) && activeArchetype.lesson_ids.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {activeArchetype.lesson_ids.map((lid) => (
                          <button
                            key={lid}
                            type="button"
                            onClick={() => onOpenLesson?.(lid)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#58A6FF]"
                          >
                            <BookOpen className="h-3 w-3" />
                            <span>Bài {lid}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {Array.isArray(activeArchetype.triggers) && activeArchetype.triggers.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
                        <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                        <span>Từ khóa & Dấu hiệu nhận diện</span>
                      </h3>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-[#C9D1D9]">
                        {activeArchetype.triggers.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(activeArchetype.constraint_matrix) &&
                    activeArchetype.constraint_matrix.length > 0 && (
                      <div className="algo-scroll overflow-x-auto rounded-xl border border-slate-200 dark:border-[#30363D]">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 dark:bg-[#0D1117] dark:text-[#8B949E]">
                            <tr>
                              <th className="px-3 py-2 font-semibold">Giới hạn</th>
                              <th className="px-3 py-2 font-semibold">Độ phức tạp mục tiêu</th>
                              <th className="px-3 py-2 font-semibold">Ghi chú</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-[#30363D]">
                            {activeArchetype.constraint_matrix.map((row, idx) => (
                              <tr key={idx}>
                                <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-[#E6EDF3]">
                                  {row.bound}
                                </td>
                                <td className="px-3 py-2 font-mono text-blue-700 dark:text-[#58A6FF]">
                                  {row.complexity}
                                </td>
                                <td className="px-3 py-2 text-slate-600 dark:text-[#C9D1D9]">
                                  {row.note}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                  {Array.isArray(activeArchetype.distinguish_rules) &&
                    activeArchetype.distinguish_rules.length > 0 && (
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
                          Phân biệt với dạng dễ nhầm
                        </h3>
                        <ul className="space-y-1.5 text-sm text-slate-700 dark:text-[#C9D1D9]">
                          {activeArchetype.distinguish_rules.map((r, i) => (
                            <li
                              key={i}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#30363D] dark:bg-[#0D1117]"
                            >
                              <span className="font-semibold text-slate-900 dark:text-[#E6EDF3]">
                                vs {r.vs}:{' '}
                              </span>
                              <span>{r.signal}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* 5 New Collapsible Deep-Coaching Cards */}
                  <div className="space-y-2">
                    {Array.isArray(activeArchetype.preconditions) && activeArchetype.preconditions.length > 0 && (
                      <details open className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                        <summary className="cursor-pointer text-xs font-bold tracking-wider text-slate-700 uppercase select-none dark:text-[#E6EDF3]">
                          Điều kiện tiên quyết (Preconditions · {activeArchetype.preconditions.length})
                        </summary>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700 dark:text-[#C9D1D9]">
                          {activeArchetype.preconditions.map((pre, i) => (
                            <li key={i}>{pre}</li>
                          ))}
                        </ul>
                      </details>
                    )}

                    {Array.isArray(activeArchetype.false_triggers) && activeArchetype.false_triggers.length > 0 && (
                      <details className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-500/30 dark:bg-amber-950/20">
                        <summary className="cursor-pointer text-xs font-bold tracking-wider text-amber-800 uppercase select-none dark:text-amber-300">
                          Bẫy từ khóa giả (False Triggers · {activeArchetype.false_triggers.length})
                        </summary>
                        <div className="mt-2 space-y-2 text-xs text-slate-700 dark:text-[#C9D1D9]">
                          {activeArchetype.false_triggers.map((ft, i) => (
                            <div key={i} className="rounded-lg border border-amber-200/80 bg-white/80 p-2.5 dark:border-amber-500/20 dark:bg-[#161B22]">
                              <div className="font-semibold text-amber-900 dark:text-amber-200">“{ft.phrase}”</div>
                              <div className="mt-0.5">{ft.why_trap}</div>
                              <div className="mt-0.5 font-semibold text-blue-700 dark:text-[#58A6FF]">→ {ft.actual_direction}</div>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}

                    {Array.isArray(activeArchetype.story_mappings) && activeArchetype.story_mappings.length > 0 && (
                      <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                        <summary className="cursor-pointer text-xs font-bold tracking-wider text-slate-700 uppercase select-none dark:text-[#E6EDF3]">
                          Vỏ bọc đề thi thường gặp (Story Mappings · {activeArchetype.story_mappings.length})
                        </summary>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-[#C9D1D9]">
                          {activeArchetype.story_mappings.map((sm, i) => (
                            <li key={i} className="rounded-lg border border-slate-200 bg-white p-2 dark:border-[#30363D] dark:bg-[#161B22]">
                              <span className="font-semibold text-slate-900 dark:text-[#E6EDF3]">{sm.disguise}</span>
                              <span className="mx-1.5 text-slate-400">→</span>
                              <span>{sm.model}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}

                    {Array.isArray(activeArchetype.subtask_ladder) && activeArchetype.subtask_ladder.length > 0 && (
                      <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#30363D] dark:bg-[#0D1117]">
                        <summary className="cursor-pointer text-xs font-bold tracking-wider text-slate-700 uppercase select-none dark:text-[#E6EDF3]">
                          Thang ăn điểm Subtask (Subtask Ladder · {activeArchetype.subtask_ladder.length})
                        </summary>
                        <div className="mt-2 space-y-1.5 text-xs">
                          {activeArchetype.subtask_ladder.map((sl, i) => (
                            <div key={i} className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-[#30363D] dark:bg-[#161B22]">
                              <span className="font-bold text-slate-900 dark:text-[#E6EDF3]">{sl.tier}</span>
                              <span className="font-mono text-[11px] text-blue-700 dark:text-[#58A6FF]">{sl.bound} · {sl.complexity}</span>
                              <p className="w-full text-slate-600 dark:text-[#C9D1D9]">{sl.approach}</p>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}

                    {Array.isArray(activeArchetype.combo_playbook) && activeArchetype.combo_playbook.length > 0 && (
                      <details className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-500/30 dark:bg-emerald-950/20">
                        <summary className="cursor-pointer text-xs font-bold tracking-wider text-emerald-800 uppercase select-none dark:text-emerald-300">
                          Combo Playbook (Phối hợp thuật toán · {activeArchetype.combo_playbook.length})
                        </summary>
                        <div className="mt-2 space-y-2 text-xs text-slate-700 dark:text-[#C9D1D9]">
                          {activeArchetype.combo_playbook.map((cb, i) => (
                            <div key={i} className="rounded-lg border border-emerald-200/80 bg-white/80 p-2.5 dark:border-emerald-500/20 dark:bg-[#161B22]">
                              <div className="flex items-center justify-between gap-2 font-semibold text-emerald-900 dark:text-emerald-200">
                                <span>+ {cb.partner_name}</span>
                                <span className="font-mono text-[11px] opacity-80">{cb.count} bài thực tế</span>
                              </div>
                              <div className="mt-0.5">{cb.trigger}</div>
                              <div className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-[#8B949E]">Thứ tự code: {cb.code_order}</div>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}
                  </div>

                  {Array.isArray(activeArchetype.pitfalls) && activeArchetype.pitfalls.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-bold tracking-wider text-rose-600 uppercase dark:text-rose-400">
                        Bẫy phòng thi hay gặp
                      </h3>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-[#C9D1D9]">
                        {activeArchetype.pitfalls.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(activeArchetype.study_protocol) &&
                    activeArchetype.study_protocol.length > 0 && (
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                          Quy trình luyện sâu
                        </h3>
                        <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700 dark:text-[#C9D1D9]">
                          {activeArchetype.study_protocol.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                      </div>
                    )}

                  {Array.isArray(activeArchetype.examples) && activeArchetype.examples.length > 0 && (
                    <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-[#30363D]">
                      <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-[#8B949E]">
                        Đề thật CPPro tiêu biểu
                      </h3>
                      <div className="space-y-2">
                        {activeArchetype.examples.map((ex, i) => (
                          <div
                            key={`${ex.slug}-${i}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#30363D] dark:bg-[#0D1117]"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-slate-900 dark:text-[#E6EDF3]">
                                  {ex.code}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-500 dark:text-[#8B949E]">{ex.exam}</span>
                              </div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-[#E6EDF3]">
                                {ex.title}
                              </div>
                              {ex.snippet && (
                                <p className="text-xs text-slate-600 dark:text-[#8B949E]">
                                  {ex.snippet}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenProblemSlug?.(ex.slug)}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-[#2563EB]"
                            >
                              <span>Mở trong Kho đề thi</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-[#8B949E]">
                  Không tìm thấy dạng bài khớp từ khóa.
                </p>
              )}
            </div>
          </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
