"use client";

import React, { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Btn, Card, Field, H1, Loading, Section, inputCls } from "@/components/gate-hub/ui";
import { CORRUPT_KEY, download, emptyStore, normalise, parseCsv, rowsToPyqs, toCsv } from "@/lib/gate27/store";
import { CHAPTERS, chapterById } from "@/lib/gate27/syllabus";
import { DATES } from "@/lib/gate27/exam";
import type { GateStore } from "@/lib/gate27/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function SettingsPage() {
  const { store, hydrated, update, replace, today, pyqs } = useHub();
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<GateStore | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pyqRef = useRef<HTMLInputElement>(null);
  if (!hydrated) return <Loading />;
  const st = store.settings;
  const set = (patch: Partial<GateStore["settings"]>) => update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));

  const backup = () => download(`gate-hub-backup-${today}.json`, JSON.stringify(store, null, 1));
  const csv = (name: string, rows: Record<string, unknown>[]) => rows.length ? download(`gate-hub-${name}-${today}.csv`, toCsv(rows), "text/csv") : setMsg(`Nothing to export for ${name}.`);

  const onImport = async (f: File) => {
    try {
      const parsed = normalise(JSON.parse(await f.text()));
      setPending(parsed);
      setMsg(null);
    } catch (e) { setMsg(`Import rejected: ${e instanceof Error ? e.message : "invalid file"}. Nothing was changed.`); }
  };

  const onPyqImport = async (f: File) => {
    try {
      const text = await f.text();
      const rows = f.name.toLowerCase().endsWith(".json") ? (JSON.parse(text) as Record<string, unknown>[]) : parseCsv(text);
      if (!Array.isArray(rows)) throw new Error("expected an array of rows");
      const { ok, rejected } = rowsToPyqs(rows, new Set(CHAPTERS.map((c) => c.id)));
      const existing = new Set([...pyqs.map((p) => p.id)]);
      const fresh = ok.filter((p) => !existing.has(p.id));
      update((s) => ({ ...s, customPyqs: [...s.customPyqs, ...fresh] }));
      setMsg(`Imported ${fresh.length} new questions · ${ok.length - fresh.length} duplicates skipped · ${rejected} invalid rows rejected.`);
    } catch (e) { setMsg(`PYQ import failed: ${e instanceof Error ? e.message : "invalid file"}.`); }
  };

  const recover = () => {
    try {
      const raw = localStorage.getItem(CORRUPT_KEY);
      if (!raw) { setMsg("No unreadable copy is stored."); return; }
      download(`gate-hub-unreadable-copy-${today}.json`, raw);
      setMsg("Downloaded the unreadable copy for manual repair.");
    } catch { setMsg("Browser storage not available."); }
  };

  return (
    <div className="space-y-8">
      <H1 sub="Your GATE CSE Hub progress is saved in this browser (it never touches the main StudyForge database). Export a backup regularly — especially before clearing browser data or switching devices.">Settings</H1>
      {msg && <p role="status" className="rounded-xl border border-border bg-border/20 p-3 text-sm text-gray-300">{msg}</p>}

      <Section title="Exam">
        <Card className="grid gap-4 md:grid-cols-3">
          <Field label="My CS paper date (from admit card)">
            <input type="date" min={DATES.windowStart} max={DATES.windowEnd} value={st.examDate ?? ""} onChange={(e) => set({ examDate: e.target.value || null })} className={inputCls} />
          </Field>
          <Field label="Session">
            <select value={st.examSession ?? ""} onChange={(e) => set({ examSession: e.target.value || null })} className={inputCls}>
              <option value="">Not announced</option><option value="Forenoon">Forenoon (9:30–12:30)</option><option value="Afternoon">Afternoon (14:30–17:30)</option>
            </select>
          </Field>
          <Field label="Target marks (out of 100)">
            <input type="number" min={30} max={100} value={st.targetMarks} onChange={(e) => set({ targetMarks: Math.max(30, Math.min(100, Number(e.target.value) || 72)) })} className={inputCls} />
          </Field>
          <p className="text-xs text-gray-500 md:col-span-3">Official exam days: 6, 7, 13, 14, 20, 21 Feb 2027. Leave the date empty until it is officially confirmed — the plan then runs to the end of the window. The 70–75 target is an aspirational planning number; it does not guarantee any percentile.</p>
        </Card>
      </Section>

      <Section title="Study hours">
        <Card className="grid gap-4 md:grid-cols-3">
          <Field label="Weekday minutes"><input type="number" min={30} max={600} step={10} value={st.weekdayMinutes} onChange={(e) => set({ weekdayMinutes: Math.max(30, Math.min(600, Number(e.target.value) || 140)) })} className={inputCls} /></Field>
          <Field label="Light day / weekend minutes"><input type="number" min={30} max={720} step={10} value={st.weekendMinutes} onChange={(e) => set({ weekendMinutes: Math.max(30, Math.min(720, Number(e.target.value) || 300)) })} className={inputCls} /></Field>
          <div>
            <p className="type-label mb-1">Light days</p>
            <div className="flex flex-wrap gap-1">{DAYS.map((d, i) => <label key={d} className="flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs text-gray-300"><input type="checkbox" checked={st.weekendDays.includes(i)} onChange={(e) => set({ weekendDays: e.target.checked ? [...st.weekendDays, i] : st.weekendDays.filter((x) => x !== i) })} />{d}</label>)}</div>
          </div>
          <p className="text-xs text-gray-500 md:col-span-3">Changes apply to newly generated days (Roadmap → Regenerate) and to the week-by-week simulation immediately.</p>
        </Card>
      </Section>

      <Section title="Backup & export">
        <Card className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Btn onClick={backup}><Download className="h-4 w-4" /> Full backup (JSON)</Btn>
            <Btn variant="secondary" onClick={() => csv("attempts", store.attempts.map((a) => ({ ...a })))}>Attempts CSV</Btn>
            <Btn variant="secondary" onClick={() => csv("chapters", CHAPTERS.map((c) => ({ chapter: c.id, name: c.name, subject: c.subject, ...store.chapters[c.id], topicsDone: store.chapters[c.id].topicsDone.join(" | ") })))}>Chapters CSV</Btn>
            <Btn variant="secondary" onClick={() => csv("mocks", store.mocks.map((m) => ({ title: m.title, finished: m.finishedAt, score: m.score, max: m.maxScore, correct: m.correct, incorrect: m.incorrect, unattempted: m.unattempted, negative: m.negative, usedSec: m.usedSec })))}>Mocks CSV</Btn>
            <Btn variant="secondary" onClick={() => csv("pyq-index", pyqs.map((p) => ({ ...p })))}>PYQ index CSV</Btn>
            <Btn variant="secondary" onClick={() => csv("notes", store.notes.map((n) => ({ chapter: n.chapter ? chapterById(n.chapter)?.name : "", title: n.title, body: n.body, updated: n.updatedAt })))}>Notes CSV</Btn>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ""; }} />
            <Btn variant="secondary" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Restore from backup…</Btn>
            <Btn variant="ghost" onClick={recover}>Recover unreadable copy</Btn>
          </div>
          {pending && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-sm text-gray-300">
              <p className="font-bold text-amber-300">Replace current progress with this backup?</p>
              <p className="mt-1">Backup: {pending.attempts.length} attempts · {pending.mocks.length} tests · {pending.notes.length} notes · {Object.values(pending.chapters).filter((c) => c.status === "completed").length} completed chapters.</p>
              <p>Current: {store.attempts.length} attempts · {store.mocks.length} tests · {store.notes.length} notes. A backup of the current state downloads first.</p>
              <div className="mt-2 flex gap-2"><Btn variant="danger" onClick={() => { backup(); replace(pending); setPending(null); setMsg("Backup restored."); }}>Replace</Btn><Btn variant="ghost" onClick={() => setPending(null)}>Cancel</Btn></div>
            </div>
          )}
        </Card>
      </Section>

      <Section title="Import more PYQ metadata">
        <Card className="space-y-3 text-sm text-gray-300">
          <p>Add papers that are not indexed yet (for example from an official answer key). CSV or JSON with columns: <code className="text-xs">year, set, qno, marks, type, answer, answerSource, chapter, subject, subtopic, hint, url</code>. Rows with an unknown chapter id, invalid marks/type, or a duplicate ID are rejected. Use <code className="text-xs">answerSource=official-key</code> only for answers copied from an official key.</p>
          <input ref={pyqRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPyqImport(f); e.target.value = ""; }} />
          <div className="flex flex-wrap gap-2"><Btn variant="secondary" onClick={() => pyqRef.current?.click()}><Upload className="h-4 w-4" /> Import PYQ CSV/JSON…</Btn><span className="self-center text-xs text-gray-500">{store.customPyqs.length} imported so far</span></div>
        </Card>
      </Section>

      <Section title="Danger zone">
        <Card className="space-y-2 border-rose-500/30">
          <p className="text-sm text-gray-400">Reset clears all GATE CSE Hub progress in this browser. A backup downloads first. Other StudyForge data is not affected.</p>
          <Btn variant="danger" onClick={() => { const t = window.prompt("Type RESET to clear all GATE CSE Hub progress (a backup downloads first)."); if (t === "RESET") { backup(); replace(emptyStore()); setMsg("Progress reset. Your backup was downloaded."); } }}>Reset GATE CSE Hub progress</Btn>
        </Card>
      </Section>
    </div>
  );
}
