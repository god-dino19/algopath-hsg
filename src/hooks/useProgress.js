import { useState, useEffect, useCallback, useMemo } from 'react';
import { ALL_LESSONS } from '../data/curriculum';

const STORAGE_KEY = 'algopath_hsg_v1';
const VALID_STATUSES = new Set(['not_started', 'in_progress', 'completed']);
const VALID_LESSON_IDS = new Set(ALL_LESSONS.map((item) => item.id));
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDateString(dateStr, deltaDays) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + deltaDays);
  return getLocalDateString(d);
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

const DEFAULT_STATE = {
  progressMap: {},
  notesMap: {},
  quizMap: {},
  mistakes: [],
  studyDates: [],
  completedDatesMap: {},
  lastLessonId: null,
  dailyGoal: 2,
};

function sanitizeState(raw) {
  if (!isPlainObject(raw)) {
    return { ...DEFAULT_STATE };
  }

  const progressMap = {};
  if (isPlainObject(raw.progressMap)) {
    for (const [lessonId, status] of Object.entries(raw.progressMap)) {
      if (typeof lessonId === 'string' && VALID_STATUSES.has(status)) {
        progressMap[lessonId] = status;
      }
    }
  }

  const notesMap = {};
  if (isPlainObject(raw.notesMap)) {
    for (const [lessonId, note] of Object.entries(raw.notesMap)) {
      if (typeof lessonId === 'string' && typeof note === 'string') {
        notesMap[lessonId] = note;
      }
    }
  }

  const quizMap = {};
  if (isPlainObject(raw.quizMap)) {
    for (const [lessonId, qAns] of Object.entries(raw.quizMap)) {
      if (typeof lessonId === 'string' && isPlainObject(qAns)) {
        quizMap[lessonId] = qAns;
      }
    }
  }

  const mistakes = Array.isArray(raw.mistakes)
    ? raw.mistakes
        .filter((item) => isPlainObject(item))
        .map((item, idx) => ({
          ...item,
          id:
            typeof item.id === 'string' || typeof item.id === 'number'
              ? String(item.id)
              : `mistake_${Date.now()}_${idx}`,
          date:
            typeof item.date === 'string' && item.date.trim()
              ? item.date
              : getLocalDateString(),
          problemName:
            typeof item.problemName === 'string'
              ? item.problemName
              : typeof item.title === 'string'
                ? item.title
                : 'Bài tập chưa đặt tên',
          errorType:
            typeof item.errorType === 'string'
              ? item.errorType
              : typeof item.type === 'string'
                ? item.type
                : 'WA',
          lessonLearned:
            typeof item.lessonLearned === 'string'
              ? item.lessonLearned
              : typeof item.takeaway === 'string'
                ? item.takeaway
                : typeof item.note === 'string'
                  ? item.note
                  : '',
        }))
    : [];

  const studyDatesSet = new Set();
  if (Array.isArray(raw.studyDates)) {
    for (const d of raw.studyDates) {
      if (typeof d === 'string' && DATE_REGEX.test(d)) {
        studyDatesSet.add(d);
      }
    }
  }

  const completedDatesMap = {};
  if (isPlainObject(raw.completedDatesMap)) {
    for (const [lessonId, d] of Object.entries(raw.completedDatesMap)) {
      if (
        typeof lessonId === 'string' &&
        typeof d === 'string' &&
        DATE_REGEX.test(d) &&
        progressMap[lessonId] === 'completed'
      ) {
        completedDatesMap[lessonId] = d;
        studyDatesSet.add(d);
      }
    }
  }

  const studyDates = Array.from(studyDatesSet).sort();

  const lastLessonId =
    typeof raw.lastLessonId === 'string' && VALID_LESSON_IDS.has(raw.lastLessonId)
      ? raw.lastLessonId
      : null;

  const parsedGoal = Number(raw.dailyGoal);
  const dailyGoal = Number.isFinite(parsedGoal)
    ? Math.min(5, Math.max(1, Math.round(parsedGoal)))
    : 2;

  return {
    progressMap,
    notesMap,
    quizMap,
    mistakes,
    studyDates,
    completedDatesMap,
    lastLessonId,
    dailyGoal,
  };
}

