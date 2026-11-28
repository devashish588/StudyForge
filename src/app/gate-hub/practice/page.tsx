"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHub } from "@/components/gate-hub/HubProvider";
import { QuestionCard } from "@/components/gate-hub/QuestionCard";
import { AuthPill, Btn, Card, Empty, H1, Loading, Pill, Select, inputCls } from "@/components/gate-hub/ui";
import { CHAPTERS, SUBJECTS, chapterById, subjectByCode } from "@/lib/gate27/syllabus";
import { paperLabel, pyqToRunnable } from "@/lib/gate27/pyqs";
import { GA_BANK, practiceToRunnable, seededPick } from "@/lib/gate27/practice";
import { allRunnable } from "@/lib/gate27/questions";
import { accuracyOf, byChapter, latestByQuestion } from "@/lib/gate27/engine/analytics";
import { isDue } from "@/lib/gate27/engine/revision";
import { PAPERS } from "@/lib/gate27/exam";
import type { Attempt, RunnableQuestion } from "@/lib/gate27/types";
import { cn } from "@/lib/cn";

const MODES = [
  { id: "db", name: "PYQ database" },
  { id: "topic", name: "Topic-wise" },
  { id: "subject", name: "Subject-wise" },
  { id: "paper", name: "Year-wise paper" },
  { id: "weak", name: "Weak topics" },
  { id: "ga", name: "Daily GA" },
] as const;
type Mode = (typeof MODES)[number]["id"];

