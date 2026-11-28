// Original practice questions (authenticity D — written for this app, NOT PYQs).
// Used for lesson checks, chapter tests and daily GA sets alongside real PYQs.

import type { PracticeQuestion, RunnableQuestion } from "./types";
import { LESSONS } from "./lessons";

const g = (p: Omit<PracticeQuestion, "authenticity" | "subject">): PracticeQuestion => ({ ...p, subject: "GA", authenticity: "D" });

export const GA_BANK: PracticeQuestion[] = [
  g({ id: "P-ga-1", chapter: "ga-quant", type: "MCQ", marks: 1, difficulty: "Easy", text: "A price rises by 20% and then falls by 20%. The net change is:", options: ["0%", "−4%", "+4%", "−2%"], answer: "B", explanation: "1.2 × 0.8 = 0.96 ⇒ 4% decrease.", formula: "Successive change = (1+a)(1+b) − 1" }),
  g({ id: "P-ga-2", chapter: "ga-quant", type: "MCQ", marks: 1, difficulty: "Easy", text: "A : B = 2 : 3 and B : C = 4 : 5. Then A : B : C is:", options: ["2 : 3 : 5", "8 : 12 : 15", "8 : 12 : 10", "4 : 6 : 5"], answer: "B", explanation: "Make B common: A:B = 8:12, B:C = 12:15 ⇒ 8:12:15.", formula: "Scale ratios to a common middle term" }),
  g({ id: "P-ga-3", chapter: "ga-quant", type: "NAT", marks: 1, difficulty: "Easy", text: "log₂ 64 + log₃ 81 = ?", answer: "10", explanation: "log₂ 64 = 6 and log₃ 81 = 4 ⇒ 10.", formula: "log_b(bᵏ) = k" }),
  g({ id: "P-ga-4", chapter: "ga-quant", type: "NAT", marks: 2, difficulty: "Medium", text: "Number of distinct arrangements of the letters of the word LEVEL?", answer: "30", explanation: "5 letters with L twice and E twice: 5! / (2! × 2!) = 120 / 4 = 30.", formula: "n! / (p! q! …) for repeated letters" }),
  g({ id: "P-ga-5", chapter: "ga-quant", type: "NAT", marks: 1, difficulty: "Easy", text: "A 120 m long train moving at 54 km/h passes a pole. Time taken in seconds?", answer: "8", explanation: "54 km/h = 15 m/s. 120 / 15 = 8 s.", formula: "km/h × 5/18 = m/s" }),
  g({ id: "P-ga-6", chapter: "ga-verbal", type: "MCQ", marks: 1, difficulty: "Easy", text: "Neither the manager nor the employees ______ present at the meeting.", options: ["was", "were", "is", "has been"], answer: "B", explanation: "With neither…nor, the verb agrees with the nearer subject, 'employees' (plural).", formula: "Proximity rule for neither/nor" }),
  g({ id: "P-ga-7", chapter: "ga-verbal", type: "MCQ", marks: 1, difficulty: "Easy", text: "The word closest in meaning to 'ephemeral' is:", options: ["lasting", "short-lived", "heavenly", "eternal"], answer: "B", explanation: "Ephemeral = lasting a very short time." }),
  g({ id: "P-ga-8", chapter: "ga-verbal", type: "MCQ", marks: 1, difficulty: "Easy", text: "She is very good ______ mathematics.", options: ["in", "at", "on", "with"], answer: "B", explanation: "'Good at' a subject or skill is the standard collocation." }),
  g({ id: "P-ga-9", chapter: "ga-analytical", type: "MCQ", marks: 1, difficulty: "Medium", text: "All roses are flowers. Some flowers fade quickly. Which is correct about 'Some roses fade quickly'?", options: ["Definitely true", "Definitely false", "Cannot be determined", "True only if all flowers fade quickly"], answer: "C", explanation: "The flowers that fade quickly may or may not include roses — the premises allow both.", formula: "Draw the Venn diagram; test both possibilities" }),
  g({ id: "P-ga-10", chapter: "ga-analytical", type: "NAT", marks: 1, difficulty: "Easy", text: "Next term: 2, 6, 12, 20, 30, ?", answer: "42", explanation: "Terms are n(n+1): 1·2, 2·3, 3·4, 4·5, 5·6, 6·7 = 42.", formula: "Look at differences: 4, 6, 8, 10, 12" }),
  g({ id: "P-ga-11", chapter: "ga-analytical", type: "NAT", marks: 1, difficulty: "Easy", text: "If CAT is coded as 24 (C=3, A=1, T=20), DOG is coded as?", answer: "26", explanation: "D=4, O=15, G=7 ⇒ 26.", formula: "Alphabet positions" }),
  g({ id: "P-ga-12", chapter: "ga-spatial", type: "NAT", marks: 1, difficulty: "Easy", text: "A square sheet is folded in half, then in half again (4 layers). One hole is punched through all layers. How many holes appear when unfolded?", answer: "4", explanation: "Each fold doubles the layers; one punch through 4 layers gives 4 holes.", formula: "Holes = 2^(number of folds)" }),
  g({ id: "P-ga-13", chapter: "ga-quant", type: "NAT", marks: 1, difficulty: "Easy", text: "Three fair coins are tossed. Probability of at least one head? (decimal)", answer: "0.87:0.88", explanation: "1 − P(no heads) = 1 − 1/8 = 0.875.", formula: "P(at least one) = 1 − P(none)" }),
  g({ id: "P-ga-14", chapter: "ga-quant", type: "NAT", marks: 1, difficulty: "Easy", text: "Simple interest on ₹5000 at 8% per annum for 3 years (in ₹)?", answer: "1200", explanation: "SI = P × R × T / 100 = 5000 × 8 × 3 / 100 = 1200.", formula: "SI = PRT/100" }),
  g({ id: "P-ga-15", chapter: "ga-quant", type: "NAT", marks: 2, difficulty: "Medium", text: "A finishes a job in 10 days and B in 15 days. Working together, how many days do they take?", answer: "6", explanation: "Rates 1/10 + 1/15 = 3/30 + 2/30 = 1/6 ⇒ 6 days.", formula: "Add rates, not times" }),
  g({ id: "P-ga-16", chapter: "ga-verbal", type: "MCQ", marks: 1, difficulty: "Easy", text: "The idiom 'to bite the bullet' means:", options: ["to eat hurriedly", "to face a difficult situation bravely", "to attack someone", "to avoid responsibility"], answer: "B", explanation: "It means to accept something unpleasant and deal with it." }),
  g({ id: "P-ga-17", chapter: "ga-analytical", type: "MCQ", marks: 1, difficulty: "Easy", text: "Pen : Write :: Knife : ?", options: ["Sharp", "Cut", "Steel", "Kitchen"], answer: "B", explanation: "Tool : its function." }),
  g({ id: "P-ga-18", chapter: "ga-quant", type: "NAT", marks: 1, difficulty: "Easy", text: "Median of 3, 9, 1, 7, 5?", answer: "5", explanation: "Sorted: 1, 3, 5, 7, 9 ⇒ middle value 5.", formula: "Sort first" }),
  g({ id: "P-ga-19", chapter: "ga-spatial", type: "MCQ", marks: 1, difficulty: "Medium", text: "The lowercase letter 'b' is rotated by 180° in its own plane. It looks like:", options: ["d", "p", "q", "b"], answer: "C", explanation: "180° rotation moves the stem from top-left to bottom-right and the bowl to the top-left ⇒ 'q'. (A mirror image would give 'd'.)", formula: "Rotation ≠ reflection" }),
  g({ id: "P-ga-20", chapter: "ga-quant", type: "NAT", marks: 2, difficulty: "Medium", text: "The average of 5 numbers is 20. If one number is removed the average becomes 18. What number was removed?", answer: "28", explanation: "Total 100; remaining 4 total 72 ⇒ removed 28.", formula: "Sum = average × count" }),
];

export const ALL_PRACTICE: PracticeQuestion[] = [
  ...Object.values(LESSONS).flatMap((l) => l.checks),
  ...GA_BANK,
];

export function practiceToRunnable(p: PracticeQuestion): RunnableQuestion {
  return {
    id: p.id, kind: "practice", subject: p.subject, chapter: p.chapter, subtopic: p.chapter,
    type: p.type, marks: p.marks, answer: p.answer, marksToAll: false,
    title: `Practice question (not a PYQ)`, text: p.text, options: p.options,
    explanation: p.explanation, whyOthersWrong: p.whyOthersWrong, formula: p.formula,
    difficulty: p.difficulty, authenticity: "D",
  };
}

/** Deterministic daily pick (same set all day, changes each day). */
export function seededPick<T>(items: T[], n: number, seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = Math.abs(h) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, n);
}
