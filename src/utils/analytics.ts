import type {
  Difficulty,
  DSAProblem,
  DSAStoreState,
  DSATopic,
  ProblemProgress,
  SolveEvent,
} from '../types/dsa';
import { addDays, daysBetween, getLocalDateString } from './dateUtils';

export interface DifficultyStat {
  solved: number;
  total: number;
  pct: number;
}

export interface TopicStat {
  id: string;
  order: number;
  title: string;
  solved: number;
  total: number;
  pct: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
}

export interface DailySeriesPoint {
  date: string;
  shortDate: string;
  dayName: string;
  easy: number;
  medium: number;
  hard: number;
  revisions: number;
  total: number;
  minutes: number;
}

export interface HeatmapCell {
  date: string;
  count: number;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface DailyLogGroup {
  date: string;
  events: SolveEvent[];
  solveCount: number;
  revisionCount: number;
  totalMinutes: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
}

export interface DashboardAnalytics {
  uniqueTotal: number;
  uniqueSolved: number;
  uniquePct: number;
  sheetTotal: number;
  sheetSolved: number;
  todayStr: string;
  todaySolved: number;
  todayRevisions: number;
  todayMinutes: number;
  currentStreak: number;
  bestStreak: number;
  minutesLast7Days: number;
  avgMinutesPerSolve: number;
  difficulty: Record<Difficulty, DifficultyStat>;
  topicStats: TopicStat[];
  dailySeries14: DailySeriesPoint[];
  heatmapWeeks: HeatmapCell[][];
  monthLabels: { label: string; weekIndex: number }[];
  dailyLogGroups: DailyLogGroup[];
  revisionQueue: { problem: DSAProblem; progress: ProblemProgress; daysSince: number }[];
  suggestedQueue: DSAProblem[];
}

export function computeAnalytics(
  topics: DSATopic[],
  state: DSAStoreState
): DashboardAnalytics {
  const todayStr = getLocalDateString();
  const { progressByLc, events } = state;

  // Build unique map including custom problems
  const uniqueMap = new Map<number, DSAProblem>();
  let sheetTotal = 0;
  let sheetSolved = 0;

  for (const topic of topics) {
    for (const prob of topic.problems) {
      sheetTotal += 1;
      if (progressByLc[prob.lcNumber]?.solved) {
        sheetSolved += 1;
      }
      if (!uniqueMap.has(prob.lcNumber)) {
        uniqueMap.set(prob.lcNumber, prob);
      }
    }
  }

  const difficulty: Record<Difficulty, DifficultyStat> = {
    Easy: { solved: 0, total: 0, pct: 0 },
    Medium: { solved: 0, total: 0, pct: 0 },
    Hard: { solved: 0, total: 0, pct: 0 },
  };

  let uniqueSolved = 0;
  uniqueMap.forEach((prob) => {
    difficulty[prob.difficulty].total += 1;
    if (progressByLc[prob.lcNumber]?.solved) {
      uniqueSolved += 1;
      difficulty[prob.difficulty].solved += 1;
    }
  });

  (['Easy', 'Medium', 'Hard'] as Difficulty[]).forEach((diff) => {
    const d = difficulty[diff];
    d.pct = d.total > 0 ? Math.round((d.solved / d.total) * 100) : 0;
  });

  const uniqueTotal = uniqueMap.size;
  const uniquePct = uniqueTotal > 0 ? Math.round((uniqueSolved / uniqueTotal) * 100) : 0;

  // Topic stats
  const topicStats: TopicStat[] = topics.map((topic) => {
    let solved = 0;
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;
    for (const prob of topic.problems) {
      if (progressByLc[prob.lcNumber]?.solved) {
        solved += 1;
        if (prob.difficulty === 'Easy') easySolved += 1;
        else if (prob.difficulty === 'Medium') mediumSolved += 1;
        else hardSolved += 1;
      }
    }
    const total = topic.problems.length;
    return {
      id: topic.id,
      order: topic.order,
      title: topic.title,
      solved,
      total,
      pct: total > 0 ? Math.round((solved / total) * 100) : 0,
      easySolved,
      mediumSolved,
      hardSolved,
    };
  });

  // Aggregate events by date
  const eventsByDate = new Map<string, SolveEvent[]>();
  for (const ev of events) {
    const arr = eventsByDate.get(ev.date) ?? [];
    arr.push(ev);
    eventsByDate.set(ev.date, arr);
  }

  const todayEvents = eventsByDate.get(todayStr) ?? [];
  const todaySolved = todayEvents.filter((e) => e.type === 'solve').length;
  const todayRevisions = todayEvents.filter((e) => e.type === 'revision').length;
  const todayMinutes = todayEvents.reduce((sum, e) => sum + (e.timeMinutes || 0), 0);

  // Streaks (days with at least 1 event)
  const activeDates = Array.from(eventsByDate.keys()).sort();
  let bestStreak = 0;
  let running = 0;
  let prevDate: string | null = null;
  for (const d of activeDates) {
    if (prevDate && daysBetween(prevDate, d) === 1) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > bestStreak) bestStreak = running;
    prevDate = d;
  }

  let currentStreak = 0;
  let cursor = eventsByDate.has(todayStr)
    ? todayStr
    : eventsByDate.has(addDays(todayStr, -1))
      ? addDays(todayStr, -1)
      : null;

  while (cursor && eventsByDate.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Last 7 days minutes & avg minutes
  let minutesLast7Days = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(todayStr, -i);
    const dayEvs = eventsByDate.get(d) ?? [];
    minutesLast7Days += dayEvs.reduce((s, e) => s + (e.timeMinutes || 0), 0);
  }

