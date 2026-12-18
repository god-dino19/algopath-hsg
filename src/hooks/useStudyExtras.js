import { useCallback, useEffect, useMemo, useState } from 'react';

export const PRACTICE_STORAGE_KEY = 'algopath_practice_v1';
export const STUDY_EXTRAS_STORAGE_KEY = 'algopath_study_extras_v1';

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function loadPracticeSolvedMap() {
  const parsed = readJsonStorage(PRACTICE_STORAGE_KEY, {});
  const cleaned = {};
  for (const [id, entry] of Object.entries(parsed)) {
    if (entry && typeof entry === 'object' && typeof entry.solvedAt === 'string') {
      cleaned[id] = { solvedAt: entry.solvedAt };
    } else if (entry === true) {
      cleaned[id] = { solvedAt: new Date().toISOString() };
    }
  }
  return cleaned;
}

function loadStudyExtras() {
  const parsed = readJsonStorage(STUDY_EXTRAS_STORAGE_KEY, {});
  return {
    passedQuizzes:
      parsed.passedQuizzes && typeof parsed.passedQuizzes === 'object'
        ? parsed.passedQuizzes
        : {},
    checkedChecklist:
      parsed.checkedChecklist && typeof parsed.checkedChecklist === 'object'
        ? parsed.checkedChecklist
        : {},
  };
}

/**
 * Isolated localStorage persistence for Weekly Practice Hub (Tin.md + VNOJ/CSES/CF),
 * Themis Quiz completion records, and C++17 Handbook 15-minute final checklist.
 */
export function useStudyExtras() {
  const [practiceSolvedMap, setPracticeSolvedMap] = useState(loadPracticeSolvedMap);
  const [extras, setExtras] = useState(loadStudyExtras);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(practiceSolvedMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [practiceSolvedMap]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STUDY_EXTRAS_STORAGE_KEY, JSON.stringify(extras));
    } catch {
      // Ignore storage quota errors
    }
  }, [extras]);

  const togglePracticeSolved = useCallback((problemId) => {
    if (!problemId) return;
    setPracticeSolvedMap((prev) => {
      const next = { ...prev };
      if (next[problemId]) {
        delete next[problemId];
      } else {
        next[problemId] = { solvedAt: new Date().toISOString() };
      }
      return next;
    });
  }, []);

  const recordQuizResult = useCallback((lessonId, score, total) => {
    if (!lessonId || !total) return;
    setExtras((prev) => {
      const existing = prev.passedQuizzes[lessonId];
      const bestScore = existing ? Math.max(existing.score || 0, score) : score;
      return {
        ...prev,
        passedQuizzes: {
          ...prev.passedQuizzes,
          [lessonId]: {
            score: bestScore,
            total,
            passed: bestScore * 3 >= total * 2,
            passedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const toggleChecklistItem = useCallback((itemId) => {
    if (!itemId) return;
    setExtras((prev) => ({
      ...prev,
      checkedChecklist: {
        ...prev.checkedChecklist,
        [itemId]: !prev.checkedChecklist[itemId],
      },
    }));
  }, []);

  const resetChecklist = useCallback(() => {
    setExtras((prev) => ({
      ...prev,
      checkedChecklist: {},
    }));
  }, []);

  const restoreExtras = useCallback((snapshot) => {
    if (!snapshot || typeof snapshot !== 'object') return;
    if (snapshot.practiceSolvedMap && typeof snapshot.practiceSolvedMap === 'object') {
      setPracticeSolvedMap(snapshot.practiceSolvedMap);
    }
    if (snapshot.passedQuizzes || snapshot.checkedChecklist) {
      setExtras({
        passedQuizzes:
          snapshot.passedQuizzes && typeof snapshot.passedQuizzes === 'object'
            ? snapshot.passedQuizzes
            : {},
        checkedChecklist:
          snapshot.checkedChecklist && typeof snapshot.checkedChecklist === 'object'
            ? snapshot.checkedChecklist
            : {},
      });
    }
  }, []);

  const resetAllExtras = useCallback(() => {
    setPracticeSolvedMap({});
    setExtras({ passedQuizzes: {}, checkedChecklist: {} });
  }, []);

  const practiceSolvedCount = useMemo(
    () => Object.keys(practiceSolvedMap).length,
    [practiceSolvedMap]
  );

  const tinSolvedCount = useMemo(
    () => Object.keys(practiceSolvedMap).filter((k) => k.startsWith('tin-')).length,
    [practiceSolvedMap]
  );

  const passedQuizCount = useMemo(
    () => Object.values(extras.passedQuizzes).filter((q) => q?.passed).length,
    [extras.passedQuizzes]
  );

  return {
    practiceSolvedMap,
    practiceSolvedCount,
    tinSolvedCount,
    passedQuizzes: extras.passedQuizzes,
    passedQuizCount,
    checkedChecklist: extras.checkedChecklist,
    togglePracticeSolved,
    recordQuizResult,
    toggleChecklistItem,
    resetChecklist,
    restoreExtras,
    resetAllExtras,
  };
}
