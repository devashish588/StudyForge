// Adaptive roadmap + daily planner.
// Phases follow the agreed strategy; the chapter queue is re-simulated from the
// learner's live progress every time, so the roadmap adapts automatically.

import type { Chapter, GateStore, PlanTask, Pyq, SubjectCode } from "../types";
import { CHAPTERS, chapterById } from "../syllabus";
import { DATES } from "../exam";
import { chapterPriorities, accuracyOf, byChapter } from "./analytics";
import { addDaysStr, diffDays, weekday } from "./dates";
import { isDue } from "./revision";
import { LESSONS } from "../lessons";

export interface Phase { id: number; name: string; start: string; end: string; goal: string; activities: string[] }

export function examDateOf(s: GateStore): { date: string; confirmed: boolean } {
  return s.settings.examDate ? { date: s.settings.examDate, confirmed: true } : { date: DATES.windowEnd, confirmed: false };
}

export function phases(s: GateStore): Phase[] {
  const exam = examDateOf(s).date;
  const p4End = addDaysStr(exam, -1);
  return [
    { id: 0, name: "Diagnostic & backlog audit", start: "2026-11-29", end: "2026-12-02", goal: "Replace remembered % with verified chapter status.", activities: ["Audit DBMS, OS, CN chapter by chapter", "Diagnostic PYQs for C, DSA, Discrete Maths, basic Maths", "Mark every chapter: completed / in progress / weak / not started"] },
    { id: 1, name: "Foundation completion", start: "2026-12-03", end: "2026-12-31", goal: "Close DBMS/OS/CN gaps; build C, DS, Algorithm and Discrete foundations.", activities: ["Finish remaining DBMS, OS, CN chapters with topic-wise PYQs", "C programming, recursion, linear DS, trees", "Complexity, searching/sorting, hashing", "Discrete Mathematics", "Daily GA"] },
    { id: 2, name: "Remaining syllabus (first pass)", start: "2027-01-01", end: "2027-01-15", goal: "First-pass coverage of every remaining chapter.", activities: ["Algorithms (greedy, DP, D&C, graphs)", "Digital Logic → COA", "TOC → Compiler Design", "Linear Algebra, Calculus, Probability", "GA consolidation"] },
    { id: 3, name: "PYQ mastery & revision", start: "2027-01-16", end: "2027-01-31", goal: "First-pass PYQs everywhere; repair low-accuracy chapters.", activities: ["Reattempt incorrect PYQs", "Subject-wise tests", "Formula sheets", "Weakness report → revisit prerequisites"] },
    { id: 4, name: "Exam performance", start: "2027-02-01", end: p4End, goal: "Timed papers, error analysis, calm revision.", activities: ["Full 180-minute previous-year papers", "Official mock (CS-1/CS-2)", "Second-round PYQs", "Formula + GA revision", "No new difficult topics in the last 3 days"] },
  ];
}

export const phaseOn = (s: GateStore, date: string) => phases(s).find((p) => date >= p.start && date <= p.end) ?? null;

export const dayMinutes = (s: GateStore, date: string) =>
  s.settings.weekendDays.includes(weekday(date)) ? s.settings.weekendMinutes : s.settings.weekdayMinutes;

// ---------- chapter queue simulation ----------

const GROUP1: SubjectCode[] = ["DBMS", "OS", "CN", "PDS", "DM"];
const GROUP1_ALGO = new Set(["algo-complexity", "algo-search-sort", "algo-hashing"]);
const GROUP2: SubjectCode[] = ["ALGO", "DL", "COA", "TOC", "CD", "EM"];

export interface QueueItem { chapter: Chapter; minutes: number; fastPass: boolean; tier: "P0" | "P1" | "P2"; group: 1 | 2 }

