"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Card, H1, Loading, MasteryPill, Pill, StatusPill, TierPill, inputCls } from "@/components/gate-hub/ui";
import { SUBJECTS, chapterById } from "@/lib/gate27/syllabus";
import { byChapter, chapterPriorities, masteryOf } from "@/lib/gate27/engine/analytics";
import { LESSONS } from "@/lib/gate27/lessons";
import { cn } from "@/lib/cn";

export default function ChaptersPage() {
  const { store, hydrated, pyqs } = useHub();
  const [sort, setSort] = useState<"priority" | "subject">("priority");
  const [q, setQ] = useState("");
  const list = useMemo(() => chapterPriorities(store, pyqs), [store, pyqs]);
  if (!hydrated) return <Loading />;

  const ql = q.toLowerCase();
  const rows = list
    .filter((p) => !ql || p.chapter.name.toLowerCase().includes(ql) || p.chapter.topics.some((t) => t.toLowerCase().includes(ql)))
    .sort((a, b) => sort === "priority" ? b.score - a.score : SUBJECTS.findIndex((s) => s.code === a.chapter.subject) - SUBJECTS.findIndex((s) => s.code === b.chapter.subject));

  return (
    <div className="space-y-6">
      <H1 sub="P0 = earliest attention, P1 = next, P2 = remaining syllabus (fast pass first, never excluded). Ranking uses marks in the indexed official papers, recency, foundation/dependency value, your status and accuracy, and study time. Past frequency is not a guarantee of repetition.">Chapters & priority</H1>
      <div className="flex flex-wrap items-end gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chapter or topic…" aria-label="Search chapters" className={cn(inputCls, "max-w-sm")} />
        <div className="flex gap-1 rounded-xl border border-border p-1 text-sm" role="group" aria-label="Sort">
          {(["priority", "subject"] as const).map((s) => (
            <button key={s} onClick={() => setSort(s)} aria-pressed={sort === s} className={cn("rounded-lg px-3 py-1.5 font-bold capitalize", sort === s ? "bg-accent text-white" : "text-gray-400")}>{s}</button>
          ))}
        </div>
      </div>
      <Card className="overflow-x-auto p-0 md:p-0">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-gray-500">
            <tr className="border-b border-border">
              <th className="p-3">Chapter</th><th className="p-3">Priority</th><th className="p-3">Status</th><th className="p-3 text-right">PYQs</th><th className="p-3 text-right">Marks</th><th className="p-3 text-right">Study h</th><th className="p-3">Mastery</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const c = p.chapter;
              const prog = store.chapters[c.id];
              return (
                <tr key={c.id} className="border-b border-border/50 align-top">
                  <td className="p-3">
                    <Link href={`/gate-hub/chapters/${c.id}`} className="font-semibold text-card-foreground hover:underline">{c.name}</Link>
                    <p className="text-xs text-gray-500">{SUBJECTS.find((s) => s.code === c.subject)?.short}{c.prereqs.length ? ` · needs ${c.prereqs.map((x) => chapterById(x)?.name).join(", ")}` : ""}</p>
                    <p className="text-[11px] text-gray-600">{p.reasons.slice(0, 3).join(" · ")}</p>
                  </td>
                  <td className="p-3"><TierPill tier={p.tier} /></td>
                  <td className="p-3"><StatusPill status={prog.status} /></td>
                  <td className="p-3 text-right font-mono">{p.hist.questions}</td>
                  <td className="p-3 text-right font-mono">{p.hist.marks}</td>
                  <td className="p-3 text-right font-mono">{c.estHours}</td>
                  <td className="p-3"><span className="flex flex-wrap gap-1"><MasteryPill m={masteryOf(prog, byChapter(store, c.id))} />{LESSONS[c.id] && <Pill className="border-indigo-500/40 text-indigo-300">lesson</Pill>}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
