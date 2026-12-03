import { ArrowUpRight, Check, Star } from 'lucide-react';
import { useMemo } from 'react';
import { getLeetCodeUrl } from '../data/dsaSheet';
import type { Difficulty, DSAProblem, DSATopic, ProblemProgress } from '../types/dsa';

interface RevisionViewProps {
  items: { problem: DSAProblem; progress: ProblemProgress; daysSince: number }[];
  topics: DSATopic[];
  onMarkRevisedToday: (problem: DSAProblem) => void;
  onToggleStar: (lcNumber: number) => void;
  onOpenDetail: (problem: DSAProblem) => void;
  onGoToSheet: () => void;
}

const DIFF_TEXT: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function RevisionView({
  items,
  topics,
  onMarkRevisedToday,
  onToggleStar,
  onOpenDetail,
  onGoToSheet,
}: RevisionViewProps) {
  const topicTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of topics) map.set(t.id, t.title);
    return map;
  }, [topics]);

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Spaced Revision Queue
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Includes starred questions, items marked &ldquo;Needs Review&rdquo;, and non-mastered
            problems solved 7+ days ago
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
          {items.length} {items.length === 1 ? 'problem' : 'problems'} due
        </span>
      </div>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            Your revision queue is clear
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Star tricky problems in the question sheet or set confidence to &ldquo;Needs Review&rdquo;
            to track them here for spaced repetition.
          </p>
          <button
            type="button"
            onClick={onGoToSheet}
            className="mt-4 px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Question Sheet
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
          {items.map(({ problem, progress, daysSince }) => (
            <div
              key={problem.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleStar(problem.lcNumber)}
                    aria-label="Toggle revision star"
                    className="text-amber-500 shrink-0"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        progress.starredForRevision ? 'fill-amber-500' : 'text-slate-300'
                      }`}
                    />
                  </button>
                  <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                    #{problem.lcNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(problem)}
                    className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 truncate text-left"
                  >
                    {problem.title}
                  </button>
                  <span className={`text-xs font-medium shrink-0 ${DIFF_TEXT[problem.difficulty]}`}>
                    {problem.difficulty}
                  </span>
                </div>

                <div className="mt-1 pl-6.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                  <span>{topicTitleMap.get(problem.topicId) ?? ''}</span>
                  <span aria-hidden="true">·</span>
                  <span>Confidence: {progress.confidence}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {progress.solved
                      ? `${daysSince}d since last attempt · ${progress.revisionCount} revisions`
                      : 'Not yet solved'}
                  </span>
                </div>

                {progress.notes && (
                  <p className="mt-1 pl-6.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-1">
                    Note: {progress.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 pl-6.5 sm:pl-0">
                <a
                  href={getLeetCodeUrl(problem.lcNumber, problem.title)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${problem.title} on LeetCode`}
                  className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onMarkRevisedToday(problem)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark Revised Today
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
