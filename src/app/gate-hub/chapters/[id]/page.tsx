"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckSquare, Square, Lightbulb } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { QuestionCard } from "@/components/gate-hub/QuestionCard";
import { Btn, Card, Empty, H1, Loading, MasteryPill, Pill, Section, StatusPill, TierPill, inputCls } from "@/components/gate-hub/ui";
import { chapterById, subjectByCode, CHAPTERS } from "@/lib/gate27/syllabus";
import { LESSONS } from "@/lib/gate27/lessons";
import { pyqToRunnable, paperLabel } from "@/lib/gate27/pyqs";
import { practiceToRunnable } from "@/lib/gate27/practice";
import { accuracyOf, byChapter, chapterPriorities, masteryOf } from "@/lib/gate27/engine/analytics";
import { deleteNote, setChapter, toggleTopic, upsertNote } from "@/lib/gate27/actions";
import type { ChapterStatus, RunnableQuestion } from "@/lib/gate27/types";
import { cn } from "@/lib/cn";

const TABS = ["Learn", "Topics", "Formulas", "PYQs", "Chapter test", "Notes"] as const;
type Tab = (typeof TABS)[number];

export default function ChapterPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { store, hydrated, today, pyqs, update } = useHub();
  const [tab, setTab] = useState<Tab>("Learn");
  const ch = chapterById(id);
  const pr = useMemo(() => chapterPriorities(store, pyqs).find((p) => p.chapter.id === id), [store, pyqs, id]);
  if (!hydrated) return <Loading />;
  if (!ch) return <Empty>Unknown chapter. <Link href="/gate-hub/chapters" className="underline">All chapters</Link></Empty>;

  const prog = store.chapters[ch.id];
  const attempts = byChapter(store, ch.id);
  const acc = accuracyOf(attempts);
  const mastery = masteryOf(prog, attempts);
  const lesson = LESSONS[ch.id];
  const chPyqs = pyqs.filter((p) => p.chapter === ch.id);

  return (
    <div className="space-y-6">
      <H1 sub={<>{subjectByCode(ch.subject)?.name} · {ch.topics.length} official topics · ~{ch.estHours} h first pass{ch.note && <> · <span className="text-amber-300">2027 change: {ch.note}</span></>}</>}
        actions={<span className="flex flex-wrap items-center gap-1.5">{pr && <TierPill tier={pr.tier} />}<StatusPill status={prog.status} /><MasteryPill m={mastery} /></span>}>
        {ch.name}
      </H1>

      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
        <select aria-label="Chapter status" value={prog.status} onChange={(e) => update((s) => setChapter(s, ch.id, { status: e.target.value as ChapterStatus }, today))} className="min-h-[36px] rounded-lg border border-border bg-surface px-2 text-card-foreground">
          <option value="not_started">Not started</option><option value="in_progress">In progress</option><option value="weak">Weak</option><option value="completed">Completed</option>
        </select>
        <span>{chPyqs.length} indexed PYQs · {chPyqs.reduce((a, p) => a + p.marks, 0)} marks</span>
        <span>Accuracy {acc.accuracy === null ? "—" : `${acc.accuracy}% (${acc.checked} checked)`}</span>
        {ch.prereqs.length > 0 && <span>Prerequisites: {ch.prereqs.map((p) => <Link key={p} href={`/gate-hub/chapters/${p}`} className="mr-1 text-sky-300 hover:underline">{chapterById(p)?.name}</Link>)}</span>}
      </div>
      {pr && <p className="text-xs text-gray-500">Why {pr.tier}: {pr.reasons.join(" · ")}</p>}

      <div className="flex gap-1 overflow-x-auto border-b border-border" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("whitespace-nowrap border-b-2 px-3 py-2 text-sm font-bold", tab === t ? "border-accent text-accent" : "border-transparent text-gray-400 hover:text-card-foreground")}>{t}</button>
        ))}
      </div>

      {tab === "Learn" && <LearnFlow chapterId={ch.id} />}

      {tab === "Topics" && (
        <Card>
          <p className="type-label mb-2">Practice checklist — tick a topic only when you can explain it and solve a PYQ on it without notes</p>
          <ul className="space-y-1">
            {ch.topics.map((t) => {
              const on = prog.topicsDone.includes(t);
              return (
                <li key={t}>
                  <button onClick={() => update((s) => toggleTopic(s, ch.id, t, today))} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-border/30">
                    {on ? <CheckSquare className="h-5 w-5 text-emerald-400" /> : <Square className="h-5 w-5 text-gray-500" />}
                    <span className={on ? "text-gray-400 line-through" : "text-card-foreground"}>{t}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {tab === "Formulas" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card><p className="type-label mb-2">Key concepts & formulas</p><ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-300">{[...(lesson?.formula ?? []), ...ch.keyConcepts.filter((k) => !lesson?.formula.includes(k))].map((k) => <li key={k}>{k}</li>)}</ul></Card>
          <Card><p className="type-label mb-2">Common mistakes</p><ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-300">{[...ch.commonMistakes, ...(lesson?.mistakes ?? []).filter((m) => !ch.commonMistakes.includes(m))].map((k) => <li key={k}>{k}</li>)}</ul></Card>
        </div>
      )}

      {tab === "PYQs" && <PyqBatch qs={chPyqs.map(pyqToRunnable)} />}

      {tab === "Chapter test" && (
        <Card className="space-y-3">
          <p className="text-sm text-gray-300">A timed test from this chapter&apos;s official PYQs (with verified keys) plus practice questions. Answers stay hidden until you submit.</p>
          <Btn onClick={() => router.push(`/gate-hub/mocks?chapter=${ch.id}`)}>Start chapter test</Btn>
        </Card>
      )}

      {tab === "Notes" && <ChapterNotes chapterId={ch.id} />}

      <div className="flex justify-between text-sm">
        {(() => { const i = CHAPTERS.findIndex((c) => c.id === ch.id); const prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1]; return (<>
          {prev ? <Link href={`/gate-hub/chapters/${prev.id}`} className="text-sky-300 hover:underline">← {prev.name}</Link> : <span />}
          {next ? <Link href={`/gate-hub/chapters/${next.id}`} className="text-sky-300 hover:underline">{next.name} →</Link> : <span />}
        </>); })()}
      </div>
    </div>
  );
}

/** Shows questions in small batches (never 50 at once). */
function PyqBatch({ qs }: { qs: RunnableQuestion[] }) {
  const { store } = useHub();
  const [filter, setFilter] = useState<"all" | "unsolved" | "wrong">("unsolved");
  const [n, setN] = useState(5);
  const [active, setActive] = useState<string | null>(null);
  const last = new Map<string, boolean | null>();
  [...store.attempts].sort((a, b) => a.ts.localeCompare(b.ts)).forEach((a) => last.set(a.qid, a.correct));
  const list = qs.filter((q) => filter === "all" || (filter === "unsolved" ? !last.has(q.id) : last.get(q.id) === false));
  if (!qs.length) return <Empty>No questions from this chapter in the indexed official papers. It is still in the 2027 syllabus — study it from the formula sheet and your notes.</Empty>;
  return (
    <div className="space-y-3">
      <div className="flex gap-1 text-sm" role="group" aria-label="Filter">
        {(["unsolved", "wrong", "all"] as const).map((f) => <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={cn("rounded-lg border px-3 py-1.5 font-bold capitalize", filter === f ? "border-accent text-accent" : "border-border text-gray-400")}>{f}</button>)}
      </div>
      {active ? (
        <QuestionCard q={qs.find((x) => x.id === active)!} mode="topic" onNext={() => { const i = list.findIndex((x) => x.id === active); setActive(list[i + 1]?.id ?? null); }} nextLabel="Next in list" />
      ) : null}
      <ul className="divide-y divide-border/60 rounded-2xl border border-border">
        {list.slice(0, n).map((q) => (
          <li key={q.id} className="flex items-center justify-between gap-3 p-3 text-sm">
            <div className="min-w-0">
              <p className="font-semibold text-card-foreground">{q.year ? paperLabel({ year: q.year, set: q.set ?? 1 }) : "Practice"} · {q.id.includes("-GA") ? "GA " : ""}Q{q.qno} <span className="font-normal text-gray-500">· {q.marks}m {q.type}</span></p>
              <p className="truncate text-xs text-gray-500">{q.hint || q.subtopic}</p>
            </div>
            <span className="flex shrink-0 items-center gap-2">
              {last.has(q.id) && (last.get(q.id) ? <Pill className="border-emerald-500/40 text-emerald-300">✓</Pill> : last.get(q.id) === false ? <Pill className="border-rose-500/40 text-rose-300">✗</Pill> : <Pill className="border-border text-gray-400">·</Pill>)}
              <Btn variant="secondary" onClick={() => setActive(q.id)}>Solve</Btn>
            </span>
          </li>
        ))}
        {list.length === 0 && <li className="p-4 text-sm text-gray-500">Nothing in this filter.</li>}
      </ul>
      {list.length > n && <Btn variant="ghost" onClick={() => setN(n + 5)}>Show 5 more ({list.length - n} left)</Btn>}
    </div>
  );
}

function LearnFlow({ chapterId }: { chapterId: string }) {
  const { store, pyqs } = useHub();
  const ch = chapterById(chapterId)!;
  const lesson = LESSONS[chapterId];
  const [step, setStep] = useState(0);
  const [shownSteps, setShownSteps] = useState(0);
  const solvedIds = new Set(store.attempts.filter((a) => a.correct === true).map((a) => a.qid));
  const keyed = pyqs.filter((p) => p.chapter === chapterId && (p.answer || p.marksToAll));
  const easy = keyed.filter((p) => p.marks === 1 && !solvedIds.has(p.id))[0] ?? keyed.find((p) => p.marks === 1);
  const hard = keyed.filter((p) => p.marks === 2 && !solvedIds.has(p.id))[0] ?? keyed.find((p) => p.marks === 2);
  const attempts = byChapter(store, chapterId);
  const mastery = masteryOf(store.chapters[chapterId], attempts);

  if (!lesson) {
    return (
      <Card className="space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold text-amber-300"><Lightbulb className="h-4 w-4" /> A full beginner lesson has not been written for this chapter yet.</p>
        <p className="text-sm text-gray-400">Use the same sequence yourself: study the concept from your notes → read the Formulas tab → solve one easy PYQ → one 2-mark PYQ → review mistakes. Real PYQs below.</p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-300">{ch.keyConcepts.map((k) => <li key={k}>{k}</li>)}</ul>
        {easy && <QuestionCard q={pyqToRunnable(easy)} mode="lesson" />}
      </Card>
    );
  }

  const steps = [
    { t: "1 · The idea in plain words", body: <><p>{lesson.everyday}</p><p className="mt-3 rounded-xl bg-border/20 p-3"><b className="text-card-foreground">Simple example:</b> {lesson.simpleExample}</p></> },
    { t: "2 · What GATE tests here", body: <p>{lesson.gateTests} <span className="text-gray-500">(Indexed papers: {pyqs.filter((p) => p.chapter === chapterId).length} questions.)</span></p> },
    { t: "3 · The logic and the formulas", body: <><p>{lesson.logic}</p><ul className="mt-3 list-disc space-y-1 pl-5">{lesson.formula.map((f) => <li key={f} className="font-mono text-[13px]">{f}</li>)}</ul></> },
    { t: "4 · Worked example, step by step", body: <><p className="font-semibold text-card-foreground">{lesson.worked.problem}</p><ol className="mt-3 list-decimal space-y-1.5 pl-5">{lesson.worked.steps.slice(0, shownSteps).map((s) => <li key={s}>{s}</li>)}</ol>{shownSteps < lesson.worked.steps.length ? <Btn variant="secondary" className="mt-3" onClick={() => setShownSteps(shownSteps + 1)}>Show next step</Btn> : <p className="mt-3 rounded-xl bg-emerald-500/10 p-3 text-emerald-200"><b>Answer:</b> {lesson.worked.answer}</p>}<div className="mt-4"><p className="type-label mb-1">Common mistakes</p><ul className="list-disc space-y-1 pl-5">{lesson.mistakes.map((m) => <li key={m}>{m}</li>)}</ul></div></> },
    { t: "5 · Your turn: a real PYQ (easier)", body: easy ? <QuestionCard q={pyqToRunnable(easy)} mode="lesson" /> : <p>No keyed 1-mark PYQ indexed for this chapter.</p> },
    { t: "6 · A real exam-level PYQ", body: hard ? <QuestionCard q={pyqToRunnable(hard)} mode="lesson" /> : <p>No keyed 2-mark PYQ indexed for this chapter.</p> },
    { t: "7 · Check your understanding (practice, not PYQs)", body: <div className="space-y-4">{lesson.checks.map((c) => <QuestionCard key={c.id} q={practiceToRunnable(c)} mode="lesson" />)}</div> },
    { t: "8 · Mastery", body: <div className="space-y-2"><p>Current level: <MasteryPill m={mastery} /></p><p>Mastered requires: chapter marked completed, ≥ 5 key-checked attempts, ≥ 80% accuracy, at least 3 correct official PYQs, and your last 3 checked answers correct. Practice questions alone never grant mastery.</p><p className="text-gray-500">Next: solve the remaining PYQs in batches of 5 (PYQs tab) and take the chapter test.</p></div> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {steps.map((s, i) => <button key={s.t} onClick={() => setStep(i)} aria-current={step === i} className={cn("rounded-full border px-2.5 py-1 text-xs font-bold", step === i ? "border-accent bg-accent/15 text-accent" : i < step ? "border-emerald-500/40 text-emerald-300" : "border-border text-gray-500")}>{i + 1}</button>)}
      </div>
      <Section title={steps[step].t}>
        <div className="space-y-2 text-[15px] leading-relaxed text-gray-300">{steps[step].body}</div>
      </Section>
      <div className="flex gap-2">
        <Btn variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Btn>
        <Btn disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Continue</Btn>
      </div>
    </div>
  );
}

function ChapterNotes({ chapterId }: { chapterId: string }) {
  const { store, update } = useHub();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const notes = store.notes.filter((n) => n.chapter === chapterId);
  return (
    <div className="space-y-4">
      <Card className="space-y-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title" aria-label="Note title" className={inputCls} />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Formula, trick, or mistake to remember…" aria-label="Note body" rows={4} className={cn(inputCls, "py-2")} />
        <Btn disabled={!title.trim() || !body.trim()} onClick={() => { update((s) => upsertNote(s, { chapter: chapterId, title: title.trim(), body: body.trim() })); setTitle(""); setBody(""); }}>Save note</Btn>
      </Card>
      {notes.length === 0 ? <Empty>No notes for this chapter yet.</Empty> : notes.map((n) => (
        <Card key={n.id} className="space-y-1">
          <div className="flex items-start justify-between gap-2"><p className="font-bold text-card-foreground">{n.title}</p><button onClick={() => { if (window.confirm("Delete this note?")) update((s) => deleteNote(s, n.id)); }} className="text-xs text-gray-500 hover:text-rose-300">Delete</button></div>
          <p className="whitespace-pre-wrap text-sm text-gray-300">{n.body}</p>
        </Card>
      ))}
    </div>
  );
}