export default function PracticePage() {
  const { store, hydrated, pyqs, today } = useHub();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("topic");
  const [subject, setSubject] = useState("DBMS");
  const [chapter, setChapter] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");
  const [marks, setMarks] = useState("");
  const [status, setStatus] = useState("");
  const [diff, setDiff] = useState("");
  const [kind, setKind] = useState("pyq");
  const [search, setSearch] = useState("");
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [queue, setQueue] = useState<RunnableQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [limit, setLimit] = useState(10);

  const all = useMemo(() => allRunnable(pyqs, store), [pyqs, store]);
  const latest = useMemo(() => latestByQuestion(store.attempts), [store.attempts]);
  const years = useMemo(() => Array.from(new Set(pyqs.map((p) => p.year))).sort((a, b) => b - a), [pyqs]);

  const statusOf = (id: string): "unattempted" | "correct" | "incorrect" | "unchecked" => {
    const a: Attempt | undefined = latest.get(id);
    if (!a) return "unattempted";
    return a.correct === null ? "unchecked" : a.correct ? "correct" : "incorrect";
  };

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return all.filter((q) =>
      (kind === "all" || q.kind === kind) &&
      (subject === "ALL" || q.subject === subject) &&
      (!chapter || q.chapter === chapter) &&
      (!year || String(q.year) === year) &&
      (!type || q.type === type) &&
      (!marks || String(q.marks) === marks) &&
      (!diff || q.difficulty === diff) &&
      (!status || statusOf(q.id) === status) &&
      (!onlyBookmarks || store.bookmarks.includes(q.id)) &&
      (!s || `${q.title} ${q.hint ?? ""} ${q.subtopic} ${q.text ?? ""}`.toLowerCase().includes(s)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, kind, subject, chapter, year, type, marks, diff, status, onlyBookmarks, search, store.bookmarks, latest, mode]);

  const weakQueue = useMemo(() => {
    const due = new Set(Object.values(store.revisions).filter((r) => r.kind === "question" && isDue(r, today)).map((r) => r.refId));
    const lowAcc = new Set(CHAPTERS.filter((c) => { const a = accuracyOf(byChapter(store, c.id)); return a.checked >= 2 && (a.accuracy ?? 100) < 60; }).map((c) => c.id));
    const weakStatus = new Set(CHAPTERS.filter((c) => store.chapters[c.id]?.status === "weak").map((c) => c.id));
    const score = (q: RunnableQuestion) =>
      (statusOf(q.id) === "incorrect" ? 100 : 0) + (due.has(q.id) ? 80 : 0) + (store.bookmarks.includes(q.id) ? 40 : 0) +
      (lowAcc.has(q.chapter) ? 30 : 0) + (weakStatus.has(q.chapter) ? 20 : 0) + (statusOf(q.id) === "unattempted" ? 10 : 0) - (statusOf(q.id) === "correct" ? 200 : 0);
    return all.filter((q) => q.kind === "pyq" && (q.answer || q.marksToAll)).map((q) => ({ q, s: score(q) })).filter((x) => x.s > 10).sort((a, b) => b.s - a.s).map((x) => x.q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, store, today, latest]);

  const gaSet = useMemo(() => {
    const gaPyqs = pyqs.filter((p) => p.subject === "GA" && p.answer).map(pyqToRunnable);
    return [...seededPick(GA_BANK.map(practiceToRunnable), 3, today), ...seededPick(gaPyqs, 2, today)];
  }, [pyqs, today]);

  if (!hydrated) return <Loading />;

  const start = (list: RunnableQuestion[]) => { setQueue(list); setIdx(0); };
  const current = queue?.[idx];

  return (
    <div className="space-y-6">
      <H1 sub={<>{pyqs.length} official questions indexed from {new Set(pyqs.map((p) => `${p.year}-${p.set}`)).size} papers ({years[years.length - 1]}–{years[0]}). Question text is read from the official PDF; answers are checked against the official keys. Practice items are labelled “D · not a PYQ”.</>}>PYQ Practice</H1>

      <div className="flex gap-1 overflow-x-auto" role="tablist">
        {MODES.map((m) => <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => { setMode(m.id); setQueue(null); }} className={cn("whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold", mode === m.id ? "bg-accent text-white" : "border border-border text-gray-400 hover:text-card-foreground")}>{m.name}</button>)}
      </div>

      {queue && current ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <span>Question {idx + 1} of {queue.length}</span>
            <Btn variant="ghost" onClick={() => setQueue(null)}>End session</Btn>
          </div>
          <QuestionCard q={current} mode={mode === "db" ? "topic" : mode === "ga" ? "ga" : (mode as Attempt["mode"])} onNext={idx < queue.length - 1 ? () => setIdx(idx + 1) : () => setQueue(null)} nextLabel={idx < queue.length - 1 ? "Next question" : "Finish batch"} />
        </div>
      ) : queue ? (
        <Card className="space-y-2"><p className="font-bold text-card-foreground">Batch complete.</p><Btn onClick={() => setQueue(null)}>Back</Btn></Card>
      ) : null}

      {!queue && mode === "topic" && (
        <Card className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select label="Subject" value={subject} onChange={(v) => { setSubject(v); setChapter(""); }}>{SUBJECTS.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</Select>
            <Select label="Chapter" value={chapter} onChange={setChapter}><option value="">All chapters</option>{CHAPTERS.filter((c) => c.subject === subject).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
            <label className="flex flex-col gap-1"><span className="type-label">Topic contains</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. BCNF, cache, Bayes" className={inputCls} /></label>
            <Select label="Year" value={year} onChange={setYear}><option value="">All years</option>{years.map((y) => <option key={y} value={y}>{y}</option>)}</Select>
          </div>
          <p className="text-sm text-gray-400">{filtered.filter((q) => q.kind === "pyq").length} matching PYQs · {filtered.filter((q) => q.kind === "pyq" && statusOf(q.id) === "unattempted").length} unattempted</p>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => start(filtered.filter((q) => q.kind === "pyq").sort((a, b) => Number(statusOf(a.id) !== "unattempted") - Number(statusOf(b.id) !== "unattempted")).slice(0, 5))} disabled={!filtered.some((q) => q.kind === "pyq")}>Start a batch of 5</Btn>
            <Btn variant="secondary" onClick={() => start(filtered.filter((q) => q.kind === "practice"))} disabled={!filtered.some((q) => q.kind === "practice")}>Practice questions ({filtered.filter((q) => q.kind === "practice").length})</Btn>
          </div>
        </Card>
      )}

      {!queue && mode === "subject" && (
        <Card className="space-y-4">
          <Select label="Subject" value={subject} onChange={setSubject} className="max-w-sm">{SUBJECTS.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</Select>
          {(() => {
            const list = all.filter((q) => q.kind === "pyq" && q.subject === subject);
            const done = list.filter((q) => statusOf(q.id) !== "unattempted").length;
            return (<>
              <p className="text-sm text-gray-400">{list.length} PYQs in the {subjectByCode(subject)?.name} bank · {done} attempted · {list.length - done} remaining</p>
              <Btn onClick={() => start(list.filter((q) => statusOf(q.id) === "unattempted").slice(0, 10))} disabled={done === list.length}>Next 10 unattempted</Btn>
            </>);
          })()}
        </Card>
      )}

      {!queue && mode === "paper" && (
        <div className="space-y-3">
          <p className="text-sm text-gray-400">Solve a full previous-year paper under exam conditions (180 minutes, official marking, answers hidden until submission). Keep the official PDF open in another tab.</p>
          <ul className="grid gap-3 md:grid-cols-2">
            {PAPERS.map((p) => {
              const n = pyqs.filter((q) => q.year === p.year && q.set === p.set);
              const keyed = n.filter((q) => q.answer || q.marksToAll).length;
              return (
                <li key={`${p.year}-${p.set}`}>
                  <Card className="flex h-full flex-col justify-between gap-3">
                    <div>
                      <p className="font-bold text-card-foreground">{p.label}</p>
                      <p className="text-xs text-gray-500">{p.organiser} · {n.length ? `${n.length} questions indexed · ${keyed} with official key` : "not indexed"}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Btn disabled={!n.length} onClick={() => router.push(`/gate-hub/mocks?paper=${p.year}-${p.set}`)}>Start timed paper</Btn>
                      {p.qp && <a href={p.qp} target="_blank" rel="noreferrer" className="inline-flex min-h-[40px] items-center rounded-xl border border-border px-3 text-sm font-bold text-sky-300 hover:bg-border/40">Paper PDF</a>}
                      {p.key && <a href={p.key} target="_blank" rel="noreferrer" className="inline-flex min-h-[40px] items-center rounded-xl border border-border px-3 text-sm font-bold text-gray-300 hover:bg-border/40">Answer key</a>}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {!queue && mode === "weak" && (
        <Card className="space-y-3">
          <p className="text-sm text-gray-300">Prioritised automatically: previously incorrect → due for revision → bookmarked → low-accuracy chapters → chapters marked weak → unattempted. Correct answers drop out.</p>
          <p className="text-sm text-gray-400">{weakQueue.length} questions in the weak-topic queue.</p>
          {weakQueue.length === 0 ? <Empty>Nothing weak yet — attempt some PYQs or mark chapters as weak in Subjects.</Empty> : (
            <>
              <ul className="space-y-1 text-sm">{weakQueue.slice(0, 5).map((q) => <li key={q.id} className="text-gray-400">• {q.title} — {chapterById(q.chapter)?.name} <span className="text-gray-600">({statusOf(q.id)})</span></li>)}</ul>
              <Btn onClick={() => start(weakQueue.slice(0, 5))}>Start batch of 5</Btn>
            </>
          )}
        </Card>
      )}

      {!queue && mode === "ga" && (
        <Card className="space-y-3">
          <p className="font-bold text-card-foreground">Today&apos;s GA set — 5 questions</p>
          <p className="text-sm text-gray-400">3 practice questions (written for this app) + 2 official GA PYQs. The set changes daily. GA is 15 marks — practise it every day. A weekly 15-mark GA mini-test is in Mock Tests.</p>
          <ul className="space-y-1 text-sm">{gaSet.map((q) => <li key={q.id} className="flex items-center gap-2 text-gray-400"><AuthPill a={q.authenticity} /> {q.kind === "pyq" ? q.title : chapterById(q.chapter)?.name} {statusOf(q.id) !== "unattempted" && <Pill className="border-border">{statusOf(q.id)}</Pill>}</li>)}</ul>
          <Btn onClick={() => start(gaSet)}>Start GA set</Btn>
          {(() => { const a = accuracyOf(store.attempts.filter((x) => x.subject === "GA")); return <p className="text-xs text-gray-500">GA accuracy so far: {a.accuracy === null ? "—" : `${a.accuracy}% over ${a.checked} checked answers`}</p>; })()}
        </Card>
      )}

      {!queue && mode === "db" && (
        <div className="space-y-4">
          <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select label="Source" value={kind} onChange={setKind}><option value="pyq">Official PYQs</option><option value="practice">Practice (D)</option><option value="all">All</option></Select>
            <Select label="Subject" value={subject} onChange={(v) => { setSubject(v); setChapter(""); }}><option value="ALL">All subjects</option>{SUBJECTS.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</Select>
            <Select label="Chapter" value={chapter} onChange={setChapter}><option value="">All</option>{CHAPTERS.filter((c) => subject === "ALL" || c.subject === subject).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
            <Select label="Year" value={year} onChange={setYear}><option value="">All</option>{years.map((y) => <option key={y} value={y}>{y}</option>)}</Select>
            <Select label="Type" value={type} onChange={setType}><option value="">MCQ / MSQ / NAT</option><option>MCQ</option><option>MSQ</option><option>NAT</option></Select>
            <Select label="Marks" value={marks} onChange={setMarks}><option value="">1 or 2</option><option value="1">1 mark</option><option value="2">2 marks</option></Select>
            <Select label="Difficulty (practice only)" value={diff} onChange={setDiff}><option value="">Any</option><option>Easy</option><option>Medium</option><option>Hard</option></Select>
            <Select label="My status" value={status} onChange={setStatus}><option value="">Any</option><option value="unattempted">Unattempted</option><option value="correct">Correct</option><option value="incorrect">Incorrect</option><option value="unchecked">Self-marked / unchecked</option></Select>
            <label className="flex flex-col gap-1 sm:col-span-2"><span className="type-label">Search</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="topic, hint, ID…" className={inputCls} /></label>
            <label className="flex items-center gap-2 self-end text-sm text-gray-300"><input type="checkbox" checked={onlyBookmarks} onChange={(e) => setOnlyBookmarks(e.target.checked)} /> Bookmarked only</label>
          </Card>
          <p className="text-sm text-gray-400">{filtered.length} questions · PYQ difficulty is not officially classified, so the difficulty filter applies to practice items only.</p>
          <ul className="divide-y divide-border/60 rounded-2xl border border-border">
            {filtered.slice(0, limit).map((q) => (
              <li key={q.id} className="flex flex-col gap-2 p-3 text-sm md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 space-y-1">
                  <p className="font-semibold text-card-foreground">{q.kind === "pyq" ? `${paperLabel({ year: q.year!, set: q.set! })} · ${q.id.includes("-GA") ? "GA " : ""}Q${q.qno}` : q.id}</p>
                  <p className="text-xs text-gray-500">{subjectByCode(q.subject)?.short} › {chapterById(q.chapter)?.name}{q.subtopic && q.subtopic !== q.chapter ? ` › ${q.subtopic}` : ""} · {q.marks}m {q.type}{q.kind === "pyq" ? ` · key: ${q.answerSource === "official-key" ? "official" : "missing"}` : ""}</p>
                  {q.hint && <p className="text-xs text-gray-400">{q.hint}</p>}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <AuthPill a={q.authenticity} />
                  <Pill className="border-border text-gray-400">{statusOf(q.id)}</Pill>
                  {q.paperPdf && <a className="text-xs text-sky-300 hover:underline" href={q.paperPdf} target="_blank" rel="noreferrer">source</a>}
                  <Btn variant="secondary" onClick={() => start([q])}>Solve</Btn>
                </div>
              </li>
            ))}
            {filtered.length === 0 && <li className="p-4 text-sm text-gray-500">No questions match these filters.</li>}
          </ul>
          {filtered.length > limit && <Btn variant="ghost" onClick={() => setLimit(limit + 20)}>Show 20 more</Btn>}
          <p className="text-xs text-gray-500">Missing data: {PAPERS.filter((p) => !pyqs.some((q) => q.year === p.year && q.set === p.set)).map((p) => p.label).join(", ") || "none"} are not indexed yet. You can import more official-key data in <Link href="/gate-hub/settings" className="underline">Settings</Link>.</p>
        </div>
      )}
    </div>
  );
}
