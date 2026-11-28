"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, ShieldCheck } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Bar, Card, H1, Loading, MasteryPill, Pill, StatusPill, TierPill } from "@/components/gate-hub/ui";
import { CHAPTERS, SUBJECTS } from "@/lib/gate27/syllabus";
import { accuracyOf, byChapter, bySubject, chapterCompletion, chapterPriorities, masteryOf, overallCompletion } from "@/lib/gate27/engine/analytics";
import { setChapter } from "@/lib/gate27/actions";
import { isDue } from "@/lib/gate27/engine/revision";
import type { ChapterStatus } from "@/lib/gate27/types";
import { cn } from "@/lib/cn";

const STATUSES: { v: ChapterStatus; label: string }[] = [
  { v: "not_started", label: "Not started" }, { v: "in_progress", label: "In progress" }, { v: "weak", label: "Weak" }, { v: "completed", label: "Completed" },
];

export default function SubjectsPage() {
  const { store, hydrated, today, pyqs, update } = useHub();
  const [open, setOpen] = useState<Record<string, boolean>>({ DBMS: true });
  const pri = useMemo(() => new Map(chapterPriorities(store, pyqs).map((p) => [p.chapter.id, p])), [store, pyqs]);
  if (!hydrated) return <Loading />;

  return (
    <div className="space-y-8">
      <H1 sub="Every official GATE 2027 CS syllabus topic, grouped into chapters. Audit each chapter honestly: lecture coverage is not exam readiness. A chapter is only “Mastered” after independent, key-checked solving.">Subjects</H1>

      <div className="space-y-4">
        {SUBJECTS.map((s) => {
          const chs = CHAPTERS.filter((c) => c.subject === s.code);
          const acc = accuracyOf(bySubject(store, s.code));
          const comp = overallCompletion(store, s.code);
          const pyqN = pyqs.filter((p) => p.subject === s.code).length;
          const audited = chs.filter((c) => store.chapters[c.id]?.audited).length;
          const dueN = chs.filter((c) => { const r = store.revisions[`chapter:${c.id}`]; return r && isDue(r, today); }).length;
          const isOpen = !!open[s.code];
          return (
            <Card key={s.code} className="p-0 md:p-0">
              <button id={s.code} onClick={() => setOpen((o) => ({ ...o, [s.code]: !isOpen }))} aria-expanded={isOpen} className="flex w-full flex-col gap-2 p-4 text-left md:p-5">
                <div className="flex w-full items-center justify-between gap-3">
                  <span className="flex items-center gap-2 font-bold text-card-foreground">{isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}{s.name}</span>
                  <span className="flex flex-wrap justify-end gap-1.5 text-xs text-gray-400">
                    <Pill className="border-border">{chs.length} chapters</Pill>
                    <Pill className="border-border">{pyqN} PYQs</Pill>
                    <Pill className="border-border">{acc.accuracy === null ? "no attempts" : `${acc.accuracy}% acc`}</Pill>
                    {dueN > 0 && <StatusPill status="revision_due" />}
                  </span>
                </div>
                <Bar value={comp * 100} tone={comp >= 0.9 ? "good" : "accent"} />
                <span className="text-xs text-gray-500">{Math.round(comp * 100)}% covered · audited {audited}/{chs.length} · {s.section} · profile: {s.declaredStatus}</span>
              </button>
              {isOpen && (
                <ul className="divide-y divide-border/60 border-t border-border">
                  {chs.map((c) => {
                    const p = store.chapters[c.id];
                    const pr = pri.get(c.id)!;
                    const a = accuracyOf(byChapter(store, c.id));
                    const mastery = masteryOf(p, byChapter(store, c.id));
                    const rev = store.revisions[`chapter:${c.id}`];
                    const set = (patch: Parameters<typeof setChapter>[2]) => update((st) => setChapter(st, c.id, patch, today));
                    return (
                      <li key={c.id} className="space-y-2 p-4 md:px-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link href={`/gate-hub/chapters/${c.id}`} className="font-semibold text-card-foreground hover:underline">{c.name}</Link>
                          <span className="flex flex-wrap items-center gap-1.5">
                            <TierPill tier={pr.tier} />
                            <StatusPill status={p.status} />
                            {rev && isDue(rev, today) && <StatusPill status="revision_due" />}
                            <MasteryPill m={mastery} />
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">{c.topics.join(" · ")}</p>
                        <p className="text-xs text-gray-500">{pr.hist.questions} PYQs / {pr.hist.marks} marks indexed · accuracy {a.accuracy === null ? "—" : `${a.accuracy}% (${a.checked})`} · coverage {Math.round(chapterCompletion(store, c.id) * 100)}%</p>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <select aria-label={`Status of ${c.name}`} value={p.status} onChange={(e) => set({ status: e.target.value as ChapterStatus })} className="min-h-[34px] rounded-lg border border-border bg-surface px-2 text-card-foreground">
                            {STATUSES.map((x) => <option key={x.v} value={x.v}>{x.label}</option>)}
                          </select>
                          <label className="flex items-center gap-1 text-gray-400">Lectures
                            <input type="number" min={0} max={100} step={10} value={p.lecturePct} onChange={(e) => set({ lecturePct: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} className="w-16 rounded-lg border border-border bg-surface px-2 py-1 text-right text-card-foreground" aria-label="Lecture coverage percent" />%
                          </label>
                          <label className="flex items-center gap-1 text-gray-400">Confidence
                            <select value={p.confidence} onChange={(e) => set({ confidence: Number(e.target.value) })} className="min-h-[30px] rounded-lg border border-border bg-surface px-1 text-card-foreground" aria-label="Confidence 1 to 5">
                              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                            </select>
                          </label>
                          <button onClick={() => set({ audited: !p.audited })} aria-pressed={p.audited}
                            className={cn("inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 font-bold", p.audited ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-amber-500/40 text-amber-300")}>
                            <ShieldCheck className="h-3.5 w-3.5" /> {p.audited ? "Audited" : "Mark audited"}
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-600">Priority: {pr.reasons.join(" · ")}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
