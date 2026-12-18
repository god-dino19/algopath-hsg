import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Flame,
  Infinity as InfinityIcon,
  Pause,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { normalizeVietnamese } from '../utils/cppro';
import { fetchCategories, fetchProblemDetail } from '../utils/cpproClient';
import MarkdownMath from './MarkdownMath';

const STATS_KEY = 'algopath_reflex30s_stats_v1';

function loadReflexStats() {
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return { total: 0, correct: 0, near: 0, streak: 0, bestStreak: 0 };
    const p = JSON.parse(raw);
    return {
      total: Number(p?.total) || 0,
      correct: Number(p?.correct) || 0,
      near: Number(p?.near) || 0,
      streak: Number(p?.streak) || 0,
      bestStreak: Number(p?.bestStreak) || 0,
    };
  } catch {
    return { total: 0, correct: 0, near: 0, streak: 0, bestStreak: 0 };
  }
}

function saveReflexStats(stats) {
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage error
  }
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ReflexTrainer30s({ archetypes = [], problemTags = {}, onOpenProblemSlug }) {
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('all');
  const [unlimited, setUnlimited] = useState(false);
  const [paused, setPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);

  const [currentSlug, setCurrentSlug] = useState(null);
  const [problemData, setProblemData] = useState(null);
  const [loadingSlug, setLoadingSlug] = useState(null);
  const [choices, setChoices] = useState([]);
  const [fallbackSearch, setFallbackSearch] = useState('');
  const [selectedGuess, setSelectedGuess] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [stats, setStats] = useState(loadReflexStats);

  const loadingProblem = Boolean(currentSlug && loadingSlug === currentSlug);

  const archById = useMemo(
    () => new Map(archetypes.map((a) => [a.id, a])),
    [archetypes]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories({ signal: controller.signal })
      .then((cats) => {
        if (!controller.signal.aborted && Array.isArray(cats)) {
          setCategories(cats.filter((c) => c.paper_count > 0));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Verified pool: ONLY full_md with high or medium confidence
  const candidateSlugs = useMemo(() => {
    const out = [];
    for (const [slug, info] of Object.entries(problemTags || {})) {
      if (!info || info.p === 'unclassified') continue;
      if (info.q && info.q !== 'full_md') continue;
      if (info.c !== 'high' && info.c !== 'medium') continue;
      if (selectedCat !== 'all') {
        const catNum = Number(selectedCat);
        if (!Array.isArray(info.cats) || !info.cats.includes(catNum)) continue;
      }
      if (!archById.has(info.p)) continue;
      out.push(slug);
    }
    return out;
  }, [problemTags, selectedCat, archById]);

  const buildChoicesFor = useCallback(
    (tagInfo) => {
      const primaryId = tagInfo.p;
      const arch = archById.get(primaryId);
      const picked = new Set([primaryId]);

      // Add real secondary or combo partners as realistic distractors
      for (const sec of tagInfo.s || []) {
        if (picked.size < 6 && archById.has(sec)) picked.add(sec);
      }
      for (const cb of arch?.combo_playbook || []) {
        if (picked.size < 6 && archById.has(cb.partner_id)) picked.add(cb.partner_id);
      }
      // Fill up to 6 from other active archetypes
      const others = shuffle(archetypes.map((a) => a.id).filter((id) => !picked.has(id)));
      for (const id of others) {
        if (picked.size >= 6) break;
        picked.add(id);
      }
      return shuffle(Array.from(picked));
    },
    [archById, archetypes]
  );

  const pickQuestionFromPool = useCallback(
    (pool, avoidSlug = null) => {
      if (pool.length === 0) {
        setCurrentSlug(null);
        setProblemData(null);
        setChoices([]);
        return;
      }
      let filtered = pool;
      if (avoidSlug && filtered.length > 1) {
        filtered = filtered.filter((s) => s !== avoidSlug);
      }
      const nextSlug = filtered[Math.floor(Math.random() * filtered.length)];
      const tagInfo = problemTags[nextSlug];

      setCurrentSlug(nextSlug);
      setLoadingSlug(nextSlug);
      setChoices(buildChoicesFor(tagInfo));
      setSelectedGuess(null);
      setRevealed(false);
      setFallbackSearch('');
      setSecondsLeft(30);
      setPaused(false);
    },
    [problemTags, buildChoicesFor]
  );

  const loadNextQuestion = useCallback(
    (avoidSlug = null) => {
      pickQuestionFromPool(candidateSlugs, avoidSlug);
    },
    [candidateSlugs, pickQuestionFromPool]
  );

  // Initialize first question via timer callback (avoids sync setState in effect)
  useEffect(() => {
    if (currentSlug !== null || candidateSlugs.length === 0) return undefined;
    const t = setTimeout(() => pickQuestionFromPool(candidateSlugs, null), 0);
    return () => clearTimeout(t);
  }, [currentSlug, candidateSlugs, pickQuestionFromPool]);

  // Lazy-fetch 1 problem JSON at a time whenever currentSlug changes
  useEffect(() => {
    if (!currentSlug) return undefined;
    const controller = new AbortController();
    fetchProblemDetail(currentSlug, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) {
          setProblemData(res?.status === 'ok' ? res.data : null);
          setLoadingSlug(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setProblemData(null);
          setLoadingSlug(null);
        }
      });
    return () => controller.abort();
  }, [currentSlug]);

  // Countdown timer (updates state strictly inside timeout callback)
  useEffect(() => {
    if (unlimited || paused || revealed || loadingProblem || !currentSlug || secondsLeft <= 0) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRevealed(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [unlimited, paused, revealed, loadingProblem, currentSlug, secondsLeft]);

  const currentTag = currentSlug ? problemTags[currentSlug] : null;
  const trueArch = currentTag ? archById.get(currentTag.p) : null;

  const handleSubmitGuess = (archId) => {
    if (revealed || !currentTag) return;
    setSelectedGuess(archId);
    setRevealed(true);

    const isExact = archId === currentTag.p;
    const isNear = !isExact && Array.isArray(currentTag.s) && currentTag.s.includes(archId);
    setStats((prev) => {
      const nextStreak = isExact || isNear ? prev.streak + 1 : 0;
      const next = {
        total: prev.total + 1,
        correct: prev.correct + (isExact ? 1 : 0),
        near: prev.near + (isNear ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
      saveReflexStats(next);
      return next;
    });
  };

  const verdict = useMemo(() => {
    if (!revealed || !currentTag) return null;
    if (!selectedGuess) return { type: 'timeout', label: 'Hết giờ (Chưa chọn)' };
    if (selectedGuess === currentTag.p) return { type: 'correct', label: 'Đúng chính xác!' };
    if (Array.isArray(currentTag.s) && currentTag.s.includes(selectedGuess)) {
      return { type: 'near', label: 'Gần đúng (khớp dạng phụ)' };
    }
    return { type: 'wrong', label: 'Chưa đúng' };
  }, [revealed, currentTag, selectedGuess]);

  const searchableFallback = useMemo(() => {
    const q = normalizeVietnamese(fallbackSearch);
    if (!q) return [];
    return archetypes
      .filter((a) => normalizeVietnamese(`${a.name} ${a.id}`).includes(q))
      .slice(0, 6);
  }, [fallbackSearch, archetypes]);

  const accuracyPct = stats.total > 0 ? Math.round(((stats.correct + stats.near) / stats.total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Top Controls & Score Strip */}
      <div className="algo-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Lọc cấp thi cho Luyện phản xạ 30s"
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value);
              setCurrentSlug(null);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
          >
            <option value="all">Tất cả cấp thi ({candidateSlugs.length} bài chuẩn)</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setUnlimited((u) => !u)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              unlimited
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-[#58A6FF] dark:bg-blue-950/40 dark:text-[#58A6FF]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]'
            }`}
          >
            <InfinityIcon className="h-3.5 w-3.5" />
            <span>{unlimited ? 'Không giới hạn' : 'Đếm ngược 30s'}</span>
          </button>

          {!unlimited && !revealed && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9]"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{paused ? 'Tiếp tục' : 'Tạm dừng'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          {!unlimited && (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-bold tabular-nums ${
                secondsLeft <= 8 && !revealed
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{secondsLeft}s</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
            <Flame className="h-3.5 w-3.5" />
            <span>Chuỗi: {stats.streak}</span>
          </span>
          <span className="text-slate-600 dark:text-[#8B949E]">
            Đúng: <strong className="text-slate-900 dark:text-[#E6EDF3]">{accuracyPct}%</strong> ({stats.correct + stats.near}/{stats.total})
          </span>
          <button
            type="button"
            onClick={() => loadNextQuestion(currentSlug)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-blue-700 dark:bg-[#2563EB]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Bài khác</span>
          </button>
        </div>
      </div>

      {/* Blind Statement Card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="algo-card p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2.5 dark:border-[#30363D]">
            <span className="font-mono text-xs font-bold text-blue-600 uppercase dark:text-[#58A6FF]">
              {revealed && problemData ? `${problemData.title} (${currentSlug})` : 'Đề thi ẩn danh (Đọc nhanh 30s & chốt dạng bài)'}
            </span>
            {revealed && currentSlug && (
              <button
                type="button"
                onClick={() => onOpenProblemSlug?.(currentSlug)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <span>Mở trong Kho đề thi</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {loadingProblem ? (
            <div className="animate-pulse space-y-2 py-8">
              <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-[#21262D]" />
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-[#21262D]" />
              <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-[#21262D]" />
            </div>
          ) : problemData?.statement_md ? (
            <div className="algo-scroll max-h-[460px] overflow-y-auto pr-1 text-sm">
              <MarkdownMath content={problemData.statement_md} />
            </div>
          ) : (
            <p className="py-6 text-sm text-slate-500 dark:text-[#8B949E]">
              Không có bài phù hợp trong danh mục đang chọn. Hãy chuyển sang &ldquo;Tất cả cấp thi&rdquo;.
            </p>
          )}
        </div>

        {/* Choices & Reveal Panel */}
        <div className="algo-card space-y-4 p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
              Chọn dạng bài chính (Primary Archetype)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8B949E]">
              Đọc giới hạn N, M, Q và câu hỏi cuối đề để khoanh vùng nhanh.
            </p>
          </div>

          <div className="space-y-2">
            {choices.map((cid) => {
              const arch = archById.get(cid);
              if (!arch) return null;
              const isPicked = selectedGuess === cid;
              const isPrimary = revealed && currentTag?.p === cid;
              const isSecondary = revealed && currentTag?.s?.includes(cid);

              let btnStyle =
                'border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]';
              if (isPrimary) {
                btnStyle =
                  'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/60 dark:bg-emerald-950/40 dark:text-emerald-200';
              } else if (isSecondary) {
                btnStyle =
                  'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/50 dark:bg-amber-950/30 dark:text-amber-200';
              } else if (revealed && isPicked) {
                btnStyle =
                  'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-950/30 dark:text-rose-200';
              }

              return (
                <button
                  key={cid}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleSubmitGuess(cid)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors disabled:cursor-default ${btnStyle}`}
                >
                  <span>{arch.name}</span>
                  {isPrimary && <span className="font-mono text-[10px] font-bold">CHÍNH</span>}
                  {isSecondary && <span className="font-mono text-[10px] font-bold">PHỤ</span>}
                </button>
              );
            })}
          </div>

          {/* Searchable Fallback */}
          {!revealed && (
            <div className="space-y-1.5 border-t border-slate-200 pt-3 dark:border-[#30363D]">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={fallbackSearch}
                  onChange={(e) => setFallbackSearch(e.target.value)}
                  placeholder="Hoặc gõ tên dạng bài khác..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#E6EDF3]"
                />
              </div>
              {searchableFallback.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {searchableFallback.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => handleSubmitGuess(a.id)}
                      className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]"
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reveal Explanation */}
          {revealed && verdict && trueArch && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-[#30363D] dark:bg-[#0D1117]">
              <div className="flex items-center gap-2 font-bold">
                {verdict.type === 'correct' || verdict.type === 'near' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                )}
                <span className="text-slate-900 dark:text-[#E6EDF3]">{verdict.label}</span>
              </div>

              {currentTag?.t?.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-700 dark:text-[#C9D1D9]">
                    <Sparkles className="mr-1 inline h-3 w-3 text-amber-500" />
                    Tín hiệu khớp trong đề:
                  </div>
                  <p className="mt-0.5 text-slate-600 dark:text-[#8B949E]">
                    {currentTag.t.join(' · ')}
                  </p>
                </div>
              )}

              {trueArch.preconditions?.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-700 dark:text-[#C9D1D9]">
                    Điều kiện tiên quyết:
                  </div>
                  <ul className="mt-0.5 list-disc pl-4 text-slate-600 dark:text-[#8B949E]">
                    {trueArch.preconditions.map((pre, i) => (
                      <li key={i}>{pre}</li>
                    ))}
                  </ul>
                </div>
              )}

              {trueArch.distinguish_rules?.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-700 dark:text-[#C9D1D9]">
                    Phân biệt với phương án nhiễu:
                  </div>
                  <ul className="mt-0.5 space-y-1 text-slate-600 dark:text-[#8B949E]">
                    {trueArch.distinguish_rules.map((r, i) => (
                      <li key={i}>
                        <strong>vs {r.vs}:</strong> {r.signal}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
