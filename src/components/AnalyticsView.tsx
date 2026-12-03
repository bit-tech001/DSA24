import { ArrowUpRight, CheckCircle2, Circle, Star } from 'lucide-react';
import { getLeetCodeUrl } from '../data/dsaSheet';
import type { Difficulty, DSAProblem, ProblemProgress } from '../types/dsa';
import type { DashboardAnalytics } from '../utils/analytics';
import { formatMinutes } from '../utils/dateUtils';
import { ActivityHeatmap } from './ActivityHeatmap';
import { VelocityChart } from './VelocityChart';

interface AnalyticsViewProps {
  analytics: DashboardAnalytics;
  dailyGoal: number;
  progressByLc: Record<number, ProblemProgress>;
  onToggleSolved: (problem: DSAProblem) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenDetail: (problem: DSAProblem) => void;
  onNavigate: (tab: 'sheet' | 'daily' | 'revision') => void;
}

const DIFF_TEXT: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

const DIFF_BAR: Record<Difficulty, string> = {
  Easy: 'bg-emerald-600 dark:bg-emerald-500',
  Medium: 'bg-amber-500 dark:bg-amber-400',
  Hard: 'bg-rose-600 dark:bg-rose-500',
};

export function AnalyticsView({
  analytics,
  dailyGoal,
  progressByLc,
  onToggleSolved,
  onOpenTopic,
  onOpenDetail,
  onNavigate,
}: AnalyticsViewProps) {
  const todayTotalActivity = analytics.todaySolved + analytics.todayRevisions;
  const todayGoalPct = Math.min(100, Math.round((todayTotalActivity / dailyGoal) * 100));

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Unique Problems Solved
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {analytics.uniqueSolved}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
                /{analytics.uniqueTotal}
              </span>
            </span>
            <span className="text-xs font-mono tabular-nums text-blue-600 dark:text-blue-400 font-medium">
              {analytics.uniquePct}%
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
              style={{ width: `${analytics.uniquePct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.sheetSolved} of {analytics.sheetTotal} sheet entries completed
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Today&apos;s Daily Target
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {todayTotalActivity}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
                /{dailyGoal}
              </span>
            </span>
            <span
              className={`text-xs font-mono tabular-nums font-medium ${
                todayTotalActivity >= dailyGoal
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {todayTotalActivity >= dailyGoal ? 'Goal met' : `${todayGoalPct}%`}
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                todayTotalActivity >= dailyGoal
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : 'bg-blue-600 dark:bg-blue-500'
              }`}
              style={{ width: `${todayGoalPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.todaySolved} solved · {analytics.todayRevisions} revised ·{' '}
            {formatMinutes(analytics.todayMinutes)}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Consistency Streak
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {analytics.currentStreak}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500 ml-1">
                {analytics.currentStreak === 1 ? 'day' : 'days'}
              </span>
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Best: {analytics.bestStreak}d
            </span>
          </div>
          <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
            {analytics.currentStreak > 0
              ? 'Keep solving or revising daily to maintain streak'
              : 'Solve or log 1 problem today to start your streak'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Weekly Study Time
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {formatMinutes(analytics.minutesLast7Days)}
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Last 7 days
            </span>
          </div>
          <p className="mt-5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.avgMinutesPerSolve > 0
              ? `Avg ${analytics.avgMinutesPerSolve}m per timed session`
              : 'Log minutes in sessions to track pacing'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex">
          <div className="w-full flex [&>*]:w-full">
            <ActivityHeatmap
              weeks={analytics.heatmapWeeks}
              monthLabels={analytics.monthLabels}
              todayStr={analytics.todayStr}
            />
          </div>
        </div>
        <div className="lg:col-span-5 flex">
          <div className="w-full flex [&>*]:w-full">
            <VelocityChart series={analytics.dailySeries14} dailyGoal={dailyGoal} />
          </div>
        </div>
      </div>

      {/* Difficulty Breakdown + Today's Focus Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Difficulty Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Unique problems solved across all 22 topics
            </p>

            <div className="mt-5 space-y-4">
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((diff) => {
                const stat = analytics.difficulty[diff];
                return (
                  <div key={diff}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className={`font-medium ${DIFF_TEXT[diff]}`}>{diff}</span>
                      <span className="font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                        {stat.solved} / {stat.total}{' '}
                        <span className="text-slate-400 dark:text-slate-500">({stat.pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${DIFF_BAR[diff]}`}
                        style={{ width: `${stat.pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {analytics.revisionQueue.length} problems queued for revision
            </span>
            <button
              type="button"
              onClick={() => onNavigate('revision')}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Open revision queue
            </button>
          </div>
        </div>

        {/* Today's Recommended Focus */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Suggested Daily Trio
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Balanced Easy, Medium, and Hard picks from your active backlog
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('sheet')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                Browse all questions
              </button>
            </div>

            {analytics.suggestedQueue.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                All problems in the sheet are marked solved. Great work.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800/80">
                {analytics.suggestedQueue.map((prob) => {
                  const prog = progressByLc[prob.lcNumber];
                  const isSolved = prog?.solved ?? false;
                  const topicName =
                    analytics.topicStats.find((t) => t.id === prob.topicId)?.title ?? '';
                  return (
                    <div
                      key={prob.id}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 -mx-2 rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleSolved(prob)}
                          aria-label={`Mark ${prob.title} as ${isSolved ? 'unsolved' : 'solved'}`}
                          className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors shrink-0"
                        >
                          {isSolved ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(prob)}
                            className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 text-left truncate block max-w-full"
                          >
                            <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                              #{prob.lcNumber}
                            </span>
                            {prob.title}
                          </button>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {topicName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-xs font-medium ${DIFF_TEXT[prob.difficulty]}`}>
                          {prob.difficulty}
                        </span>
                        {prog?.starredForRevision && (
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        )}
                        <a
                          href={getLeetCodeUrl(prob.lcNumber, prob.title)}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${prob.title} on LeetCode`}
                          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Click any problem title to log time, approach, and notes</span>
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="font-medium text-slate-700 dark:text-slate-300 hover:underline whitespace-nowrap shrink-0"
            >
              View daily log
            </button>
          </div>
        </div>
      </div>

      {/* Topic Mastery Matrix across all 22 topics */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Topic Mastery Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Completion across all 22 curriculum modules — click any topic to filter the sheet
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {analytics.topicStats.filter((t) => t.solved === t.total && t.total > 0).length} /{' '}
            {analytics.topicStats.length} topics mastered
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-3">
          {analytics.topicStats.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => onOpenTopic(topic.id)}
              className="text-left py-2 px-2.5 -mx-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
            >
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                  <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-1.5 tabular-nums">
                    {String(topic.order).padStart(2, '0')}.
                  </span>
                  {topic.title}
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {topic.solved}/{topic.total} ({topic.pct}%)
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    topic.pct === 100
                      ? 'bg-emerald-600 dark:bg-emerald-500'
                      : 'bg-blue-600 dark:bg-blue-500'
                  }`}
                  style={{ width: `${topic.pct}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
