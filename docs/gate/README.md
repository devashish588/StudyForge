# GATE CSE Hub (GATE 2027 CS module for StudyForge)

A dedicated GATE 2027 Computer Science preparation module inside StudyForge, at **`/gate-hub`** (sidebar: *GATE CSE Hub*).

The existing `/gate` tracker is unchanged. It still feeds StudyForge's planner from the Postgres database.

## What it does

| Area | Route | What you get |
|---|---|---|
| Overview | `/gate-hub` | Countdown, exam-date status, overall coverage, today's tasks, PYQs solved, accuracy, last mock vs target, weak areas, due revisions, audit reminder |
| My Roadmap | `/gate-hub/roadmap` | Daily planner with exact chapter, topic, objective, resource, PYQ target, minutes, checkbox and notes. Also the 5 phases and a week-by-week simulation with a feasibility warning |
| Subjects | `/gate-hub/subjects` | All 12 subjects and 60 chapters. Diagnostic audit (status, lecture %, confidence, audited flag), priority, PYQ count, accuracy, revision due, mastery |
| Chapters | `/gate-hub/chapters` and `/[id]` | P0/P1/P2 priority table with reasons. Chapter learning centre with an 8-step teaching flow (12 chapters have full lessons), topic checklist, formulas, PYQs in batches of 5, chapter test, notes |
| PYQ Practice | `/gate-hub/practice` | PYQ database (subject, chapter, year, type, marks, difficulty, status, bookmark, search filters), topic-wise, subject-wise, year-wise paper, weak-topic queue, daily GA set |
| Mock Tests | `/gate-hub/mocks` | Chapter, subject, mixed, previous-year paper (65 Q / 180 min), composite full-length mock (official 15/13/72 split) and weekly GA mini-test. Timer, palette, mark-for-review, submit confirmation, resume after refresh, full result analysis |
| Revision | `/gate-hub/revision` | Today / overdue / incorrect / weak chapters / formula sheets due / bookmarks / notes |
| Formula Book | `/gate-hub/formulas` | Searchable one-page sheet per chapter plus your own notes. Printable |
| Analytics | `/gate-hub/analytics` | Target-score model, historical subject marks per paper, subject accuracy, mock trend, study minutes, chapter performance, time per question, mistake types |
| Exam Strategy | `/gate-hub/strategy` | Three-pass method, time budget, MCQ guessing arithmetic, MSQ/NAT tactics, exam-day checklist |
| Resources | `/gate-hub/resources` | Official links, paper and answer-key index with coverage status, textbooks, each labelled by reliability |
| Settings | `/gate-hub/settings` | Exam date and session, target marks, study hours, JSON backup and restore, CSV exports, PYQ import, recovery, guarded reset |

## Data and persistence

- **Reference data** lives in `src/lib/gate27/`:
  - `syllabus.ts`: the official 2027 hierarchy.
  - `exam.ts`: pattern, dates, paper index.
  - `data/pyqs.json`: 975 indexed PYQs.
  - `lessons.ts` and `practice.ts`: original teaching content.
- **Your progress** is stored in browser `localStorage` under the key `sf-gate-hub-v1`. It is validated on load and never silently reset: an unreadable copy is kept under `sf-gate-hub-corrupt-backup`.
  - It does **not** touch the StudyForge Postgres database. No migration is needed and no production data is at risk.
  - Trade-off: progress is per browser. Use **Settings → Full backup (JSON)** regularly and **Restore** on another device.
- Engines are pure TypeScript in `src/lib/gate27/engine/`:
  - `marking.ts`: official marking.
  - `revision.ts`: the 1/3/7/14/30 ladder.
  - `planner.ts`: phases, queue, simulation and daily plan.
  - `analytics.ts`: accuracy, mastery, priority and target model.
  - State transitions live in `actions.ts`.

### Moving progress to the server later (optional)

To sync across devices, add one additive Prisma model, for example `GateHubState { id String @id, json String, updatedAt DateTime @updatedAt }`. Then add a `GET/PUT /api/gate-hub` route and call it from `HubProvider` next to the `localStorage` save. This changes the production database on the next Vercel build (`prisma migrate deploy`), so it was deliberately not done without your go-ahead.

## Run and test

```powershell
npm run dev
```
```powershell
npm run test:gate-hub
```

`test:gate-hub` runs 260+ checks:
- every official 2027 syllabus item is represented, and topics removed in 2027 are absent
- each indexed paper has 65 questions, 100 marks and 15 GA marks
- no duplicate PYQs
- official negative marking
- the revision ladder
- mock scoring
- backup round-trip, CSV and import validation
- planner phases and the order of daily plans
- mastery cannot be earned from practice-only questions

## Honesty rules built into the app

- PYQ question **text is not copied** (copyright). Each question links to the official paper PDF, and you answer in the app. You can paste your own private copy and notes.
- Answers come from **official answer keys** only. Questions without a verified key are self-marked and excluded from verified accuracy and mastery.
- Practice questions written for the app are labelled **"D · Practice (not a PYQ)"**.
- No percentile prediction. The 70–75 target is labelled aspirational.
- Historical weightage is labelled as the past, not a prediction.

See also: [OFFICIAL_SYLLABUS.md](OFFICIAL_SYLLABUS.md) · [PYQ_RESEARCH.md](PYQ_RESEARCH.md) · [SUBJECT_PRIORITY.md](SUBJECT_PRIORITY.md) · [GATE_ROADMAP.md](GATE_ROADMAP.md) · [DAILY_STUDY_STRATEGY.md](DAILY_STUDY_STRATEGY.md) · [MOCK_TEST_STRATEGY.md](MOCK_TEST_STRATEGY.md) · [RESEARCH_AND_SOURCES.md](RESEARCH_AND_SOURCES.md) · [TESTING_REPORT.md](TESTING_REPORT.md)