export function chapterQueue(s: GateStore, pyqs: Pyq[]): QueueItem[] {
  const pr = new Map(chapterPriorities(s, pyqs).map((p) => [p.chapter.id, p]));
  const remaining = (c: Chapter) => {
    const prog = s.chapters[c.id];
    if (!prog || prog.status === "completed") return 0;
    const covered = prog.status === "in_progress" ? Math.min(0.85, (prog.lecturePct / 100) * 0.8) : 0;
    const topicShare = c.topics.length ? prog.topicsDone.length / c.topics.length : 0;
    return Math.max(0, 1 - Math.max(covered, topicShare));
  };
  const items: QueueItem[] = [];
  const push = (c: Chapter, group: 1 | 2) => {
    const r = remaining(c);
    if (r <= 0) return;
    const p = pr.get(c.id)!;
    const fastPass = p.tier === "P2";
    items.push({ chapter: c, minutes: Math.round(c.estHours * 60 * r * (fastPass ? 0.5 : 1)), fastPass, tier: p.tier, group });
  };
  for (const sub of GROUP1) CHAPTERS.filter((c) => c.subject === sub).forEach((c) => push(c, 1));
  CHAPTERS.filter((c) => GROUP1_ALGO.has(c.id)).forEach((c) => push(c, 1));
  for (const sub of GROUP2) CHAPTERS.filter((c) => c.subject === sub && !GROUP1_ALGO.has(c.id)).forEach((c) => push(c, 2));
  // Within each group put higher priority first but keep prerequisites before dependents.
  const order = (g: 1 | 2) => {
    // Phase 1 closes the unfinished DBMS/OS/CN portions first, then the rest by priority.
    const closeFirst = (i: QueueItem) => (g === 1 && ["DBMS", "OS", "CN"].includes(i.chapter.subject) ? 0 : 1);
    const list = items.filter((i) => i.group === g).sort((a, b) => closeFirst(a) - closeFirst(b) || (pr.get(b.chapter.id)!.score - pr.get(a.chapter.id)!.score));
    const out: QueueItem[] = [];
    const placed = new Set<string>();
    const queued = new Set(items.map((i) => i.chapter.id));
    const visit = (it: QueueItem) => {
      if (placed.has(it.chapter.id)) return;
      placed.add(it.chapter.id);
      for (const p of it.chapter.prereqs) {
        const dep = list.find((x) => x.chapter.id === p);
        if (dep && queued.has(p)) visit(dep);
      }
      out.push(it);
    };
    list.forEach(visit);
    return out;
  };
  return [...order(1), ...order(2)];
}

export interface WeekPlan { start: string; end: string; phase: string; minutes: number; chapters: { id: string; name: string; fastPass: boolean; finishes: boolean }[] }

/** Simulate the queue against available time; 65% of each day goes to chapter work (learn + topic PYQs). */
export function simulateRoadmap(s: GateStore, pyqs: Pyq[], from: string): { weeks: WeekPlan[]; firstPassDone: string | null; totalMinutes: number } {
  const queue = chapterQueue(s, pyqs).map((q) => ({ ...q, left: q.minutes }));
  const totalMinutes = queue.reduce((a, q) => a + q.minutes, 0);
  const exam = examDateOf(s).date;
  const weeks: WeekPlan[] = [];
  let firstPassDone: string | null = queue.length ? null : from;
  let d = from < "2026-12-03" ? "2026-12-03" : from;
  let qi = 0;
  while (d < exam) {
    const start = d;
    const wk: WeekPlan = { start, end: start, phase: phaseOn(s, d)?.name ?? "", minutes: 0, chapters: [] };
    for (let i = 0; i < 7 && d < exam; i++) {
      const ph = phaseOn(s, d);
      const mins = dayMinutes(s, d);
      wk.minutes += mins;
      // Phases 3–4 spend chapter time on unfinished items only at half rate.
      let budget = mins * (ph && ph.id >= 3 ? 0.3 : 0.65);
      while (budget > 0 && qi < queue.length) {
        const q = queue[qi];
        if (!wk.chapters.find((c) => c.id === q.chapter.id)) wk.chapters.push({ id: q.chapter.id, name: q.chapter.name, fastPass: q.fastPass, finishes: false });
        const use = Math.min(budget, q.left);
        q.left -= use; budget -= use;
        if (q.left <= 0) {
          wk.chapters.find((c) => c.id === q.chapter.id)!.finishes = true;
          qi++;
          if (qi === queue.length) firstPassDone = d;
        }
      }
      wk.end = d;
      d = addDaysStr(d, 1);
    }
    weeks.push(wk);
  }
  return { weeks, firstPassDone, totalMinutes };
}

// ---------- daily plan ----------

const resourceFor = (c: Chapter) =>
  LESSONS[c.id] ? `Hub lesson: ${c.name} → then your lecture notes` : `Your lecture notes / standard text for ${c.name} + Formula Book`;

