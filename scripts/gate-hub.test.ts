// GATE CSE Hub — module tests. Run: npm run test:gate-hub (exits non-zero on failure).
import { CHAPTERS, SUBJECTS } from "../src/lib/gate27/syllabus";
import { PYQS } from "../src/lib/gate27/pyqs";
import { PAPERS, PATTERN } from "../src/lib/gate27/exam";
import { evaluate, parseNatKey, normaliseOptions } from "../src/lib/gate27/engine/marking";
import { LADDER, newCard, review } from "../src/lib/gate27/engine/revision";
import { emptyStore, normalise, parseCsv, rowsToPyqs, toCsv } from "../src/lib/gate27/store";
import { recordAttempt, finishMock, setChapter, updateTask, savePlan, applyAttempt, buildAttempt } from "../src/lib/gate27/actions";
import { generateDayPlan, phaseOn, simulateRoadmap, chapterQueue } from "../src/lib/gate27/engine/planner";
import { masteryOf, chapterPriorities, accuracyOf, overallCompletion } from "../src/lib/gate27/engine/analytics";
import { pyqToRunnable } from "../src/lib/gate27/pyqs";
import { practiceToRunnable, ALL_PRACTICE, GA_BANK } from "../src/lib/gate27/practice";
import { LESSONS } from "../src/lib/gate27/lessons";
import type { RunnableQuestion } from "../src/lib/gate27/types";

