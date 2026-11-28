// Accuracy, mastery, chapter priority and score-target model.
// All numbers come from the learner's own attempts and the indexed official
// papers — no invented weightage.

import type { Attempt, Chapter, ChapterProgress, GateStore, Pyq, SubjectCode } from "../types";
import { CHAPTERS, SUBJECTS } from "../syllabus";
import { chapterHistory } from "../pyqs";
import { PATTERN } from "../exam";

export interface Acc { attempted: number; checked: number; correct: number; accuracy: number | null }

export function accuracyOf(attempts: Attempt[]): Acc {
  const checked = attempts.filter((a) => a.correct !== null && !a.selfAssessed);
  const correct = checked.filter((a) => a.correct).length;
  return { attempted: attempts.length, checked: checked.length, correct, accuracy: checked.length ? Math.round((correct / checked.length) * 100) : null };
}

export const byChapter = (s: GateStore, chapter: string) => s.attempts.filter((a) => a.chapter === chapter);
export const bySubject = (s: GateStore, subject: string) => s.attempts.filter((a) => a.subject === subject);

/** Latest attempt per question (for "unsolved / incorrect" lists). */
export function latestByQuestion(attempts: Attempt[]): Map<string, Attempt> {
  const m = new Map<string, Attempt>();
  for (const a of attempts) {
    const prev = m.get(a.qid);
    if (!prev || prev.ts < a.ts) m.set(a.qid, a);
  }
  return m;
}

/** Re-attempt accuracy: attempts on questions that had at least one earlier attempt. */
export function reattemptAccuracy(attempts: Attempt[]): Acc {
  const sorted = [...attempts].sort((a, b) => a.ts.localeCompare(b.ts));
  const seen = new Set<string>();
  const re: Attempt[] = [];
  for (const a of sorted) { if (seen.has(a.qid)) re.push(a); seen.add(a.qid); }
  return accuracyOf(re);
}

export type Mastery = "Not started" | "Learning" | "Practising" | "Strong" | "Mastered";

/**
 * Mastery is earned only by independent, key-checked solving:
 *  Mastered = ≥ 5 checked attempts, ≥ 80% accuracy, last 3 checked attempts correct, status completed.
 *  Strong   = ≥ 3 checked attempts and ≥ 70% accuracy.
 * Self-assessed attempts and generated practice never grant Mastered on their own:
 * at least 3 of the correct answers must be official PYQs.
 */
export function masteryOf(progress: ChapterProgress | undefined, attempts: Attempt[]): Mastery {
  const checked = attempts.filter((a) => a.correct !== null && !a.selfAssessed).sort((a, b) => a.ts.localeCompare(b.ts));
  const acc = accuracyOf(attempts).accuracy ?? 0;
  const pyqCorrect = checked.filter((a) => a.kind === "pyq" && a.correct).length;
  const last3 = checked.slice(-3);
  if (progress?.status === "completed" && checked.length >= 5 && acc >= 80 && pyqCorrect >= 3 && last3.length === 3 && last3.every((a) => a.correct)) return "Mastered";
  if (checked.length >= 3 && acc >= 70) return "Strong";
  if (checked.length > 0) return "Practising";
  if (progress && (progress.status !== "not_started" || progress.topicsDone.length)) return "Learning";
  return "Not started";
}

// ---------------- priority ----------------

export interface ChapterPriority {
  chapter: Chapter;
  tier: "P0" | "P1" | "P2";
  score: number;
  reasons: string[];
  hist: ReturnType<ReturnType<typeof chapterHistory>["get"]>;
}

