import { ArrowUpRight, CalendarPlus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getLeetCodeUrl } from '../data/dsaSheet';
import type { Difficulty, DSAProblem, DSATopic } from '../types/dsa';
import type { DailyLogGroup } from '../utils/analytics';
import { addDays, formatMinutes, formatReadableDate, getLocalDateString } from '../utils/dateUtils';

interface DailyLogViewProps {
  groups: DailyLogGroup[];
  topics: DSATopic[];
  onDeleteEvent: (eventId: string) => void;
  onOpenLogModal: () => void;
  onOpenDetailByLc: (lcNumber: number, topicId: string) => void;
}

const DIFF_TEXT: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function DailyLogView({
  groups,
  topics,
  onDeleteEvent,
  onOpenLogModal,
  onOpenDetailByLc,
}: DailyLogViewProps) {
  const [range, setRange] = useState<'all' | '7d' | '30d'>('all');

  const topicTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of topics) map.set(t.id, t.title);
    return map;
  }, [topics]);

  const filteredGroups = useMemo(() => {
    if (range === 'all') return groups;
    const today = getLocalDateString();
    const cutoff = addDays(today, range === '7d' ? -6 : -29);
    return groups.filter((g) => g.date >= cutoff);
  }, [groups, range]);

  const summary = useMemo(() => {
    let solves = 0;
    let revisions = 0;
    let minutes = 0;
    for (const g of filteredGroups) {
      solves += g.solveCount;
      revisions += g.revisionCount;
      minutes += g.totalMinutes;
    }
    return { days: filteredGroups.length, solves, revisions, minutes };
  }, [filteredGroups]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'all', label: 'All Time' },
                { id: '30d', label: 'Last 30 Days' },
                { id: '7d', label: 'Last 7 Days' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  range === opt.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {summary.days} active {summary.days === 1 ? 'day' : 'days'} · {summary.solves} solved ·{' '}
            {summary.revisions} revised · {formatMinutes(summary.minutes)}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenLogModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Log Practice Session
        </button>
      </div>

      {/* Log Groups */}
      {filteredGroups.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No daily DSA entries logged yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Mark any question solved in the sheet or log a timed session to build your chronological
            study ledger and streak history.
          </p>
          <button
            type="button"
            onClick={onOpenLogModal}
            className="mt-4 px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Log First Entry
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredGroups.map((group) => (
            <section
              key={group.date}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60 dark:bg-slate-800/30">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {formatReadableDate(group.date)}
                </h3>
                <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {group.solveCount} solved
                  {group.revisionCount > 0 ? ` · ${group.revisionCount} revised` : ''}
                  {group.totalMinutes > 0 ? ` · ${formatMinutes(group.totalMinutes)}` : ''}
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {group.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 w-10 shrink-0">
                          #{ev.lcNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenDetailByLc(ev.lcNumber, ev.topicId)}
                          className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 truncate text-left"
                        >
                          {ev.title}
                        </button>
                      </div>
                      <div className="mt-0.5 pl-12.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                        <span>{topicTitleMap.get(ev.topicId) ?? ev.topicId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ev.type === 'revision' ? 'Revision' : 'New Solve'}</span>
                        {ev.notes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="italic truncate max-w-md">{ev.notes}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {ev.timeMinutes > 0 && (
                        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {ev.timeMinutes}m
                        </span>
                      )}
                      <span className={`text-xs font-medium w-14 text-right ${DIFF_TEXT[ev.difficulty]}`}>
                        {ev.difficulty}
                      </span>
                      <a
                        href={getLeetCodeUrl(ev.lcNumber, ev.title)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${ev.title} on LeetCode`}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteEvent(ev.id)}
                        aria-label={`Remove log entry for ${ev.title}`}
                        className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