function nextTopic(s: GateStore, c: Chapter): string {
  const done = new Set(s.chapters?.[c.id]?.topicsDone ?? []);
  return c.topics.find((t) => !done.has(t)) ?? c.topics[0];
}

function mk(id: string, slot: string, c: Chapter, minutes: number, objective: string, extra: Partial<PlanTask> = {}): PlanTask {
  return { id, slot, subject: c.subject, chapter: c.id, topic: c.topics[0], objective, resource: resourceFor(c), pyqTarget: 0, minutes: Math.max(10, Math.round(minutes / 5) * 5), done: false, notes: "", revisionNeeded: false, ...extra };
}

export function generateDayPlan(s: GateStore, pyqs: Pyq[], date: string): PlanTask[] {
  const ph = phaseOn(s, date);
  const mins = dayMinutes(s, date);
  const weekend = s.settings.weekendDays.includes(weekday(date));
  const exam = examDateOf(s).date;
  const tasks: PlanTask[] = [];
  const queue = chapterQueue(s, pyqs);
  const pyqCount = (ch: string) => pyqs.filter((p) => p.chapter === ch).length;
  const ga = chapterById("ga-quant")!;
  const id = (n: number) => `${date}-${n}`;
  const withTopic = (t: PlanTask) => ({ ...t, topic: nextTopic(s, chapterById(t.chapter)!) });

  // Final 2 days: light revision only.
  if (diffDays(date, exam) <= 2 && diffDays(date, exam) >= 0) {
    const weakest = weakChapters(s, 2);
    tasks.push(mk(id(1), "Formula revision", weakest[0] ?? chapterById("db-normal")!, mins * 0.5, "Read formula sheets and your error notebook. No new topics."));
    tasks.push(mk(id(2), "GA warm-up", ga, mins * 0.25, "One GA set at an easy pace."));
    tasks.push(mk(id(3), "Exam-day prep", chapterById("ga-verbal")!, mins * 0.25, "Exam-day checklist, sleep early.", { resource: "Exam Strategy → Exam-day checklist" }));
    return tasks.map(withTopic);
  }

  if (ph?.id === 0) {
    const day = diffDays("2026-11-29", date);
    const auditSubject: SubjectCode[] = ["DBMS", "OS", "CN", "PDS"];
    const sub = auditSubject[Math.min(3, Math.max(0, day))];
    const chs = CHAPTERS.filter((c) => c.subject === sub);
    tasks.push({ ...mk(id(1), "Audit", chs[0], mins * 0.35, `Audit every ${sub} chapter: tick topics you can explain without notes; set honest status.`), resource: "Subjects → audit controls" });
    tasks.push({ ...mk(id(2), "Diagnostic PYQs", chs[0], mins * 0.4, `Solve 2025–2026 ${sub} PYQs without notes; wrong answers reveal real gaps.`), pyqTarget: Math.round(mins / 12) });
    if (day >= 3) tasks.push({ ...mk(id(3), "Diagnostic", chapterById("dm-logic")!, mins * 0.15, "Discrete + basic maths diagnostic: 5 PYQs each from Logic and Probability."), pyqTarget: 10 });
    tasks.push(mk(id(4), "GA", ga, mins * 0.1 + (day >= 3 ? 0 : mins * 0.15), "Daily GA set (5 questions)."));
    return tasks.map(withTopic);
  }

  const focus = queue[0]?.chapter;
  const mathsQ = queue.find((q) => q.chapter.subject === "DM" || q.chapter.subject === "EM")?.chapter ?? chapterById("em-prob")!;
  const pyqChapter = focus && pyqCount(focus.id) ? focus : queue.find((q) => pyqCount(q.chapter.id))?.chapter ?? focus;
  const dueRevs = Object.values(s.revisions).filter((r) => isDue(r, date)).length;
  const revChapter = weakChapters(s, 1)[0] ?? focus ?? chapterById("db-normal")!;

  if (ph && ph.id >= 3) {
    const weak = weakChapters(s, 3);
    const w0 = weak[0] ?? focus ?? chapterById("algo-dp")!;
    if (weekend && ph.id === 4 && mins >= 180) {
      tasks.push({ ...mk(id(1), "Full mock", w0, 180, "Full 180-minute previous-year paper under exam conditions (Mock Tests)."), resource: "Mock Tests → Previous-year paper" });
      tasks.push(mk(id(2), "Error analysis", w0, Math.max(30, mins - 180), "Classify every mistake; add wrong questions to revision."));
      return tasks.map(withTopic);
    }
    tasks.push(mk(id(1), ph.id === 3 ? "Weak-chapter repair" : "Formula revision", w0, mins * 0.3, ph.id === 3 ? `Re-learn the weakest ideas of ${w0.name}; revisit prerequisites.` : `Revise the formula sheet of ${w0.name}.`));
    tasks.push({ ...mk(id(2), "PYQ second pass", weak[1] ?? w0, mins * 0.35, "Weak-topic practice: incorrect + unattempted PYQs first."), pyqTarget: Math.round((mins * 0.35) / 5), resource: "PYQ Practice → Weak topics" });
    tasks.push({ ...mk(id(3), "Revision", revChapter, mins * 0.2, `Clear due revisions (${dueRevs} due) and your error notebook.`), revisionNeeded: true, resource: "Revision" });
    tasks.push(mk(id(4), "GA", ga, mins * 0.15, "Daily GA set; weekly 15-mark GA mini-test on weekends."));
    return tasks.map(withTopic);
  }

  if (!focus) {
    tasks.push({ ...mk(id(1), "PYQ practice", revChapter, mins * 0.7, "First pass done — move to weak-topic PYQs."), resource: "PYQ Practice → Weak topics" });
    tasks.push(mk(id(2), "GA", ga, mins * 0.3, "Daily GA set."));
    return tasks.map(withTopic);
  }

  if (weekend) {
    const sc = mins / 300;
    tasks.push(mk(id(1), "Learn", focus, 90 * sc, `Learn: ${nextTopic(s, focus)} — explain it in your own words and solve one worked example.`));
    tasks.push({ ...mk(id(2), "PYQs", pyqChapter!, 90 * sc, `Topic-wise PYQs for ${pyqChapter!.name}.`), pyqTarget: Math.max(4, Math.round((90 * sc) / 6)), resource: "PYQ Practice → Topic-wise" });
    const lastTouched = CHAPTERS.find((c) => s.chapters[c.id]?.status === "completed" || s.chapters[c.id]?.status === "in_progress") ?? focus;
    tasks.push({ ...mk(id(3), "Chapter test", lastTouched, 60 * sc, `Timed chapter test: ${lastTouched.name}.`), resource: "Mock Tests → Chapter test" });
    tasks.push({ ...mk(id(4), "Error analysis", revChapter, 30 * sc, `Review wrong answers; clear due revisions (${dueRevs} due).`), revisionNeeded: true, resource: "Revision" });
    tasks.push(mk(id(5), "GA", ga, 30 * sc, "GA set + weekly 15-mark GA mini-test."));
  } else {
    const sc = mins / 140;
    const mathsDay = parseInt(date.slice(-2), 10) % 2 === 1;
    tasks.push(mk(id(1), "Learn", focus, 45 * sc, `Learn: ${nextTopic(s, focus)} — concept, one worked example, common mistakes.`));
    tasks.push({ ...mk(id(2), "PYQs", pyqChapter!, 45 * sc, `Topic-wise PYQs for ${pyqChapter!.name}.`), pyqTarget: Math.max(3, Math.round((45 * sc) / 6)), resource: "PYQ Practice → Topic-wise" });
    tasks.push(mathsDay
      ? mk(id(3), "Maths", mathsQ, 20 * sc, `Maths: ${nextTopic(s, mathsQ)} — one worked example + 2 PYQs.`, { pyqTarget: 2 })
      : mk(id(3), "GA", ga, 20 * sc, "Daily GA set (5 questions)."));
    tasks.push({ ...mk(id(4), "Revision", revChapter, 30 * sc, `Clear due revisions (${dueRevs} due) + error notebook.`), revisionNeeded: true, resource: "Revision" });
  }
  return tasks.map(withTopic);
}

/** Weakest chapters: lowest checked accuracy, then 'weak' status. */
export function weakChapters(s: GateStore, n: number): Chapter[] {
  return CHAPTERS.map((c) => {
    const acc = accuracyOf(byChapter(s, c.id));
    const st = s.chapters[c.id]?.status;
    const score = acc.accuracy !== null && acc.checked >= 2 ? acc.accuracy : st === "weak" ? 40 : 101;
    return { c, score };
  }).filter((x) => x.score <= 70).sort((a, b) => a.score - b.score).slice(0, n).map((x) => x.c);
}
