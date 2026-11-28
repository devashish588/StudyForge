// Official GATE 2027 facts used by the hub. Every value here carries a source.
// Researched 29 Nov 2026 — see docs/gate/RESEARCH_AND_SOURCES.md.
// Status: "official" = read from an official GATE/IIT domain; "unverified" = not yet published.

export const OFFICIAL = {
  site: "https://gate2027.iitm.ac.in/",
  syllabusPage: "https://gate2027.iitm.ac.in/exam_papers_and_syllabus",
  csSyllabusPdf: "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf",
  gaSyllabusPdf: "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf",
  patternPage: "https://gate2027.iitm.ac.in/question_paper_pattern",
  notificationsPage: "https://gate2027.iitm.ac.in/notifications",
  importantDatesPage: "https://gate2027.iitm.ac.in/important_dates",
  brochure: "https://gate2027ib.iitm.ac.in/GATE2027-IB.pdf",
  mockTestsPage: "https://gate2027.iitm.ac.in/mock_test_links",
  mockCS1: "https://cdn4.digialm.com//OnlineAssessment/index.html?585@@M537",
  mockCS2: "https://cdn4.digialm.com//OnlineAssessment/index.html?585@@M536",
  downloadPage: "https://gate2027.iitm.ac.in/download",
  bulkPapers: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing",
  gate2026Brochure: "https://gate2026.iitg.ac.in/doc/IB/GATE2026-IB-28092025.pdf",
} as const;

export const PATTERN = {
  questions: 65,
  gaQuestions: 10,
  subjectQuestions: 55,
  totalMarks: 100,
  durationMin: 180,
  marks: { GA: 15, EM: 13, CS: 72 },
  negative: { mcq1: 1 / 3, mcq2: 2 / 3, msq: 0, nat: 0 },
  partialMarking: false,
  source: OFFICIAL.patternPage,
  status: "official" as const,
};

export const DATES = {
  examDays: ["2027-02-06", "2027-02-07", "2027-02-13", "2027-02-14", "2027-02-20", "2027-02-21"],
  windowStart: "2027-02-06",
  windowEnd: "2027-02-21",
  sessions: { Forenoon: "9:30 AM – 12:30 PM", Afternoon: "2:30 PM – 5:30 PM" },
  cityAllotment: "2027-01-04",
  admitCard: null as string | null, // TBA as of 29 Nov 2026
  results: "2027-03-19",
  rectificationCloses: "2026-11-30",
  csPaperDate: null as string | null, // NOT announced as of 29 Nov 2026
  source: OFFICIAL.site,
  note: "All dates are 'subject to change' per the official site. The CS paper date and session are not yet announced; confirm from the admit card.",
};

export interface PaperIndexEntry {
  year: number;
  set: number;
  label: string;
  organiser: string;
  qp: string | null;
  key: string | null;
  status: "indexed" | "partial" | "missing";
}

// Official question paper + answer-key locations. Questions themselves are not
// reproduced in the app (copyright) — open the official PDF while practising.
export const PAPERS: PaperIndexEntry[] = [
  { year: 2026, set: 1, label: "GATE CSE 2026 (CS-1)", organiser: "IIT Guwahati", qp: "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS1.pdf", key: "https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS1_Keys.pdf", status: "indexed" },
  { year: 2026, set: 2, label: "GATE CSE 2026 (CS-2)", organiser: "IIT Guwahati", qp: "https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS2.pdf", key: "https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS2_Keys.pdf", status: "indexed" },
  { year: 2025, set: 1, label: "GATE CSE 2025 (CS-1)", organiser: "IIT Roorkee", qp: "https://gate2025.iitr.ac.in/doc/2025/2025_QP/CS1.pdf", key: "https://gate2025.iitr.ac.in/doc/2025/2025_Key/CS1_Keys.pdf", status: "indexed" },
  { year: 2025, set: 2, label: "GATE CSE 2025 (CS-2)", organiser: "IIT Roorkee", qp: "https://gate2025.iitr.ac.in/doc/2025/2025_QP/CS2.pdf", key: "https://gate2025.iitr.ac.in/doc/2025/2025_Key/CS2_Keys.pdf", status: "indexed" },
  { year: 2024, set: 1, label: "GATE CSE 2024 (CS-1)", organiser: "IISc Bengaluru", qp: "https://gate2027.iitm.ac.in/static/doc/download/2024/CS124S5.pdf", key: "https://gate2027.iitm.ac.in/static/doc/download/2024/CS1FinalAnswerKey.pdf", status: "indexed" },
  { year: 2024, set: 2, label: "GATE CSE 2024 (CS-2)", organiser: "IISc Bengaluru", qp: "https://gate2027.iitm.ac.in/static/doc/download/2024/CS224S6.pdf", key: "https://gate2027.iitm.ac.in/static/doc/download/2024/CS2FinalAnswerKey.pdf", status: "indexed" },
  { year: 2023, set: 1, label: "GATE CSE 2023", organiser: "IIT Kanpur", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "https://gate2026.iitg.ac.in/doc/download/Answer_keys2023/CS_ANS_GATE2023.pdf", status: "indexed" },
  { year: 2022, set: 1, label: "GATE CSE 2022", organiser: "IIT Kharagpur", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "https://gate.iitkgp.ac.in/documents/ANS/CS_ANS_GATE2022.pdf", status: "indexed" },
  { year: 2021, set: 1, label: "GATE CSE 2021 (Set 1)", organiser: "IIT Bombay", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "https://drive.google.com/file/d/1p4nF5fT5-6svoSQtjMxtAcNEYO68ZH_Y/view", status: "indexed" },
  { year: 2021, set: 2, label: "GATE CSE 2021 (Set 2)", organiser: "IIT Bombay", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "https://drive.google.com/file/d/1ZADD3mRJEchcwp6Av2xKn4sBT9JtxSXn/view", status: "indexed" },
  { year: 2020, set: 1, label: "GATE CSE 2020", organiser: "IIT Delhi", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "http://gate.iitd.ac.in/CSKey.php", status: "indexed" },
  { year: 2019, set: 1, label: "GATE CSE 2019", organiser: "IIT Madras", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", status: "indexed" },
  { year: 2018, set: 1, label: "GATE CSE 2018", organiser: "IIT Guwahati", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", status: "indexed" },
  { year: 2017, set: 1, label: "GATE CSE 2017 (Set 1)", organiser: "IIT Roorkee", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: null, status: "partial" },
  { year: 2017, set: 2, label: "GATE CSE 2017 (Set 2)", organiser: "IIT Roorkee", qp: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", key: "https://drive.google.com/drive/folders/1xUn7rGTzKlfvJDoo4SzCRi8jRlBD63ud?usp=sharing", status: "indexed" },
];

export const paperOf = (year?: number, set?: number) => PAPERS.find((p) => p.year === year && p.set === set);

/** Days until a date (local), never negative. */
export function daysUntil(date: string, from: Date = new Date()): number {
  const t = new Date(date + "T00:00:00");
  const f = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.max(0, Math.round((t.getTime() - f.getTime()) / 86400000));
}
