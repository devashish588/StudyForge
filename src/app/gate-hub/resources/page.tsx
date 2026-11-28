"use client";

import React from "react";
import { ExternalLink } from "lucide-react";
import { useHub } from "@/components/gate-hub/HubProvider";
import { Card, H1, Pill, Section } from "@/components/gate-hub/ui";
import { DATES, OFFICIAL, PAPERS } from "@/lib/gate27/exam";
import { fmtDate } from "@/lib/gate27/engine/dates";

const L = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sky-300 hover:underline">{children}<ExternalLink className="h-3 w-3" /></a>
);
const OFF = <Pill className="border-emerald-500/40 text-emerald-300">Official</Pill>;
const STD = <Pill className="border-sky-500/40 text-sky-300">Standard textbook</Pill>;
const TP = <Pill className="border-amber-500/40 text-amber-300">Third-party</Pill>;

const BOOKS: [string, string][] = [
  ["Discrete Mathematics", "K. H. Rosen — Discrete Mathematics and Its Applications"],
  ["Engineering Mathematics", "E. Kreyszig — Advanced Engineering Mathematics; S. Ross — A First Course in Probability"],
  ["Digital Logic", "M. Morris Mano — Digital Design"],
  ["COA", "Hamacher et al. — Computer Organization; Patterson & Hennessy — Computer Organization and Design"],
  ["Programming & DS", "Kernighan & Ritchie — The C Programming Language"],
  ["Algorithms", "Cormen, Leiserson, Rivest, Stein — Introduction to Algorithms"],
  ["TOC", "Hopcroft, Motwani, Ullman — Introduction to Automata Theory, Languages, and Computation"],
  ["Compiler Design", "Aho, Lam, Sethi, Ullman — Compilers: Principles, Techniques, and Tools"],
  ["Operating Systems", "Silberschatz, Galvin, Gagne — Operating System Concepts"],
  ["Databases", "Korth, Silberschatz, Sudarshan — Database System Concepts"],
  ["Computer Networks", "Kurose & Ross — Computer Networking: A Top-Down Approach"],
];

export default function ResourcesPage() {
  const { pyqs } = useHub();
  return (
    <div className="space-y-8">
      <H1 sub="Every link is labelled by reliability. Official = GATE / organising IIT domains.">Resources</H1>

      <Section title="Official GATE 2027">
        <Card>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex flex-wrap items-center gap-2">{OFF}<L href={OFFICIAL.site}>GATE 2027 website (IIT Madras)</L></li>
            <li className="flex flex-wrap items-center gap-2">{OFF}<L href={OFFICIAL.csSyllabusPdf}>CS syllabus 2027 (PDF)</L> · <L href={OFFICIAL.gaSyllabusPdf}>GA syllabus (PDF)</L> · <L href={OFFICIAL.syllabusPage}>syllabus page</L></li>
            <li className="flex flex-wrap items-center gap-2">{OFF}<L href={OFFICIAL.patternPage}>Question paper pattern</L> · <L href={OFFICIAL.brochure}>Information brochure</L></li>
            <li className="flex flex-wrap items-center gap-2">{OFF}<L href={OFFICIAL.notificationsPage}>Notifications</L> · <L href={OFFICIAL.importantDatesPage}>Important dates</L></li>
            <li className="flex flex-wrap items-center gap-2">{OFF}<L href={OFFICIAL.mockTestsPage}>Official mock tests</L>: <L href={OFFICIAL.mockCS1}>CS-1</L> · <L href={OFFICIAL.mockCS2}>CS-2</L></li>
            <li className="flex flex-wrap items-center gap-2">{OFF}<L href={OFFICIAL.downloadPage}>Previous papers & keys (download page)</L> · <L href={OFFICIAL.bulkPapers}>2007–2026 bulk archive</L></li>
          </ul>
          <p className="mt-3 text-xs text-gray-500">Exam days {DATES.examDays.map((d) => fmtDate(d)).join(", ")} · sessions 9:30–12:30 and 14:30–17:30 · results {fmtDate(DATES.results, { day: "numeric", month: "short", year: "numeric" })}. CS paper date/session: not announced as of 29 Nov 2026. Researched 29 Nov 2026.</p>
        </Card>
      </Section>

      <Section title="Previous-year papers & answer keys">
        <Card className="overflow-x-auto p-0 md:p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-gray-500"><tr className="border-b border-border"><th className="p-3">Paper</th><th className="p-3">Organiser</th><th className="p-3">In app</th><th className="p-3">Official files</th></tr></thead>
            <tbody>
              {PAPERS.map((p) => {
                const n = pyqs.filter((q) => q.year === p.year && q.set === p.set);
                const keyed = n.filter((q) => q.answer || q.marksToAll).length;
                return (
                  <tr key={p.label} className="border-b border-border/50">
                    <td className="p-3 font-semibold text-card-foreground">{p.label}</td>
                    <td className="p-3 text-gray-400">{p.organiser}</td>
                    <td className="p-3">{n.length ? <span className="text-gray-300">{n.length} Qs · {keyed} keyed{keyed < n.length && <span className="text-amber-300"> · {n.length - keyed} without key</span>}</span> : <span className="text-amber-300">Missing — not indexed</span>}</td>
                    <td className="p-3 text-gray-400">{p.qp ? <L href={p.qp}>paper</L> : <L href={OFFICIAL.bulkPapers}>bulk archive</L>}{p.key && <> · <L href={p.key}>key</L></>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </Section>

      <Section title="Recommended practice">
        <Card className="space-y-2 text-sm text-gray-300">
          <p className="flex flex-wrap items-center gap-2">{TP}<L href="https://gateoverflow.in/">GATE Overflow</L> — community solutions and discussion for PYQs. Explanations are third-party; verify answers against official keys.</p>
          <p className="flex flex-wrap items-center gap-2"><Pill className="border-sky-500/40 text-sky-300">IIT/IISc courses</Pill><L href="https://nptel.ac.in/">NPTEL</L> — IIT/IISc lecture courses for most subjects.</p>
        </Card>
      </Section>

      <Section title="Standard textbooks">
        <Card><ul className="space-y-1.5 text-sm text-gray-300">{BOOKS.map(([s, b]) => <li key={s} className="flex flex-wrap items-center gap-2">{STD}<b className="text-card-foreground">{s}:</b> {b}</li>)}</ul></Card>
      </Section>
    </div>
  );
}
