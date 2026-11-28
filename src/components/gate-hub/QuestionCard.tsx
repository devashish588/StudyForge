"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, CheckCircle2, ExternalLink, FileText, XCircle, HelpCircle } from "lucide-react";
import type { Attempt, RunnableQuestion } from "@/lib/gate27/types";
import { useHub } from "./HubProvider";
import { AuthPill, Btn, Pill, inputCls } from "./ui";
import { applyAttempt, buildAttempt, toggleBookmark } from "@/lib/gate27/actions";
import { normaliseOptions, round2 } from "@/lib/gate27/engine/marking";
import { chapterById, subjectByCode } from "@/lib/gate27/syllabus";
import { cn } from "@/lib/cn";

const MISTAKES = ["Conceptual", "Calculation", "Misread question", "Forgot formula", "Careless", "Time pressure", "Guess"];
const LETTERS = ["A", "B", "C", "D"];

export function AnswerInput({ q, value, onChange, disabled }: { q: RunnableQuestion; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  if (q.type === "NAT") {
    return (
      <input inputMode="decimal" aria-label="Numerical answer" disabled={disabled} value={value} onChange={(e) => onChange(e.target.value.replace(/[^0-9.\-]/g, ""))}
        placeholder="Type a number, e.g. 12 or 0.25" className={cn(inputCls, "max-w-xs font-mono")} />
    );
  }
  const selected = new Set(normaliseOptions(value).split(";").filter(Boolean));
  return (
    <div className="grid gap-2 sm:grid-cols-2" role={q.type === "MCQ" ? "radiogroup" : "group"} aria-label="Options">
      {LETTERS.map((L, i) => {
        const on = selected.has(L);
        return (
          <button key={L} type="button" disabled={disabled} role={q.type === "MCQ" ? "radio" : "checkbox"} aria-checked={on}
            onClick={() => {
              if (q.type === "MCQ") onChange(on ? "" : L);
              else { const n = new Set(selected); on ? n.delete(L) : n.add(L); onChange(Array.from(n).sort().join(";")); }
            }}
            className={cn("flex min-h-[44px] items-start gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors",
              on ? "border-accent bg-accent/15 text-card-foreground" : "border-border bg-surface text-gray-300 hover:border-gray-500")}>
            <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] font-black", q.type === "MSQ" ? "rounded" : "rounded-full", on ? "bg-accent text-white" : "border border-border text-gray-400")}>{L}</span>
            <span>{q.options?.[i] ?? `Option ${L} (see paper)`}</span>
          </button>
        );
      })}
    </div>
  );
}

export function QuestionMeta({ q }: { q: RunnableQuestion }) {
  const ch = chapterById(q.chapter);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <AuthPill a={q.authenticity} />
      <Pill className="border-border text-gray-300">{q.type}</Pill>
      <Pill className="border-border text-gray-300">{q.marks} mark{q.marks > 1 ? "s" : ""}</Pill>
      <Pill className="border-border text-gray-400">{subjectByCode(q.subject)?.short ?? q.subject}</Pill>
      {ch && <Pill className="border-border text-gray-400">{ch.name}</Pill>}
      {q.difficulty && <Pill className="border-border text-gray-500">{q.difficulty}</Pill>}
    </div>
  );
}