export function chapterPriorities(s: GateStore, pyqs: Pyq[]): ChapterPriority[] {
  const hist = chapterHistory(pyqs);
  const dependents: Record<string, number> = {};
  for (const c of CHAPTERS) for (const p of c.prereqs) dependents[p] = (dependents[p] ?? 0) + 1;
  const maxAvg = Math.max(0.01, ...CHAPTERS.map((c) => hist.get(c.id).avgMarksPerPaper));
  const maxDep = Math.max(1, ...Object.values(dependents));
  const maxHours = Math.max(...CHAPTERS.map((c) => c.estHours));
  const latestYear = Math.max(0, ...pyqs.map((p) => p.year));

  const scored = CHAPTERS.map((c) => {
    const h = hist.get(c.id);
    const prog = s.chapters[c.id];
    const acc = accuracyOf(byChapter(s, c.id)).accuracy;
    const histN = h.avgMarksPerPaper / maxAvg;
    const recent = h.lastYear && h.lastYear >= latestYear - 1 ? 1 : 0;
    const depN = (dependents[c.id] ?? 0) / maxDep;
    const weakness =
      prog?.status === "completed" ? (acc !== null && acc < 60 ? 0.6 : 0.15)
      : prog?.status === "in_progress" ? 0.55
      : 1; // weak or not started
    const accPenalty = acc === null ? 0 : (100 - acc) / 100;
    const timeN = c.estHours / maxHours;
    const value = 0.45 * histN + 0.1 * recent + 0.15 * depN + 0.15 * (c.foundational ? 1 : 0) + 0.15 * accPenalty;
    const score = (value * (0.35 + 0.65 * weakness)) / (0.7 + 0.3 * timeN);

    const reasons: string[] = [];
    if (h.questions) reasons.push(`${h.marks} marks in ${hist.papers} indexed papers (${h.avgMarksPerPaper.toFixed(1)}/paper)`);
    else reasons.push("No questions in the indexed papers (still in syllabus)");
    if (recent) reasons.push(`appeared in ${h.lastYear}`);
    if (c.foundational) reasons.push("foundation for later chapters");
    if ((dependents[c.id] ?? 0) > 0) reasons.push(`${dependents[c.id]} chapter(s) depend on it`);
    if (prog?.status === "weak") reasons.push("marked weak");
    else if (prog?.status === "not_started") reasons.push("not started");
    else if (prog?.status === "in_progress") reasons.push(prog.audited ? "in progress" : "in progress (unaudited)");
    if (acc !== null && acc < 60) reasons.push(`accuracy ${acc}%`);
    return { chapter: c, score, reasons, hist: h };
  }).sort((a, b) => b.score - a.score);

  const n = scored.length;
  return scored.map((x, i) => ({ ...x, tier: i < Math.ceil(n * 0.35) ? "P0" : i < Math.ceil(n * 0.7) ? "P1" : "P2" }));
}

// ---------------- score target model ----------------

export interface SubjectTarget {
  code: SubjectCode;
  name: string;
  histMarks: number;          // average marks per indexed paper
  target: number;             // planned marks
  accuracy: number | null;    // learner's checked accuracy
  projected: number | null;   // histMarks × accuracy (rough, not a prediction)
  gainPerHour: number;        // marks gained per remaining study hour if accuracy reaches 80%
}

export function subjectHistMarks(pyqs: Pyq[]): Record<string, number> {
  const papers = new Set(pyqs.map((p) => `${p.year}-${p.set}`)).size || 1;
  const m: Record<string, number> = {};
  for (const p of pyqs) m[p.subject] = (m[p.subject] ?? 0) + p.marks / papers;
  return m;
}

export function targetModel(s: GateStore, pyqs: Pyq[]): { rows: SubjectTarget[]; projectedTotal: number | null; target: number } {
  const hm = subjectHistMarks(pyqs);
  const total = Object.values(hm).reduce((a, b) => a + b, 0) || PATTERN.totalMarks;
  const target = s.settings.targetMarks;
  const rows = SUBJECTS.map((sub) => {
    const histMarks = hm[sub.code] ?? 0;
    const acc = accuracyOf(bySubject(s, sub.code)).accuracy;
    const remainingHours = CHAPTERS.filter((c) => c.subject === sub.code && s.chapters[c.id]?.status !== "completed").reduce((a, c) => a + c.estHours, 0);
    const gap = Math.max(0, 0.8 - (acc ?? 0) / 100) * histMarks;
    const override = s.settings.subjectTargets[sub.code];
    return {
      code: sub.code, name: sub.name, histMarks: Math.round(histMarks * 10) / 10,
      target: Math.round((override ?? (histMarks / total) * target) * 10) / 10,
      accuracy: acc,
      projected: acc === null ? null : Math.round(histMarks * (acc / 100) * 10) / 10,
      gainPerHour: Math.round((gap / Math.max(2, remainingHours)) * 100) / 100,
    };
  });
  const withAcc = rows.filter((r) => r.projected !== null);
  return { rows, projectedTotal: withAcc.length === rows.length ? Math.round(withAcc.reduce((a, r) => a + (r.projected ?? 0), 0)) : null, target };
}

// ---------------- syllabus completion ----------------

/** 0..1 coverage of a chapter. Completed = 1; otherwise the larger of ticked topics and declared lecture coverage (capped at 0.95). */
export function chapterCompletion(s: GateStore, id: string): number {
  const p = s.chapters[id];
  const c = CHAPTERS.find((x) => x.id === id);
  if (!p || !c) return 0;
  if (p.status === "completed") return 1;
  const topics = c.topics.length ? p.topicsDone.filter((t) => c.topics.includes(t)).length / c.topics.length : 0;
  return Math.min(0.95, Math.max(topics, p.status === "not_started" ? 0 : p.lecturePct / 100));
}

/** Overall syllabus coverage, weighted by estimated study hours. */
export function overallCompletion(s: GateStore, subject?: string): number {
  const list = CHAPTERS.filter((c) => !subject || c.subject === subject);
  const total = list.reduce((a, c) => a + c.estHours, 0) || 1;
  return list.reduce((a, c) => a + chapterCompletion(s, c.id) * c.estHours, 0) / total;
}

export function uniquePyqsSolved(s: GateStore): number {
  return new Set(s.attempts.filter((a) => a.kind === "pyq" && a.response).map((a) => a.qid)).size;
}
