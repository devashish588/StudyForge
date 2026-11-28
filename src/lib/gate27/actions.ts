// Pure state transitions for the GATE CSE Hub store (unit-tested in scripts/gate-hub.test.ts).
import type { Attempt, ChapterProgress, GateStore, MockResult, PlanTask, RunnableQuestion, UserNote } from "./types";
import { evaluate } from "./engine/marking";
import { newCard, review } from "./engine/revision";
import { uid } from "./store";

export type AttemptOpts = { mode: Attempt["mode"]; timeSec: number; today: string; selfAssessed?: boolean | null; mistakeType?: string };

/** Build (but do not store) an attempt record using official marking. */
export function buildAttempt(q: RunnableQuestion, response: string, opts: AttemptOpts): Attempt {
  const ev = evaluate(q, response);
  let correct = ev.correct;
  let marks = ev.marks;
  const selfAssessed = opts.selfAssessed !== undefined && opts.selfAssessed !== null && ev.correct === null;
  if (selfAssessed) { correct = opts.selfAssessed as boolean; marks = 0; }
  return {
    id: uid(), qid: q.id, kind: q.kind, chapter: q.chapter, subject: q.subject,
    ts: new Date().toISOString(), date: opts.today, response, correct, selfAssessed,
    marks, maxMarks: q.marks, timeSec: Math.max(0, Math.round(opts.timeSec)), mode: opts.mode, mistakeType: opts.mistakeType,
  };
}

/** Store an attempt and update revision cards, chapter status and the study log. Idempotent per attempt id. */
export function applyAttempt(s: GateStore, attempt: Attempt): GateStore {
  if (s.attempts.some((a) => a.id === attempt.id)) return s;
  const today = attempt.date;
  const revisions = { ...s.revisions };
  // Question-level revision: wrong answers enter the ladder; correct answers advance an existing card.
  const qKey = `q:${attempt.qid}`;
  if (attempt.correct === false) revisions[qKey] = review(revisions[qKey] ?? newCard("question", attempt.qid, today), false, today);
  else if (attempt.correct === true && revisions[qKey]) revisions[qKey] = review(revisions[qKey], true, today);
  // Chapter-level card exists once a chapter is touched.
  const cKey = `chapter:${attempt.chapter}`;
  if (!revisions[cKey] && attempt.chapter && attempt.chapter !== "out-of-syllabus") revisions[cKey] = newCard("chapter", attempt.chapter, today);

  const chapters = { ...s.chapters };
  const prog = chapters[attempt.chapter];
  if (prog && prog.status === "not_started") chapters[attempt.chapter] = { ...prog, status: "in_progress", updatedAt: today };

  const studyLog = { ...s.studyLog, [today]: (s.studyLog[today] ?? 0) + Math.round(attempt.timeSec / 60) };
  return { ...s, attempts: [...s.attempts, attempt], revisions, chapters, studyLog };
}

export function recordAttempt(s: GateStore, q: RunnableQuestion, response: string, opts: AttemptOpts): { store: GateStore; attempt: Attempt } {
  const attempt = buildAttempt(q, response, opts);
  return { store: applyAttempt(s, attempt), attempt };
}

export function setChapter(s: GateStore, id: string, patch: Partial<ChapterProgress>, today: string): GateStore {
  const prev = s.chapters[id];
  if (!prev) return s;
  const next = { ...prev, ...patch, updatedAt: today };
  const revisions = { ...s.revisions };
  const key = `chapter:${id}`;
  if ((patch.status === "completed" || patch.status === "in_progress") && !revisions[key]) revisions[key] = newCard("chapter", id, today);
  return { ...s, chapters: { ...s.chapters, [id]: next }, revisions };
}

export function toggleTopic(s: GateStore, chapter: string, topic: string, today: string): GateStore {
  const prev = s.chapters[chapter];
  if (!prev) return s;
  const has = prev.topicsDone.includes(topic);
  const topicsDone = has ? prev.topicsDone.filter((t) => t !== topic) : [...prev.topicsDone, topic];
  return setChapter(s, chapter, { topicsDone, status: prev.status === "not_started" ? "in_progress" : prev.status }, today);
}

export const toggleBookmark = (s: GateStore, qid: string): GateStore =>
  ({ ...s, bookmarks: s.bookmarks.includes(qid) ? s.bookmarks.filter((b) => b !== qid) : [...s.bookmarks, qid] });