export function QuestionCard({ q, mode, onNext, nextLabel = "Next question" }: { q: RunnableQuestion; mode: Attempt["mode"]; onNext?: () => void; nextLabel?: string }) {
  const { store, update, today, pyqs } = useHub();
  const [resp, setResp] = useState("");
  const [result, setResult] = useState<Attempt | null>(null);
  const [selfPending, setSelfPending] = useState(false);
  const [mistake, setMistake] = useState("");
  const [showText, setShowText] = useState(false);
  const started = useRef(Date.now());

  useEffect(() => { setResp(""); setResult(null); setSelfPending(false); setMistake(""); started.current = Date.now(); setShowText(false); }, [q.id]);

  const history = useMemo(() => store.attempts.filter((a) => a.qid === q.id).sort((a, b) => b.ts.localeCompare(a.ts)), [store.attempts, q.id]);
  const bookmarked = store.bookmarks.includes(q.id);
  const sameChapter = useMemo(() => pyqs.filter((p) => p.chapter === q.chapter), [pyqs, q.chapter]);
  const chapter = chapterById(q.chapter);

  const submit = (self?: boolean) => {
    const secs = (Date.now() - started.current) / 1000;
    if (!q.answer && !q.marksToAll && self === undefined) { setSelfPending(true); return; }
    const attempt = buildAttempt(q, resp, { mode, timeSec: secs, today, selfAssessed: self ?? null });
    update((s) => applyAttempt(s, attempt));
    setResult(attempt);
    setSelfPending(false);
  };

  const setMistakeType = (m: string) => {
    setMistake(m);
    if (!result) return;
    update((s) => ({ ...s, attempts: s.attempts.map((a) => (a.id === result.id ? { ...a, mistakeType: m } : a)) }));
  };

  return (
    <article className="space-y-4 rounded-2xl border border-border bg-card p-4 md:p-6" aria-label={q.title}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <h3 className="text-base font-bold text-card-foreground md:text-lg">{q.title}</h3>
          <QuestionMeta q={q} />
        </div>
        <button onClick={() => update((s) => toggleBookmark(s, q.id))} aria-pressed={bookmarked} aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-gray-400 hover:text-amber-300">
          {bookmarked ? <BookmarkCheck className="h-5 w-5 text-amber-300" /> : <Bookmark className="h-5 w-5" />}
        </button>
      </div>

      {q.text ? (
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-card-foreground">{q.text}</p>
      ) : (
        <div className="space-y-2 rounded-xl border border-border bg-surface p-3 text-sm">
          <p className="text-gray-300"><span className="font-bold text-card-foreground">What it asks:</span> {q.hint || "—"}</p>
          <p className="text-gray-500">The question text is not copied into the app. Open the official paper and find {q.qno ? (q.id.includes("-GA") ? `GA question ${q.qno}` : q.id.match(/^(2017|2018|2019)-/) ? `CS question ${q.qno}` : `Q.${q.qno}`) : "this question"}.</p>
          <div className="flex flex-wrap gap-2">
            {q.paperPdf && <a href={q.paperPdf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold text-sky-300 hover:bg-border/40"><FileText className="h-3.5 w-3.5" /> Official paper PDF <ExternalLink className="h-3 w-3" /></a>}
            {q.url && <a href={q.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold text-gray-300 hover:bg-border/40">Discussion (GATE Overflow) <ExternalLink className="h-3 w-3" /></a>}
            <button onClick={() => setShowText((v) => !v)} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold text-gray-300 hover:bg-border/40">{showText ? "Hide" : "Add"} my copy / notes</button>
          </div>
          {showText && (
            <textarea aria-label="My copy of the question" rows={4} value={store.pyqText[q.id] ?? ""} onChange={(e) => { const v = e.target.value; update((s) => ({ ...s, pyqText: { ...s.pyqText, [q.id]: v } })); }}
              placeholder="Paste or type the question (private, stays in this browser) and your own solution notes." className={cn(inputCls, "min-h-[96px] py-2")} />
          )}
          {!showText && store.pyqText[q.id] && <p className="whitespace-pre-wrap rounded-lg bg-border/20 p-2 text-gray-300">{store.pyqText[q.id]}</p>}
        </div>
      )}

      <AnswerInput q={q} value={resp} onChange={setResp} disabled={!!result} />

      {!result && !selfPending && (
        <div className="flex flex-wrap items-center gap-2">
          <Btn onClick={() => submit()} disabled={!resp.trim()}>Submit answer</Btn>
          <Btn variant="ghost" onClick={() => { setResp(""); submit(); }} title="Record as skipped">Skip</Btn>
          {q.type === "MCQ" && <span className="text-xs text-gray-500">Wrong MCQ costs −{q.marks === 2 ? "2/3" : "1/3"} in the exam.</span>}
        </div>
      )}

      {selfPending && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
          <p className="font-bold text-amber-300">No verified answer key for this question.</p>
          <p className="mt-1 text-gray-400">Check against the official paper/key yourself. Self-marked attempts count for history but not for verified accuracy or mastery.</p>
          <div className="mt-2 flex gap-2"><Btn variant="secondary" onClick={() => submit(true)}>I got it right</Btn><Btn variant="secondary" onClick={() => submit(false)}>I got it wrong</Btn></div>
        </div>
      )}

      {result && (
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {result.correct === true && <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400"><CheckCircle2 className="h-5 w-5" /> Correct</span>}
            {result.correct === false && <span className="inline-flex items-center gap-1.5 font-bold text-rose-400"><XCircle className="h-5 w-5" /> {result.response ? "Incorrect" : "Skipped"}</span>}
            {result.correct === null && <span className="inline-flex items-center gap-1.5 font-bold text-gray-400"><HelpCircle className="h-5 w-5" /> Recorded (unchecked)</span>}
            {result.selfAssessed && <Pill className="border-amber-500/40 text-amber-300">self-marked</Pill>}
            <span className="font-mono text-sm text-gray-400">{round2(result.marks) > 0 ? "+" : ""}{round2(result.marks)} / {q.marks} marks · {result.timeSec}s</span>
          </div>
          <p className="text-sm text-gray-300">
            <span className="font-bold text-card-foreground">Correct answer:</span>{" "}
            {q.marksToAll ? "Marks to all (official)" : q.answer ? <span className="font-mono">{q.answer.replace(/\|/g, " or ").replace(/:/g, " to ").replace(/;/g, ", ")}</span> : "not available"}
            {q.kind === "pyq" && <span className="text-gray-500"> · source: {q.answerSource === "official-key" ? "official answer key" : q.answerSource ?? "unknown"}</span>}
          </p>
          {q.explanation ? (
            <div className="space-y-2 text-sm leading-relaxed text-gray-300">
              <p><span className="font-bold text-card-foreground">Explanation:</span> {q.explanation}</p>
              {q.whyOthersWrong && <p><span className="font-bold text-card-foreground">Why others are wrong:</span> {q.whyOthersWrong}</p>}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No explanation is stored for official PYQs (only verified keys). Use the formula list below, work it out, and save your own explanation in “my copy / notes”.</p>
          )}
          <div className="grid gap-2 text-sm md:grid-cols-2">
            <div className="rounded-xl bg-border/20 p-3">
              <p className="type-label">Concept tested</p>
              <p className="mt-1 text-gray-300">{q.subtopic && q.subtopic !== q.chapter ? `${q.subtopic} — ` : ""}<Link href={`/gate-hub/chapters/${q.chapter}`} className="text-sky-300 hover:underline">{chapter?.name ?? q.chapter}</Link></p>
              <p className="mt-1 text-gray-500">Historical appearance: {sameChapter.length} indexed PYQs in this chapter ({sameChapter.reduce((a, p) => a + p.marks, 0)} marks).</p>
            </div>
            <div className="rounded-xl bg-border/20 p-3">
              <p className="type-label">Formula / key ideas</p>
              <p className="mt-1 text-gray-300">{q.formula || chapter?.keyConcepts.slice(0, 2).join(" · ")}</p>
            </div>
          </div>
          {result.correct === false && result.response && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-gray-400">Why did you miss it?</span>
              {MISTAKES.map((m) => (
                <button key={m} onClick={() => setMistakeType(m)} className={cn("rounded-full border px-2.5 py-1 text-xs font-bold", mistake === m ? "border-rose-400 bg-rose-500/15 text-rose-200" : "border-border text-gray-400 hover:text-gray-200")}>{m}</button>
              ))}
            </div>
          )}
          {history.length > 0 && (
            <p className="text-xs text-gray-500">Your history on this question: {history.slice(0, 6).map((h) => `${h.date} ${h.correct === null ? "·" : h.correct ? "✓" : "✗"}`).join("  ")}</p>
          )}
          {result.correct === false && <p className="text-xs text-amber-300">Added to revision — it will come back tomorrow.</p>}
          {onNext && <Btn onClick={onNext}>{nextLabel}</Btn>}
        </div>
      )}
    </article>
  );
}
