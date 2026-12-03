import { ArrowUpRight, CheckCircle2, Circle, RotateCw, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getLeetCodeUrl } from '../data/dsaSheet';
import type { ConfidenceLevel, Difficulty, DSAProblem, ProblemProgress } from '../types/dsa';
import { getLocalDateString } from '../utils/dateUtils';

interface ProblemDrawerProps {
  problem: DSAProblem | null;
  topicTitle: string;
  progress: ProblemProgress | undefined;
  onClose: () => void;
  onToggleSolved: (problem: DSAProblem) => void;
  onToggleStar: (lcNumber: number) => void;
  onUpdateMeta: (
    problem: DSAProblem,
    patch: Partial<
      Pick<
        ProblemProgress,
        'confidence' | 'timeMinutes' | 'patternTag' | 'notes' | 'starredForRevision' | 'solvedDate'
      >
    >
  ) => void;
  onMarkRevisedToday: (problem: DSAProblem, timeMinutes?: number) => void;
}

const DIFF_TEXT: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function ProblemDrawer({
  problem,
  topicTitle,
  progress,
  onClose,
  onToggleSolved,
  onToggleStar,
  onUpdateMeta,
  onMarkRevisedToday,
}: ProblemDrawerProps) {
  const [confidence, setConfidence] = useState<ConfidenceLevel>('Good');
  const [timeMinutes, setTimeMinutes] = useState<string>('0');
  const [patternTag, setPatternTag] = useState('');
  const [notes, setNotes] = useState('');
  const [solvedDate, setSolvedDate] = useState(getLocalDateString());
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!problem) return;
    setConfidence(progress?.confidence ?? 'Good');
    setTimeMinutes(String(progress?.timeMinutes ?? 0));
    setPatternTag(progress?.patternTag ?? '');
    setNotes(progress?.notes ?? '');
    setSolvedDate(progress?.solvedDate ?? getLocalDateString());
    setSavedNotice(false);
  }, [problem, progress]);

  if (!problem) return null;

  const isSolved = progress?.solved ?? false;
  const isStarred = progress?.starredForRevision ?? false;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMeta(problem, {
      confidence,
      timeMinutes: Math.max(0, Number(timeMinutes) || 0),
      patternTag: patternTag.trim(),
      notes,
      solvedDate: isSolved ? solvedDate : null,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">#{problem.lcNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{topicTitle}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${DIFF_TEXT[problem.difficulty]}`}>
                {problem.difficulty}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {problem.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close problem drawer"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Strip */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/30">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSolved(problem)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                isSolved
                  ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isSolved ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-3.5 h-3.5" />
              )}
              {isSolved ? 'Solved' : 'Mark Solved'}
            </button>

            <button
              type="button"
              onClick={() => onToggleStar(problem.lcNumber)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                isStarred
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-amber-500 text-amber-500' : ''}`} />
              {isStarred ? 'Starred' : 'Flag Revision'}
            </button>
          </div>

          <a
            href={getLeetCodeUrl(problem.lcNumber, problem.title)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            LeetCode
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Solve Date
              </label>
              <input
                type="date"
                value={solvedDate}
                disabled={!isSolved}
                onChange={(e) => setSolvedDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Time Spent (mins)
              </label>
              <input
                type="number"
                min={0}
                max={300}
                value={timeMinutes}
                onChange={(e) => setTimeMinutes(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Confidence Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Needs Review', 'Good', 'Mastered'] as ConfidenceLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setConfidence(lvl)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    confidence === lvl
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Pattern / Approach Tag
            </label>
            <input
              type="text"
              value={patternTag}
              onChange={(e) => setPatternTag(e.target.value)}
              placeholder="e.g. Monotonic Stack, Sliding Window, Kadane"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Key Insight, Complexity &amp; Edge Cases
            </label>
            <textarea
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your mental model, time/space complexity (O(n) / O(1)), and edge cases to watch out for..."
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 resize-y"
            />
          </div>

          {isSolved && (
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                Revisions logged: <span className="font-mono font-semibold">{progress?.revisionCount ?? 0}</span>
                {progress?.lastRevisedDate ? ` · Last: ${progress.lastRevisedDate}` : ''}
              </div>
              <button
                type="button"
                onClick={() => onMarkRevisedToday(problem, Math.max(5, Number(timeMinutes) || 15))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Log Revision Today
              </button>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {savedNotice ? 'Saved to ledger' : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Details
              </button>
            </div>
          </div>
        </form>
      </aside>
    </div>
  );
}
