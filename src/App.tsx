import { Menu, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AddProblemModal } from './components/AddProblemModal';
import { AnalyticsView } from './components/AnalyticsView';
import { DailyLogView } from './components/DailyLogView';
import { LogSessionModal } from './components/LogSessionModal';
import { ProblemDrawer } from './components/ProblemDrawer';
import { QuestionSheetView } from './components/QuestionSheetView';
import { RevisionView } from './components/RevisionView';
import { type NavTab, Sidebar } from './components/Sidebar';
import { useDSAStore } from './store/useDSAStore';
import type { DSAProblem } from './types/dsa';

const TAB_LABELS: Record<NavTab, string> = {
  analytics: 'Overview & Analytics',
  sheet: 'All Questions (22 Topics)',
  daily: 'Daily Log',
  revision: 'Revision Queue',
};

export default function App() {
  const {
    state,
    topics,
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
  } = useDSAStore();

  const [activeTab, setActiveTab] = useState<NavTab>('analytics');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('all');
  const [drawerProblem, setDrawerProblem] = useState<DSAProblem | null>(null);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2800);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerProblem(null);
        setLogModalOpen(false);
        setAddModalOpen(false);
        setResetConfirmOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenTopic = (topicId: string) => {
    setSelectedTopicFilter(topicId);
    setActiveTab('sheet');
  };

  const handleOpenDetailByLc = (lcNumber: number, topicId: string) => {
    const topic = topics.find((t) => t.id === topicId);
    const found =
      topic?.problems.find((p) => p.lcNumber === lcNumber) ??
      topics.flatMap((t) => t.problems).find((p) => p.lcNumber === lcNumber);
    if (found) setDrawerProblem(found);
  };

  const handleExport = () => {
    const data = exportJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsa-ledger-backup-${analytics.todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Backup exported as JSON');
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = importJson(reader.result);
        if (res.ok) {
          showNotice('Backup imported successfully');
        } else {
          showNotice(res.error ?? 'Failed to import backup');
        }
      }
    };
    reader.readAsText(file);
  };

  const drawerTopicTitle = drawerProblem
    ? (topics.find((t) => t.id === drawerProblem.topicId)?.title ?? '')
    : '';

  const selectedTopicName =
    activeTab === 'sheet' && selectedTopicFilter !== 'all'
      ? topics.find((t) => t.id === selectedTopicFilter)?.title
      : null;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        dailyGoal={state.dailyGoal}
        onChangeGoal={setDailyGoal}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        uniqueSolved={analytics.uniqueSolved}
        uniqueTotal={analytics.uniqueTotal}
        revisionCount={analytics.revisionQueue.length}
        onExport={handleExport}
        onImportFile={handleImportFile}
        onReset={() => setResetConfirmOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar (3_saas_dashboard.md: Breadcrumb left, 1 primary CTA right) */}
        <header className="h-16 px-4 sm:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline whitespace-nowrap">
                DSA Ledger
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {TAB_LABELS[activeTab]}
              </span>
              {selectedTopicName && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">/</span>
                  <span className="text-slate-600 dark:text-slate-300 truncate">
                    {selectedTopicName}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {notice && (
              <span className="hidden sm:inline text-xs font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                {notice}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLogModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Practice
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">
          {activeTab === 'analytics' && (
            <AnalyticsView
              analytics={analytics}
              dailyGoal={state.dailyGoal}
              progressByLc={state.progressByLc}
              onToggleSolved={(prob) => toggleSolved(prob)}
              onOpenTopic={handleOpenTopic}
              onOpenDetail={(prob) => setDrawerProblem(prob)}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'sheet' && (
            <QuestionSheetView
              topics={topics}
              progressByLc={state.progressByLc}
              selectedTopicFilter={selectedTopicFilter}
              onSelectTopicFilter={setSelectedTopicFilter}
              onToggleSolved={(prob) => toggleSolved(prob)}
              onToggleStar={toggleStar}
              onOpenDetail={(prob) => setDrawerProblem(prob)}
              onOpenAddCustom={() => setAddModalOpen(true)}
            />
          )}

          {activeTab === 'daily' && (
            <DailyLogView
              groups={analytics.dailyLogGroups}
              topics={topics}
              onDeleteEvent={deleteEvent}
              onOpenLogModal={() => setLogModalOpen(true)}
              onOpenDetailByLc={handleOpenDetailByLc}
            />
          )}

          {activeTab === 'revision' && (
            <RevisionView
              items={analytics.revisionQueue}
              topics={topics}
              onMarkRevisedToday={(prob) => {
                markRevisedToday(prob);
                showNotice(`Logged revision for #${prob.lcNumber}`);
              }}
              onToggleStar={toggleStar}
              onOpenDetail={(prob) => setDrawerProblem(prob)}
              onGoToSheet={() => setActiveTab('sheet')}
            />
          )}
        </main>
      </div>

      {/* Problem Notes & Metadata Slide-Over Drawer */}
      <ProblemDrawer
        problem={drawerProblem}
        topicTitle={drawerTopicTitle}
        progress={drawerProblem ? state.progressByLc[drawerProblem.lcNumber] : undefined}
        onClose={() => setDrawerProblem(null)}
        onToggleSolved={(prob) => toggleSolved(prob)}
        onToggleStar={toggleStar}
        onUpdateMeta={updateProblemMeta}
        onMarkRevisedToday={(prob, mins) => {
          markRevisedToday(prob, mins);
          showNotice(`Revision logged for #${prob.lcNumber}`);
        }}
      />

      {/* Log Daily Session Modal */}
      <LogSessionModal
        open={logModalOpen}
        topics={topics}
        onClose={() => setLogModalOpen(false)}
        onSubmit={(payload) => {
          logPracticeSession(payload);
          showNotice(`Logged #${payload.problem.lcNumber} on ${payload.date}`);
        }}
      />

      {/* Add Custom Problem Modal */}
      <AddProblemModal
        open={addModalOpen}
        topics={topics}
        defaultTopicId={selectedTopicFilter}
        onClose={() => setAddModalOpen(false)}
        onAdd={(topicId, lc, title, diff) => {
          addCustomProblem(topicId, lc, title, diff);
          showNotice(`Added #${lc} ${title}`);
        }}
      />

      {/* Reset Confirmation Modal */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={() => setResetConfirmOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-lg">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Reset all progress?
            </h2>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              This will clear all solved questions, daily log entries, streaks, and notes stored in
              your browser. Export a JSON backup first if you want to keep your history.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setResetConfirmOpen(false);
                  showNotice('All progress reset');
                }}
                className="px-3.5 py-2 text-xs font-medium bg-rose-600 text-white rounded-lg hover:bg-rose-700"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
