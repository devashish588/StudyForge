"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Bar as RBar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Card, Empty, H1, Loading, Section, Stat } from "@/components/gate-hub/ui";
import { CHAPTERS, SUBJECTS } from "@/lib/gate27/syllabus";
import { accuracyOf, byChapter, bySubject, overallCompletion, reattemptAccuracy, targetModel, uniquePyqsSolved } from "@/lib/gate27/engine/analytics";
import { subjectMarksByPaper } from "@/lib/gate27/pyqs";
import { addDaysStr } from "@/lib/gate27/engine/dates";
import { round2 } from "@/lib/gate27/engine/marking";
import { cn } from "@/lib/cn";

const tip = { contentStyle: { background: "var(--surface-elevated)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text-primary)", fontSize: 12 } };

export default function AnalyticsPage() {
  const { store, hydrated, pyqs, today } = useHub();
  const d = useMemo(() => {
    const acc = accuracyOf(store.attempts);
    const re = reattemptAccuracy(store.attempts);
    const subj = SUBJECTS.map((s) => ({ name: s.short, code: s.code, ...accuracyOf(bySubject(store, s.code)) }));
    const chap = CHAPTERS.map((c) => ({ c, ...accuracyOf(byChapter(store, c.id)) })).filter((x) => x.attempted > 0).sort((a, b) => (a.accuracy ?? 101) - (b.accuracy ?? 101));
    const mocks = [...store.mocks].sort((a, b) => a.finishedAt.localeCompare(b.finishedAt)).map((m, i) => ({ n: i + 1, name: m.title, pct: Math.round((m.score / Math.max(1, m.maxScore)) * 1000) / 10, score: round2(m.score), max: m.maxScore }));
    const full = store.mocks.filter((m) => m.maxScore === 100);
    const weights = subjectMarksByPaper(pyqs);
    const days14 = Array.from({ length: 14 }, (_, i) => addDaysStr(today, i - 13));
    const consistency = days14.map((day) => ({ day: day.slice(5), min: store.studyLog[day] ?? 0 }));
    const mistakes: Record<string, number> = {};
    store.attempts.filter((a) => a.correct === false && a.mistakeType).forEach((a) => { mistakes[a.mistakeType!] = (mistakes[a.mistakeType!] ?? 0) + 1; });
    const timeBy = [1, 2].map((m) => { const xs = store.attempts.filter((a) => a.maxMarks === m && a.timeSec > 0); return { marks: m, avg: xs.length ? Math.round(xs.reduce((s, a) => s + a.timeSec, 0) / xs.length) : 0, n: xs.length }; });
    const types = ["MCQ", "MSQ", "NAT"].map((t) => ({ t, n: pyqs.filter((p) => p.type === t).length }));
    const cards = Object.values(store.revisions);
    const reviewsDone = cards.reduce((a, c) => a + c.history.length, 0);
    return { acc, re, subj, chap, mocks, full, weights, consistency, mistakes, timeBy, types, reviewsDone, overdue: cards.filter((c) => c.due < today).length, model: targetModel(store, pyqs) };
  }, [store, pyqs, today]);

  if (!hydrated) return <Loading />;
  const studyDays = d.consistency.filter((x) => x.min > 0).length;
  const recs = [...d.model.rows].filter((r) => r.gainPerHour > 0).sort((a, b) => b.gainPerHour - a.gainPerHour).slice(0, 3);
  const papers = d.weights.papers;

  return (
    <div className="space-y-10">
      <H1 sub="Everything here is computed from your own attempts and from the indexed official papers. Historical weightage describes the past; it does not predict GATE 2027.">Analytics</H1>

      <section className="grid grid-cols-2 gap-6 md:grid-cols-4">
        <Stat label="Syllabus coverage" value={`${Math.round(overallCompletion(store) * 100)}%`} />
        <Stat label="PYQs attempted" value={uniquePyqsSolved(store)} hint={`${d.acc.correct} correct of ${d.acc.checked} checked`} />
        <Stat label="Overall accuracy" value={d.acc.accuracy === null ? "—" : `${d.acc.accuracy}%`} hint={`re-attempt accuracy ${d.re.accuracy === null ? "—" : d.re.accuracy + "%"}`} />
        <Stat label="Study consistency" value={`${studyDays}/14 days`} hint={`${d.reviewsDone} revisions done · ${d.overdue} overdue`} />
      </section>

      <Section title="Target score model">
        <Card className="space-y-3 overflow-x-auto">
          <p className="text-sm text-gray-400">Planning target <b className="text-card-foreground">{d.model.target}/100</b> (aspirational; <Link href="/gate-hub/settings" className="underline">edit</Link>). Per-subject targets follow each subject&apos;s average marks in the indexed papers. “Projected” = average marks × your accuracy — a rough guide, not a prediction, and no percentile is claimed.</p>
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-gray-500"><tr><th className="py-2">Subject</th><th className="text-right">Avg marks/paper</th><th className="text-right">Target</th><th className="text-right">Your accuracy</th><th className="text-right">Projected</th><th className="text-right">Marks/hour to gain</th></tr></thead>
            <tbody>
              {d.model.rows.map((r) => (
                <tr key={r.code} className="border-t border-border/50"><td className="py-2 text-gray-300">{r.name}</td><td className="text-right font-mono">{r.histMarks}</td><td className="text-right font-mono">{r.target}</td><td className="text-right font-mono">{r.accuracy === null ? "—" : `${r.accuracy}%`}</td><td className="text-right font-mono">{r.projected ?? "—"}</td><td className="text-right font-mono">{r.gainPerHour}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-gray-300">{d.model.projectedTotal === null ? "Projected total appears once every subject has checked attempts." : <>Projected total: <b>{d.model.projectedTotal}</b> / 100.</>}</p>
          {recs.length > 0 && <p className="text-sm text-emerald-300">Most efficient score gains right now: {recs.map((r) => r.name).join(", ")} — largest (marks × accuracy gap) per remaining study hour.</p>}
        </Card>
      </Section>

      <Section title="Historical subject marks per paper (indexed official papers)">
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-xs">
            <thead><tr className="text-gray-500"><th className="py-1 text-left">Subject</th>{papers.map((p) => <th key={p} className="px-1 text-right font-mono">{p.replace("-1", "").replace("-2", " S2")}</th>)}<th className="px-1 text-right">Avg</th></tr></thead>
            <tbody>
              {[...SUBJECTS.map((s) => s.code), "OUT"].filter((code) => d.weights.rows[code]).map((code) => {
                const row = d.weights.rows[code] ?? {};
                const vals = papers.map((p) => row[p] ?? 0);
                const avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, papers.length);
                return (
                  <tr key={code} className="border-t border-border/40">
                    <td className="py-1 text-gray-300">{SUBJECTS.find((s) => s.code === code)?.short ?? "Out of syllabus / unclassified"}</td>
                    {vals.map((v, i) => <td key={papers[i]} className={cn("px-1 text-right font-mono", v >= 10 ? "text-card-foreground" : v >= 6 ? "text-gray-300" : "text-gray-500")} style={{ background: `rgba(99,102,241,${Math.min(0.45, v / 30)})` }}>{v}</td>)}
                    <td className="px-1 text-right font-mono font-bold">{avg.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-gray-500">Question → subject/chapter classification was done for this app from the official papers (not an official classification). Question types across the index: {d.types.map((t) => `${t.t} ${t.n}`).join(" · ")}.</p>
        </Card>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Subject accuracy">
          {d.subj.some((s) => s.checked) ? (
            <Card className="h-64"><ResponsiveContainer><BarChart data={d.subj.filter((s) => s.checked)}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--text-muted)" }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--text-muted)" }} /><Tooltip {...tip} /><RBar dataKey="accuracy" fill="#6366f1" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></Card>
          ) : <Empty>Solve some PYQs to see subject accuracy.</Empty>}
        </Section>
        <Section title="Mock score trend">
          {d.mocks.length ? (
            <Card className="h-64"><ResponsiveContainer><LineChart data={d.mocks}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="n" tick={{ fontSize: 11, fill: "var(--text-muted)" }} /><YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: "var(--text-muted)" }} /><Tooltip {...tip} /><Line type="monotone" dataKey="pct" stroke="#10b981" strokeWidth={2} dot /></LineChart></ResponsiveContainer></Card>
          ) : <Empty>No tests yet.</Empty>}
          {d.full.length > 0 && <p className="text-xs text-gray-500">100-mark tests: average {round2(d.full.reduce((a, m) => a + m.score, 0) / d.full.length)} · best {round2(Math.max(...d.full.map((m) => m.score)))}</p>}
        </Section>
      </div>

      <Section title="Daily study minutes (last 14 days)">
        <Card className="h-48"><ResponsiveContainer><BarChart data={d.consistency}><XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--text-muted)" }} /><YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} /><Tooltip {...tip} /><RBar dataKey="min" fill="#10b981" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></Card>
        <p className="text-xs text-gray-500">Counted from completed plan tasks and time spent answering questions.</p>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Chapter performance (weakest first)">
          {d.chap.length ? (
            <Card className="space-y-1.5">{d.chap.slice(0, 15).map((x) => (
              <div key={x.c.id} className="flex items-center justify-between gap-2 text-sm"><Link href={`/gate-hub/chapters/${x.c.id}`} className="truncate text-gray-300 hover:underline">{x.c.name}</Link><span className={cn("font-mono", (x.accuracy ?? 0) < 50 ? "text-rose-400" : (x.accuracy ?? 0) < 70 ? "text-amber-400" : "text-emerald-400")}>{x.accuracy === null ? "unchecked" : `${x.accuracy}%`} <span className="text-gray-500">({x.checked})</span></span></div>
            ))}</Card>
          ) : <Empty>No chapter attempts yet.</Empty>}
        </Section>
        <Section title="Time management & mistakes">
          <Card className="space-y-3 text-sm">
            {d.timeBy.map((t) => <p key={t.marks} className="text-gray-300">{t.marks}-mark questions: <b>{t.avg ? `${t.avg}s` : "—"}</b> average over {t.n} attempts <span className="text-gray-500">(exam pace ≈ {t.marks * 108}s)</span></p>)}
            <div>
              <p className="type-label mb-1">Mistake types</p>
              {Object.keys(d.mistakes).length ? Object.entries(d.mistakes).sort((a, b) => b[1] - a[1]).map(([k, v]) => <p key={k} className="text-gray-300">{k}: <b>{v}</b></p>) : <p className="text-gray-500">Tag wrong answers with a reason to see patterns here.</p>}
            </div>
          </Card>
        </Section>
      </div>
    </div>
  );
}
