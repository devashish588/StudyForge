"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Printer } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Btn, Card, H1, Loading, inputCls } from "@/components/gate-hub/ui";
import { CHAPTERS, SUBJECTS } from "@/lib/gate27/syllabus";
import { LESSONS } from "@/lib/gate27/lessons";
import { upsertNote } from "@/lib/gate27/actions";
import { cn } from "@/lib/cn";

export default function FormulaBook() {
  const { store, hydrated, update } = useHub();
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("ALL");
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  if (!hydrated) return <Loading />;

  const ql = q.toLowerCase();
  const sheets = CHAPTERS.filter((c) => subject === "ALL" || c.subject === subject).map((c) => {
    const lesson = LESSONS[c.id];
    const formulas = Array.from(new Set([...(lesson?.formula ?? []), ...c.keyConcepts]));
    const mistakes = Array.from(new Set([...c.commonMistakes, ...(lesson?.mistakes ?? [])]));
    const notes = store.notes.filter((n) => n.chapter === c.id);
    const text = [c.name, ...c.topics, ...formulas, ...mistakes, ...notes.map((n) => n.title + " " + n.body)].join(" ").toLowerCase();
    return { c, formulas, mistakes, notes, match: !ql || text.includes(ql) };
  }).filter((x) => x.match);

  return (
    <div className="space-y-6">
      <H1 sub="One-page revision sheets for every chapter: key formulas, definitions and properties, and common mistakes, plus your own notes. Shortcuts are listed only where the underlying method is standard." actions={<Btn variant="secondary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Btn>}>Formula Book</H1>
      <div className="no-print flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search formulas, e.g. Bayes, BCNF, slow start…" aria-label="Search formulas" className={cn(inputCls, "max-w-md")} />
        <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" className="min-h-[40px] rounded-xl border border-border bg-surface px-3 text-sm text-card-foreground">
          <option value="ALL">All subjects</option>{SUBJECTS.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
        </select>
      </div>
      <p className="text-sm text-gray-500">{sheets.length} sheets</p>
      <div className="grid gap-4 xl:grid-cols-2">
        {sheets.map(({ c, formulas, mistakes, notes }) => (
          <Card key={c.id} className="space-y-3 break-inside-avoid">
            <div id={c.id} className="flex items-start justify-between gap-2 scroll-mt-20">
              <div><Link href={`/gate-hub/chapters/${c.id}`} className="font-bold text-card-foreground hover:underline">{c.name}</Link><p className="text-xs text-gray-500">{SUBJECTS.find((s) => s.code === c.subject)?.short} · {c.topics.join(" · ")}</p></div>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-300">{formulas.map((f) => <li key={f}>{f}</li>)}</ul>
            <div><p className="type-label mb-1">Common mistakes</p><ul className="list-disc space-y-0.5 pl-5 text-xs text-gray-400">{mistakes.map((m) => <li key={m}>{m}</li>)}</ul></div>
            {notes.length > 0 && <div><p className="type-label mb-1">My notes</p>{notes.map((n) => <p key={n.id} className="text-sm text-gray-300"><b>{n.title}:</b> {n.body}</p>)}</div>}
            {noteFor === c.id ? (
              <div className="no-print space-y-2">
                <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} placeholder="Your formula or shortcut…" aria-label="New note" className={cn(inputCls, "py-2")} />
                <div className="flex gap-2"><Btn disabled={!draft.trim()} onClick={() => { update((s) => upsertNote(s, { chapter: c.id, title: "Formula note", body: draft.trim() })); setDraft(""); setNoteFor(null); }}>Save</Btn><Btn variant="ghost" onClick={() => setNoteFor(null)}>Cancel</Btn></div>
              </div>
            ) : <button onClick={() => { setNoteFor(c.id); setDraft(""); }} className="no-print text-xs font-bold text-sky-300 hover:underline">+ Add my note</button>}
          </Card>
        ))}
      </div>
    </div>
  );
}
