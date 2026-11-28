# Testing Report: GATE CSE Hub (29 Nov 2026)

## Automated

| Suite | Result |
|---|---|
| `npm run test:gate-hub` (new) | **All 260+ checks pass**: syllabus coverage (130+ official items, 2027-removed topics absent), hierarchy integrity, PYQ integrity (15 papers × 65 Q / 100 marks / 15 GA marks, no duplicates, authenticity rules), official marking (MCQ −1/3 / −2/3, MSQ exact-set with no partial or negative, NAT ranges, alternative keys, marks-to-all, unkeyed), revision ladder, attempts and idempotency, mastery gating, mock scoring, backup round-trip, CSV, PYQ import validation, phases, daily plans, queue order, simulation, priorities |
| Existing suites: `test:mission`, `curriculum`, `prereq`, `completion`, `revision`, `identity`, `workload`, `carry`, `practice` | **All pass** (0 failures) |
| `tsc --noEmit` | Clean |
| `next build` (with a dead `DATABASE_URL`; `npm run build` was not used because it runs `prisma migrate deploy`) | Compiled successfully, lint and types OK, all 13 `/gate-hub` routes built |

A test caught one real bug during development: the planner dereferenced an empty store. It was fixed.

## Manual: sample workflow in the browser (dev server isolated from the database)

| # | Step | Result |
|---|---|---|
| 1 | Open GATE dashboard | Countdown 69 days to window (correct for 29 Nov → 6 Feb), CS-date-unannounced notice, today's plan generated |
| 2–3 | DBMS → Normal Forms | Chapter shows P0 with reasons, 16 indexed PYQs / 26 marks |
| 4–6 | Solve PYQ 2026 CS-1 Q30 (MSQ), submit, read result | Marked incorrect against the official key (C, D); 0 marks (MSQ has no negative); concept, formulas, history shown; added to revision (due tomorrow) |
| 7 | Bookmark | Stored and appears in Revision |
| 8 | Chapter status | DBMS chapters start "In progress (unaudited)"; status and audit controls work |
| 9 | Chapter test (10 Q, 28:48 timer = 16 marks × 108 s) | Palette, mark for review, confirmation dialog (7 answered / 1 marked / 3 not answered), submit. Score −0.67 / 16: exactly one wrong 2-mark MCQ penalised; wrong MSQ/NAT 0 |
| 10 | Analytics | Updated: 7 PYQs attempted, 0/8 checked, 8 revisions |
| 11–12 | Refresh / reopen | Attempts, revision cards and bookmarks persisted |

**Other checks:**
- All 13 hub pages render without runtime errors.
- The existing `/gate` page still renders.
- At 375 px wide, the hub's sidebar becomes a horizontal tab strip, with no horizontal page scroll.
- Console errors were only the expected 500s from StudyForge's own `/api/dashboard`, caused by the deliberately unreachable database.

## Not verified

- **Against your real database and deployment.** Intentionally not done: no production data was touched, and nothing was committed or pushed.
- **A full 180-minute timed paper and timer expiry.** Auto-submit at 0 is implemented but was not observed in real time.
- **Hand-checking every one of the 908 official-key answers against the PDFs.** Keys were extracted by research agents. The 2026 CS-2 key was hand-entered from page images; the other parses passed type checks against the keys, but they were not compared one by one. Spot-check a few per paper when you first use it.
- **Light theme.** The hub uses the app's theme tokens but was mostly checked in dark mode.
