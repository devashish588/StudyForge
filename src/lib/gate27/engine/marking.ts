// Official GATE marking rules (source: https://gate2027.iitm.ac.in/question_paper_pattern):
//  - MCQ wrong: −1/3 (1-mark), −2/3 (2-mark)
//  - MSQ: full marks only for the exact correct set; no negative, no partial
//  - NAT: within the official key range; no negative
//  - Unanswered: 0

import type { QType } from "../types";

export interface Evaluation {
  /** null when the question has no verified key (cannot be auto-checked). */
  correct: boolean | null;
  marks: number;
  answered: boolean;
}

/** Normalise an MSQ/MCQ response like "c; a" → "A;C". */
export function normaliseOptions(r: string): string {
  return Array.from(new Set(r.toUpperCase().split(/[;,\s]+/).filter((x) => /^[A-D]$/.test(x)))).sort().join(";");
}

/** Parse a NAT key: "5" → [5,5], "4.50:4.60" → [4.5,4.6], also accepts "4.5 to 4.6". */
export function parseNatKey(key: string): [number, number] | null {
  const parts = key.split(/\s*(?::|to)\s*/i).map((x) => Number(x.trim()));
  if (parts.some((x) => !Number.isFinite(x))) return null;
  if (parts.length === 1) return [parts[0], parts[0]];
  if (parts.length === 2) return [Math.min(parts[0], parts[1]), Math.max(parts[0], parts[1])];
  return null;
}

export function evaluate(
  q: { type: QType; marks: number; answer: string | null; marksToAll?: boolean },
  response: string,
): Evaluation {
  const resp = (response ?? "").trim();
  const answered = resp.length > 0;
  if (!answered) return { correct: q.answer ? false : null, marks: 0, answered: false };
  if (q.marksToAll) return { correct: true, marks: q.marks, answered: true };
  if (!q.answer) return { correct: null, marks: 0, answered: true };

  // Official keys sometimes accept alternatives, encoded "A;C;D|C;D" or "2|4".
  const alternatives = q.answer.split("|").map((a) => a.trim()).filter(Boolean);
  const ok = alternatives.some((alt) => matches(q.type, alt, resp));
  if (ok) return { correct: true, marks: q.marks, answered: true };
  const neg = q.type === "MCQ" ? (q.marks === 2 ? -2 / 3 : -1 / 3) : 0;
  return { correct: false, marks: neg, answered: true };
}

function matches(type: QType, key: string, resp: string): boolean {
  let ok = false;
  if (type === "NAT") {
    const range = parseNatKey(key);
    const v = Number(resp);
    ok = !!range && Number.isFinite(v) && v >= range[0] - 1e-9 && v <= range[1] + 1e-9;
  } else if (type === "MSQ") {
    ok = normaliseOptions(resp) === normaliseOptions(key);
  } else {
    // MCQ: some official keys list two acceptable letters ("A;B"); any one is accepted.
    const accepted = normaliseOptions(key).split(";");
    const r = normaliseOptions(resp);
    ok = r.length === 1 && accepted.includes(r);
  }
  return ok;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
