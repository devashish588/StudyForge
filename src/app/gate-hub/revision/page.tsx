"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useHub } from "@/components/gate-hub/HubProvider";
import { QuestionCard } from "@/components/gate-hub/QuestionCard";
import { Btn, Card, Empty, H1, Loading, Pill, Section } from "@/components/gate-hub/ui";
import { chapterById } from "@/lib/gate27/syllabus";
import { questionIndex } from "@/lib/gate27/questions";
import { isDue, isOverdue, LADDER } from "@/lib/gate27/engine/revision";
import { latestByQuestion } from "@/lib/gate27/engine/analytics";
import { weakChapters } from "@/lib/gate27/engine/planner";
import { reviewCard } from "@/lib/gate27/actions";
import { fmtDate } from "@/lib/gate27/engine/dates";
import type { RevisionCard } from "@/lib/gate27/types";

export default function RevisionPage() {
  const { store, hydrated, today, pyqs, update } = useHub();
  const [active, setActive] = useState<string | null>(null);
  const index = useMemo(() => questionIndex(pyqs, store), [pyqs, store]);
  if (!hydrated) return <Loading />;

  const cards = Object.values(store.revisions);
  const overdue = cards.filter((c) => isOverdue(c, today)).sort((a, b) => a.due.localeCompare(b.due));
  const dueToday = cards.filter((c) => c.due === today);
  const upcoming = cards.filter((c) => c.due > today).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 10);
  const latest = latestByQuestion(store.attempts);
  const incorrect = Array.from(latest.values()).filter((a) => a.correct === false);
  const weak = weakChapters(store, 6);
  const bookmarks = store.bookmarks.map((id) => index.get(id)).filter(Boolean);
  const formulaDue = cards.filter((c) => c.kind === "chapter" && isDue(c, today));

  const row = (c: RevisionCard) => {
    const isQ = c.kind === "question";
    const q = isQ ? index.get(c.refId) : null;
    const ch = chapterById(isQ ? q?.chapter ?? "" : c.refId);
    return (
      <li key={c.key} className="flex flex-col gap-2 p-3 text-sm md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="font-semibold text-card-foreground">{isQ ? q?.title ?? c.refId : `Chapter: ${ch?.name ?? c.refId}`}</p>
          <p className="text-xs text-gray-500">{isQ ? `${ch?.name ?? ""} · ` : ""}due {fmtDate(c.due)} · interval {c.intervalDays}d (step {c.step + 1}/{LADDER.length}) · {c.history.filter((h) => h.ok).length}/{c.history.length} reviews passed</p>
        </div>
        <div className="flex shrink-0 gap-2">
          {isQ && q ? <Btn variant="secondary" onClick={() => setActive(c.refId)}>Re-attempt</Btn> : (
            <>
              <Link href={`/gate-hub/chapters/${c.refId}`} className="inline-flex min-h-[40px] items-center rounded-xl border border-border px-3 text-sm font-bold text-sky-300 hover:bg-border/40">Open</Link>
              <Btn variant="secondary" onClick={() => update((s) => reviewCard(s, c.key, true, today))}>Recalled well</Btn>
              <Btn variant="ghost" onClick={() => update((s) => reviewCard(s, c.key, false, today))}>Struggled</Btn>
            </>
          )}
        </div>
      </li>
    );
  };

  const activeQ = active ? index.get(active) : null;

  return (
    <div className="space-y-8">
      <H1 sub={`Spaced revision ladder: ${LADDER.join(" → ")} days. A wrong answer or a “struggled” review drops the item back to 1 day; three passes in a row skip a step.`}>Revision</H1>

      {activeQ && (
        <div className="space-y-2">
          <QuestionCard q={activeQ} mode="weak" onNext={() => setActive(null)} nextLabel="Back to revision list" />
          <p className="text-xs text-gray-500">Answering here updates the revision card automatically.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><p className="type-label">Due today</p><p className="text-3xl font-extrabold text-card-foreground">{dueToday.length}</p></Card>
        <Card><p className="type-label">Overdue</p><p className="text-3xl font-extrabold text-rose-400">{overdue.length}</p></Card>
        <Card><p className="type-label">Incorrect questions</p><p className="text-3xl font-extrabold text-card-foreground">{incorrect.length}</p></Card>
        <Card><p className="type-label">Bookmarked</p><p className="text-3xl font-extrabold text-card-foreground">{bookmarks.length}</p></Card>
      </div>

      <Section title="Overdue">{overdue.length ? <ul className="divide-y divide-border/60 rounded-2xl border border-border">{overdue.map(row)}</ul> : <Empty>Nothing overdue.</Empty>}</Section>
      <Section title="Today's revision">{dueToday.length ? <ul className="divide-y divide-border/60 rounded-2xl border border-border">{dueToday.map(row)}</ul> : <Empty>Nothing due today.</Empty>}</Section>

      <div className="grid gap-6 md:grid-cols-2">
        <Section title="Weak chapters">
          {weak.length ? <ul className="space-y-1.5 text-sm">{weak.map((c) => <li key={c.id}><Link href={`/gate-hub/chapters/${c.id}`} className="text-sky-300 hover:underline">{c.name}</Link></li>)}</ul> : <Empty>No weak chapters detected yet.</Empty>}
        </Section>
        <Section title="Formula revision list">
          {formulaDue.length ? <ul className="space-y-1.5 text-sm">{formulaDue.map((c) => <li key={c.key}><Link href={`/gate-hub/formulas#${c.refId}`} className="text-sky-300 hover:underline">{chapterById(c.refId)?.name}</Link></li>)}</ul> : <Empty>No formula sheets due.</Empty>}
        </Section>
      </div>

      <Section title="Previously incorrect questions">
        {incorrect.length ? (
          <ul className="divide-y divide-border/60 rounded-2xl border border-border">
            {incorrect.map((a) => { const q = index.get(a.qid); return (
              <li key={a.qid} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span className="min-w-0 truncate text-gray-300">{q?.title ?? a.qid} <span className="text-gray-500">· {chapterById(a.chapter)?.name}{a.mistakeType ? ` · ${a.mistakeType}` : ""}</span></span>
                <Btn variant="secondary" onClick={() => setActive(a.qid)}>Retry</Btn>
              </li>); })}
          </ul>
        ) : <Empty>No incorrect questions. Keep it that way.</Empty>}
      </Section>

      <Section title="Bookmarked questions">
        {bookmarks.length ? <ul className="flex flex-wrap gap-2">{bookmarks.map((q) => <li key={q!.id}><button onClick={() => setActive(q!.id)}><Pill className="border-amber-500/40 text-amber-300">{q!.title}</Pill></button></li>)}</ul> : <Empty>No bookmarks yet.</Empty>}
      </Section>

      <Section title="Saved notes">
        {store.notes.length ? <ul className="space-y-2">{store.notes.slice(0, 8).map((n) => <li key={n.id} className="text-sm"><b className="text-card-foreground">{n.title}</b> <span className="text-gray-500">· {n.chapter ? chapterById(n.chapter)?.name : "general"}</span></li>)}</ul> : <Empty>No notes yet — add them from any chapter or the Formula Book.</Empty>}
      </Section>

      {upcoming.length > 0 && <Section title="Coming up"><ul className="divide-y divide-border/60 rounded-2xl border border-border">{upcoming.map(row)}</ul></Section>}
    </div>
  );
}
