import { useCallback, useEffect, useState } from 'react';
import {
  loadMigratedLessonMastery,
  masteryToLessonStatus,
  saveLessonMasteryMap,
} from '../utils/mastery';

const PROGRESS_STORAGE_KEY = 'algopath_progress_v1';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadState() {
  const empty = {
    progressMap: {},
    notesMap: {},
    mistakes: [],
    activityDates: [],
    dailyCounts: {},
    todayDate: todayKey(),
    todayCount: 0,
  };
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    const legacyHsgRaw = !raw ? window.localStorage.getItem('algopath_hsg_v1') : null;
    const parsed = raw ? JSON.parse(raw) : legacyHsgRaw ? JSON.parse(legacyHsgRaw) : {};
    const rawProgress =
      parsed?.progressMap && typeof parsed.progressMap === 'object' ? parsed.progressMap : {};

    // Migrate/merge algopath_mastery_v1 <-> algopath_progress_v1 safely
    const migratedMastery = loadMigratedLessonMastery(rawProgress);
    const unifiedProgress = { ...rawProgress };
    for (const [id, mState] of Object.entries(migratedMastery)) {
      unifiedProgress[id] = masteryToLessonStatus(mState);
    }

    const today = todayKey();
    return {
      progressMap: unifiedProgress,
      notesMap: parsed?.notesMap && typeof parsed.notesMap === 'object' ? parsed.notesMap : {},
      mistakes: Array.isArray(parsed?.mistakes) ? parsed.mistakes : [],
      activityDates: Array.isArray(parsed?.activityDates)
        ? parsed.activityDates
        : Array.isArray(parsed?.studyDates)
          ? parsed.studyDates
          : [],
      dailyCounts:
        parsed?.dailyCounts && typeof parsed.dailyCounts === 'object' ? parsed.dailyCounts : {},
      todayDate: today,
      todayCount:
        parsed?.todayDate === today && typeof parsed.todayCount === 'number'
          ? parsed.todayCount
          : 0,
    };
  } catch {
    return empty;
  }
}

function computeStreak(activityDates) {
  if (!Array.isArray(activityDates) || activityDates.length === 0) return 0;
  const set = new Set(activityDates);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (set.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function useProgress() {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
      saveLessonMasteryMap(state.progressMap);
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setStatus = useCallback((lessonId, status) => {
    const normalized = masteryToLessonStatus(status);
    setState((prev) => {
      const today = todayKey();
      const dates = prev.activityDates.includes(today)
        ? prev.activityDates
        : [...prev.activityDates, today];
      const nextTodayCount = prev.todayDate === today ? prev.todayCount + 1 : 1;
      const nextDailyCounts = {
        ...(prev.dailyCounts || {}),
        [today]: ((prev.dailyCounts || {})[today] || 0) + 1,
      };
      return {
        ...prev,
        progressMap: { ...prev.progressMap, [lessonId]: normalized },
        activityDates: dates,
        dailyCounts: nextDailyCounts,
        todayDate: today,
        todayCount: nextTodayCount,
      };
    });
  }, []);

  const saveNote = useCallback((lessonId, text) => {
    setState((prev) => ({
      ...prev,
      notesMap: { ...prev.notesMap, [lessonId]: text },
    }));
  }, []);

  const addMistake = useCallback((item) => {
    setState((prev) => ({
      ...prev,
      mistakes: [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: new Date().toISOString(),
          ...item,
        },
        ...prev.mistakes,
      ],
    }));
  }, []);

  const deleteMistake = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.id !== id),
    }));
  }, []);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algopath-hsg-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importData = useCallback(async (file) => {
    if (!file) return false;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') return false;
      setState({
        progressMap: parsed.progressMap || {},
        notesMap: parsed.notesMap || {},
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
        activityDates: Array.isArray(parsed.activityDates) ? parsed.activityDates : [],
        dailyCounts: parsed.dailyCounts && typeof parsed.dailyCounts === 'object' ? parsed.dailyCounts : {},
        todayDate: todayKey(),
        todayCount: typeof parsed.todayCount === 'number' ? parsed.todayCount : 0,
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetData = useCallback(() => {
    setState({
      progressMap: {},
      notesMap: {},
      mistakes: [],
      activityDates: [],
      dailyCounts: {},
      todayDate: todayKey(),
      todayCount: 0,
    });
  }, []);

  return {
    progressMap: state.progressMap,
    notesMap: state.notesMap,
    mistakes: state.mistakes,
    activityDates: state.activityDates,
    dailyCounts: state.dailyCounts,
    streak: computeStreak(state.activityDates),
    todayCount: state.todayDate === todayKey() ? state.todayCount : 0,
    setStatus,
    saveNote,
    addMistake,
    deleteMistake,
    exportData,
    importData,
    resetData,
  };
}
