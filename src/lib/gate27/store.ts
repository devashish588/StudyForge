// Persistent personal store for the GATE CSE Hub.
// Lives in browser localStorage (key below) so the module never writes to the
// shared StudyForge Postgres database. Never silently resets: corrupt data is
// preserved under a backup key and the user is told. Export/import gives a
// durable backup (JSON) and CSV exports for spreadsheets.

import type { Attempt, ChapterProgress, GateStore, Pyq, PracticeQuestion, Settings, SubjectCode } from "./types";
import { CHAPTERS } from "./syllabus";

export const STORE_KEY = "sf-gate-hub-v1";
export const CORRUPT_KEY = "sf-gate-hub-corrupt-backup";

export const DEFAULT_SETTINGS: Settings = {
  examDate: null,
  examSession: null,
  targetMarks: 72,
  weekdayMinutes: 140,
  weekendMinutes: 300,
  weekendDays: [0, 6],
  subjectTargets: {},
};

/** Starting assumption from the learner profile — always shown as UNAUDITED until verified. */
const DECLARED: Partial<Record<SubjectCode, { status: ChapterProgress["status"]; lecturePct: number; confidence: number }>> = {
  DBMS: { status: "in_progress", lecturePct: 80, confidence: 3 },
  OS: { status: "in_progress", lecturePct: 80, confidence: 3 },
  CN: { status: "in_progress", lecturePct: 80, confidence: 3 },
  EM: { status: "weak", lecturePct: 0, confidence: 1 },
  DM: { status: "not_started", lecturePct: 0, confidence: 2 },
  PDS: { status: "weak", lecturePct: 30, confidence: 2 },
  ALGO: { status: "weak", lecturePct: 10, confidence: 1 },
  GA: { status: "not_started", lecturePct: 0, confidence: 2 },
};

export function defaultChapter(subject: SubjectCode): ChapterProgress {
  const d = DECLARED[subject];
  return {
    status: d?.status ?? "not_started",
    audited: false,
    lecturePct: d?.lecturePct ?? 0,
    confidence: d?.confidence ?? 2,
    notes: "",
    updatedAt: "",
    topicsDone: [],
  };
}

export function emptyStore(): GateStore {
  const chapters: Record<string, ChapterProgress> = {};
  for (const c of CHAPTERS) chapters[c.id] = defaultChapter(c.subject);
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS },
    chapters,
    attempts: [],
    bookmarks: [],
    revisions: {},
    plans: {},
    notes: [],
    mocks: [],
    pyqText: {},
    studyLog: {},
    customPyqs: [],
    customPractice: [],
  };
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

/** Validate + fill missing fields. Throws on data that is not a GATE hub store. */
export function normalise(input: unknown): GateStore {
  if (!isObj(input) || input.version !== 1) throw new Error("Not a GATE CSE Hub backup (missing version 1).");
  const base = emptyStore();
  const s = input as Partial<GateStore>;
  const chapters = { ...base.chapters };
  if (isObj(s.chapters)) {
    for (const [id, v] of Object.entries(s.chapters)) {
      if (!isObj(v)) continue;
      const prev = chapters[id] ?? defaultChapter("GA");
      chapters[id] = {
        ...prev,
        ...v,
        status: (["not_started", "in_progress", "completed", "weak"] as const).includes(v.status as never) ? (v.status as ChapterProgress["status"]) : prev.status,
        lecturePct: Math.max(0, Math.min(100, Number(v.lecturePct ?? prev.lecturePct) || 0)),
        confidence: Math.max(1, Math.min(5, Number(v.confidence ?? prev.confidence) || 1)),
        topicsDone: Array.isArray(v.topicsDone) ? (v.topicsDone as string[]).filter((t) => typeof t === "string") : [],
      };
    }
  }
  const attempts = Array.isArray(s.attempts) ? (s.attempts as Attempt[]).filter((a) => isObj(a) && typeof a.qid === "string" && typeof a.ts === "string") : [];
  // de-duplicate attempts by id
  const seen = new Set<string>();
  const uniqAttempts = attempts.filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)));
  return {
    ...base,
    createdAt: typeof s.createdAt === "string" ? s.createdAt : base.createdAt,
    settings: { ...base.settings, ...(isObj(s.settings) ? (s.settings as Settings) : {}) },
    chapters,
    attempts: uniqAttempts,
    bookmarks: Array.isArray(s.bookmarks) ? Array.from(new Set(s.bookmarks.filter((b) => typeof b === "string"))) : [],
    revisions: isObj(s.revisions) ? (s.revisions as GateStore["revisions"]) : {},
    plans: isObj(s.plans) ? (s.plans as GateStore["plans"]) : {},
    notes: Array.isArray(s.notes) ? s.notes : [],
    mocks: Array.isArray(s.mocks) ? s.mocks : [],
    pyqText: isObj(s.pyqText) ? (s.pyqText as Record<string, string>) : {},
    studyLog: isObj(s.studyLog) ? (s.studyLog as Record<string, number>) : {},
    customPyqs: Array.isArray(s.customPyqs) ? (s.customPyqs as Pyq[]) : [],
    customPractice: Array.isArray(s.customPractice) ? (s.customPractice as PracticeQuestion[]) : [],
  };
}

