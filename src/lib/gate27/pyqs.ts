// Historical PYQ metadata index.
// Data: src/lib/gate27/data/pyqs.json, built from the official question papers
// and official answer keys of the organising institutes (see exam.ts PAPERS).
// Question TEXT is intentionally not stored (copyright) — each item links to the
// official paper PDF. Subject/chapter classification was done for this app by
// reading the official papers; it is not an official classification.

import raw from "./data/pyqs.json";
import type { Pyq, RunnableQuestion } from "./types";
import { paperOf } from "./exam";
import { chapterById } from "./syllabus";

function validate(list: unknown[]): Pyq[] {
  const seen = new Set<string>();
  const out: Pyq[] = [];
  for (const r of list as Pyq[]) {
    if (!r || typeof r.id !== "string" || seen.has(r.id)) continue; // no duplicates
    if (![1, 2].includes(r.marks) || !["MCQ", "MSQ", "NAT"].includes(r.type)) continue;
    seen.add(r.id);
    out.push(r);
  }
  return out;
}

export const PYQS: Pyq[] = validate(raw as unknown[]);

export function mergeCustom(custom: Pyq[] = []): Pyq[] {
  const ids = new Set(PYQS.map((p) => p.id));
  return [...PYQS, ...validate(custom).filter((c) => !ids.has(c.id))];
}

export const PYQ_YEARS = Array.from(new Set(PYQS.map((p) => p.year))).sort((a, b) => b - a);

export function paperLabel(p: { year: number; set: number }): string {
  return paperOf(p.year, p.set)?.label ?? `GATE CSE ${p.year} Set ${p.set}`;
}

export function pyqToRunnable(p: Pyq): RunnableQuestion {
  const paper = paperOf(p.year, p.set);
  return {
    id: p.id, kind: "pyq", subject: p.subject, chapter: p.chapter, subtopic: p.subtopic,
    type: p.type, marks: p.marks, answer: p.answer, marksToAll: p.marksToAll,
    title: `${paperLabel(p)} · Q${p.qno}`, hint: p.hint, url: p.url, paperPdf: paper?.qp ?? null,
    year: p.year, set: p.set, qno: p.qno, authenticity: p.authenticity, answerSource: p.answerSource,
    formula: chapterById(p.chapter)?.keyConcepts.slice(0, 3).join(" · "),
  };
}

/** Historical marks per chapter, averaged per indexed paper. */
export function chapterHistory(pyqs: Pyq[] = PYQS) {
  const papers = new Set(pyqs.map((p) => `${p.year}-${p.set}`));
  const n = Math.max(1, papers.size);
  const by: Record<string, { questions: number; marks: number; years: Set<number>; lastYear: number }> = {};
  for (const p of pyqs) {
    const b = (by[p.chapter] ??= { questions: 0, marks: 0, years: new Set(), lastYear: 0 });
    b.questions++; b.marks += p.marks; b.years.add(p.year); b.lastYear = Math.max(b.lastYear, p.year);
  }
  return {
    papers: n,
    get: (chapter: string) => {
      const b = by[chapter];
      return b
        ? { questions: b.questions, marks: b.marks, avgMarksPerPaper: b.marks / n, yearsSeen: b.years.size, lastYear: b.lastYear }
        : { questions: 0, marks: 0, avgMarksPerPaper: 0, yearsSeen: 0, lastYear: 0 };
    },
  };
}

/** Subject × paper marks matrix (for weightage charts). */
export function subjectMarksByPaper(pyqs: Pyq[] = PYQS) {
  const papers = Array.from(new Set(pyqs.map((p) => `${p.year}-${p.set}`))).sort();
  const rows: Record<string, Record<string, number>> = {};
  for (const p of pyqs) {
    const k = `${p.year}-${p.set}`;
    (rows[p.subject] ??= {})[k] = ((rows[p.subject] ??= {})[k] ?? 0) + p.marks;
  }
  return { papers, rows };
}
