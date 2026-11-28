// Unified question lookup across official PYQs and practice items.
import type { GateStore, Pyq, RunnableQuestion } from "./types";
import { pyqToRunnable } from "./pyqs";
import { ALL_PRACTICE, practiceToRunnable } from "./practice";

export function allRunnable(pyqs: Pyq[], s?: GateStore): RunnableQuestion[] {
  return [
    ...pyqs.map(pyqToRunnable),
    ...ALL_PRACTICE.map(practiceToRunnable),
    ...(s?.customPractice ?? []).map(practiceToRunnable),
  ];
}

export function questionIndex(pyqs: Pyq[], s?: GateStore): Map<string, RunnableQuestion> {
  return new Map(allRunnable(pyqs, s).map((q) => [q.id, q]));
}
