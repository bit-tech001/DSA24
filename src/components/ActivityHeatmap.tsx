import { useState } from 'react';
import type { HeatmapCell } from '../utils/analytics';
import { formatMinutes, formatReadableDate } from '../utils/dateUtils';

interface ActivityHeatmapProps {
  weeks: HeatmapCell[][];
  monthLabels: { label: string; weekIndex: number }[];
  todayStr: string;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-slate-100 dark:bg-slate-800/80',
  1: 'bg-emerald-200 dark:bg-emerald-900/70',
  2: 'bg-emerald-400 dark:bg-emerald-700',
  3: 'bg-emerald-500 dark:bg-emerald-500',
  4: 'bg-emerald-700 dark:bg-emerald-400',
};

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function ActivityHeatmap({ weeks, monthLabels, todayStr }: ActivityHeatmapProps) {
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Daily Consistency
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            26-week solve and revision cadence
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums min-h-[1rem]">
          {hovered ? (
            <span>
              {formatReadableDate(hovered.date)} · {hovered.count}{' '}
              {hovered.count === 1 ? 'entry' : 'entries'}
              {hovered.minutes > 0 ? ` · ${formatMinutes(hovered.minutes)}` : ''}
            </span>
          ) : (
            <span>Hover a day for details</span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex flex-col gap-1.5 min-w-full">
          {/* Month row */}
          <div className="flex items-center pl-8 text-[11px] text-slate-400 dark:text-slate-500 h-4 relative">
            {monthLabels.map((m, idx) => (
              <span
                key={`${m.label}-${idx}`}
                style={{ left: `${32 + m.weekIndex * 16}px` }}
                className="absolute whitespace-nowrap"
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex items-start gap-2">
            {/* Day-of-week column */}
            <div className="grid grid-rows-7 gap-[3px] text-[10px] text-slate-400 dark:text-slate-500 pr-1 pt-[1px] select-none w-6">
              {DAY_LABELS.map((lbl, idx) => (
                <span key={idx} className="h-[13px] leading-[13px] text-right">
                  {lbl}
                </span>
              ))}
            </div>

            {/* Weeks grid */}
            <div className="grid grid-flow-col gap-[3px]">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                  {week.map((cell) => {
                    const isFuture = cell.date > todayStr;
                    const isToday = cell.date === todayStr;
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        disabled={isFuture}
                        onMouseEnter={() => !isFuture && setHovered(cell)}
                        onFocus={() => !isFuture && setHovered(cell)}
                        onMouseLeave={() => setHovered(null)}
                        aria-label={`${cell.date}: ${cell.count} activities`}
                        className={`w-[13px] h-[13px] rounded-[2px] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          isFuture
                            ? 'bg-transparent border border-dashed border-slate-200/60 dark:border-slate-800/60 cursor-default'
                            : `${LEVEL_CLASSES[cell.level]} hover:scale-125 cursor-pointer`
                        } ${isToday ? 'ring-1 ring-slate-900 dark:ring-slate-100 ring-offset-1 dark:ring-offset-slate-900' : ''}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
        <span>Active days build your daily streak</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={`w-3 h-3 rounded-[2px] ${LEVEL_CLASSES[lvl]}`}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
