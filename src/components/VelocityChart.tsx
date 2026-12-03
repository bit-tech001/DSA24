import { useState } from 'react';
import type { DailySeriesPoint } from '../utils/analytics';
import { formatMinutes } from '../utils/dateUtils';

interface VelocityChartProps {
  series: DailySeriesPoint[];
  dailyGoal: number;
}

export function VelocityChart({ series, dailyGoal }: VelocityChartProps) {
  const [metric, setMetric] = useState<'count' | 'minutes'>('count');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal =
    metric === 'count'
      ? Math.max(dailyGoal, ...series.map((d) => d.total), 4)
      : Math.max(...series.map((d) => d.minutes), 60);

  const hovered = hoveredIdx !== null ? series[hoveredIdx] : null;
  const chartHeight = 148;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            14-Day Velocity
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {hovered ? (
              <span>
                {hovered.shortDate} · {hovered.total} total ({hovered.easy}E / {hovered.medium}M /{' '}
                {hovered.hard}H{hovered.revisions > 0 ? ` / ${hovered.revisions}R` : ''}) ·{' '}
                {formatMinutes(hovered.minutes)}
              </span>
            ) : metric === 'count' ? (
              <span>Problems &amp; revisions per day (goal: {dailyGoal}/day)</span>
            ) : (
              <span>Focused practice minutes logged per day</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setMetric('count')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'count'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Problems
          </button>
          <button
            type="button"
            onClick={() => setMetric('minutes')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'minutes'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Minutes
          </button>
        </div>
      </div>

      <div className="relative pt-2">
        {/* Goal reference line for problem count */}
        {metric === 'count' && dailyGoal <= maxVal && (
          <div
            className="absolute left-0 right-0 border-t border-dashed border-blue-500/40 dark:border-blue-400/35 pointer-events-none z-0"
            style={{
              bottom: `${24 + (dailyGoal / maxVal) * chartHeight}px`,
            }}
          />
        )}

        <div
          className="grid grid-cols-14 gap-1.5 items-end relative z-10"
          style={{ height: `${chartHeight + 24}px` }}
        >
          {series.map((point, idx) => {
            const val = metric === 'count' ? point.total : point.minutes;
            const barPx = val > 0 ? Math.max(4, Math.round((val / maxVal) * chartHeight)) : 2;
            const easyH = point.total > 0 ? Math.round((point.easy / point.total) * barPx) : 0;
            const medH = point.total > 0 ? Math.round((point.medium / point.total) * barPx) : 0;
            const hardH = point.total > 0 ? Math.round((point.hard / point.total) * barPx) : 0;
            const revH = Math.max(0, barPx - easyH - medH - hardH);

            return (
              <div
                key={point.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex flex-col items-center justify-end h-full group cursor-pointer"
              >
                <div className="w-full flex flex-col justify-end items-center flex-1 pb-1.5">
                  {metric === 'count' ? (
                    point.total > 0 ? (
                      <div className="w-full max-w-[18px] rounded-t-sm overflow-hidden flex flex-col-reverse transition-opacity group-hover:opacity-85">
                        {easyH > 0 && (
                          <div
                            style={{ height: `${easyH}px` }}
                            className="w-full bg-emerald-500 dark:bg-emerald-500"
                          />
                        )}
                        {medH > 0 && (
                          <div
                            style={{ height: `${medH}px` }}
                            className="w-full bg-amber-500 dark:bg-amber-400"
                          />
                        )}
                        {hardH > 0 && (
                          <div
                            style={{ height: `${hardH}px` }}
                            className="w-full bg-rose-500 dark:bg-rose-500"
                          />
                        )}
                        {revH > 0 && (
                          <div
                            style={{ height: `${revH}px` }}
                            className="w-full bg-blue-500 dark:bg-blue-400"
                          />
                        )}
                      </div>
                    ) : (
                      <div className="w-full max-w-[18px] h-[2px] bg-slate-200 dark:bg-slate-800 rounded-full" />
                    )
                  ) : point.minutes > 0 ? (
                    <div
                      style={{ height: `${barPx}px` }}
                      className="w-full max-w-[18px] bg-blue-600 dark:bg-blue-500 rounded-t-sm transition-opacity group-hover:opacity-85"
                    />
                  ) : (
                    <div className="w-full max-w-[18px] h-[2px] bg-slate-200 dark:bg-slate-800 rounded-full" />
                  )}
                </div>
                <span className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500 leading-none pt-1">
                  {point.date.slice(8)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
        {metric === 'count' ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500" />
              Easy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-amber-500 dark:bg-amber-400" />
              Medium
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-rose-500" />
              Hard
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-500 dark:bg-blue-400" />
              Revision
            </span>
          </div>
        ) : (
          <span>Total minutes practiced daily</span>
        )}
        <span className="font-mono tabular-nums">Last 14 days</span>
      </div>
    </div>
  );
}
