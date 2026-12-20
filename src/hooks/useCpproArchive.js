import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { filterExams, loadSolvedMap, saveSolvedMap } from '../utils/cppro';
import {
  fetchCatalog,
  fetchCategories,
  fetchExamProblems,
  fetchProblemDetail,
  fetchProblemTags,
} from '../utils/cpproClient';
import {
  fetchBridgeBankStatus,
  loadCpproMasteryMap,
  loadCpproNotesMap,
  loadRunnerConfig,
  masteryMapToLegacySolvedMap,
  saveCpproMasteryMap,
  saveCpproNotesMap,
} from '../utils/mastery';
import { fetchJudgeSpecsIndex } from '../utils/judgeSpecsClient';

/**
 * Manages lazy-loaded CPPro exam archive state, in-memory caching, AbortController cancellation,
 * 3-state mastery (`algopath_cppro_mastery_v1` migrated from `algopath_cppro_solved_v1`),
 * per-problem notes (`algopath_cppro_notes_v1`), and optional `/data/cppro/analysis/problem_tags.json`.
 */
export function useCpproArchive({ active = true } = {}) {
  const [categories, setCategories] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [catalogState, setCatalogState] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [catalogError, setCatalogError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unlearned' | 'review' | 'mastered'
  const [archetypeFilter, setArchetypeFilter] = useState('all');
  const [bankFilter, setBankFilter] = useState('all'); // 'all' | 'bank' | 'local' | 'samples'
  const [problemTagsMap, setProblemTagsMap] = useState(null);
  const [judgeSpecsIndex, setJudgeSpecsIndex] = useState(null);
  const [localBankIds, setLocalBankIds] = useState([]);

  const [masteryMap, setMasteryMap] = useState(() => loadCpproMasteryMap(loadSolvedMap()));
  const [notesMap, setNotesMap] = useState(() => loadCpproNotesMap());
  const [examProblemsCache, setExamProblemsCache] = useState(() => new Map());

  const [selectedExamId, setSelectedExamId] = useState(null);
  const [examState, setExamState] = useState('idle');
  const [examError, setExamError] = useState('');
  const [examProblems, setExamProblems] = useState([]);

  const [selectedProblemSlug, setSelectedProblemSlug] = useState(null);
  const [problemState, setProblemState] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'not_found' | 'error'
  const [problemError, setProblemError] = useState('');
  const [problemDetail, setProblemDetail] = useState(null);

  const examAbortRef = useRef(null);
  const problemAbortRef = useRef(null);
  const catalogLoadedRef = useRef(false);

  const solvedMap = useMemo(() => masteryMapToLegacySolvedMap(masteryMap), [masteryMap]);

  const setProblemMastery = useCallback((slug, status, meta = {}) => {
    if (!slug) return;
    setMasteryMap((prev) => {
      const next = { ...prev };
      const existing = prev[slug];
      if (!status || status === 'unlearned') {
        delete next[slug];
      } else {
        const examIds = new Set(existing?.examIds || []);
        if (typeof meta.examId === 'number') examIds.add(meta.examId);
        next[slug] = {
          status,
          updatedAt: new Date().toISOString(),
          examIds: Array.from(examIds),
          title: meta.title || existing?.title,
          problemCode: meta.problemCode || existing?.problemCode,
        };
      }
      saveCpproMasteryMap(next);
      saveSolvedMap(masteryMapToLegacySolvedMap(next));
      return next;
    });
  }, []);

  // Legacy binary toggle helper kept for backwards compatibility
  const handleToggleSolved = useCallback(
    (slug, examId = null, meta = {}) => {
      if (!slug) return;
      const cur = masteryMap[slug]?.status || 'unlearned';
      const nextStatus = cur === 'mastered' ? 'unlearned' : 'mastered';
      setProblemMastery(slug, nextStatus, { examId, ...meta });
    },
    [masteryMap, setProblemMastery]
  );

  const saveProblemNote = useCallback((slug, text) => {
    if (!slug) return;
    setNotesMap((prev) => {
      const next = { ...prev, [slug]: text };
      saveCpproNotesMap(next);
      return next;
    });
  }, []);

  const replaceSolvedMap = useCallback((nextSolvedMap, nextMasteryMap = null, nextNotesMap = null) => {
    if (nextMasteryMap && typeof nextMasteryMap === 'object') {
      saveCpproMasteryMap(nextMasteryMap);
      saveSolvedMap(masteryMapToLegacySolvedMap(nextMasteryMap));
      setMasteryMap(nextMasteryMap);
    } else if (nextSolvedMap && typeof nextSolvedMap === 'object') {
      const migrated = loadCpproMasteryMap(nextSolvedMap, null);
      saveCpproMasteryMap(migrated);
      saveSolvedMap(nextSolvedMap);
      setMasteryMap(migrated);
    }
    if (nextNotesMap && typeof nextNotesMap === 'object') {
      saveCpproNotesMap(nextNotesMap);
      setNotesMap(nextNotesMap);
    }
  }, []);

  // Load categories + catalog lazily only when Exam Archive becomes active;
  // also silently check optional /data/cppro/analysis/problem_tags.json
  const loadInitialArchive = useCallback(async (signal) => {
    setCatalogState('loading');
    setCatalogError('');
    try {
      const [cats, exams, tagsRes, specsIdx, bridgeBank] = await Promise.all([
        fetchCategories({ signal }),
        fetchCatalog({ signal }),
        fetchProblemTags({ signal }).catch(() => ({ status: 'not_found', data: null })),
        fetchJudgeSpecsIndex().catch(() => null),
        fetchBridgeBankStatus(loadRunnerConfig()).catch(() => ({ ok: false })),
      ]);
      if (signal?.aborted) return;
      catalogLoadedRef.current = true;
      setCategories(cats);
      setCatalog(exams);
      if (tagsRes?.status === 'ok' && tagsRes.data && typeof tagsRes.data === 'object') {
        setProblemTagsMap(tagsRes.data);
      }
      if (specsIdx && typeof specsIdx === 'object') {
        setJudgeSpecsIndex(specsIdx);
      }
      if (bridgeBank?.ok && Array.isArray(bridgeBank.localIds)) {
        setLocalBankIds(bridgeBank.localIds);
      }
      setCatalogState('ready');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setCatalogError(err?.message || 'Không thể tải kho đề thi. Vui lòng thử lại.');
      setCatalogState('error');
    }
  }, []);

  useEffect(() => {
    if (!active || catalogLoadedRef.current) return;
    const controller = new AbortController();
    loadInitialArchive(controller.signal);
    return () => controller.abort();
  }, [active, loadInitialArchive]);

  useEffect(() => {
    return () => {
      examAbortRef.current?.abort();
      problemAbortRef.current?.abort();
    };
  }, []);

  const selectedExam = useMemo(
    () => catalog.find((e) => e.id === selectedExamId) || null,
    [catalog, selectedExamId]
  );

  const selectedProblemSummary = useMemo(
    () => examProblems.find((p) => p.public_slug === selectedProblemSlug) || null,
    [examProblems, selectedProblemSlug]
  );

  const selectExam = useCallback(
    async (exam) => {
      if (!exam) return;
      examAbortRef.current?.abort();
      problemAbortRef.current?.abort();

      setSelectedExamId(exam.id);
      setSelectedProblemSlug(null);
      setProblemDetail(null);
      setProblemState('idle');
      setProblemError('');
      setExamError('');

      const cached = examProblemsCache.get(exam.id);
      if (cached) {
        setExamProblems(cached);
        setExamState('ready');
        return;
      }

      const controller = new AbortController();
      examAbortRef.current = controller;
      setExamState('loading');
      setExamProblems([]);

      try {
        const res = await fetchExamProblems(exam.problems_file, { signal: controller.signal });
        if (controller.signal.aborted) return;
        const list = res.data || [];
        setExamProblems(list);
        setExamProblemsCache((prev) => {
          const next = new Map(prev);
          next.set(exam.id, list);
          return next;
        });
        setExamState('ready');
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setExamError(err?.message || 'Không thể tải danh sách bài của đề thi này.');
        setExamState('error');
      }
    },
    [examProblemsCache]
  );

  const selectProblem = useCallback(async (problem) => {
    if (!problem?.public_slug) return;
    problemAbortRef.current?.abort();

    const controller = new AbortController();
    problemAbortRef.current = controller;

    setSelectedProblemSlug(problem.public_slug);
    setProblemState('loading');
    setProblemError('');
    setProblemDetail(null);

    try {
      const res = await fetchProblemDetail(problem.public_slug, { signal: controller.signal });
      if (controller.signal.aborted) return;

      if (res.status === 'not_found') {
        setProblemState('not_found');
        setProblemDetail(null);
        return;
      }
      setProblemDetail(res.data);
      setProblemState('ready');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setProblemError(err?.message || 'Không thể tải nội dung đề bài.');
      setProblemState('error');
    }
  }, []);

  const openStandaloneProblem = useCallback(
    async (slug) => {
      if (!slug) return;
      await selectProblem({ public_slug: slug });
    },
    [selectProblem]
  );

  const closeProblemReader = useCallback(() => {
    problemAbortRef.current?.abort();
    setSelectedProblemSlug(null);
    setProblemDetail(null);
    setProblemState('idle');
    setProblemError('');
  }, []);

  const clearSelectedExam = useCallback(() => {
    examAbortRef.current?.abort();
    problemAbortRef.current?.abort();
    setSelectedExamId(null);
    setExamProblems([]);
    setExamState('idle');
    setSelectedProblemSlug(null);
    setProblemDetail(null);
    setProblemState('idle');
  }, []);

  const retryCatalog = useCallback(() => {
    const controller = new AbortController();
    loadInitialArchive(controller.signal);
  }, [loadInitialArchive]);

  const retryExam = useCallback(() => {
    if (selectedExam) selectExam(selectedExam);
  }, [selectedExam, selectExam]);

  const retryProblem = useCallback(() => {
    if (selectedProblemSummary) selectProblem(selectedProblemSummary);
    else if (selectedProblemSlug) openStandaloneProblem(selectedProblemSlug);
  }, [selectedProblemSummary, selectedProblemSlug, selectProblem, openStandaloneProblem]);

  const categoryMap = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const exam of catalog) {
      counts.set(exam.category, (counts.get(exam.category) || 0) + 1);
    }
    return counts;
  }, [catalog]);

  const activeCategories = useMemo(() => {
    return [...categories]
      .filter((c) => (categoryCounts.get(c.id) || 0) > 0)
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.id - b.id);
  }, [categories, categoryCounts]);

  const availableArchetypes = useMemo(() => {
    if (!problemTagsMap) return [];
    const set = new Set();
    for (const entry of Object.values(problemTagsMap)) {
      if (Array.isArray(entry?.archetypes)) {
        for (const a of entry.archetypes) set.add(a);
      }
    }
    return Array.from(set).sort();
  }, [problemTagsMap]);

  const filteredExams = useMemo(
    () =>
      filterExams(catalog, {
        query: searchQuery,
        categoryId: selectedCategory,
        statusFilter,
        solvedMap,
        masteryMap,
        examProblemsCache,
        archetypeFilter,
        problemTagsMap,
      }),
    [
      catalog,
      searchQuery,
      selectedCategory,
      statusFilter,
      solvedMap,
      masteryMap,
      examProblemsCache,
      archetypeFilter,
      problemTagsMap,
    ]
  );

  const solvedCount = useMemo(() => Object.keys(solvedMap).length, [solvedMap]);
  const reviewProblems = useMemo(
    () =>
      Object.entries(masteryMap)
        .filter(([, entry]) => entry?.status === 'review')
        .map(([slug, entry]) => ({
          slug,
          title: entry.title || slug,
          problemCode: entry.problemCode || slug,
          updatedAt: entry.updatedAt || '',
        })),
    [masteryMap]
  );

  return {
    categories,
    activeCategories,
    categoryMap,
    categoryCounts,
    catalog,
    filteredExams,
    catalogState,
    catalogError,
    retryCatalog,

    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    statusFilter,
    setStatusFilter,
    archetypeFilter,
    setArchetypeFilter,
    bankFilter,
    setBankFilter,
    judgeSpecsIndex,
    localBankIds,
    problemTagsMap,
    availableArchetypes,

    solvedMap,
    solvedCount,
    masteryMap,
    reviewCount: reviewProblems.length,
    reviewProblems,
    setProblemMastery,
    toggleSolved: handleToggleSolved,
    replaceSolvedMap,

    notesMap,
    saveProblemNote,
    examProblemsCache,

    selectedExam,
    examState,
    examError,
    examProblems,
    selectExam,
    clearSelectedExam,
    retryExam,

    selectedProblemSlug,
    selectedProblemSummary,
    problemState,
    problemError,
    problemDetail,
    selectProblem,
    openStandaloneProblem,
    closeProblemReader,
    retryProblem,
  };
}