export function reviewCard(s: GateStore, key: string, ok: boolean, today: string): GateStore {
  const c = s.revisions[key];
  if (!c) return s;
  return { ...s, revisions: { ...s.revisions, [key]: review(c, ok, today) } };
}

export const savePlan = (s: GateStore, date: string, tasks: PlanTask[]): GateStore => ({ ...s, plans: { ...s.plans, [date]: tasks } });

export function updateTask(s: GateStore, date: string, id: string, patch: Partial<PlanTask>): GateStore {
  const list = s.plans[date] ?? [];
  const prev = list.find((t) => t.id === id);
  const tasks = list.map((t) => (t.id === id ? { ...t, ...patch } : t));
  let studyLog = s.studyLog;
  if (prev && patch.done !== undefined && patch.done !== prev.done) {
    studyLog = { ...studyLog, [date]: Math.max(0, (studyLog[date] ?? 0) + (patch.done ? prev.minutes : -prev.minutes)) };
  }
  return { ...s, plans: { ...s.plans, [date]: tasks }, studyLog };
}

export function upsertNote(s: GateStore, note: Partial<UserNote> & { title: string; body: string }): GateStore {
  const now = new Date().toISOString();
  if (note.id && s.notes.some((n) => n.id === note.id)) {
    return { ...s, notes: s.notes.map((n) => (n.id === note.id ? { ...n, ...note, updatedAt: now } : n)) };
  }
  return { ...s, notes: [{ id: uid(), chapter: note.chapter ?? null, title: note.title, body: note.body, createdAt: now, updatedAt: now }, ...s.notes] };
}

export const deleteNote = (s: GateStore, id: string): GateStore => ({ ...s, notes: s.notes.filter((n) => n.id !== id) });

/** Score a finished test with official marking. Pure: returns the result and the attempts to store. */
export function scoreMock(
  meta: { kind: MockResult["kind"]; title: string; startedAt: string; durationSec: number; usedSec: number },
  questions: RunnableQuestion[],
  responses: Record<string, string>,
  timeSpent: Record<string, number>,
  today: string,
): { result: MockResult; attempts: Attempt[] } {
  let score = 0, max = 0, negative = 0, correct = 0, incorrect = 0, unattempted = 0, unchecked = 0;
  const bySubject: MockResult["bySubject"] = {};
  const attempts: Attempt[] = [];
  for (const q of questions) {
    const r = (responses[q.id] ?? "").trim();
    const ev = evaluate(q, r);
    max += q.marks;
    const b = (bySubject[q.subject] ??= { score: 0, max: 0, correct: 0, attempted: 0 });
    b.max += q.marks;
    if (!r) { unattempted++; continue; }
    b.attempted++;
    if (ev.correct === null) unchecked++;
    else if (ev.correct) { correct++; b.correct++; }
    else incorrect++;
    if (ev.marks < 0) negative += -ev.marks;
    score += ev.marks; b.score += ev.marks;
    attempts.push(buildAttempt(q, r, { mode: meta.kind === "ga" ? "ga" : meta.kind === "chapter" || meta.kind === "subject" || meta.kind === "mixed" ? "test" : "mock", timeSec: timeSpent[q.id] ?? 0, today }));
  }
  const result: MockResult = {
    id: uid(), kind: meta.kind, title: meta.title, startedAt: meta.startedAt, finishedAt: new Date().toISOString(),
    durationSec: meta.durationSec, usedSec: meta.usedSec, questionIds: questions.map((q) => q.id), responses, timeSpent,
    score: Math.round(score * 100) / 100, maxScore: max, negative: Math.round(negative * 100) / 100,
    correct, incorrect, unattempted, unchecked, bySubject,
  };
  return { result, attempts };
}

export function applyMock(s: GateStore, result: MockResult, attempts: Attempt[]): GateStore {
  if (s.mocks.some((m) => m.id === result.id)) return s;
  let store = s;
  for (const a of attempts) store = applyAttempt(store, a);
  return { ...store, mocks: [...store.mocks, result] };
}

export function finishMock(
  s: GateStore,
  meta: { kind: MockResult["kind"]; title: string; startedAt: string; durationSec: number; usedSec: number },
  questions: RunnableQuestion[],
  responses: Record<string, string>,
  timeSpent: Record<string, number>,
  today: string,
): { store: GateStore; result: MockResult } {
  const { result, attempts } = scoreMock(meta, questions, responses, timeSpent, today);
  return { store: applyMock(s, result, attempts), result };
}
