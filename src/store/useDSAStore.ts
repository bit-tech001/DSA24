import { useCallback, useEffect, useMemo, useState } from 'react';
import { DSA_TOPICS } from '../data/dsaSheet';
import type {
  ConfidenceLevel,
  Difficulty,
  DSAProblem,
  DSAStoreState,
  DSATopic,
  ProblemProgress,
  SolveEvent,
} from '../types/dsa';
import { computeAnalytics } from '../utils/analytics';
import { getLocalDateString } from '../utils/dateUtils';

const STORAGE_KEY = 'dsa_ledger_state_v1';

const DEFAULT_STATE: DSAStoreState = {
  progressByLc: {},
  events: [],
  customProblems: [],
  dailyGoal: 3,
  theme: 'light',
};

function loadInitialState(): DSAStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<DSAStoreState>;
    return {
      progressByLc: parsed.progressByLc ?? {},
      events: Array.isArray(parsed.events) ? parsed.events : [],
      customProblems: Array.isArray(parsed.customProblems) ? parsed.customProblems : [],
      dailyGoal: typeof parsed.dailyGoal === 'number' && parsed.dailyGoal > 0 ? parsed.dailyGoal : 3,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useDSAStore() {
  const [state, setState] = useState<DSAStoreState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const mergedTopics: DSATopic[] = useMemo(() => {
    if (state.customProblems.length === 0) return DSA_TOPICS;
    return DSA_TOPICS.map((topic) => {
      const extras = state.customProblems.filter((p) => p.topicId === topic.id);
      if (extras.length === 0) return topic;
      return {
        ...topic,
        problems: [...topic.problems, ...extras],
      };
    });
  }, [state.customProblems]);

  const analytics = useMemo(
    () => computeAnalytics(mergedTopics, state),
    [mergedTopics, state]
  );

  const toggleSolved = useCallback((problem: DSAProblem, dateOverride?: string) => {
    const targetDate = dateOverride || getLocalDateString();
    setState((prev) => {
      const existing = prev.progressByLc[problem.lcNumber];
      const isNowSolved = !(existing?.solved ?? false);

      if (isNowSolved) {
        const nextProg: ProblemProgress = {
          lcNumber: problem.lcNumber,
          solved: true,
          solvedDate: targetDate,
          lastRevisedDate: existing?.lastRevisedDate ?? null,
          revisionCount: existing?.revisionCount ?? 0,
          starredForRevision: existing?.starredForRevision ?? false,
          confidence: existing?.confidence ?? 'Good',
          timeMinutes: existing?.timeMinutes ?? 0,
          patternTag: existing?.patternTag ?? '',
          notes: existing?.notes ?? '',
        };
        const newEvent: SolveEvent = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          lcNumber: problem.lcNumber,
          title: problem.title,
          difficulty: problem.difficulty,
          topicId: problem.topicId,
          date: targetDate,
          timeMinutes: existing?.timeMinutes ?? 0,
          type: 'solve',
        };
        return {
          ...prev,
          progressByLc: {
            ...prev.progressByLc,
            [problem.lcNumber]: nextProg,
          },
          events: [...prev.events, newEvent],
        };
      } else {
        const nextProg: ProblemProgress = {
          ...(existing ?? {
            lcNumber: problem.lcNumber,
            solved: false,
            solvedDate: null,
            lastRevisedDate: null,
            revisionCount: 0,
            starredForRevision: false,
            confidence: 'Good',
            timeMinutes: 0,
            patternTag: '',
            notes: '',
          }),
          solved: false,
          solvedDate: null,
        };
        return {
          ...prev,
          progressByLc: {
            ...prev.progressByLc,
            [problem.lcNumber]: nextProg,
          },
          events: prev.events.filter(
            (ev) => !(ev.lcNumber === problem.lcNumber && ev.type === 'solve')
          ),
        };
      }
    });
  }, []);

  const toggleStar = useCallback((lcNumber: number) => {
    setState((prev) => {
      const existing = prev.progressByLc[lcNumber];
      const nextProg: ProblemProgress = {
        lcNumber,
        solved: existing?.solved ?? false,
        solvedDate: existing?.solvedDate ?? null,
        lastRevisedDate: existing?.lastRevisedDate ?? null,
        revisionCount: existing?.revisionCount ?? 0,
        starredForRevision: !(existing?.starredForRevision ?? false),
        confidence: existing?.confidence ?? 'Good',
        timeMinutes: existing?.timeMinutes ?? 0,
        patternTag: existing?.patternTag ?? '',
        notes: existing?.notes ?? '',
      };
      return {
        ...prev,
        progressByLc: {
          ...prev.progressByLc,
          [lcNumber]: nextProg,
        },
      };
    });
  }, []);

  const updateProblemMeta = useCallback(
    (
      problem: DSAProblem,
      patch: Partial<
        Pick<
          ProblemProgress,
          'confidence' | 'timeMinutes' | 'patternTag' | 'notes' | 'starredForRevision' | 'solvedDate'
        >
      >
    ) => {
      setState((prev) => {
        const existing = prev.progressByLc[problem.lcNumber];
        const nextProg: ProblemProgress = {
          lcNumber: problem.lcNumber,
          solved: existing?.solved ?? false,
          solvedDate: patch.solvedDate !== undefined ? patch.solvedDate : (existing?.solvedDate ?? null),
          lastRevisedDate: existing?.lastRevisedDate ?? null,
          revisionCount: existing?.revisionCount ?? 0,
          starredForRevision:
            patch.starredForRevision !== undefined
              ? patch.starredForRevision
              : (existing?.starredForRevision ?? false),
          confidence: patch.confidence ?? existing?.confidence ?? 'Good',
          timeMinutes:
            patch.timeMinutes !== undefined ? patch.timeMinutes : (existing?.timeMinutes ?? 0),
          patternTag: patch.patternTag !== undefined ? patch.patternTag : (existing?.patternTag ?? ''),
          notes: patch.notes !== undefined ? patch.notes : (existing?.notes ?? ''),
        };

        let nextEvents = prev.events;
        if (patch.solvedDate !== undefined || patch.timeMinutes !== undefined) {
          let updatedLatest = false;
          nextEvents = [...prev.events]
            .reverse()
            .map((ev) => {
              if (!updatedLatest && ev.lcNumber === problem.lcNumber && ev.type === 'solve') {
                updatedLatest = true;
                return {
                  ...ev,
                  date: patch.solvedDate ?? ev.date,
                  timeMinutes: patch.timeMinutes !== undefined ? patch.timeMinutes : ev.timeMinutes,
                };
              }
              return ev;
            })
            .reverse();
        }

        return {
          ...prev,
          progressByLc: {
            ...prev.progressByLc,
            [problem.lcNumber]: nextProg,
          },
          events: nextEvents,
        };
      });
    },
    []
  );

  const logPracticeSession = useCallback(
    (payload: {
      problem: DSAProblem;
      date: string;
      timeMinutes: number;
      confidence: ConfidenceLevel;
      patternTag: string;
      notes: string;
      type: 'solve' | 'revision';
      starredForRevision?: boolean;
    }) => {
      const { problem, date, timeMinutes, confidence, patternTag, notes, type, starredForRevision } =
        payload;
      setState((prev) => {
        const existing = prev.progressByLc[problem.lcNumber];
        const isRevision = type === 'revision';

        const nextProg: ProblemProgress = {
          lcNumber: problem.lcNumber,
          solved: true,
          solvedDate: isRevision ? (existing?.solvedDate ?? date) : date,
          lastRevisedDate: isRevision ? date : (existing?.lastRevisedDate ?? null),
          revisionCount: isRevision
            ? (existing?.revisionCount ?? 0) + 1
            : (existing?.revisionCount ?? 0),
          starredForRevision:
            starredForRevision !== undefined
              ? starredForRevision
              : (existing?.starredForRevision ?? confidence === 'Needs Review'),
          confidence,
          timeMinutes: timeMinutes || existing?.timeMinutes || 0,
          patternTag: patternTag || existing?.patternTag || '',
          notes: notes || existing?.notes || '',
        };

        const newEvent: SolveEvent = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          lcNumber: problem.lcNumber,
          title: problem.title,
          difficulty: problem.difficulty,
          topicId: problem.topicId,
          date,
          timeMinutes,
          type,
          notes: notes || undefined,
        };

        return {
          ...prev,
          progressByLc: {
            ...prev.progressByLc,
            [problem.lcNumber]: nextProg,
          },
          events: [...prev.events, newEvent],
        };
      });
    },
    []
  );

  const markRevisedToday = useCallback((problem: DSAProblem, timeMinutes: number = 15) => {
    const todayStr = getLocalDateString();
    setState((prev) => {
      const existing = prev.progressByLc[problem.lcNumber];
      const nextProg: ProblemProgress = {
        lcNumber: problem.lcNumber,
        solved: true,
        solvedDate: existing?.solvedDate ?? todayStr,
        lastRevisedDate: todayStr,
        revisionCount: (existing?.revisionCount ?? 0) + 1,
        starredForRevision: existing?.starredForRevision ?? false,
        confidence:
          existing?.confidence === 'Needs Review' ? 'Good' : (existing?.confidence ?? 'Good'),
        timeMinutes: existing?.timeMinutes ?? timeMinutes,
        patternTag: existing?.patternTag ?? '',
        notes: existing?.notes ?? '',
      };
      const newEvent: SolveEvent = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        lcNumber: problem.lcNumber,
        title: problem.title,
        difficulty: problem.difficulty,
        topicId: problem.topicId,
        date: todayStr,
        timeMinutes,
        type: 'revision',
      };
      return {
        ...prev,
        progressByLc: {
          ...prev.progressByLc,
          [problem.lcNumber]: nextProg,
        },
        events: [...prev.events, newEvent],
      };
    });
  }, []);

  const deleteEvent = useCallback((eventId: string) => {
    setState((prev) => {
      const target = prev.events.find((e) => e.id === eventId);
      const nextEvents = prev.events.filter((e) => e.id !== eventId);
      if (!target) return { ...prev, events: nextEvents };

      const remainingSolves = nextEvents.filter(
        (e) => e.lcNumber === target.lcNumber && e.type === 'solve'
      );
      const existing = prev.progressByLc[target.lcNumber];
      if (!existing) return { ...prev, events: nextEvents };

      const nextProg: ProblemProgress = {
        ...existing,
        solved: remainingSolves.length > 0,
        solvedDate:
          remainingSolves.length > 0
            ? remainingSolves[remainingSolves.length - 1].date
            : null,
        revisionCount: nextEvents.filter(
          (e) => e.lcNumber === target.lcNumber && e.type === 'revision'
        ).length,
      };

      return {
        ...prev,
        progressByLc: {
          ...prev.progressByLc,
          [target.lcNumber]: nextProg,
        },
        events: nextEvents,
      };
    });
  }, []);

  const addCustomProblem = useCallback(
    (topicId: string, lcNumber: number, title: string, difficulty: Difficulty) => {
      setState((prev) => {
        const newProb: DSAProblem = {
          id: `custom-${topicId}-${lcNumber}-${Date.now()}`,
          lcNumber,
          title: title.trim(),
          difficulty,
          topicId,
          isCustom: true,
        };
        return {
          ...prev,
          customProblems: [...prev.customProblems, newProb],
        };
      });
    },
    []
  );

  const setDailyGoal = useCallback((goal: number) => {
    setState((prev) => ({
      ...prev,
      dailyGoal: Math.max(1, Math.min(20, goal)),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importJson = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<DSAStoreState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON format.' };
      }
      setState((prev) => ({
        progressByLc: parsed.progressByLc ?? prev.progressByLc,
        events: Array.isArray(parsed.events) ? parsed.events : prev.events,
        customProblems: Array.isArray(parsed.customProblems)
          ? parsed.customProblems
          : prev.customProblems,
        dailyGoal:
          typeof parsed.dailyGoal === 'number' && parsed.dailyGoal > 0
            ? parsed.dailyGoal
            : prev.dailyGoal,
        theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : prev.theme,
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      theme: prev.theme,
    }));
  }, []);

  return {
    state,
    topics: mergedTopics,
    analytics,
    toggleSolved,
    toggleStar,
    updateProblemMeta,
    logPracticeSession,
    markRevisedToday,
    deleteEvent,
    addCustomProblem,
    setDailyGoal,
    toggleTheme,
    exportJson,
    importJson,
    resetAllProgress,
  };
}
