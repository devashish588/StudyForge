// GATE CSE Hub — shared types.
// Static reference data (syllabus, PYQ metadata, formulas, lessons) lives in
// this folder as typed constants. Personal progress lives in the browser store
// (see store.ts) so the module never touches the StudyForge Postgres database.

export type SubjectCode =
  | "GA" | "DM" | "EM" | "DL" | "COA" | "PDS" | "ALGO" | "TOC" | "CD" | "OS" | "DBMS" | "CN";

export type QType = "MCQ" | "MSQ" | "NAT";

export interface Subject {
  code: SubjectCode;
  name: string;
  short: string;
  /** Official paper section this subject belongs to. */
  section: "General Aptitude" | "Engineering Mathematics" | "Computer Science";
  /** User's declared starting point (from the profile), used only as an audit default. */
  declaredStatus: string;
}

export interface Chapter {
  id: string;
  subject: SubjectCode;
  name: string;
  /** Official syllabus topics covered by this chapter (wording follows the official syllabus). */
  topics: string[];
  prereqs: string[];
  /** First-pass study estimate in hours for a learner with weak fundamentals. */
  estHours: number;
  /** Foundational = many later chapters depend on it. */
  foundational: boolean;
  keyConcepts: string[];
  commonMistakes: string[];
  /** Change vs GATE 2026 syllabus, if any (from the official word-level diff). */
  note?: string;
}

/**
 * Authenticity classes (per research rules):
 *  A = verified official GATE question (answer from official key)
 *  B = official question, answer/classification from a third-party source
 *  C = reconstructed question from a reliable source
 *  D = additional practice question written for this app (never a PYQ)
 */
export type Authenticity = "A" | "B" | "C" | "D";

export interface Pyq {
  id: string;            // e.g. "2024-1-Q27"
  year: number;
  set: number;           // 1 for single-set years
  qno: number;
  section: "GA" | "CS";
  marks: 1 | 2;
  type: QType;
  /** "B" | "A;C" | "5" | "4.50:4.60" (range) | null when no verified key. */
  answer: string | null;
  answerSource: "official-key" | "gateoverflow" | "unknown";
  marksToAll: boolean;
  subject: SubjectCode | "OUT";
  chapter: string;
  subtopic: string;
  hint: string;
  url: string | null;
  authenticity: Authenticity;
}

export interface PracticeQuestion {
  id: string;            // "P-<chapter>-n"
  subject: SubjectCode;
  chapter: string;
  type: QType;
  marks: 1 | 2;
  difficulty: "Easy" | "Medium" | "Hard";
  text: string;
  options?: string[];    // MCQ/MSQ, labelled A..D in order
  answer: string;        // same encoding as Pyq.answer
  explanation: string;
  whyOthersWrong?: string;
  formula?: string;
  authenticity: "D";
}

/** A unified item the practice/mock engines can run. */
export interface RunnableQuestion {
  id: string;
  kind: "pyq" | "practice";
  subject: SubjectCode | "OUT";
  chapter: string;
  subtopic: string;
  type: QType;
  marks: 1 | 2;
  answer: string | null;
  marksToAll: boolean;
  // display
  title: string;
  text?: string;
  options?: string[];
  hint?: string;
  url?: string | null;
  paperPdf?: string | null;
  explanation?: string;
  whyOthersWrong?: string;
  formula?: string;
  year?: number;
  set?: number;
  qno?: number;
  difficulty?: string;
  authenticity: Authenticity;
  answerSource?: string;
}

// ---------- personal progress (browser store) ----------

export type ChapterStatus = "not_started" | "in_progress" | "completed" | "weak";

export interface ChapterProgress {
  status: ChapterStatus;
  /** Diagnostic audit: has the learner verified this status (vs remembered %)? */
  audited: boolean;
  lecturePct: number;        // self-reported lecture coverage 0-100
  confidence: number;        // 1-5
  /** Mastery is only granted after independent correct solving (see analytics.masteryOf). */
  notes: string;
  updatedAt: string;
  topicsDone: string[];
}

export interface Attempt {
  id: string;
  qid: string;
  kind: "pyq" | "practice";
  chapter: string;
  subject: string;
  ts: string;               // ISO
  date: string;             // YYYY-MM-DD (local)
  response: string;         // "" when skipped
  /** true/false when checked against a key; null when self-assessed or no key. */
  correct: boolean | null;
  selfAssessed: boolean;
  marks: number;            // marks awarded incl. negative
  maxMarks: number;
  timeSec: number;
  mode: "topic" | "subject" | "paper" | "weak" | "lesson" | "test" | "mock" | "ga";
  mistakeType?: string;
}

export interface RevisionCard {
  key: string;              // "chapter:<id>" | "q:<qid>"
  kind: "chapter" | "question";
  refId: string;
  step: number;             // index into interval ladder
  intervalDays: number;
  due: string;              // YYYY-MM-DD
  lastReviewed: string | null;
  history: { date: string; ok: boolean }[];
}

export interface PlanTask {
  id: string;
  slot: string;             // "Learn" | "PYQ" | "Maths/GA" | "Revision" | ...
  subject: SubjectCode;
  chapter: string;
  topic: string;
  objective: string;
  resource: string;
  pyqTarget: number;
  minutes: number;
  done: boolean;
  notes: string;
  revisionNeeded: boolean;
}

export interface UserNote {
  id: string;
  chapter: string | null;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface MockResult {
  id: string;
  kind: "chapter" | "subject" | "mixed" | "paper" | "full" | "ga";
  title: string;
  startedAt: string;
  finishedAt: string;
  durationSec: number;
  usedSec: number;
  questionIds: string[];
  responses: Record<string, string>;
  timeSpent: Record<string, number>;
  score: number;
  maxScore: number;
  negative: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  unchecked: number;
  bySubject: Record<string, { score: number; max: number; correct: number; attempted: number }>;
}

export interface Settings {
  examDate: string | null;        // only once confirmed from admit card
  examSession: string | null;     // "Forenoon" | "Afternoon" | null
  targetMarks: number;
  weekdayMinutes: number;
  weekendMinutes: number;
  weekendDays: number[];          // 0=Sun..6=Sat
  subjectTargets: Partial<Record<SubjectCode, number>>;
}

export interface GateStore {
  version: 1;
  createdAt: string;
  settings: Settings;
  chapters: Record<string, ChapterProgress>;
  attempts: Attempt[];
  bookmarks: string[];
  revisions: Record<string, RevisionCard>;
  plans: Record<string, PlanTask[]>;   // by date
  notes: UserNote[];
  mocks: MockResult[];
  pyqText: Record<string, string>;     // learner-pasted question text / own explanation
  studyLog: Record<string, number>;    // minutes by date
  /** Extra PYQ metadata the learner imported (e.g. older years from official keys). */
  customPyqs: Pyq[];
  /** Practice questions the learner added. */
  customPractice: PracticeQuestion[];
}
