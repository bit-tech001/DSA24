export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ConfidenceLevel = 'Needs Review' | 'Good' | 'Mastered';

export interface DSAProblem {
  /** Unique entry id within the sheet (e.g. 'arrays-hashing-217-0') */
  id: string;
  /** LeetCode problem number */
  lcNumber: number;
  title: string;
  difficulty: Difficulty;
  topicId: string;
  isCustom?: boolean;
}

export interface DSATopic {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  problems: DSAProblem[];
}

export interface SolveEvent {
  id: string;
  lcNumber: number;
  title: string;
  difficulty: Difficulty;
  topicId: string;
  /** YYYY-MM-DD in local time */
  date: string;
  timeMinutes: number;
  type: 'solve' | 'revision';
  notes?: string;
}

export interface ProblemProgress {
  lcNumber: number;
  solved: boolean;
  /** Latest solve or initial solve YYYY-MM-DD */
  solvedDate: string | null;
  lastRevisedDate: string | null;
  revisionCount: number;
  starredForRevision: boolean;
  confidence: ConfidenceLevel;
  timeMinutes: number;
  patternTag: string;
  notes: string;
}

export interface DSAStoreState {
  progressByLc: Record<number, ProblemProgress>;
  events: SolveEvent[];
  customProblems: DSAProblem[];
  dailyGoal: number;
  theme: 'light' | 'dark';
}