function loadInitialState() {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_STATE };
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(saved);
    return sanitizeState(parsed);
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function calculateStreak(studyDates) {
  if (!Array.isArray(studyDates) || studyDates.length === 0) return 0;
  const dateSet = new Set(studyDates);
  const today = getLocalDateString();
  const yesterday = shiftDateString(today, -1);

  let cursor = null;
  if (dateSet.has(today)) {
    cursor = today;
  } else if (dateSet.has(yesterday)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let count = 0;
  while (dateSet.has(cursor)) {
    count += 1;
    cursor = shiftDateString(cursor, -1);
  }
  return count;
}

function validateBackupPayload(parsed) {
  if (!isPlainObject(parsed)) {
    throw new Error('File JSON không đúng định dạng đối tượng dữ liệu AlgoPath.');
  }

  const recognizedKeys = [
    'progressMap',
    'notesMap',
    'mistakes',
    'studyDates',
    'lastLessonId',
    'dailyGoal',
  ];
  const hasAnyKey = recognizedKeys.some((key) => key in parsed);
  if (!hasAnyKey) {
    throw new Error('File JSON không chứa dữ liệu tiến độ hợp lệ của AlgoPath HSG.');
  }

  if ('progressMap' in parsed && !isPlainObject(parsed.progressMap)) {
    throw new Error('Trường "progressMap" trong file backup không hợp lệ.');
  }
  if ('notesMap' in parsed && !isPlainObject(parsed.notesMap)) {
    throw new Error('Trường "notesMap" trong file backup không hợp lệ.');
  }
  if ('mistakes' in parsed && !Array.isArray(parsed.mistakes)) {
    throw new Error('Trường "mistakes" trong file backup phải là mảng.');
  }
  if ('studyDates' in parsed && !Array.isArray(parsed.studyDates)) {
    throw new Error('Trường "studyDates" trong file backup phải là mảng.');
  }

  return sanitizeState(parsed);
}

export function useProgress() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / private-mode write errors gracefully
    }
  }, [state]);

  const setStatus = useCallback((lessonId, status) => {
    if (!lessonId || !VALID_STATUSES.has(status)) return;

    setState((prev) => {
      const today = getLocalDateString();
      const prevStatus = prev.progressMap[lessonId] || 'not_started';
      const nextProgressMap = {
        ...prev.progressMap,
        [lessonId]: status,
      };
      const nextCompletedDatesMap = { ...prev.completedDatesMap };
      const nextStudyDatesSet = new Set(prev.studyDates);

      if (status === 'completed') {
        if (prevStatus !== 'completed' || !nextCompletedDatesMap[lessonId]) {
          nextCompletedDatesMap[lessonId] = today;
        }
        nextStudyDatesSet.add(today);
      } else {
        if (status === 'in_progress') {
          nextStudyDatesSet.add(today);
        }
        const wasCompletedToday = nextCompletedDatesMap[lessonId] === today;
        delete nextCompletedDatesMap[lessonId];
        if (wasCompletedToday && status === 'not_started') {
          const stillHasTodayCompletion = Object.values(nextCompletedDatesMap).some(
            (d) => d === today
          );
          if (!stillHasTodayCompletion) {
            nextStudyDatesSet.delete(today);
          }
        }
      }

      return {
        ...prev,
        progressMap: nextProgressMap,
        completedDatesMap: nextCompletedDatesMap,
        studyDates: Array.from(nextStudyDatesSet).sort(),
        lastLessonId: VALID_LESSON_IDS.has(lessonId) ? lessonId : prev.lastLessonId,
      };
    });
  }, []);

  const saveQuizAnswers = useCallback((lessonId, answers) => {
    if (!lessonId) return;
    const today = getLocalDateString();
    setState((prev) => ({
      ...prev,
      quizMap: {
        ...prev.quizMap,
        [lessonId]: isPlainObject(answers) ? answers : {},
      },
      studyDates: Array.from(new Set([...prev.studyDates, today])).sort(),
      lastLessonId: VALID_LESSON_IDS.has(lessonId) ? lessonId : prev.lastLessonId,
    }));
  }, []);

  const saveNote = useCallback((lessonId, text) => {
    if (!lessonId) return;
    const safeText = typeof text === 'string' ? text : String(text ?? '');

    setState((prev) => ({
      ...prev,
      notesMap: {
        ...prev.notesMap,
        [lessonId]: safeText,
      },
      lastLessonId: VALID_LESSON_IDS.has(lessonId) ? lessonId : prev.lastLessonId,
    }));
  }, []);

  const addMistake = useCallback((item) => {
    if (!item || typeof item !== 'object') return;

    const generatedId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const newMistake = {
      ...item,
      id: item.id ? String(item.id) : generatedId,
      date:
        typeof item.date === 'string' && item.date.trim()
          ? item.date
          : getLocalDateString(),
      problemName:
        typeof item.problemName === 'string' && item.problemName.trim()
          ? item.problemName.trim()
          : typeof item.title === 'string' && item.title.trim()
            ? item.title.trim()
            : 'Bài tập chưa đặt tên',
      errorType:
        typeof item.errorType === 'string' && item.errorType.trim()
          ? item.errorType.trim()
          : typeof item.type === 'string' && item.type.trim()
            ? item.type.trim()
            : 'WA',
      lessonLearned:
        typeof item.lessonLearned === 'string' && item.lessonLearned.trim()
          ? item.lessonLearned.trim()
          : typeof item.takeaway === 'string' && item.takeaway.trim()
            ? item.takeaway.trim()
            : typeof item.note === 'string'
              ? item.note.trim()
              : '',
      source: typeof item.source === 'string' ? item.source.trim() : '',
      reviewStage: Number.isFinite(Number(item.reviewStage)) ? Number(item.reviewStage) : 0,
      nextReviewDate:
        typeof item.nextReviewDate === 'string' && DATE_REGEX.test(item.nextReviewDate)
          ? item.nextReviewDate
          : shiftDateString(getLocalDateString(), 1),
    };

    setState((prev) => ({
      ...prev,
      mistakes: [newMistake, ...prev.mistakes],
    }));
  }, []);

  const markMistakeReviewed = useCallback((id) => {
    const targetId = String(id);
    const REVIEW_INTERVALS = [1, 3, 7, 14];
    const today = getLocalDateString();
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) => {
        if (String(m.id) !== targetId) return m;
        const currentStage = Number.isFinite(Number(m.reviewStage)) ? Number(m.reviewStage) : 0;
        const nextStage = Math.min(REVIEW_INTERVALS.length, currentStage + 1);
        const daysToAdd = REVIEW_INTERVALS[Math.min(nextStage, REVIEW_INTERVALS.length - 1)];
        return {
          ...m,
          reviewStage: nextStage,
          lastReviewedDate: today,
          nextReviewDate:
            nextStage >= REVIEW_INTERVALS.length ? '' : shiftDateString(today, daysToAdd),
        };
      }),
    }));
  }, []);

  const deleteMistake = useCallback((id) => {
    const targetId = String(id);
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => String(m.id) !== targetId),
    }));
  }, []);

  const setLastLessonId = useCallback((lessonId) => {
    if (!lessonId || !VALID_LESSON_IDS.has(lessonId)) return;
    setState((prev) =>
      prev.lastLessonId === lessonId ? prev : { ...prev, lastLessonId: lessonId }
    );
  }, []);

  const setDailyGoal = useCallback((goal) => {
    const numeric = Number(goal);
    if (!Number.isFinite(numeric)) return;
    const clamped = Math.min(5, Math.max(1, Math.round(numeric)));
    setState((prev) => ({
      ...prev,
      dailyGoal: clamped,
    }));
  }, []);

  const exportData = useCallback(() => {
    const today = getLocalDateString();
    const payload = {
      app: 'AlgoPath HSG',
      version: 1,
      exportedAt: new Date().toISOString(),
      progressMap: state.progressMap,
      notesMap: state.notesMap,
      mistakes: state.mistakes,
      studyDates: state.studyDates,
      completedDatesMap: state.completedDatesMap,
      lastLessonId: state.lastLessonId,
      dailyGoal: state.dailyGoal,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `algopath-backup-${today}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state]);

  const importData = useCallback(async (fileOrData) => {
    if (!fileOrData) {
      throw new Error('Vui lòng chọn một file JSON để nhập dữ liệu.');
    }

    let parsed;
    if (typeof fileOrData === 'string') {
      try {
        parsed = JSON.parse(fileOrData);
      } catch {
        throw new Error('Nội dung file không phải định dạng JSON hợp lệ.');
      }
    } else if (typeof Blob !== 'undefined' && fileOrData instanceof Blob) {
      const text = await fileOrData.text();
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error('File đã chọn bị lỗi cú pháp JSON hoặc không đọc được.');
      }
    } else if (isPlainObject(fileOrData)) {
      parsed = fileOrData;
    } else {
      throw new Error('Định dạng đầu vào không được hỗ trợ.');
    }

    const nextState = validateBackupPayload(parsed);
    setState(nextState);
    return nextState;
  }, []);

  const resetData = useCallback(() => {
    const fresh = { ...DEFAULT_STATE };
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  }, []);

  const todayCount = useMemo(() => {
    const today = getLocalDateString();
    let count = 0;
    for (const [lessonId, completedDate] of Object.entries(state.completedDatesMap)) {
      if (completedDate === today && state.progressMap[lessonId] === 'completed') {
        count += 1;
      }
    }
    return count;
  }, [state.completedDatesMap, state.progressMap]);

  const streak = useMemo(() => calculateStreak(state.studyDates), [state.studyDates]);

  return {
    progressMap: state.progressMap,
    notesMap: state.notesMap,
    quizMap: state.quizMap,
    mistakes: state.mistakes,
    studyDates: state.studyDates,
    lastLessonId: state.lastLessonId,
    dailyGoal: state.dailyGoal,
    streak,
    todayCount,
    setStatus,
    saveNote,
    saveQuizAnswers,
    addMistake,
    markMistakeReviewed,
    deleteMistake,
    setLastLessonId,
    setDailyGoal,
    exportData,
    importData,
    resetData,
  };
}

export default useProgress;