let failures = 0;
const check = (label: string, cond: boolean, extra = "") => {
  if (!cond) { failures++; console.error(`FAIL: ${label} ${extra}`); } else console.log(`ok: ${label}`);
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

// ---------------- 1. official syllabus coverage ----------------
// Every item of the official GATE 2027 CS + GA syllabus (CS_GATE2027_Syllabus.pdf, GA_GATE2027_Syllabus.pdf)
// must be represented by at least one chapter topic. Matching is on a distinctive keyword per item.
const OFFICIAL_ITEMS: [string, string][] = [
  ["Propositional logic", "propositional"], ["First order logic", "first order"], ["Sets", "sets"], ["Relations", "relations"], ["Functions", "functions"],
  ["Partial orders", "partial orders"], ["Lattices", "lattices"], ["Monoids", "monoids"], ["Groups", "groups"],
  ["Graphs: connectivity", "connectivity"], ["Matching", "matching"], ["Colouring", "colouring"],
  ["Combinatorics: counting", "counting"], ["Recurrence relations", "recurrence relations"], ["Generating functions", "generating functions"],
  ["Matrices", "matrices"], ["Determinants", "determinants"], ["System of linear equations", "system of linear equations"], ["Eigenvalues and eigenvectors", "eigenvalues"], ["LU decomposition", "lu decomposition"],
  ["Limits, continuity, differentiability", "differentiability"], ["Maxima and minima", "maxima and minima"], ["Mean value theorem", "mean value theorem"], ["Integration", "integration"],
  ["Random variables", "random variables"], ["Uniform/normal/exponential/Poisson/binomial", "poisson"], ["Mean, median, mode, SD", "standard deviation"], ["Conditional probability and Bayes", "bayes"],
  ["Boolean algebra", "boolean algebra"], ["Minimization: algebraic", "algebraic technique"], ["Karnaugh map", "karnaugh"], ["Tabular method", "tabular"],
  ["Design of combinational circuits", "design of combinational"], ["Design of sequential circuits", "design of sequential"], ["Number representation", "number representation"], ["Fixed and floating point arithmetic", "floating point"],
  ["Instruction set", "instruction set"], ["Addressing modes", "addressing modes"], ["Design of ALU", "arithmetic and logic unit"], ["Control unit hardwired", "hardwired"], ["Control unit microprogrammed", "microprogrammed"],
  ["Memory interfacing", "memory interfacing"], ["Memory hierarchy performance", "hierarchy: performance"], ["Cache memory mapping", "cache memory mapping"], ["I/O interrupt", "interrupt"], ["DMA", "dma"],
  ["Instruction pipelining", "instruction pipelining"], ["Pipeline hazards", "pipeline hazards"],
  ["Programming in C", "programming in c"], ["Recursion", "recursion"], ["Arrays", "arrays"], ["Stacks", "stacks"], ["Queues", "queues"], ["Linked lists", "linked lists"], ["Trees", "trees"], ["Binary search trees", "binary search trees"], ["Binary heaps", "binary heaps"], ["Graphs (DS)", "graphs"],
  ["Searching", "searching"], ["Sorting", "sorting"], ["Hashing", "hashing"], ["Asymptotic worst case time and space", "asymptotic worst case"], ["Greedy", "greedy"], ["Dynamic programming", "dynamic programming"], ["Divide and conquer", "divide and conquer"],
  ["Graph traversals", "graph traversals"], ["Minimum spanning trees", "minimum spanning trees"], ["Shortest paths", "shortest paths"],
  ["Regular expressions and finite automata", "regular expressions and finite automata"], ["CFG and PDA", "push-down automata"], ["Regular languages", "regular languages"], ["Context-free languages", "context-free languages"], ["Pumping lemma", "pumping lemma"], ["Turing machines", "turing machines"], ["Undecidability", "undecidability"],
  ["Lexical analysis", "lexical analysis"], ["Parsing", "parsing"], ["Syntax directed translation", "syntax directed translation"], ["Runtime environments", "runtime environments"], ["Intermediate code generation", "intermediate code generation"], ["Local optimisation", "local optimisation"], ["Constant propagation", "constant propagation"], ["Liveness analysis", "liveness analysis"], ["Common sub expression elimination", "common sub expression elimination"],
  ["System calls", "system calls"], ["Processes", "processes"], ["Threads", "threads"], ["Inter-process communication", "inter-process communication"], ["Concurrency and synchronization", "concurrency and synchronization"], ["Deadlock", "deadlock"], ["CPU scheduling", "cpu scheduling"], ["I/O scheduling", "i/o scheduling"], ["Memory management", "memory management"], ["Virtual memory", "virtual memory"], ["File systems", "file systems"],
  ["ER-model", "er-model"], ["Relational algebra", "relational algebra"], ["Tuple calculus", "tuple calculus"], ["SQL", "sql"], ["Integrity constraints", "integrity constraints"], ["Normal forms", "normal forms"], ["File organization", "file organization"], ["Indexing (B and B+ trees)", "b+ trees"], ["Transactions and concurrency control", "transactions and concurrency control"],
  ["Principles of layering", "principles of layering"], ["Switching: circuit, packet, virtual circuit", "virtual circuit"], ["Performance metrics", "performance metrics"], ["DLL error detection", "error detection"], ["Medium Access Control", "medium access control"], ["Ethernet", "ethernet"],
  ["Distance vector routing", "distance vector"], ["Link state routing", "link state"], ["IPv4 fragmentation", "fragmentation"], ["CIDR notation", "cidr"], ["NAT", "network address translation"], ["TCP flow control", "flow control"], ["TCP congestion control", "congestion control"], ["Socket API", "socket api"], ["DNS", "dns"], ["HTTP", "http"],
  ["GA grammar", "grammar"], ["GA vocabulary", "vocabulary"], ["Reading and comprehension", "reading and comprehension"], ["Narrative sequencing", "narrative sequencing"], ["Data interpretation", "data interpretation"], ["2D/3D plots, maps, tables", "maps, and tables"], ["Numerical computation", "numerical computation"], ["Mensuration and geometry", "mensuration"], ["Elementary statistics and probability", "elementary statistics"],
  ["Deduction and induction", "deduction and induction"], ["Analogy", "analogy"], ["Numerical relations", "numerical relations"], ["Transformation of shapes", "transformation of shapes"], ["Paper folding, cutting, patterns", "paper folding"],
];
const allTopics = CHAPTERS.flatMap((c) => c.topics.map((t) => t.toLowerCase()));
for (const [label, kw] of OFFICIAL_ITEMS) check(`syllabus covers: ${label}`, allTopics.some((t) => t.includes(kw)));
// Topics removed in 2027 must NOT be listed as syllabus topics.
for (const removed of ["smtp", "ftp", "udp", "arp", "dhcp", "icmp", "bridging", "framing", "flooding"]) {
  check(`2027-removed topic absent from topics: ${removed}`, !allTopics.some((t) => new RegExp(`\\b${removed}\\b`).test(t)));
}

// ---------------- 2. hierarchy integrity ----------------
const ids = CHAPTERS.map((c) => c.id);
check("chapter ids unique", new Set(ids).size === ids.length);
check("every chapter belongs to a subject", CHAPTERS.every((c) => SUBJECTS.some((s) => s.code === c.subject)));
check("every subject has chapters", SUBJECTS.every((s) => CHAPTERS.some((c) => c.subject === s.code)));
check("prerequisites exist", CHAPTERS.every((c) => c.prereqs.every((p) => ids.includes(p))));
check("lessons map to real chapters", Object.keys(LESSONS).every((k) => ids.includes(k)));

// ---------------- 3. PYQ data integrity ----------------
const pyqIds = PYQS.map((p) => p.id);
check("no duplicate PYQ ids", new Set(pyqIds).size === pyqIds.length);
check("every PYQ chapter is valid", PYQS.every((p) => ids.includes(p.chapter) || p.chapter === "out-of-syllabus" || p.chapter === "unclassified"));
check("every PYQ has marks 1/2 and a valid type", PYQS.every((p) => (p.marks === 1 || p.marks === 2) && ["MCQ", "MSQ", "NAT"].includes(p.type)));
check("authenticity A only with official key", PYQS.every((p) => p.authenticity !== "A" || p.answerSource === "official-key"));
check("no PYQ claims a GATE Overflow answer without a source", PYQS.every((p) => p.answerSource !== "gateoverflow" || p.authenticity === "B"));
const papers = new Map<string, typeof PYQS>();
PYQS.forEach((p) => { const k = `${p.year}-${p.set}`; papers.set(k, [...(papers.get(k) ?? []), p]); });
for (const [k, list] of papers) {
  check(`paper ${k}: 65 questions`, list.length === PATTERN.questions, `(${list.length})`);
  check(`paper ${k}: 100 marks`, list.reduce((a, p) => a + p.marks, 0) === PATTERN.totalMarks);
  check(`paper ${k}: GA = 15 marks`, list.filter((p) => p.section === "GA").reduce((a, p) => a + p.marks, 0) === PATTERN.marks.GA);
  check(`paper ${k}: listed in PAPERS index`, PAPERS.some((x) => `${x.year}-${x.set}` === k));
}
check("practice ids unique", new Set(ALL_PRACTICE.map((p) => p.id)).size === ALL_PRACTICE.length);
check("practice items all marked D", ALL_PRACTICE.every((p) => p.authenticity === "D"));
check("practice MCQ answers are a single option", ALL_PRACTICE.filter((p) => p.type === "MCQ").every((p) => /^[A-D]$/.test(p.answer)));
check("practice MCQ/MSQ have 4 options", ALL_PRACTICE.filter((p) => p.type !== "NAT").every((p) => p.options?.length === 4));
check("GA bank has ≥ 20 items", GA_BANK.length >= 20);

// ---------------- 4. official marking ----------------
const mcq1 = { type: "MCQ" as const, marks: 1, answer: "B" };
const mcq2 = { type: "MCQ" as const, marks: 2, answer: "C" };
check("MCQ 1-mark correct = +1", evaluate(mcq1, "B").marks === 1);
check("MCQ 1-mark wrong = −1/3", near(evaluate(mcq1, "A").marks, -1 / 3));
check("MCQ 2-mark wrong = −2/3", near(evaluate(mcq2, "A").marks, -2 / 3));
check("MCQ unanswered = 0", evaluate(mcq2, "").marks === 0);
const msq = { type: "MSQ" as const, marks: 2, answer: "A;C" };
check("MSQ exact set = full marks", evaluate(msq, "C;A").marks === 2);
check("MSQ subset = 0 (no partial)", evaluate(msq, "A").marks === 0 && evaluate(msq, "A").correct === false);
check("MSQ superset = 0, no negative", evaluate(msq, "A;B;C").marks === 0);
const nat = { type: "NAT" as const, marks: 2, answer: "4.24:4.26" };
check("NAT in range correct", evaluate(nat, "4.25").correct === true);
check("NAT boundary inclusive", evaluate(nat, "4.26").correct === true);
check("NAT out of range = 0, no negative", evaluate(nat, "4.3").marks === 0);
check("NAT exact key", evaluate({ type: "NAT", marks: 1, answer: "5" }, "5.0").correct === true);
check("alternative keys accepted", evaluate({ type: "NAT", marks: 2, answer: "3.7:3.8|4.0:4.1" }, "4.05").correct === true);
check("alternative MSQ keys", evaluate({ type: "MSQ", marks: 2, answer: "A;C;D|C;D" }, "C;D").correct === true);
check("MCQ two accepted letters", evaluate({ type: "MCQ", marks: 1, answer: "C;D" }, "D").correct === true);
check("marks to all awards full marks", evaluate({ type: "MCQ", marks: 1, answer: null, marksToAll: true }, "A").marks === 1);
check("no key ⇒ unchecked, 0 marks", evaluate({ type: "MCQ", marks: 1, answer: null }, "A").correct === null);
check("parseNatKey range", JSON.stringify(parseNatKey("1.5:1.2")) === "[1.2,1.5]");
check("normaliseOptions", normaliseOptions("c, a ,A") === "A;C");

// ---------------- 5. revision ladder ----------------
check("ladder is 1,3,7,14,30", LADDER.join(",") === "1,3,7,14,30");
let card = newCard("question", "x", "2026-12-01");
check("new card due after 1 day", card.due === "2026-12-02");
card = review(card, true, "2026-12-02");
check("pass → 3 days", card.intervalDays === 3 && card.due === "2026-12-05");
card = review(card, true, "2026-12-05");
check("pass → 7 days", card.intervalDays === 7);
card = review(card, true, "2026-12-12");
check("3rd consecutive pass skips a step (→ 30)", card.intervalDays === 30, `got ${card.intervalDays}`);
card = review(card, false, "2027-01-11");
check("fail resets to 1 day", card.intervalDays === 1 && card.step === 0 && card.due === "2027-01-12");

// ---------------- 6. attempts, mocks, mastery ----------------
const s0 = emptyStore();
const keyedPyq = PYQS.find((p) => p.chapter === "db-normal" && p.type === "MCQ" && p.answer && !p.answer.includes("|"))!;
check("found a keyed DBMS normal-form MCQ", !!keyedPyq);
const rq = pyqToRunnable(keyedPyq);
const wrongLetter = ["A", "B", "C", "D"].find((l) => !keyedPyq.answer!.includes(l))!;
const r1 = recordAttempt(s0, rq, wrongLetter, { mode: "topic", timeSec: 90, today: "2026-12-03" });
check("wrong attempt stored with negative marks", r1.store.attempts.length === 1 && r1.attempt.correct === false && r1.attempt.marks < 0);
check("wrong attempt creates question revision card due tomorrow", r1.store.revisions[`q:${rq.id}`]?.due === "2026-12-04");
check("chapter card created", !!r1.store.revisions["chapter:db-normal"]);
const a2 = buildAttempt(rq, keyedPyq.answer!.split(";")[0], { mode: "topic", timeSec: 60, today: "2026-12-04" });
const s2 = applyAttempt(applyAttempt(r1.store, a2), a2);
check("applyAttempt is idempotent", s2.attempts.length === 2);
check("correct re-attempt advances the card", s2.revisions[`q:${rq.id}`].history.length === 2);

const practiceOnly = ALL_PRACTICE.filter((p) => p.chapter === "db-normal").map(practiceToRunnable);
let sp = setChapter(emptyStore(), "db-normal", { status: "completed" }, "2026-12-05");
for (let i = 0; i < 3; i++) for (const q of practiceOnly) sp = recordAttempt(sp, q, q.answer!, { mode: "lesson", timeSec: 30, today: "2026-12-05" }).store;
check("practice-only correct answers never grant Mastered", masteryOf(sp.chapters["db-normal"], sp.attempts) !== "Mastered");
const selfS = recordAttempt(emptyStore(), { ...rq, answer: null, answerSource: "unknown" }, "A", { mode: "topic", timeSec: 10, today: "2026-12-05", selfAssessed: true }).store;
check("self-marked attempts excluded from verified accuracy", accuracyOf(selfS.attempts).checked === 0);

const qs: RunnableQuestion[] = [
  { ...rq, id: "t1", type: "MCQ", marks: 1, answer: "A" },
  { ...rq, id: "t2", type: "MCQ", marks: 2, answer: "B" },
  { ...rq, id: "t3", type: "MSQ", marks: 2, answer: "A;B" },
  { ...rq, id: "t4", type: "NAT", marks: 1, answer: "10" },
  { ...rq, id: "t5", type: "NAT", marks: 2, answer: "1.5:1.6" },
];
const fm = finishMock(emptyStore(), { kind: "mixed", title: "t", startedAt: new Date().toISOString(), durationSec: 600, usedSec: 300 }, qs,
  { t1: "A", t2: "C", t3: "A", t4: "10", t5: "" }, {}, "2026-12-06");
check("mock score = 1 − 2/3 + 0 + 1 = 1.33", near(fm.result.score, Math.round((1 - 2 / 3 + 1) * 100) / 100), `${fm.result.score}`);
check("mock negative = 0.67", near(fm.result.negative, 0.67));
check("mock counts", fm.result.correct === 2 && fm.result.incorrect === 2 && fm.result.unattempted === 1 && fm.result.maxScore === 8);
check("mock answers recorded as attempts", fm.store.attempts.length === 4 && fm.store.mocks.length === 1);

// ---------------- 7. persistence ----------------
const round = normalise(JSON.parse(JSON.stringify(fm.store)));
check("backup round-trips", round.attempts.length === 4 && round.mocks.length === 1);
let rejected = false;
try { normalise({ foo: 1 }); } catch { rejected = true; }
check("non-backup JSON rejected", rejected);
const partial = normalise({ version: 1, chapters: { "db-normal": { status: "bogus", lecturePct: 500 } } });
check("invalid fields sanitised, missing chapters filled", partial.chapters["db-normal"].status !== ("bogus" as never) && partial.chapters["db-normal"].lecturePct === 100 && Object.keys(partial.chapters).length === CHAPTERS.length);
const csv = toCsv([{ a: "x,y", b: 'q"t' }, { a: "1", b: "2" }]);
const back = parseCsv(csv);
check("CSV round-trip with quotes/commas", back[0].a === "x,y" && back[0].b === 'q"t' && back[1].b === "2");
const imp = rowsToPyqs([{ year: 2016, set: 1, qno: 20, marks: 2, type: "nat", chapter: "db-normal", answer: "3", answerSource: "official-key" }, { year: 2016, qno: 21, marks: 3, type: "MCQ", chapter: "db-normal" }, { year: 2016, qno: 22, marks: 1, type: "MCQ", chapter: "nope" }], new Set(ids));
check("PYQ import validates rows", imp.ok.length === 1 && imp.rejected === 2 && imp.ok[0].authenticity === "A");

// ---------------- 8. planner & priorities ----------------
const ps = emptyStore();
check("phase 0 on 29 Nov", phaseOn(ps, "2026-11-29")?.id === 0);
check("phase 2 on 10 Jan", phaseOn(ps, "2027-01-10")?.id === 2);
check("phase 4 on 3 Feb", phaseOn(ps, "2027-02-03")?.id === 4);
const d0 = generateDayPlan(ps, PYQS, "2026-11-30");
check("diagnostic day starts with an audit", d0[0].slot === "Audit" && d0[0].subject === "OS");
const wk = generateDayPlan(ps, PYQS, "2026-12-08"); // Tuesday
const wkMin = wk.reduce((a, t) => a + t.minutes, 0);
check("weekday plan ≈ weekday minutes", Math.abs(wkMin - ps.settings.weekdayMinutes) <= 15, `${wkMin}`);
check("every task names chapter, topic and objective", wk.every((t) => t.chapter && t.topic && t.objective.length > 10));
check("weekday plan has learn/PYQ/revision slots", ["Learn", "PYQs", "Revision"].every((s) => wk.some((t) => t.slot === s)));
const we = generateDayPlan(ps, PYQS, "2026-12-12"); // Saturday
check("weekend plan includes a chapter test", we.some((t) => t.slot === "Chapter test"));
const last = generateDayPlan(ps, PYQS, "2027-02-20");
check("final days: no new learning", !last.some((t) => t.slot === "Learn"));
const planned = savePlan(ps, "2026-12-08", wk);
const ticked = updateTask(planned, "2026-12-08", wk[0].id, { done: true });
check("ticking a task logs study minutes", ticked.studyLog["2026-12-08"] === wk[0].minutes);
const q0 = chapterQueue(ps, PYQS);
check("queue closes DBMS/OS/CN first", ["DBMS", "OS", "CN"].includes(q0[0].chapter.subject), q0[0].chapter.id);
check("queue respects prerequisites (dl-number before coa-isa)", q0.findIndex((q) => q.chapter.id === "dl-number") < q0.findIndex((q) => q.chapter.id === "coa-isa"));
const sim = simulateRoadmap(ps, PYQS, "2026-11-29");
check("roadmap simulation produces weeks until exam", sim.weeks.length >= 10 && sim.totalMinutes > 0);
const done = CHAPTERS.reduce((s, c) => setChapter(s, c.id, { status: "completed" }, "2026-12-01"), emptyStore());
check("all chapters completed ⇒ empty queue", chapterQueue(done, PYQS).length === 0 && overallCompletion(done) === 1);
const pri = chapterPriorities(ps, PYQS);
check("every chapter gets a tier", pri.length === CHAPTERS.length && pri.every((p) => ["P0", "P1", "P2"].includes(p.tier)));
check("P0 chapters exist and have reasons", pri.filter((p) => p.tier === "P0").length > 0 && pri.every((p) => p.reasons.length > 0));

console.log(failures ? `\n${failures} FAILED` : "\nAll GATE CSE Hub tests passed");
process.exit(failures ? 1 : 0);
