"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { CalendarClock, CheckSquare, Square, AlertTriangle, ArrowRight } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Bar, Card, H1, LinkBtn, Loading, Section, Stat, StatusPill } from "@/components/gate-hub/ui";
import { DATES, daysUntil } from "@/lib/gate27/exam";
import { CHAPTERS, SUBJECTS, chapterById } from "@/lib/gate27/syllabus";
import { accuracyOf, bySubject, overallCompletion, uniquePyqsSolved } from "@/lib/gate27/engine/analytics";
import { examDateOf, generateDayPlan, phaseOn } from "@/lib/gate27/engine/planner";
import { savePlan, updateTask } from "@/lib/gate27/actions";
import { isDue, isOverdue } from "@/lib/gate27/engine/revision";
import { fmtDate } from "@/lib/gate27/engine/dates";
import { round2 } from "@/lib/gate27/engine/marking";

export default function GateHubOverview() {
  const { store, hydrated, today, pyqs, update } = useHub();

  // Today's plan is generated once and stored (refresh-safe) until the learner regenerates it.
  useEffect(() => {
    if (hydrated && !store.plans[today]) update((s) => (s.plans[today] ? s : savePlan(s, today, generateDayPlan(s, pyqs, today))));
  }, [hydrated, today, store.plans, pyqs, update]);

  const m = useMemo(() => {
    const completed = CHAPTERS.filter((c) => store.chapters[c.id]?.status === "completed").length;
    const acc = accuracyOf(store.attempts);
    const lastMock = [...store.mocks].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))[0];
    const weakSubjects = SUBJECTS.map((s) => {
      const a = accuracyOf(bySubject(store, s.code));
      const weakCh = CHAPTERS.filter((c) => c.subject === s.code && store.chapters[c.id]?.status === "weak").length;
      return { s, acc: a.accuracy, checked: a.checked, weakCh };
    }).filter((x) => (x.acc !== null && x.checked >= 3 && x.acc < 60) || x.weakCh > 0)
      .sort((a, b) => (a.acc ?? 50) - (b.acc ?? 50)).slice(0, 4);
    const cards = Object.values(store.revisions);
    const due = cards.filter((c) => isDue(c, today));
    const overdue = cards.filter((c) => isOverdue(c, today));
    const unaudited = CHAPTERS.filter((c) => !store.chapters[c.id]?.audited).length;
    return { completed, acc, lastMock, weakSubjects, due, overdue, unaudited, prep: overallCompletion(store), solved: uniquePyqsSolved(store) };
  }, [store, today]);

  if (!hydrated) return <Loading />;

  const exam = examDateOf(store);
  const phase = phaseOn(store, today);
  const plan = store.plans[today] ?? [];
  const planMin = plan.reduce((a, t) => a + t.minutes, 0);
  const doneMin = plan.filter((t) => t.done).reduce((a, t) => a + t.minutes, 0);

  return (
    <div className="space-y-10">
      <H1 sub={phase ? <>Phase {phase.id}: <b className="text-card-foreground">{phase.name}</b> — {phase.goal}</> : "Your GATE CSE 2027 preparation hub."}
        actions={<LinkBtn href="/gate-hub/roadmap" variant="primary">Today&apos;s plan</LinkBtn>}>
        GATE CSE 2027
      </H1>

      <section className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <Card className="space-y-3">
          <p className="type-label flex items-center gap-2"><CalendarClock className="h-4 w-4" /> Countdown</p>
          {exam.confirmed ? (
            <p className="text-4xl font-extrabold tabular-nums text-card-foreground">{daysUntil(exam.date)} <span className="text-base font-semibold text-gray-500">days to your CS paper ({fmtDate(exam.date, { day: "numeric", month: "short", year: "numeric" })}{store.settings.examSession ? `, ${store.settings.examSession}` : ""})</span></p>
          ) : (
            <>
              <p className="text-4xl font-extrabold tabular-nums text-card-foreground">{daysUntil(DATES.windowStart)} <span className="text-base font-semibold text-gray-500">days to the exam window (6–21 Feb 2027)</span></p>
              <p className="text-sm text-amber-300">CS paper date and session are not announced yet. Add them in <Link href="/gate-hub/settings" className="underline">Settings</Link> once your admit card is out; the plan then uses your real date.</p>
            </>
          )}
          <p className="text-xs text-gray-500">Source: official GATE 2027 site (dates “subject to change”). Results: 19 Mar 2027.</p>
        </Card>
        <Card className="space-y-3">
          <p className="type-label">Overall preparation</p>
          <p className="text-4xl font-extrabold tabular-nums text-card-foreground">{Math.round(m.prep * 100)}%</p>
          <Bar value={m.prep * 100} />
          <p className="text-xs text-gray-500">Syllabus coverage weighted by study hours. {m.unaudited > 0 && <span className="text-amber-300">{m.unaudited} chapters are unaudited (starting assumptions) — verify them in Subjects.</span>}</p>
        </Card>
      </section>

      <section className="grid grid-cols-2 gap-6 md:grid-cols-4">
        <Stat label="Chapters done" value={`${m.completed}/${CHAPTERS.length}`} hint={`${CHAPTERS.length - m.completed} remaining`} />
        <Stat label="PYQs solved" value={m.solved} hint={`of ${pyqs.length} indexed`} />
        <Stat label="Accuracy" value={m.acc.accuracy === null ? "—" : `${m.acc.accuracy}%`} hint={`${m.acc.checked} key-checked attempts`} tone={m.acc.accuracy === null ? undefined : m.acc.accuracy >= 70 ? "good" : m.acc.accuracy >= 50 ? "warn" : "bad"} />
        <Stat label="Last mock / target" value={m.lastMock ? `${round2(m.lastMock.score)}/${m.lastMock.maxScore}` : "—"} hint={`Target ${store.settings.targetMarks}/100`} />
      </section>

      <Section title="Today's study goals" action={<Link href="/gate-hub/roadmap" className="text-sm font-bold text-sky-300 hover:underline">Full planner →</Link>}>
        <Card className="space-y-1">
          <div className="mb-2 flex items-center justify-between text-xs text-gray-500"><span>{doneMin} of {planMin} min done</span><span>{plan.filter((t) => t.done).length}/{plan.length} tasks</span></div>
          <Bar value={planMin ? (doneMin / planMin) * 100 : 0} tone="good" className="mb-3" />
          <ul className="divide-y divide-border/60">
            {plan.map((t) => (
              <li key={t.id} className="flex items-start gap-3 py-3">
                <button aria-label={t.done ? "Mark not done" : "Mark done"} onClick={() => update((s) => updateTask(s, today, t.id, { done: !t.done }))} className="mt-0.5 text-gray-400 hover:text-emerald-400">
                  {t.done ? <CheckSquare className="h-5 w-5 text-emerald-400" /> : <Square className="h-5 w-5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={t.done ? "text-sm text-gray-500 line-through" : "text-sm font-semibold text-card-foreground"}>
                    <span className="mr-2 text-xs font-bold uppercase tracking-wide text-accent">{t.slot}</span>{chapterById(t.chapter)?.name}: {t.topic}
                  </p>
                  <p className="text-xs text-gray-500">{t.objective}{t.pyqTarget ? ` · ${t.pyqTarget} PYQs` : ""}</p>
                </div>
                <span className="shrink-0 font-mono text-xs text-gray-400">{t.minutes}m</span>
              </li>
            ))}
          </ul>
        </Card>
      </Section>

      <section className="grid gap-6 md:grid-cols-2">
        <Section title="Weak areas" action={<Link href="/gate-hub/analytics" className="text-sm font-bold text-sky-300 hover:underline">Analytics →</Link>}>
          {m.weakSubjects.length === 0 ? (
            <p className="text-sm text-gray-500">No weak subject detected from attempts yet. Accuracy below 60% (≥3 checked attempts) or chapters marked weak appear here.</p>
          ) : (
            <ul className="space-y-2">
              {m.weakSubjects.map(({ s, acc, weakCh }) => (
                <li key={s.code} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/gate-hub/subjects#${s.code}`} className="font-semibold text-card-foreground hover:underline">{s.name}</Link>
                  <span className="flex items-center gap-2 text-gray-400">{acc !== null && `${acc}%`}{weakCh > 0 && <StatusPill status="weak" />}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Upcoming revisions" action={<Link href="/gate-hub/revision" className="text-sm font-bold text-sky-300 hover:underline">Revision →</Link>}>
          <p className="text-sm text-gray-300"><b className="text-2xl font-extrabold text-card-foreground">{m.due.length}</b> due today{m.overdue.length > 0 && <span className="text-rose-300"> · {m.overdue.length} overdue</span>}</p>
          {m.due.length === 0 && <p className="text-sm text-gray-500">Nothing due. Wrong answers and studied chapters enter the 1-3-7-14 day cycle automatically.</p>}
        </Section>
      </section>

      {m.unaudited > 0 && (
        <Card className="flex flex-col gap-3 border-amber-500/30 bg-amber-500/5 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300" />
            <p className="text-sm text-gray-300"><b className="text-card-foreground">Diagnostic audit pending.</b> DBMS, OS and CN start as “~80% (unverified)”. Lecture coverage is not exam readiness — tick the topics you can explain and solve, and set each chapter&apos;s real status.</p>
          </div>
          <LinkBtn href="/gate-hub/subjects" variant="primary">Start audit <ArrowRight className="h-4 w-4" /></LinkBtn>
        </Card>
      )}
    </div>
  );
}
