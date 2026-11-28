# GATE 2027 CSE Roadmap: 29 Nov 2026 → your CS paper

The live, adaptive version is at `/gate-hub/roadmap`. It re-plans from your audited chapter status, accuracy and hours every time you open it. This document explains the logic.

**Exam:**
- Window: 6, 7, 13, 14, 20 and 21 Feb 2027 (official, subject to change).
- CS date and session: **not announced** as of 29 Nov 2026.
- Until you enter your admit-card date in Settings, the plan runs to 21 Feb. If CS turns out to be on 6–7 Feb, Phase 4 shrinks to about one week. Enter the date as soon as it is out.

## Phases

| Phase | Dates | Goal | Key activities |
|---|---|---|---|
| 0 Diagnostic | 29 Nov – 2 Dec | Replace remembered % with verified status | Day 1 DBMS, Day 2 OS, Day 3 CN, Day 4 C/DSA + Discrete + basic maths. Each day: audit chapters, then diagnostic PYQs from 2025–26 without notes. GA daily. |
| 1 Foundation | 3 – 31 Dec | Close DBMS/OS/CN gaps; build C, DS, algorithm and discrete foundations | DBMS/OS/CN unfinished chapters first, then by priority: C → recursion → linear DS → trees; complexity, search/sort, hashing; discrete maths. Topic-wise PYQs on every chapter. Weekend chapter tests. |
| 2 Remaining syllabus | 1 – 15 Jan | First pass of everything left | Greedy, DP, D&C, graph algorithms; Digital Logic → COA; TOC → Compiler; LA, Calculus, Probability. P2 chapters as fast passes. |
| 3 PYQ mastery | 16 – 31 Jan | First-pass PYQs everywhere; repair weak chapters | Weak-topic queue, incorrect PYQs, subject tests, formula sheets, prerequisite repair |
| 4 Exam performance | 1 Feb → day before exam | Timed performance | Weekend 180-min previous-year papers and composite mocks; official CS-1/CS-2 mock interface; second-round PYQs; GA; no new hard topics in the last 3 days |

## Feasibility (honest check)

At the default 140 min on weekdays and 300 min on weekends, the simulation reports about **244 hours of chapter work left**. That assumes the profile defaults: DBMS/OS/CN at 80% (unaudited) and everything else not started or weak. This **does not fit** a full first pass by 15 Jan (about 90 hours of chapter time are available).

The app shows this warning. The levers, in order of value:
1. **Do the audit.** Verified chapters you already know drop out of the queue.
2. **Fast-pass the P2 chapters.** Learn them from PYQs and the formula sheet (half time), and return in Phase 3 if time allows.
3. **Add 30–60 minutes on light days** if your schedule allows.
4. **Let low-value, high-cost chapters slide into Phase 3** rather than delaying high-mark foundations.

## Week shape (default hours)

| Week | Phase | Typical focus (default queue; changes after the audit) |
|---|---|---|
| 29 Nov – 2 Dec | 0 | Audit + diagnostics |
| 3 – 9 Dec | 1 | Unfinished DBMS (normal forms, transactions, indexing), OS gaps |
| 10 – 16 Dec | 1 | OS/CN gaps → C programming |
| 17 – 23 Dec | 1 | Recursion, complexity, linear DS |
| 24 – 31 Dec | 1 | Trees/heaps, search/sort, discrete maths |
| 1 – 7 Jan | 2 | Graph algorithms, greedy/DP; number representation, Boolean |
| 8 – 15 Jan | 2 | Cache/memory, pipelining; regular languages, CFG; probability |
| 16 – 31 Jan | 3 | PYQ second pass, weak chapters, subject tests |
| 1 Feb → exam | 4 | Full papers, error analysis, formula and GA revision |

The exact week-by-week list, with ✓ for "finishes this week" and "fast" for fast-pass, is generated in the app.

## Revision that runs alongside everything

- Wrong answers and studied chapters enter a **1 → 3 → 7 → 14 → 30 day** ladder.
- A miss resets the item to 1 day; three passes in a row skip a step.
- Every daily plan reserves 20% of the time for revision.