export interface LoadResult { store: GateStore; warning: string | null }

export function loadStore(): LoadResult {
  if (typeof window === "undefined") return { store: emptyStore(), warning: null };
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(STORE_KEY); } catch { return { store: emptyStore(), warning: "Browser storage is blocked — progress will not be saved in this window." }; }
  if (!raw) return { store: emptyStore(), warning: null };
  try {
    return { store: normalise(JSON.parse(raw)), warning: null };
  } catch {
    // Never silently discard progress: keep the unreadable copy for manual recovery.
    try { window.localStorage.setItem(CORRUPT_KEY, raw); } catch { /* noop */ }
    return { store: emptyStore(), warning: "Saved progress could not be read. A copy was kept (Settings → Recover) — nothing was deleted." };
  }
}

export function saveStore(store: GateStore): boolean {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(store)); return true; } catch { return false; }
}

// ---------------- export helpers ----------------

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const cols = Array.from(rows.reduce((set, r) => { Object.keys(r).forEach((k) => set.add(k)); return set; }, new Set<string>()));
  return [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n");
}

/** Parse simple CSV (quoted fields supported) into objects. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim() !== ""));
  if (!head) return [];
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

/** Convert imported CSV/JSON rows into validated Pyq records (rejects invalid rows). */
export function rowsToPyqs(rows: Record<string, unknown>[], validChapters: Set<string>): { ok: Pyq[]; rejected: number } {
  const ok: Pyq[] = [];
  let rejected = 0;
  for (const r of rows) {
    const year = Number(r.year), set = Number(r.set || 1), qno = Number(r.qno), marks = Number(r.marks);
    const type = String(r.type || "").toUpperCase();
    const chapter = String(r.chapter || "");
    if (!year || !qno || ![1, 2].includes(marks) || !["MCQ", "MSQ", "NAT"].includes(type) || !validChapters.has(chapter)) { rejected++; continue; }
    const answer = r.answer === undefined || r.answer === null || String(r.answer).trim() === "" ? null : String(r.answer).trim();
    const answerSource = (["official-key", "gateoverflow", "unknown"].includes(String(r.answerSource)) ? r.answerSource : answer ? "unknown" : "unknown") as Pyq["answerSource"];
    ok.push({
      id: `${year}-${set}-Q${qno}`, year, set, qno, section: qno <= 10 ? "GA" : "CS", marks: marks as 1 | 2, type: type as Pyq["type"],
      answer, answerSource, marksToAll: String(r.marksToAll).toLowerCase() === "true",
      subject: String(r.subject || "OUT") as Pyq["subject"], chapter, subtopic: String(r.subtopic || ""), hint: String(r.hint || ""),
      url: r.url ? String(r.url) : null, authenticity: answer && answerSource === "official-key" ? "A" : "B",
    });
  }
  return { ok, rejected };
}

export function download(filename: string, content: string, type = "application/json") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
