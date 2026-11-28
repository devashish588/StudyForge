"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Clock, Flag, ChevronLeft, ChevronRight, FileText, ExternalLink } from "lucide-react";
import type { MockResult, RunnableQuestion } from "@/lib/gate27/types";
import { useHub } from "./HubProvider";
import { AnswerInput, QuestionMeta } from "./QuestionCard";
import { Btn, Card, Pill, Stat } from "./ui";
import { applyMock, scoreMock } from "@/lib/gate27/actions";
import { evaluate, round2 } from "@/lib/gate27/engine/marking";
import { chapterById, subjectByCode } from "@/lib/gate27/syllabus";
import { cn } from "@/lib/cn";

const ACTIVE_KEY = "sf-gate-hub-active-test";

export interface TestSpec { kind: MockResult["kind"]; title: string; questions: RunnableQuestion[]; durationSec: number }

interface Active { spec: { kind: MockResult["kind"]; title: string; ids: string[]; durationSec: number }; startedAt: string; endsAt: number; responses: Record<string, string>; marked: string[]; visited: string[]; timeSpent: Record<string, number>; current: number }

export function loadActiveTest(): Active | null {
  try { const r = localStorage.getItem(ACTIVE_KEY); return r ? (JSON.parse(r) as Active) : null; } catch { return null; }
}
export function clearActiveTest() { try { localStorage.removeItem(ACTIVE_KEY); } catch { /* noop */ } }

