// Adaptive spaced revision. Default ladder: 1 → 3 → 7 → 14 days, then 30.
// Correct: move one step up the ladder (two steps after 3 consecutive passes).
// Wrong: drop to the first step (review tomorrow).
import type { RevisionCard } from "../types";
import { addDaysStr } from "./dates";

export const LADDER = [1, 3, 7, 14, 30];

export function newCard(kind: RevisionCard["kind"], refId: string, today: string): RevisionCard {
  return { key: `${kind === "chapter" ? "chapter" : "q"}:${refId}`, kind, refId, step: 0, intervalDays: LADDER[0], due: addDaysStr(today, LADDER[0]), lastReviewed: null, history: [] };
}

export function review(card: RevisionCard, ok: boolean, today: string): RevisionCard {
  const history = [...card.history, { date: today, ok }];
  let step: number;
  if (!ok) step = 0;
  else {
    const streak = (() => { let n = 0; for (let i = history.length - 1; i >= 0 && history[i].ok; i--) n++; return n; })();
    step = Math.min(LADDER.length - 1, card.step + (streak >= 3 ? 2 : 1));
  }
  // A failed review is due tomorrow regardless of the previous interval.
  const intervalDays = ok ? LADDER[step] : 1;
  return { ...card, step, intervalDays, due: addDaysStr(today, intervalDays), lastReviewed: today, history };
}

export const isDue = (c: RevisionCard, today: string) => c.due <= today;
export const isOverdue = (c: RevisionCard, today: string) => c.due < today;
