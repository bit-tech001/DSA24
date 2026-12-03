import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ConfidenceLevel, DSAProblem, DSATopic } from '../types/dsa';
import { getLocalDateString } from '../utils/dateUtils';

interface LogSessionModalProps {
  open: boolean;
  topics: DSATopic[];
  onClose: () => void;
  onSubmit: (payload: {
    problem: DSAProblem;
    date: string;
    timeMinutes: number;
    confidence: ConfidenceLevel;
    patternTag: string;
    notes: string;
    type: 'solve' | 'revision';
  }) => void;
}

export function LogSessionModal({ open, topics, onClose, onSubmit }: LogSessionModalProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<DSAProblem | null>(null);
  const [date, setDate] = useState(getLocalDateString());
  const [type, setType] = useState<'solve' | 'revision'>('solve');
  const [timeMinutes, setTimeMinutes] = useState('25');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('Good');
  const [patternTag, setPatternTag] = useState('');
  const [notes, setNotes] = useState('');

  const allProblems = useMemo(() => {
    const seen = new Set<number>();
    const list: { problem: DSAProblem; topicTitle: string }[] = [];
    for (const t of topics) {
      for (const p of t.problems) {
        if (!seen.has(p.lcNumber)) {
          seen.add(p.lcNumber);
          list.push({ problem: p, topicTitle: t.title });
        }
      }
    }
    return list;
  }, [topics]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProblems.slice(0, 8);
    return allProblems
      .filter(
        ({ problem }) =>
          String(problem.lcNumber).includes(q) || problem.title.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [allProblems, query]);

  if (!open) return null;

  const activeProblem = selected ?? matches[0]?.problem ?? null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProblem) return;
    onSubmit({
      problem: activeProblem,
      date: date || getLocalDateString(),
      timeMinutes: Math.max(0, Number(timeMinutes) || 0),
      confidence,
      patternTag: patternTag.trim(),
      notes: notes.trim(),
      type,
    });
    setQuery('');
    setSelected(null);
    setNotes('');
    setPatternTag('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Log Daily DSA Session
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
          {/* Search & Pick Problem */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Select Question
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelected(null);
                }}
                placeholder="Search by # or title (e.g. 146, Two Sum)..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>

            <div className="mt-2 max-h-36 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800/80">
              {matches.length === 0 ? (
                <p className="p-3 text-xs text-slate-500">No matching question in sheet.</p>
              ) : (
                matches.map(({ problem, topicTitle }) => {
                  const isPicked = activeProblem?.lcNumber === problem.lcNumber;
                  return (
                    <button
                      key={problem.id}
                      type="button"
                      onClick={() => setSelected(problem)}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                        isPicked
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-medium'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="truncate">
                        <span className="font-mono text-slate-400 mr-2">#{problem.lcNumber}</span>
                        {problem.title}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">{topicTitle}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Session Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'solve' | 'revision')}
                className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="solve">New Solve</option>
                <option value="revision">Revision</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Minutes
              </label>
              <input
                type="number"
                min={0}
                max={300}
                value={timeMinutes}
                onChange={(e) => setTimeMinutes(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono tabular-nums bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Confidence
              </label>
              <select
                value={confidence}
                onChange={(e) => setConfidence(e.target.value as ConfidenceLevel)}
                className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Needs Review">Needs Review</option>
                <option value="Good">Good</option>
                <option value="Mastered">Mastered</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Pattern Tag
              </label>
              <input
                type="text"
                value={patternTag}
                onChange={(e) => setPatternTag(e.target.value)}
                placeholder="e.g. Two Pointers"
                className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Quick Note (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Time/space complexity or key takeaway..."
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!activeProblem}
              className="px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              Save Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