const fmt = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
  return `${h ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
};

export function ExamRunner({ spec, resume, onExit }: { spec: TestSpec; resume?: Active | null; onExit: () => void }) {
  const { update, today } = useHub();
  const qs = spec.questions;
  const [state, setState] = useState<Active>(() => resume ?? {
    spec: { kind: spec.kind, title: spec.title, ids: qs.map((q) => q.id), durationSec: spec.durationSec },
    startedAt: new Date().toISOString(), endsAt: Date.now() + spec.durationSec * 1000,
    responses: {}, marked: [], visited: qs[0] ? [qs[0].id] : [], timeSpent: {}, current: 0,
  });
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState<MockResult | null>(null);
  const lastTick = useRef(Date.now());
  const submitted = useRef(false);

  const q = qs[state.current];
  const remaining = Math.max(0, Math.round((state.endsAt - now) / 1000));

  // Persist the in-progress test so a refresh never loses a 3-hour paper.
  useEffect(() => { if (!result) try { localStorage.setItem(ACTIVE_KEY, JSON.stringify(state)); } catch { /* noop */ } }, [state, result]);

  const doSubmit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    const used = Math.min(spec.durationSec, Math.round((Date.now() - new Date(state.startedAt).getTime()) / 1000));
    const { result: res, attempts } = scoreMock({ kind: spec.kind, title: spec.title, startedAt: state.startedAt, durationSec: spec.durationSec, usedSec: used }, qs, state.responses, state.timeSpent, today);
    update((s) => applyMock(s, res, attempts));
    clearActiveTest();
    setResult(res);
  }, [qs, spec, state, today, update]);

  useEffect(() => {
    if (result) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      const dt = (n - lastTick.current) / 1000;
      lastTick.current = n;
      setState((s) => { const id = s.spec.ids[s.current]; return { ...s, timeSpent: { ...s.timeSpent, [id]: (s.timeSpent[id] ?? 0) + dt } }; });
    }, 1000);
    return () => clearInterval(t);
  }, [result]);

  useEffect(() => { if (!result && remaining <= 0) doSubmit(); }, [remaining, result, doSubmit]);

  const go = (i: number) => setState((s) => ({ ...s, current: i, visited: s.visited.includes(qs[i].id) ? s.visited : [...s.visited, qs[i].id] }));
  const setResp = (v: string) => setState((s) => ({ ...s, responses: { ...s.responses, [q.id]: v } }));
  const toggleMark = () => setState((s) => ({ ...s, marked: s.marked.includes(q.id) ? s.marked.filter((x) => x !== q.id) : [...s.marked, q.id] }));

  const statusOf = (id: string) => {
    const answered = !!(state.responses[id] ?? "").trim();
    const marked = state.marked.includes(id);
    if (answered && marked) return "answered-marked";
    if (marked) return "marked";
    if (answered) return "answered";
    if (state.visited.includes(id)) return "not-answered";
    return "not-visited";
  };
  const counts = useMemo(() => {
    const c = { answered: 0, "not-answered": 0, "not-visited": 0, marked: 0, "answered-marked": 0 } as Record<string, number>;
    qs.forEach((x) => c[statusOf(x.id)]++);
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, qs]);

  const sections = useMemo(() => {
    const groups: Record<string, RunnableQuestion[]> = {};
    qs.forEach((x) => { const k = x.subject === "GA" ? "General Aptitude" : spec.kind === "paper" || spec.kind === "full" ? "Technical + Maths" : subjectByCode(x.subject)?.short ?? x.subject; (groups[k] ??= []).push(x); });
    return groups;
  }, [qs, spec.kind]);

  if (result) return <TestResult result={result} questions={qs} onExit={onExit} />;
  if (!q) return <Card>No questions available for this test.</Card>;

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card/95 px-4 py-3 backdrop-blur">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-card-foreground">{spec.title}</p>
          <p className="text-xs text-gray-500">Q {state.current + 1} of {qs.length} · answers hidden until you submit</p>
        </div>
        <div className={cn("flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-lg font-bold", remaining < 300 ? "bg-rose-500/15 text-rose-300" : "bg-border/40 text-card-foreground")} aria-live="polite" aria-label={`Time remaining ${fmt(remaining)}`}>
          <Clock className="h-4 w-4" /> {fmt(remaining)}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <article className="space-y-4 rounded-2xl border border-border bg-card p-4 md:p-6">
          <div className="space-y-2">
            <h3 className="font-bold text-card-foreground">{q.title}</h3>
            <QuestionMeta q={q} />
          </div>
          {q.text ? <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-card-foreground">{q.text}</p> : (
            <div className="rounded-xl border border-border bg-surface p-3 text-sm text-gray-400">
              Read {q.id.includes("-GA") ? `GA question ${q.qno}` : `question ${q.qno}`} in the official paper.{" "}
              {q.paperPdf && <a href={q.paperPdf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-sky-300 hover:underline"><FileText className="h-3.5 w-3.5" /> Open paper <ExternalLink className="h-3 w-3" /></a>}
            </div>
          )}
          <AnswerInput q={q} value={state.responses[q.id] ?? ""} onChange={setResp} />
          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Btn variant="secondary" onClick={() => go(Math.max(0, state.current - 1))} disabled={state.current === 0}><ChevronLeft className="h-4 w-4" /> Previous</Btn>
            <Btn variant="secondary" onClick={toggleMark}><Flag className="h-4 w-4" /> {state.marked.includes(q.id) ? "Unmark" : "Mark for review"}</Btn>
            <Btn variant="ghost" onClick={() => setResp("")}>Clear response</Btn>
            <Btn onClick={() => go(Math.min(qs.length - 1, state.current + 1))} disabled={state.current === qs.length - 1}>Save &amp; next <ChevronRight className="h-4 w-4" /></Btn>
          </div>
        </article>

        <aside className="space-y-3 rounded-2xl border border-border bg-card p-4" aria-label="Question palette">
          <div className="grid grid-cols-2 gap-1.5 text-[11px] text-gray-400">
            <span><b className="text-emerald-400">{counts.answered}</b> answered</span>
            <span><b className="text-rose-400">{counts["not-answered"]}</b> not answered</span>
            <span><b className="text-gray-300">{counts["not-visited"]}</b> not visited</span>
            <span><b className="text-violet-300">{counts.marked + counts["answered-marked"]}</b> marked</span>
          </div>
          {Object.entries(sections).map(([name, list]) => (
            <div key={name}>
              <p className="type-label mb-1.5">{name} · {list.filter((x) => (state.responses[x.id] ?? "").trim()).length}/{list.length}</p>
              <div className="grid grid-cols-6 gap-1.5">
                {list.map((x) => {
                  const i = qs.indexOf(x);
                  const st = statusOf(x.id);
                  return (
                    <button key={x.id} onClick={() => go(i)} aria-label={`Question ${i + 1}, ${st.replace("-", " ")}`} aria-current={i === state.current}
                      className={cn("h-9 rounded-lg text-xs font-bold",
                        st === "answered" && "bg-emerald-600 text-white",
                        st === "not-answered" && "bg-rose-600/80 text-white",
                        st === "not-visited" && "border border-border text-gray-400",
                        st === "marked" && "bg-violet-600 text-white",
                        st === "answered-marked" && "bg-violet-600 text-white ring-2 ring-emerald-400",
                        i === state.current && "outline outline-2 outline-offset-1 outline-accent")}>{i + 1}</button>
                  );
                })}
              </div>
            </div>
          ))}
          <Btn className="w-full" variant="danger" onClick={() => setConfirm(true)}>Submit test</Btn>
          <button onClick={() => { if (confirm || window.confirm("Leave this test? Your answers so far stay saved and you can resume it.")) onExit(); }} className="w-full text-center text-xs text-gray-500 hover:text-gray-300">Pause &amp; leave (resume later)</button>
        </aside>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Confirm submission">
          <Card className="w-full max-w-md space-y-3">
            <p className="text-lg font-bold text-card-foreground">Submit the test?</p>
            <ul className="space-y-1 text-sm text-gray-300">
              <li>Answered: {counts.answered + counts["answered-marked"]}</li>
              <li>Marked for review (answered ones are evaluated): {counts.marked + counts["answered-marked"]}</li>
              <li>Not answered / not visited: {counts["not-answered"] + counts["not-visited"] + counts.marked}</li>
              <li>Time left: {fmt(remaining)}</li>
            </ul>
            <div className="flex justify-end gap-2"><Btn variant="secondary" onClick={() => setConfirm(false)}>Keep working</Btn><Btn variant="danger" onClick={() => { setConfirm(false); doSubmit(); }}>Submit</Btn></div>
          </Card>
        </div>
      )}
    </div>
  );
}

export function TestResult({ result, questions, onExit }: { result: MockResult; questions: RunnableQuestion[]; onExit: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const rows = questions.map((q) => {
    const r = (result.responses[q.id] ?? "").trim();
    const ev = evaluate(q, r);
    return { q, r, ev, t: Math.round(result.timeSpent[q.id] ?? 0) };
  });
  const checked = result.correct + result.incorrect;
  const easyMissed = rows.filter((x) => x.q.marks === 1 && x.ev.correct === false);
  const wrongGuesses = rows.filter((x) => x.r && x.q.type === "MCQ" && x.ev.correct === false);
  const byChapter: Record<string, { score: number; max: number }> = {};
  rows.forEach((x) => { const b = (byChapter[x.q.chapter] ??= { score: 0, max: 0 }); b.max += x.q.marks; b.score += x.ev.marks; });
  const revise = Object.entries(byChapter).filter(([, b]) => b.score < b.max * 0.5).map(([c]) => c);
  const avgTime = rows.length ? Math.round(rows.reduce((a, x) => a + x.t, 0) / rows.length) : 0;

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <p className="type-label">{result.title}</p>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Score" value={`${round2(result.score)} / ${result.maxScore}`} tone={result.score >= result.maxScore * 0.6 ? "good" : result.score >= result.maxScore * 0.4 ? "warn" : "bad"} />
          <Stat label="Accuracy" value={checked ? `${Math.round((result.correct / checked) * 100)}%` : "—"} hint={`${result.correct} correct · ${result.incorrect} wrong`} />
          <Stat label="Negative marks" value={`−${round2(result.negative)}`} hint={`${wrongGuesses.length} wrong MCQs`} tone={result.negative > 0 ? "bad" : undefined} />
          <Stat label="Unattempted" value={result.unattempted} hint={`${fmt(result.usedSec)} used · ${avgTime}s/question avg`} />
        </div>
        {result.unchecked > 0 && <p className="text-xs text-amber-300">{result.unchecked} answered question(s) have no verified key and were not scored.</p>}
        <p className="text-xs text-gray-500">Marking follows the official rules: MCQ −1/3 or −2/3, no negative for MSQ/NAT, no partial marks. No percentile is shown — there is no validated model for it.</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="type-label mb-2">Subject-wise</p>
          <ul className="space-y-1.5 text-sm">
            {Object.entries(result.bySubject).map(([s, b]) => (
              <li key={s} className="flex justify-between gap-2"><span className="text-gray-300">{subjectByCode(s)?.short ?? s}</span><span className="font-mono text-gray-400">{round2(b.score)} / {b.max} · {b.correct}/{b.attempted} correct</span></li>
            ))}
          </ul>
        </Card>
        <Card>
          <p className="type-label mb-2">Needs attention</p>
          <ul className="space-y-1.5 text-sm text-gray-300">
            <li>Easy (1-mark) questions missed: <b>{easyMissed.length}</b></li>
            <li>Incorrect MCQ guesses (cost marks): <b>{wrongGuesses.length}</b></li>
            <li>Chapters to revise: {revise.length ? revise.map((c) => <Link key={c} href={`/gate-hub/chapters/${c}`} className="mr-2 text-sky-300 hover:underline">{chapterById(c)?.name ?? c}</Link>) : "none below 50%"}</li>
          </ul>
        </Card>
      </div>

      <Card>
        <p className="type-label mb-2">Chapter-wise score</p>
        <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
          {Object.entries(byChapter).map(([c, b]) => (
            <li key={c} className="flex justify-between gap-2"><span className="truncate text-gray-300">{chapterById(c)?.name ?? c}</span><span className="font-mono text-gray-400">{round2(b.score)} / {b.max}</span></li>
          ))}
        </ul>
      </Card>

      <Card>
        <p className="type-label mb-2">Question review (time spent per question)</p>
        <ul className="divide-y divide-border/60">
          {rows.map((x, i) => (
            <li key={x.q.id} className="py-2">
              <button onClick={() => setOpen(open === x.q.id ? null : x.q.id)} className="flex w-full items-center justify-between gap-2 text-left text-sm">
                <span className="truncate text-gray-300">{i + 1}. {x.q.title}</span>
                <span className="flex shrink-0 items-center gap-2 font-mono text-xs">
                  <span className="text-gray-500">{x.t}s</span>
                  {!x.r ? <Pill className="border-border text-gray-500">skipped</Pill> : x.ev.correct === null ? <Pill className="border-amber-500/40 text-amber-300">unchecked</Pill> : x.ev.correct ? <Pill className="border-emerald-500/40 text-emerald-300">+{x.q.marks}</Pill> : <Pill className="border-rose-500/40 text-rose-300">{round2(x.ev.marks)}</Pill>}
                </span>
              </button>
              {open === x.q.id && (
                <div className="mt-2 space-y-1 rounded-xl bg-border/20 p-3 text-sm text-gray-300">
                  <p>Your answer: <span className="font-mono">{x.r || "—"}</span> · Correct: <span className="font-mono">{x.q.marksToAll ? "marks to all" : x.q.answer ?? "no verified key"}</span></p>
                  {x.q.explanation && <p>{x.q.explanation}</p>}
                  {x.q.hint && <p className="text-gray-500">Asks: {x.q.hint}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
      <Btn onClick={onExit}>Back to tests</Btn>
    </div>
  );
}
