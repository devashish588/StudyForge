"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, RefreshCw, CheckSquare, Square, AlertTriangle } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Btn, Card, H1, Loading, Pill, Section, inputCls } from "@/components/gate-hub/ui";
import { chapterById, subjectByCode } from "@/lib/gate27/syllabus";
import { dayMinutes, examDateOf, generateDayPlan, phaseOn, phases, simulateRoadmap } from "@/lib/gate27/engine/planner";
import { savePlan, updateTask } from "@/lib/gate27/actions";
import { addDaysStr, fmtDate } from "@/lib/gate27/engine/dates";
import { cn } from "@/lib/cn";

export default function RoadmapPage() {
  const { store, hydrated, today, pyqs, update } = useHub();
  const [date, setDate] = useState<string | null>(null);
  const day = date ?? today;
  const sim = useMemo(() => simulateRoadmap(store, pyqs, today), [store, pyqs, today]);
  if (!hydrated) return <Loading />;

  const plan = store.plans[day];
  const exam = examDateOf(store);
  const ph = phaseOn(store, day);
  const deadlineOk = sim.firstPassDone !== null && sim.firstPassDone <= "2027-01-15";
  const regenerate = () => {
    if (plan?.some((t) => t.done) && !window.confirm("Regenerate this day? Completed ticks on this day will be cleared.")) return;
    update((s) => savePlan(s, day, generateDayPlan(s, pyqs, day)));
  };

  return (
    <div className="space-y-10">
      <H1 sub={<>Adaptive plan from today to {exam.confirmed ? `your CS paper on ${fmtDate(exam.date, { day: "numeric", month: "short" })}` : "the end of the exam window (21 Feb) — set your real CS date in Settings when announced"}. It re-plans from your live chapter status and accuracy.</>}>My Roadmap</H1>

      <Section title="Daily planner">
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Btn variant="secondary" onClick={() => setDate(addDaysStr(day, -1))} title="Previous day"><ChevronLeft className="h-4 w-4" /></Btn>
              <input type="date" value={day} onChange={(e) => e.target.value && setDate(e.target.value)} className={cn(inputCls, "w-auto")} aria-label="Plan date" />
              <Btn variant="secondary" onClick={() => setDate(addDaysStr(day, 1))} title="Next day"><ChevronRight className="h-4 w-4" /></Btn>
              {day !== today && <Btn variant="ghost" onClick={() => setDate(null)}>Today</Btn>}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span>{dayMinutes(store, day)} min available{ph ? ` · ${ph.name}` : ""}</span>
              <Btn variant="secondary" onClick={regenerate}><RefreshCw className="h-4 w-4" /> {plan ? "Regenerate" : "Generate"}</Btn>
            </div>
          </div>
          {!plan ? (
            <p className="text-sm text-gray-500">No plan stored for {fmtDate(day)}. Generate one — it uses your current chapter status, priorities and due revisions.</p>
          ) : (
            <ul className="space-y-3">
              {plan.map((t) => {
                const ch = chapterById(t.chapter);
                return (
                  <li key={t.id} className={cn("rounded-xl border p-3", t.done ? "border-emerald-500/30 bg-emerald-500/5" : "border-border")}>
                    <div className="flex items-start gap-3">
                      <button aria-label={t.done ? "Mark not done" : "Mark done"} onClick={() => update((s) => updateTask(s, day, t.id, { done: !t.done }))} className="mt-0.5 text-gray-400 hover:text-emerald-400">
                        {t.done ? <CheckSquare className="h-5 w-5 text-emerald-400" /> : <Square className="h-5 w-5" />}
                      </button>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Pill className="border-accent/40 text-accent">{t.slot}</Pill>
                          <span className="text-xs text-gray-500">{subjectByCode(t.subject)?.name}</span>
                          {t.revisionNeeded && <Pill className="border-amber-500/40 text-amber-300">revision</Pill>}
                        </div>
                        <p className="text-sm font-semibold text-card-foreground"><Link href={`/gate-hub/chapters/${t.chapter}`} className="hover:underline">{ch?.name}</Link> — {t.topic}</p>
                        <p className="text-sm text-gray-400"><span className="text-gray-500">Objective:</span> {t.objective}</p>
                        <p className="text-xs text-gray-500">Resource: {t.resource}{t.pyqTarget ? ` · PYQ target: ${t.pyqTarget}` : ""}</p>
                        <input aria-label="Task notes" value={t.notes} onChange={(e) => { const v = e.target.value; update((s) => updateTask(s, day, t.id, { notes: v })); }} placeholder="Notes…" className={cn(inputCls, "mt-1 min-h-[34px] text-xs")} />
                      </div>
                      <label className="flex shrink-0 flex-col items-end gap-1 text-xs text-gray-500">
                        <input type="number" min={5} max={240} step={5} value={t.minutes} aria-label="Minutes"
                          onChange={(e) => { const v = Math.max(5, Math.min(240, Number(e.target.value) || 5)); update((s) => updateTask(s, day, t.id, { minutes: v })); }}
                          className="w-16 rounded-lg border border-border bg-surface px-2 py-1 text-right font-mono text-card-foreground" />
                        min
                      </label>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="text-xs text-gray-500">Weekday template: 45 learn · 45 PYQs · 20 maths/GA · 30 revision. Weekend: 90 learn · 90 PYQs · 60 test · 30 error analysis · 30 GA — scaled to your hours (<Link href="/gate-hub/settings" className="underline">change hours</Link>).</p>
        </Card>
      </Section>

      <Section title="Phases">
        <ol className="grid gap-3 md:grid-cols-5">
          {phases(store).map((p) => {
            const active = today >= p.start && today <= p.end;
            return (
              <li key={p.id} className={cn("rounded-2xl border p-4", active ? "border-accent bg-accent/10" : "border-border bg-card")}>
                <p className="type-label">Phase {p.id}</p>
                <p className="mt-1 font-bold text-card-foreground">{p.name}</p>
                <p className="text-xs text-gray-500">{fmtDate(p.start)} – {fmtDate(p.end)}</p>
                <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-gray-400">{p.activities.map((a) => <li key={a}>{a}</li>)}</ul>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section title="Week-by-week chapter plan">
        <Card className={cn("flex gap-3", deadlineOk ? "border-emerald-500/30" : "border-amber-500/40 bg-amber-500/5")}>
          {!deadlineOk && <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300" />}
          <div className="space-y-1 text-sm">
            <p className="font-bold text-card-foreground">
              {sim.firstPassDone ? `First pass projected to finish ${fmtDate(sim.firstPassDone, { day: "numeric", month: "short", year: "numeric" })}` : "First pass does not finish before the exam at the current pace"}
              {" "}· {Math.round(sim.totalMinutes / 60)} h of chapter work left
            </p>
            {!deadlineOk && <p className="text-gray-400">This misses the 15 Jan first-pass target. Options: raise weekday/weekend hours in Settings, complete the audit (verified chapters need less time), or accept fast-pass on P2 chapters (marked “fast”) — learn them through PYQs and the formula sheet only.</p>}
            <p className="text-xs text-gray-500">Simulation: 65% of each day goes to chapter work until 15 Jan, then 30%. P2 chapters are planned as fast passes (half the full-study time). Estimates are for a learner with weak fundamentals.</p>
          </div>
        </Card>
        <ul className="space-y-2">
          {sim.weeks.map((w) => (
            <li key={w.start} className={cn("rounded-xl border border-border p-3", today >= w.start && today <= w.end && "border-accent")}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-bold text-card-foreground">{fmtDate(w.start)} – {fmtDate(w.end)} <span className="font-normal text-gray-500">· {w.phase}</span></p>
                <span className="font-mono text-xs text-gray-500">{Math.round(w.minutes / 60)} h available</span>
              </div>
              {w.chapters.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {w.chapters.map((c) => (
                    <Link key={c.id} href={`/gate-hub/chapters/${c.id}`} className={cn("rounded-full border px-2.5 py-0.5 text-xs", c.finishes ? "border-emerald-500/40 text-emerald-300" : "border-border text-gray-300")}>
                      {c.name}{c.fastPass ? " (fast)" : ""}{c.finishes ? " ✓" : " …"}
                    </Link>
                  ))}
                </div>
              ) : <p className="mt-1 text-xs text-gray-500">PYQ second pass, tests, revision and full-length papers.</p>}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
