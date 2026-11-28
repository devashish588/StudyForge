"use client";

import React from "react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Card, H1, Section } from "@/components/gate-hub/ui";
import { OFFICIAL, PATTERN } from "@/lib/gate27/exam";
import { CheckSquare, Square } from "lucide-react";

const BLOCKS: { t: string; items: string[] }[] = [
  { t: "Question selection (three passes)", items: [
    "Pass 1 (≈ 70 min): GA first (≈ 20 min for 15 marks), then every technical question you can solve confidently in under ~2 min/mark. Skip anything that stalls you for 60 seconds.",
    "Pass 2 (≈ 70 min): 2-mark questions you skipped but know the method for — long but certain NATs belong here.",
    "Pass 3 (≈ 30 min): remaining MSQs/NATs (no negative marks) before any risky MCQ. Last 10 min: review answered NATs for units and rounding.",
  ] },
  { t: "Time management", items: [
    `Official pace: ${PATTERN.durationMin} min for ${PATTERN.totalMarks} marks ≈ 1.8 min per mark (≈ 108 s for a 1-mark, 216 s for a 2-mark question).`,
    "Budget: GA 20–25 min · Engineering Maths ≈ 25 min · CS ≈ 120 min · review 10–15 min.",
    "If a question has consumed twice its budget, mark it for review and move on — sunk time is not a reason to continue.",
  ] },
  { t: "MCQ guessing — the arithmetic", items: [
    "A wrong 1-mark MCQ costs 1/3; a wrong 2-mark MCQ costs 2/3. A blind guess among 4 options has expected value 1/4 × 1 − 3/4 × 1/3 = 0: no gain on average, only variance.",
    "If you can eliminate ONE option, a guess among 3 has expected value 1/3 − 2/3 × 1/3 = +1/9 per mark: mildly positive. Eliminating two makes it clearly positive.",
    "Do not guess blind on MCQs. Guess only after eliminating at least one option with a real reason.",
  ] },
  { t: "MSQ elimination", items: [
    "MSQ has no negative marks but no partial marks: only the exact correct set scores.",
    "Evaluate each option as an independent true/false statement. Never assume “at least two must be correct”.",
    "Always answer an MSQ you have worked on — a wrong MSQ costs nothing.",
  ] },
  { t: "NAT numerical accuracy", items: [
    "Enter exactly the decimals the question asks for; round only at the very end (official instruction).",
    "Keep full precision in the virtual calculator; write intermediate values on the scribble pad.",
    "Check units (bits vs bytes, ms vs µs, KB = 1024 vs 1000) — most NAT errors are unit errors.",
    "No negative marks: always enter your best NAT answer.",
  ] },
  { t: "Lengthy questions & when to skip", items: [
    "Read the last line first — know what is asked before parsing a long stem.",
    "Skip and mark if: you cannot identify the method within 60 s, the question needs a long trace you have not practised, or it is a 1-mark question eating 3+ minutes.",
    "Come back only after all quick wins are done.",
  ] },
  { t: "Reviewing answered questions", items: [
    "Re-check NATs (cheap to verify, no risk) before changing any MCQ.",
    "Change an MCQ answer only when you find a concrete error in your working — not on a feeling.",
    "Use the palette: 'answered & marked' items are evaluated; 'marked' without an answer are not.",
  ] },
];

const CHECKLIST = [
  "Admit card printed (check CS paper date, session, and centre address)",
  "Original valid photo ID (as entered in the application)",
  "Visit/locate the centre a day before; plan to arrive well before reporting time",
  "Be seated 40 min before the start; login and instructions open 20 min before (brochure)",
  "No login is allowed later than 15 minutes after the start; you cannot leave before the end (brochure)",
  "Only the on-screen virtual scientific calculator is allowed — practise with it in the official mock",
  "Transparent water bottle / items as permitted by the brochure; no electronic devices",
  "Sleep 7+ hours; light revision only the day before (formula book + error notebook)",
  "In the hall: GA first, three-pass strategy, no blind MCQ guesses",
];

export default function StrategyPage() {
  const { store, update } = useHub();
  const done: string[] = (store.pyqText["__checklist"] ?? "").split("\n").filter(Boolean);
  const toggle = (item: string) => update((s) => {
    const cur = (s.pyqText["__checklist"] ?? "").split("\n").filter(Boolean);
    const next = cur.includes(item) ? cur.filter((x) => x !== item) : [...cur, item];
    return { ...s, pyqText: { ...s.pyqText, __checklist: next.join("\n") } };
  });
  return (
    <div className="space-y-8">
      <H1 sub="How to convert preparation into marks on the day. Marking rules are official; the strategy is coaching advice, not an official rule.">Exam Strategy</H1>
      <div className="grid gap-4 lg:grid-cols-2">
        {BLOCKS.map((b) => (
          <Card key={b.t} className="space-y-2">
            <p className="font-bold text-card-foreground">{b.t}</p>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-300">{b.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </Card>
        ))}
      </div>
      <Section title="Exam-day checklist">
        <Card>
          <ul className="space-y-1">
            {CHECKLIST.map((c) => (
              <li key={c}><button onClick={() => toggle(c)} className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-border/30">
                {done.includes(c) ? <CheckSquare className="h-5 w-5 shrink-0 text-emerald-400" /> : <Square className="h-5 w-5 shrink-0 text-gray-500" />}
                <span className={done.includes(c) ? "text-gray-500 line-through" : "text-gray-200"}>{c}</span>
              </button></li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-gray-500">Entry rules from the official information brochure: <a href={OFFICIAL.brochure} target="_blank" rel="noreferrer" className="underline">GATE 2027 IB</a>. Always follow your admit card if it differs.</p>
        </Card>
      </Section>
    </div>
  );
}
