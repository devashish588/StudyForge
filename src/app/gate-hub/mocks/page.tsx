"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, PlayCircle } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { ExamRunner, TestResult, clearActiveTest, loadActiveTest, type TestSpec } from "@/components/gate-hub/ExamRunner";
import { Btn, Card, Empty, H1, Loading, Section, Select } from "@/components/gate-hub/ui";
import { CHAPTERS, SUBJECTS, chapterById, subjectByCode } from "@/lib/gate27/syllabus";
import { pyqToRunnable, paperLabel } from "@/lib/gate27/pyqs";
import { practiceToRunnable, seededPick, ALL_PRACTICE } from "@/lib/gate27/practice";
import { questionIndex } from "@/lib/gate27/questions";
import { OFFICIAL, PAPERS, PATTERN } from "@/lib/gate27/exam";
import { round2 } from "@/lib/gate27/engine/marking";
import type { MockResult, Pyq, RunnableQuestion } from "@/lib/gate27/types";

const PER_MARK_SEC = (PATTERN.durationMin * 60) / PATTERN.totalMarks; // 108 s per mark — official pace

export default function MocksPage() {
  return <Suspense fallback={<Loading />}><Mocks /></Suspense>;
}

function Mocks() {
  const { store, hydrated, pyqs } = useHub();
  const params = useSearchParams();
  const router = useRouter();
  const [spec, setSpec] = useState<TestSpec | null>(null);
  const [resume, setResume] = useState<ReturnType<typeof loadActiveTest>>(null);
  const [view, setView] = useState<MockResult | null>(null);
  const [subject, setSubject] = useState("OS");
  const [mixed, setMixed] = useState<string[]>([]);
  const index = useMemo(() => questionIndex(pyqs, store), [pyqs, store]);
  const attempted = useMemo(() => new Set(store.attempts.map((a) => a.qid)), [store.attempts]);
  const keyed = useMemo(() => pyqs.filter((p) => p.answer || p.marksToAll), [pyqs]);

  const fresh = (list: Pyq[]) => [...list.filter((p) => !attempted.has(p.id)), ...list.filter((p) => attempted.has(p.id))];
  const mk = (kind: TestSpec["kind"], title: string, qs: RunnableQuestion[], durationSec?: number): TestSpec =>
    ({ kind, title, questions: qs, durationSec: durationSec ?? Math.max(300, Math.round(qs.reduce((a, q) => a + q.marks, 0) * PER_MARK_SEC)) });

  const chapterTest = (id: string) => {
    const ch = chapterById(id);
    const p = fresh(keyed.filter((q) => q.chapter === id)).slice(0, 8).map(pyqToRunnable);
    const pr = ALL_PRACTICE.filter((q) => q.chapter === id).map(practiceToRunnable).slice(0, Math.max(0, 10 - p.length));
    return mk("chapter", `Chapter test · ${ch?.name ?? id}`, [...p, ...pr]);
  };
  const paperTest = (y: number, s: number) => {
    const qs = pyqs.filter((q) => q.year === y && q.set === s).map(pyqToRunnable);
    return mk("paper", `${paperLabel({ year: y, set: s })} — full paper`, qs, PATTERN.durationMin * 60);
  };

  useEffect(() => {
    if (!hydrated) return;
    setResume(loadActiveTest());
    const ch = params.get("chapter");
    const paper = params.get("paper");
    if (ch && chapterById(ch)) setSpec(chapterTest(ch));
    else if (paper) { const [y, s] = paper.split("-").map(Number); if (y && s) setSpec(paperTest(y, s)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, params]);

  if (!hydrated) return <Loading />;

  const exit = () => { setSpec(null); setResume(loadActiveTest()); router.replace("/gate-hub/mocks"); };

  if (spec) {
    const r = resume && resume.spec.title === spec.title ? resume : null;
    return <ExamRunner key={spec.title} spec={spec} resume={r} onExit={exit} />;
  }
  if (view) return <TestResult result={view} questions={view.questionIds.map((id) => index.get(id)).filter(Boolean) as RunnableQuestion[]} onExit={() => setView(null)} />;

  const composite = () => {
    const pick = (list: Pyq[], n: number, seed: string) => seededPick(fresh(list).slice(0, Math.max(n * 3, n)), n, seed);
    const seed = String(store.mocks.length);
    const ga1 = pick(keyed.filter((p) => p.subject === "GA" && p.marks === 1), 5, seed + "a");
    const ga2 = pick(keyed.filter((p) => p.subject === "GA" && p.marks === 2), 5, seed + "b");
    const em1 = pick(keyed.filter((p) => (p.subject === "EM" || p.subject === "DM") && p.marks === 1), 5, seed + "c");
    const em2 = pick(keyed.filter((p) => (p.subject === "EM" || p.subject === "DM") && p.marks === 2), 4, seed + "d");
    const cs1 = pick(keyed.filter((p) => p.section === "CS" && p.subject !== "EM" && p.subject !== "DM" && p.subject !== "OUT" && p.marks === 1), 20, seed + "e");
    const cs2 = pick(keyed.filter((p) => p.section === "CS" && p.subject !== "EM" && p.subject !== "DM" && p.subject !== "OUT" && p.marks === 2), 26, seed + "f");
    // 5+10 GA, 5+8 = 13 EM, 20+52 = 72 CS ⇒ 100 marks, 65 questions (official split)
    return mk("full", `Composite full-length mock #${store.mocks.filter((m) => m.kind === "full").length + 1}`, [...ga1, ...ga2, ...em1, ...em2, ...cs1, ...cs2].map(pyqToRunnable), PATTERN.durationMin * 60);
  };

  const resumeQs = resume ? (resume.spec.ids.map((id) => index.get(id)).filter(Boolean) as RunnableQuestion[]) : [];

  return (
    <div className="space-y-8">
      <H1 sub={`Official pattern: ${PATTERN.questions} questions · ${PATTERN.totalMarks} marks · ${PATTERN.durationMin} min · GA 15 / Engineering Maths 13 / CS 72. MCQ wrong −1/3 (1-mark) or −2/3 (2-mark); MSQ and NAT have no negative marks; no partial marks.`}>Mock Tests</H1>

      {resume && resumeQs.length > 0 && (
        <Card className="flex flex-col gap-3 border-accent/40 md:flex-row md:items-center md:justify-between">
          <div><p className="font-bold text-card-foreground">Unfinished: {resume.spec.title}</p><p className="text-sm text-gray-400">Your answers are saved. The timer kept running while you were away.</p></div>
          <div className="flex gap-2">
            <Btn onClick={() => setSpec({ kind: resume.spec.kind, title: resume.spec.title, questions: resumeQs, durationSec: resume.spec.durationSec })}><PlayCircle className="h-4 w-4" /> Resume</Btn>
            <Btn variant="ghost" onClick={() => { if (window.confirm("Discard the unfinished test? Its answers will not be scored.")) { clearActiveTest(); setResume(null); } }}>Discard</Btn>
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3">
          <p className="font-bold text-card-foreground">Previous-year paper (most realistic)</p>
          <p className="text-sm text-gray-400">All 65 questions of a real paper, 180 minutes. Read questions in the official PDF; answer here.</p>
          <div className="flex flex-wrap gap-2">
            {PAPERS.filter((p) => pyqs.some((q) => q.year === p.year && q.set === p.set)).map((p) => (
              <Btn key={p.label} variant="secondary" onClick={() => setSpec(paperTest(p.year, p.set))}>{p.year}{PAPERS.filter((x) => x.year === p.year).length > 1 ? ` S${p.set}` : ""}</Btn>
            ))}
          </div>
        </Card>
        <Card className="space-y-3">
          <p className="font-bold text-card-foreground">Composite full-length mock</p>
          <p className="text-sm text-gray-400">65 official PYQs from different years arranged in the official split (GA 15, Maths 13, CS 72), unattempted questions first. 180 minutes.</p>
          <Btn onClick={() => setSpec(composite())}>Start full-length mock</Btn>
          <p className="text-xs text-gray-500">Also take the official interface mocks: <a href={OFFICIAL.mockCS1} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-sky-300 hover:underline">CS-1 <ExternalLink className="h-3 w-3" /></a> · <a href={OFFICIAL.mockCS2} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-sky-300 hover:underline">CS-2 <ExternalLink className="h-3 w-3" /></a> (official, not scored).</p>
        </Card>
        <Card className="space-y-3">
          <p className="font-bold text-card-foreground">Subject test</p>
          <Select label="Subject" value={subject} onChange={setSubject}>{SUBJECTS.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</Select>
          <Btn onClick={() => setSpec(mk("subject", `Subject test · ${subjectByCode(subject)?.name}`, fresh(keyed.filter((p) => p.subject === subject)).slice(0, 15).map(pyqToRunnable)))} disabled={!keyed.some((p) => p.subject === subject)}>Start 15-question test</Btn>
        </Card>
        <Card className="space-y-3">
          <p className="font-bold text-card-foreground">Chapter test & mixed-topic test</p>
          <Select label="Chapter test" value="" onChange={(v) => v && setSpec(chapterTest(v))}><option value="">Choose a chapter…</option>{CHAPTERS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          <details className="text-sm">
            <summary className="cursor-pointer font-bold text-gray-300">Mixed topics ({mixed.length} selected)</summary>
            <div className="mt-2 grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
              {CHAPTERS.map((c) => <label key={c.id} className="flex items-center gap-2 text-xs text-gray-400"><input type="checkbox" checked={mixed.includes(c.id)} onChange={(e) => setMixed(e.target.checked ? [...mixed, c.id] : mixed.filter((x) => x !== c.id))} />{c.name}</label>)}
            </div>
            <Btn className="mt-2" disabled={mixed.length < 2} onClick={() => setSpec(mk("mixed", `Mixed test · ${mixed.length} chapters`, seededPick(fresh(keyed.filter((p) => mixed.includes(p.chapter))), 20, String(Date.now())).map(pyqToRunnable)))}>Start 20-question mixed test</Btn>
          </details>
        </Card>
        <Card className="space-y-3">
          <p className="font-bold text-card-foreground">Weekly GA mini-test (15 marks)</p>
          <p className="text-sm text-gray-400">5 one-mark + 5 two-mark official GA questions, 27 minutes (official pace).</p>
          <Btn onClick={() => setSpec(mk("ga", "GA mini-test", [...seededPick(fresh(keyed.filter((p) => p.subject === "GA" && p.marks === 1)), 5, String(Date.now())), ...seededPick(fresh(keyed.filter((p) => p.subject === "GA" && p.marks === 2)), 5, String(Date.now() + 1))].map(pyqToRunnable)))}>Start GA mini-test</Btn>
        </Card>
      </div>

      <Section title="Test history">
        {store.mocks.length === 0 ? <Empty>No tests taken yet.</Empty> : (
          <ul className="divide-y divide-border/60 rounded-2xl border border-border">
            {[...store.mocks].reverse().map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <div className="min-w-0"><p className="truncate font-semibold text-card-foreground">{m.title}</p><p className="text-xs text-gray-500">{new Date(m.finishedAt).toLocaleString("en-IN")} · {m.correct} correct · {m.incorrect} wrong · −{round2(m.negative)}</p></div>
                <div className="flex shrink-0 items-center gap-2"><span className="font-mono font-bold text-card-foreground">{round2(m.score)}/{m.maxScore}</span><Btn variant="secondary" onClick={() => setView(m)}>Review</Btn></div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
