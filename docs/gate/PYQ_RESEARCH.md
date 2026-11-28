# PYQ Research: GATE CSE 2017–2026

## What is indexed

- **975 questions from 15 papers.** Every paper has 65 questions, 100 marks and 15 GA marks (verified by tests).
- **908 questions have an official answer key**, plus 2 official "marks to all" questions.
- **65 questions have no key:** all of 2017 Set 1, whose official key is not in the official archive. These are self-marked in the app.
- Types: MCQ 534 · MSQ 160 · NAT 281.
- Official keys that accept alternatives are stored as `A|B` and accepted by the marker (e.g. 2019 CS Q42, 2020 Q31, 2021-1 Q9/Q33, 2023 Q27/Q30).

| Paper | Organiser | Key source | Status |
|---|---|---|---|
| 2026 CS-1, CS-2 | IIT Guwahati | gate2026.iitg.ac.in official QP + keys | Indexed, official keys |
| 2025 CS-1, CS-2 | IIT Roorkee | gate2025.iitr.ac.in official QP + keys | Indexed, official keys |
| 2024 CS-1, CS-2 | IISc Bengaluru | Final keys (IISc / mirrored on gate2026.iitg.ac.in and gate2027.iitm.ac.in) | Indexed, official keys |
| 2023 | IIT Kanpur | CS_ANS_GATE2023.pdf (official mirror on gate2026.iitg.ac.in); provisional vs final not confirmed | Indexed, official key |
| 2022 | IIT Kharagpur | gate.iitkgp.ac.in CS_ANS_GATE2022.pdf, read via Wayback copy dated 20 Mar 2022; final vs provisional not confirmed | Indexed, official key |
| 2021 Set 1, Set 2 | IIT Bombay | Official final-key PDFs on Google Drive (link IDs located via a third-party listing) | Indexed, official keys |
| 2020 | IIT Delhi | gate.iitd.ac.in/CSKey.php, read via Wayback copy dated 15 Mar 2020 | Indexed, official key |
| 2019 | IIT Madras | Key appended to official paper in the GATE 2027 bulk archive | Indexed, official key |
| 2018 | IIT Guwahati | Key appended to official paper in the bulk archive | Indexed, official key |
| 2017 Set 2 | IIT Roorkee | Key appended to official paper in the bulk archive | Indexed, official key |
| 2017 Set 1 | IIT Roorkee | **Key not found** | Indexed, **no key** (self-mark) |

The bulk archive is the official 2007–2026 folder linked from https://gate2027.iitm.ac.in/download.

## Fields per question

`id, year, set, qno, section, marks, type, answer, answerSource, marksToAll, subject, chapter, subtopic, hint, url, authenticity`

In the app, each question also carries the learner's attempt status, accuracy and history.

- **Numbering:**
  - 2020 onward: `Q1–Q65`, with GA as 1–10.
  - 2017–2019: the papers number GA and CS separately, so IDs are `GA1–GA10` and `Q1–Q55`.
- **Authenticity:**
  - **A** = official question with an official-key answer (910 questions).
  - **B** = official question without a verified key (65 questions: 2017 Set 1).
  - **C** (reconstructed) and **D** (practice) are never mixed into the PYQ index. Practice items are separate and labelled D.

## What is NOT included, and why

- **Question text and explanations.** They are copyrighted material (official papers and third-party explanations). Each question links to the official paper PDF instead. The `hint` is our own ≤12-word paraphrase of what is asked.
- **GATE Overflow answers and most links.** gateoverflow.in sits behind a Cloudflare bot challenge, and bypassing it was not attempted. No answer comes from GATE Overflow.
  - 299 GATE Overflow question links are included, but only ones observed directly (via search or Wayback snapshots).
  - Links that a research agent had inferred from numbering patterns were removed.
- **Difficulty for PYQs.** There is no official difficulty, so none was invented. The difficulty filter applies to practice items only.
- **Papers before 2017.** Not indexed. Add them via Settings → Import PYQ metadata.

## Classification caveat

Subject, chapter and subtopic were assigned **for this app** by reading the official papers. 2020–2022 also used GATE Overflow tags from Wayback snapshots. This is not an official classification.

- **4 questions** could not be classified and are marked `unclassified`; their answers are still checkable: 2020 Q63, Q65 · 2021-1 Q61 · 2021-2 Q62.
- **3 questions** cover topics outside the 2027 syllabus (cryptography/RSA) and are marked `out-of-syllabus`.
- **CN history includes topics removed in 2027** (UDP, SMTP, ARP and similar). Use CN historical marks with care.

## Historical subject marks per paper (from the index)

Past distribution only, not a prediction. DM + EM together form the official 13-mark Engineering Mathematics section; differences reflect app classification.

| Subject | 2017-1 | 2017-2 | 2018 | 2019 | 2020 | 2021-1 | 2021-2 | 2022 | 2023 | 2024-1 | 2024-2 | 2025-1 | 2025-2 | 2026-1 | 2026-2 | Avg |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GA | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15.0 |
| Discrete Maths | 7 | 5 | 9 | 6 | 8 | 9 | 6 | 13 | 10 | 6 | 9 | 6 | 3 | 7 | 4 | 7.2 |
| Eng. Maths (LA/Calc/Prob) | 8 | 10 | 7 | 9 | 5 | 8 | 7 | 6 | 6 | 8 | 6 | 9 | 9 | 8 | 9 | 7.7 |
| Digital Logic | 5 | 9 | 6 | 7 | 6 | 6 | 5 | 5 | 8 | 6 | 6 | 8 | 8 | 8 | 7 | 6.7 |
| COA | 10 | 6 | 9 | 4 | 9 | 5 | 6 | 7 | 8 | 8 | 8 | 8 | 10 | 9 | 9 | 7.7 |
| Programming & DS | 11 | 11 | 12 | 12 | 12 | 6 | 8 | 9 | 9 | 9 | 8 | 9 | 12 | 11 | 11 | 10.0 |
| Algorithms | 6 | 10 | 8 | 6 | 8 | 12 | 10 | 6 | 6 | 7 | 6 | 9 | 8 | 8 | 10 | 8.0 |
| TOC | 10 | 9 | 8 | 8 | 9 | 6 | 11 | 8 | 8 | 7 | 7 | 8 | 7 | 6 | 6 | 7.9 |
| Compiler | 6 | 4 | 5 | 6 | 4 | 8 | 8 | 4 | 8 | 7 | 8 | 6 | 6 | 6 | 5 | 6.1 |
| OS | 6 | 6 | 8 | 10 | 8 | 6 | 7 | 10 | 9 | 8 | 10 | 8 | 7 | 8 | 9 | 8.0 |
| DBMS | 8 | 8 | 6 | 8 | 8 | 8 | 8 | 7 | 5 | 10 | 8 | 8 | 9 | 6 | 6 | 7.5 |
| CN | 5 | 7 | 7 | 7 | 4 | 9 | 7 | 10 | 8 | 9 | 9 | 6 | 6 | 8 | 9 | 7.4 |
| Out of syllabus / unclassified | 3 | 0 | 0 | 2 | 4 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0.9 |

The chapter-level table is in [SUBJECT_PRIORITY.md](SUBJECT_PRIORITY.md). It is computed live in the app (Analytics, Chapters).

## Remaining gaps

1. Official 2017 Set 1 answer key.
2. Confirmation that the 2022 and 2023 keys are the final (post-challenge) versions.
3. Exact GATE 2027 CS session (not announced as of 29 Nov 2026).
4. Pre-2017 papers.
5. Per-question explanations. Write your own in "my copy / notes"; GATE Overflow discussions are linked where verified.
