import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  Terminal,
  X,
} from 'lucide-react';
import { normalizeVietnamese } from '../utils/cppro';
import { fetchHandbookData } from '../utils/staticContentClient';
import { CopyableCodeBlock } from './MarkdownMath';

const TIER_META = [
  { id: 'all', label: 'Tất cả' },
  { id: 'truong', label: 'Cấp Trường', textClass: 'text-emerald-700 dark:text-emerald-400' },
  { id: 'cum', label: 'Cấp Cụm', textClass: 'text-blue-700 dark:text-blue-400' },
  { id: 'tinh', label: 'Cấp Tỉnh/TP', textClass: 'text-indigo-700 dark:text-indigo-400' },
  { id: 'voi', label: 'Quốc gia VOI', textClass: 'text-amber-700 dark:text-amber-400' },
];

const TIER_TEXT_MAP = {
  truong: 'text-emerald-700 dark:text-emerald-400',
  cum: 'text-blue-700 dark:text-blue-400',
  tinh: 'text-indigo-700 dark:text-indigo-400',
  voi: 'text-amber-700 dark:text-amber-400',
};

const HANDBOOK_TABS = [
  { id: 'templates', label: '40 Dạng Code C++17', icon: Code2 },
  { id: 'reflex', label: 'Template & Phản xạ 30s', icon: Compass },
  { id: 'stress', label: 'Stress Testing (gen + checker)', icon: Terminal },
  { id: 'themis', label: 'Bẫy Themis & Checklist 15\'', icon: ShieldAlert },
];

