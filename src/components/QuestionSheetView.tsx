import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FileText,
  Plus,
  Search,
  Star,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getLeetCodeUrl } from '../data/dsaSheet';
import type { Difficulty, DSAProblem, DSATopic, ProblemProgress } from '../types/dsa';

interface QuestionSheetViewProps {
  topics: DSATopic[];
  progressByLc: Record<number, ProblemProgress>;
  selectedTopicFilter: string;
  onSelectTopicFilter: (topicId: string) => void;
  onToggleSolved: (problem: DSAProblem) => void;
  onToggleStar: (lcNumber: number) => void;
  onOpenDetail: (problem: DSAProblem) => void;
  onOpenAddCustom: () => void;
}

const DIFF_TEXT: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function QuestionSheetView({
  topics,
  progressByLc,
  selectedTopicFilter,
  onSelectTopicFilter,
  onToggleSolved,
  onToggleStar,
  onOpenDetail,
  onOpenAddCustom,
}: QuestionSheetViewProps) {
  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState<'All' | Difficulty>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Todo' | 'Solved' | 'Starred'>('All');
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (topics[0]) initial[topics[0].id] = true;
    return initial;
  });

  useEffect(() => {
    if (selectedTopicFilter !== 'all') {
      setExpandedTopics((prev) => ({ ...prev, [selectedTopicFilter]: true }));
    }
  }, [selectedTopicFilter]);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics
      .filter((t) => selectedTopicFilter === 'all' || t.id === selectedTopicFilter)
      .map((topic) => {
        const filteredProblems = topic.problems.filter((p) => {
          if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
          const prog = progressByLc[p.lcNumber];
          const isSolved = prog?.solved ?? false;
          const isStarred = prog?.starredForRevision ?? false;
          if (statusFilter === 'Todo' && isSolved) return false;
          if (statusFilter === 'Solved' && !isSolved) return false;
          if (statusFilter === 'Starred' && !isStarred) return false;
          if (q) {
            const matchNum = String(p.lcNumber).includes(q);
            const matchTitle = p.title.toLowerCase().includes(q);
            const matchTag = prog?.patternTag?.toLowerCase().includes(q) ?? false;
            if (!matchNum && !matchTitle && !matchTag) return false;
          }
          return true;
        });
        return {
          ...topic,
          filteredProblems,
          solvedCount: topic.problems.filter((p) => progressByLc[p.lcNumber]?.solved).length,
        };
      })
      .filter((t) => t.filteredProblems.length > 0);
  }, [topics, selectedTopicFilter, diffFilter, statusFilter, search, progressByLc]);

  const isFiltering =
    search.trim().length > 0 ||
    diffFilter !== 'All' ||
    statusFilter !== 'All' ||
    selectedTopicFilter !== 'all';

  const allExpanded =
    filteredTopics.length > 0 && filteredTopics.every((t) => expandedTopics[t.id]);

  const toggleAll = () => {
    const nextState = !allExpanded;
    const updated: Record<string, boolean> = { ...expandedTopics };
    for (const t of filteredTopics) {
      updated[t.id] = nextState;
    }
    setExpandedTopics(updated);
  };

  const toggleTopic = (id: string) => {
    setExpandedTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetFilters = () => {
    setSearch('');
    setDiffFilter('All');
    setStatusFilter('All');
    onSelectTopicFilter('all');
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by # or problem title (e.g. 146, LRU Cache, Dijkstra)..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
          </div>

          {/* Topic Selector */}
          <select
            value={selectedTopicFilter}
            onChange={(e) => onSelectTopicFilter(e.target.value)}
            aria-label="Filter by topic"
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 lg:w-64"
          >
            <option value="all">All 22 Topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {String(t.order).padStart(2, '0')}. {t.title} ({t.problems.length})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenAddCustom}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Question
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            {/* Difficulty segmented control */}
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDiffFilter(diff)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    diffFilter === diff
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            {/* Status segmented control */}
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['All', 'Todo', 'Solved', 'Starred'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === st
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {isFiltering && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-blue-600 dark:text-blue-400 hover:underline font-medium whitespace-nowrap shrink-0"
              >
                Reset filters
              </button>
            )}
            <button
              type="button"
              onClick={toggleAll}
              className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 font-medium whitespace-nowrap shrink-0"
            >
              {allExpanded ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
        </div>
      </div>

      {/* Topic Accordions */}
      {filteredTopics.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No matching questions found
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search query or switching difficulty and status filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTopics.map((topic) => {
            const isOpen = isFiltering || Boolean(expandedTopics[topic.id]);
            const pct =
              topic.problems.length > 0
                ? Math.round((topic.solvedCount / topic.problems.length) * 100)
                : 0;

            return (
              <section
                key={topic.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                {/* Topic Header */}
                <button
                  type="button"
                  onClick={() => toggleTopic(topic.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-0.5 text-slate-400 dark:text-slate-500 shrink-0">
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                            {String(topic.order).padStart(2, '0')}.
                          </span>
                          {topic.title}
                        </h3>
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {topic.filteredProblems.length === topic.problems.length
                            ? `${topic.problems.length} problems`
                            : `${topic.filteredProblems.length} of ${topic.problems.length} shown`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {topic.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block w-28 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          pct === 100
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : 'bg-blue-600 dark:bg-blue-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 w-16 text-right">
                      {topic.solvedCount}/{topic.problems.length}
                    </span>
                  </div>
                </button>

                {/* Problems List */}
                {isOpen && (
                  <div className="border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80">
                    {topic.filteredProblems.map((prob) => {
                      const prog = progressByLc[prob.lcNumber];
                      const isSolved = prog?.solved ?? false;
                      const isStarred = prog?.starredForRevision ?? false;
                      const hasNotes = Boolean(prog?.notes?.trim() || prog?.patternTag?.trim());

                      return (
                        <div
                          key={prob.id}
                          className={`px-5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                            isSolved
                              ? 'bg-emerald-50/30 dark:bg-emerald-950/10 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20'
                              : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onToggleSolved(prob)}
                              aria-label={`Mark ${prob.title} as ${isSolved ? 'unsolved' : 'solved'}`}
                              className="text-slate-300 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors shrink-0"
                            >
                              {isSolved ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>

                            <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 w-11 shrink-0 text-right">
                              {prob.lcNumber}
                            </span>

                            <button
                              type="button"
                              onClick={() => onOpenDetail(prob)}
                              className={`text-sm text-left truncate hover:text-blue-600 dark:hover:text-blue-400 transition-colors ${
                                isSolved
                                  ? 'text-slate-500 dark:text-slate-400 line-through decoration-slate-300 dark:decoration-slate-600'
                                  : 'font-medium text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {prob.title}
                            </button>

                            {hasNotes && (
                              <button
                                type="button"
                                onClick={() => onOpenDetail(prob)}
                                title="View saved notes"
                                aria-label="View saved notes"
                                className="text-blue-500 dark:text-blue-400 shrink-0"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            {prog?.solvedDate && isSolved && (
                              <span className="hidden md:inline font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                                {prog.solvedDate}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => onToggleStar(prob.lcNumber)}
                              aria-label={
                                isStarred ? 'Remove from revision queue' : 'Flag for revision'
                              }
                              title={isStarred ? 'Flagged for revision' : 'Flag for revision'}
                              className={`p-1 rounded transition-colors ${
                                isStarred
                                  ? 'text-amber-500'
                                  : 'text-slate-300 dark:text-slate-600 hover:text-amber-500'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-500' : ''}`} />
                            </button>

                            <a
                              href={getLeetCodeUrl(prob.lcNumber, prob.title)}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Open ${prob.title} on LeetCode`}
                              title="Open on LeetCode"
                              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </a>

                            <span
                              className={`text-xs font-medium w-14 text-right ${DIFF_TEXT[prob.difficulty]}`}
                            >
                              {prob.difficulty}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