  const timedEvents = events.filter((e) => e.timeMinutes > 0);
  const avgMinutesPerSolve =
    timedEvents.length > 0
      ? Math.round(
          timedEvents.reduce((s, e) => s + e.timeMinutes, 0) / timedEvents.length
        )
      : 0;

  // 14-day series
  const dailySeries14: DailySeriesPoint[] = [];
  for (let i = 13; i >= 0; i--) {
    const date = addDays(todayStr, -i);
    const [y, m, d] = date.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayEvs = eventsByDate.get(date) ?? [];
    let easy = 0;
    let medium = 0;
    let hard = 0;
    let revisions = 0;
    let minutes = 0;
    for (const ev of dayEvs) {
      minutes += ev.timeMinutes || 0;
      if (ev.type === 'revision') {
        revisions += 1;
      } else {
        if (ev.difficulty === 'Easy') easy += 1;
        else if (ev.difficulty === 'Medium') medium += 1;
        else hard += 1;
      }
    }
    dailySeries14.push({
      date,
      shortDate: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      dayName: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      easy,
      medium,
      hard,
      revisions,
      total: easy + medium + hard + revisions,
      minutes,
    });
  }

  // 26-week calendar heatmap (182 days aligned to Sunday..Saturday columns)
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const todayObj = new Date(ty, tm - 1, td);
  const todayDow = todayObj.getDay(); // 0=Sun..6=Sat
  const endGridDate = addDays(todayStr, 6 - todayDow);
  const totalWeeks = 26;
  const startGridDate = addDays(endGridDate, -(totalWeeks * 7 - 1));

  const heatmapWeeks: HeatmapCell[][] = [];
  const monthLabels: { label: string; weekIndex: number }[] = [];
  let lastMonth = -1;

  for (let w = 0; w < totalWeeks; w++) {
    const week: HeatmapCell[] = [];
    for (let day = 0; day < 7; day++) {
      const date = addDays(startGridDate, w * 7 + day);
      const [cy, cm, cd] = date.split('-').map(Number);
      const cDt = new Date(cy, cm - 1, cd);
      if (day === 0 && cDt.getMonth() !== lastMonth) {
        lastMonth = cDt.getMonth();
        monthLabels.push({
          label: cDt.toLocaleDateString('en-US', { month: 'short' }),
          weekIndex: w,
        });
      }
      const isFuture = date > todayStr;
      const dayEvs = isFuture ? [] : (eventsByDate.get(date) ?? []);
      const count = dayEvs.length;
      const minutes = dayEvs.reduce((s, e) => s + (e.timeMinutes || 0), 0);
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (count >= 5) level = 4;
      else if (count >= 3) level = 3;
      else if (count === 2) level = 2;
      else if (count === 1) level = 1;

      week.push({ date, count, minutes, level });
    }
    heatmapWeeks.push(week);
  }

  // Daily log groups (descending)
  const dailyLogGroups: DailyLogGroup[] = Array.from(eventsByDate.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, evs]) => ({
      date,
      events: [...evs].reverse(),
      solveCount: evs.filter((e) => e.type === 'solve').length,
      revisionCount: evs.filter((e) => e.type === 'revision').length,
      totalMinutes: evs.reduce((s, e) => s + (e.timeMinutes || 0), 0),
      easyCount: evs.filter((e) => e.type === 'solve' && e.difficulty === 'Easy').length,
      mediumCount: evs.filter((e) => e.type === 'solve' && e.difficulty === 'Medium').length,
      hardCount: evs.filter((e) => e.type === 'solve' && e.difficulty === 'Hard').length,
    }));

  // Revision queue: starred OR Needs Review OR solved >= 7 days ago without recent revision
  const revisionQueue: { problem: DSAProblem; progress: ProblemProgress; daysSince: number }[] = [];
  uniqueMap.forEach((problem) => {
    const prog = progressByLc[problem.lcNumber];
    if (!prog) return;
    const refDate = prog.lastRevisedDate || prog.solvedDate;
    const daysSince = refDate ? daysBetween(refDate, todayStr) : 0;
    const needsSpacedReview = prog.solved && daysSince >= 7 && prog.confidence !== 'Mastered';
    if (prog.starredForRevision || prog.confidence === 'Needs Review' || needsSpacedReview) {
      revisionQueue.push({ problem, progress: prog, daysSince });
    }
  });
  revisionQueue.sort((a, b) => {
    if (a.progress.confidence === 'Needs Review' && b.progress.confidence !== 'Needs Review') return -1;
    if (b.progress.confidence === 'Needs Review' && a.progress.confidence !== 'Needs Review') return 1;
    return b.daysSince - a.daysSince;
  });

  // Suggested daily queue: 1 Easy, 1 Medium, 1 Hard unsolved from topics with progress < 100%
  const suggestedQueue: DSAProblem[] = [];
  const pickedLc = new Set<number>();
  const targetDiffs: Difficulty[] = ['Easy', 'Medium', 'Hard'];
  for (const targetDiff of targetDiffs) {
    for (const topic of topics) {
      const candidate = topic.problems.find(
        (p) =>
          p.difficulty === targetDiff &&
          !progressByLc[p.lcNumber]?.solved &&
          !pickedLc.has(p.lcNumber)
      );
      if (candidate) {
        suggestedQueue.push(candidate);
        pickedLc.add(candidate.lcNumber);
        break;
      }
    }
  }

  return {
    uniqueTotal,
    uniqueSolved,
    uniquePct,
    sheetTotal,
    sheetSolved,
    todayStr,
    todaySolved,
    todayRevisions,
    todayMinutes,
    currentStreak,
    bestStreak,
    minutesLast7Days,
    avgMinutesPerSolve,
    difficulty,
    topicStats,
    dailySeries14,
    heatmapWeeks,
    monthLabels,
    dailyLogGroups,
    revisionQueue,
    suggestedQueue,
  };
}