export default function HandbookView({
  checkedChecklist = {},
  onToggleChecklist,
  onResetChecklist,
}) {
  const [data, setData] = useState(null);
  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  const [activeTab, setActiveTab] = useState('templates');
  const [tierFilter, setTierFilter] = useState('all');
  const [onlyHot, setOnlyHot] = useState(false);
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState(() => new Set(['tpl-1', 'tpl-2']));

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchHandbookData({ signal: controller.signal })
      .then((json) => {
        if (!active) return;
        setData(json);
        setLoadState('ready');
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setErrorMsg(err?.message || 'Không thể tải Cẩm nang C++17.');
        setLoadState('error');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const tierCounts = useMemo(() => {
    const counts = { all: 0, truong: 0, cum: 0, tinh: 0, voi: 0 };
    if (!data?.templates) return counts;
    counts.all = data.templates.length;
    for (const tpl of data.templates) {
      if (counts[tpl.tierId] !== undefined) counts[tpl.tierId] += 1;
    }
    return counts;
  }, [data]);

  const filteredTemplates = useMemo(() => {
    if (!data?.templates) return [];
    const normQ = normalizeVietnamese(query.trim());
    return data.templates.filter((tpl) => {
      if (tierFilter !== 'all' && tpl.tierId !== tierFilter) return false;
      if (onlyHot && !tpl.isHot) return false;
      if (!normQ) return true;
      const hay = normalizeVietnamese(
        `${tpl.number} ${tpl.title} ${tpl.topic} ${tpl.signal} ${tpl.complexity} ${tpl.usage}`
      );
      return hay.includes(normQ);
    });
  }, [data, tierFilter, onlyHot, query]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAllVisible = () => {
    setExpandedIds(new Set(filteredTemplates.map((t) => t.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const checklistTotal = data?.last15Checklist?.length || 0;
  const checklistDone = (data?.last15Checklist || []).filter(
    (item) => checkedChecklist[item.id]
  ).length;

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="algo-card p-5 sm:p-6">
        <div className="font-mono text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Cẩm nang Phản xạ HSG · C++17 Chuẩn Themis
        </div>
        <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
          Thư viện 40 Dạng Code Mẫu & Phản xạ Phòng thi
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Tổng hợp Template cá nhân <code className="font-mono text-xs">sol.cpp</code>, bảng phản xạ giới hạn N trong 30 giây, 40 dạng thuật toán 4 cấp độ, bộ Stress Testing và Checklist 15 phút cuối.
        </p>

        {/* Sub-tab Switcher */}
        <div
          role="tablist"
          aria-label="Mục Cẩm nang C++17"
          className="algo-scroll mt-5 flex items-center gap-1 overflow-x-auto border-b border-zinc-200 pb-2 dark:border-zinc-800"
        >
          {HANDBOOK_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white dark:bg-[#58A6FF] dark:text-[#0D1117]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading / Error States */}
      {loadState === 'loading' && (
        <div className="algo-card space-y-3 p-6">
          <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-36 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-36 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
        </div>
      )}

      {loadState === 'error' && (
        <div className="algo-card p-6 text-sm text-rose-700 dark:text-rose-400">{errorMsg}</div>
      )}

      {/* TAB 1: 40 Templates Library */}
      {loadState === 'ready' && data && activeTab === 'templates' && (
        <div className="space-y-4">
          {/* Search & Tier Filter Bar */}
          <div className="algo-card space-y-3 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm dạng thuật toán (vd: Dijkstra, Segment Tree, BIT, Tarjan, Knapsack...)"
                  aria-label="Tìm kiếm trong 40 dạng code mẫu C++17"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setOnlyHot((v) => !v)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  onlyHot
                    ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-500/50 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Chỉ hiện Tủ hay ra thi</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {TIER_META.map((tier) => {
                  const active = tierFilter === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setTierFilter(tier.id)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-[#58A6FF] dark:bg-[#58A6FF] dark:text-[#0D1117]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
                      }`}
                    >
                      {tier.label}{' '}
                      <span className="font-mono text-[11px] opacity-75 tabular-nums">
                        ({tierCounts[tier.id] || 0})
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-mono tabular-nums">
                  {filteredTemplates.length}/{data.templates.length} dạng
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={expandAllVisible}
                  className="cursor-pointer font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                >
                  Mở tất cả
                </button>
                <button
                  type="button"
                  onClick={collapseAll}
                  className="cursor-pointer font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                >
                  Thu gọn
                </button>
              </div>
            </div>
          </div>

          {/* Template Cards */}
          {filteredTemplates.length === 0 ? (
            <div className="algo-card p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Không tìm thấy dạng bài nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTemplates.map((tpl) => {
                const isOpen = expandedIds.has(tpl.id);
                return (
                  <article key={tpl.id} className="algo-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleExpand(tpl.id)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 p-4 text-left transition-colors hover:bg-zinc-50/80 sm:p-5 dark:hover:bg-zinc-900/50"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                          <span className="font-mono font-bold text-zinc-950 tabular-nums dark:text-zinc-100">
                            #{String(tpl.number).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                            ·
                          </span>
                          <span className={`font-mono font-bold ${TIER_TEXT_MAP[tpl.tierId] || ''}`}>
                            {tpl.tierCode}
                          </span>
                          {tpl.topic && (
                            <>
                              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                                ·
                              </span>
                              <span className="text-zinc-500 dark:text-zinc-400">{tpl.topic}</span>
                            </>
                          )}
                          {tpl.isHot && (
                            <>
                              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                                ·
                              </span>
                              <span className="font-semibold text-amber-700 dark:text-amber-400">
                                Tủ hay thi
                              </span>
                            </>
                          )}
                        </div>

                        <h2 className="text-sm font-bold text-zinc-950 sm:text-base dark:text-zinc-50">
                          {tpl.title}
                        </h2>

                        {tpl.signal && (
                          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                              Nhận diện 30s:{' '}
                            </span>
                            {tpl.signal}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2 pt-0.5 text-zinc-400 dark:text-zinc-500">
                        <span className="hidden font-mono text-[11px] sm:inline">
                          {isOpen ? 'Thu gọn' : 'Xem code'}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="space-y-4 border-t border-zinc-200 px-4 py-4 sm:px-5 dark:border-zinc-800">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {tpl.complexity && (
                            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
                              <div className="font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                Độ phức tạp
                              </div>
                              <div className="mt-1 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                                {tpl.complexity}
                              </div>
                            </div>
                          )}
                          {tpl.usage && (
                            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
                              <div className="font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                Cách gọi trong solve()
                              </div>
                              <div className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                                {tpl.usage}
                              </div>
                            </div>
                          )}
                        </div>

                        {tpl.pitfalls && tpl.pitfalls.length > 0 && (
                          <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 text-xs dark:border-amber-500/30 dark:bg-amber-950/20">
                            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                              <span>Bẫy mất điểm thường gặp</span>
                            </div>
                            <ul className="list-disc space-y-1 pl-5 leading-relaxed text-amber-950/90 dark:text-amber-200/90">
                              {tpl.pitfalls.map((p, idx) => (
                                <li key={idx}>{p}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <CopyableCodeBlock
                          codeText={tpl.code}
                          language="cpp"
                          title={`template_${String(tpl.number).padStart(2, '0')}.cpp`}
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Personal Template & 30s Reflex Table */}
      {loadState === 'ready' && data && activeTab === 'reflex' && (
        <div className="space-y-4">
          <section className="algo-card p-5 sm:p-6">
            <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Bảng phản xạ giới hạn N trong 30 giây đầu (1 giây ≈ 10⁸ phép tính)
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Đọc giới hạn N trước khi viết dòng code đầu tiên để chốt chính xác độ phức tạp và nhóm thuật toán.
            </p>

            <div className="algo-scroll mt-4 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
                    <th className="px-4 py-2.5">Giới hạn N</th>
                    <th className="px-4 py-2.5">Độ phức tạp mục tiêu</th>
                    <th className="px-4 py-2.5">Nhóm thuật toán phản xạ ngay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
                  {data.reflexTable.map((row, idx) => (
                    <tr key={idx} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40">
                      <td className="px-4 py-2.5 font-mono text-xs font-bold whitespace-nowrap text-zinc-950 tabular-nums dark:text-zinc-100">
                        {row.limit}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold whitespace-nowrap text-indigo-700 dark:text-indigo-400">
                        {row.complexity}
                      </td>
                      <td className="px-4 py-2.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                        {row.algorithms}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="algo-card p-5 sm:p-6">
            <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Template cá nhân chuẩn phòng thi Themis (sol.cpp)
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Tự động nhận diện file <code className="font-mono">.INP/.OUT</code> khi chấm Themis, tự đóng <code className="font-mono">FILE *f</code> an toàn, tích hợp <code className="font-mono">ckmin/ckmax</code>, <code className="font-mono">getLCM</code>, <code className="font-mono">binPow</code>.
            </p>
            <CopyableCodeBlock codeText={data.personalTemplate} language="cpp" title="sol.cpp" />
          </section>
        </div>
      )}

      {/* TAB 3: Stress Testing (gen.cpp + checker.cpp) */}
      {loadState === 'ready' && data && activeTab === 'stress' && (
        <div className="space-y-4">
          <div className="algo-card p-5 sm:p-6">
            <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Quy trình Stress Testing 3 file chuẩn Themis / MinGW
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Đặt <code className="font-mono text-xs">gen.cpp</code>,{' '}
              <code className="font-mono text-xs">sol.cpp</code> (code tối ưu xuất{' '}
              <code className="font-mono text-xs">.OUT</code>),{' '}
              <code className="font-mono text-xs">brute.cpp</code> (code vét cạn xuất{' '}
              <code className="font-mono text-xs">.ANS</code>) và{' '}
              <code className="font-mono text-xs">checker.cpp</code> trong cùng thư mục rồi biên dịch chạy <code className="font-mono text-xs">checker.exe</code>.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div className="min-w-0">
                <div className="mb-1 font-mono text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  1. TRÌNH SINH TEST NGẪU NHIÊN (gen.cpp · mt19937_64)
                </div>
                <CopyableCodeBlock
                  codeText={data.stressTesting.genCpp}
                  language="cpp"
                  title="gen.cpp"
                />
              </div>

              <div className="min-w-0">
                <div className="mb-1 font-mono text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  2. TRÌNH ĐỐI CHIẾU & BẤM GIỜ TỰ ĐỘNG (checker.cpp)
                </div>
                <CopyableCodeBlock
                  codeText={data.stressTesting.checkerCpp}
                  language="cpp"
                  title="checker.cpp"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Themis Pitfalls & Interactive 15-Minute Checklist */}
      {loadState === 'ready' && data && activeTab === 'themis' && (
        <div className="space-y-4">
          {/* Interactive 15-Minute Checklist */}
          <section className="algo-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Checklist 15 phút cuối trước khi nộp bài Themis
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                  Đã rà soát {checklistDone}/{checklistTotal} hạng mục an toàn phòng thi
                </p>
              </div>
              {checklistDone > 0 && (
                <button
                  type="button"
                  onClick={onResetChecklist}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Đặt lại cho buổi thi mới</span>
                </button>
              )}
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                style={{
                  width: `${checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0}%`,
                }}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {data.last15Checklist.map((item) => {
                const checked = Boolean(checkedChecklist[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleChecklist?.(item.id)}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-white hover:border-blue-300 dark:border-[#30363D] dark:bg-[#0D1117] dark:hover:border-blue-500/60'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {checked ? (
                        <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Square className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-bold leading-snug ${
                          checked
                            ? 'text-emerald-900 line-through dark:text-emerald-200'
                            : 'text-zinc-950 dark:text-zinc-100'
                        }`}
                      >
                        {item.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4 Pitfall Groups */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.themisPitfallGroups.map((group, idx) => (
              <section key={idx} className="algo-card p-5">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">{group.title}</h3>
                <ul className="mt-3 space-y-2">
                  {group.items.map((text, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
