// Beginner-first lessons (10-step teaching flow) for high-return chapters.
// Written for this app. Worked examples and "check" questions are ORIGINAL
// practice items (authenticity D) — never presented as PYQs. Real PYQs for the
// lesson are pulled from the official-paper index at runtime.

import type { PracticeQuestion } from "./types";

export interface Lesson {
  chapter: string;
  everyday: string;
  simpleExample: string;
  logic: string;
  formula: string[];
  worked: { problem: string; steps: string[]; answer: string };
  mistakes: string[];
  gateTests: string;
  checks: PracticeQuestion[];
}

const q = (p: Omit<PracticeQuestion, "authenticity">): PracticeQuestion => ({ ...p, authenticity: "D" });

export const LESSONS: Record<string, Lesson> = {
  "db-normal": {
    chapter: "db-normal",
    everyday: "If a table stores the same fact in many rows, sooner or later one copy gets updated and another doesn't — the table starts contradicting itself. Normalisation is the discipline of storing each fact once, by splitting tables along the dependencies in the data.",
    simpleExample: "Enrol(roll, name, course, instructor) where every course has one instructor. If the instructor of DBMS changes, you must edit every DBMS row. The fact 'course → instructor' belongs in its own table Course(course, instructor).",
    logic: "A functional dependency X → Y means: two rows that agree on X must agree on Y. From the given FDs we compute closures X⁺ (everything X determines). A candidate key is a minimal X with X⁺ = all attributes. Normal forms are rules about which FDs are allowed relative to the keys.",
    formula: [
      "X⁺: start with X, repeatedly add RHS of any FD whose LHS ⊆ current set",
      "Attribute never on any RHS ⇒ it is in every candidate key",
      "2NF: no non-prime attribute depends on a proper subset of a candidate key",
      "3NF: for every X → A, X is a superkey OR A is prime",
      "BCNF: for every non-trivial X → A, X is a superkey",
      "Lossless (binary split): R1 ∩ R2 → R1 or R1 ∩ R2 → R2",
    ],
    worked: {
      problem: "R(A, B, C, D, E) with F = {A → B, B → C, CD → E}. Find the candidate key(s) and the highest normal form.",
      steps: [
        "Attributes that never appear on a right-hand side: A and D. So every key contains A and D.",
        "Compute (AD)⁺: start {A, D}; A → B adds B; B → C adds C; CD → E adds E. Result {A, B, C, D, E} = all attributes.",
        "AD is minimal (A⁺ = {A, B, C} and D⁺ = {D} are not keys), so AD is the only candidate key. Prime attributes: A, D.",
        "Check 2NF: A → B. A is a proper subset of key AD and B is non-prime ⇒ partial dependency ⇒ 2NF violated.",
        "So the relation is only in 1NF.",
      ],
      answer: "Candidate key AD; highest normal form 1NF.",
    },
    mistakes: ["Stopping closure early — keep applying FDs until nothing changes", "Calling a relation BCNF because its keys are single attributes (check every FD's LHS)", "Forgetting that 3NF allows X → A when A is prime"],
    gateTests: "Counting candidate keys, the highest normal form of a relation, lossless/dependency-preserving decompositions, and minimal covers — usually 1–2 questions per paper.",
    checks: [
      q({ id: "P-db-normal-1", subject: "DBMS", chapter: "db-normal", type: "MCQ", marks: 2, difficulty: "Medium", text: "R(A, B, C, D) with F = {AB → C, C → D, D → A}. The candidate keys of R are:", options: ["AB only", "AB and BC", "AB, BC and BD", "ABD only"], answer: "C", explanation: "B never appears on a RHS, so it is in every key. B⁺ = {B}. (AB)⁺ = {A,B,C,D}. (BC)⁺: C → D, D → A gives {A,B,C,D}. (BD)⁺: D → A, AB → C gives {A,B,C,D}. All three are minimal ⇒ keys AB, BC, BD.", whyOthersWrong: "A and B miss keys found by closure; D is a superkey, not minimal.", formula: "X⁺ closure; attributes absent from every RHS are in every key" }),
      q({ id: "P-db-normal-2", subject: "DBMS", chapter: "db-normal", type: "NAT", marks: 1, difficulty: "Easy", text: "R(A, B, C, D, E) with F = {A → B, B → C, C → A, D → E}. How many candidate keys does R have?", answer: "3", explanation: "D never appears on a RHS ⇒ D in every key. D⁺ = {D, E}; we still need A, B, C. A, B, C form a cycle, so any one of them determines the other two. Keys: AD, BD, CD ⇒ 3.", formula: "Cycle A → B → C → A: any member determines all three" }),
      q({ id: "P-db-normal-3", subject: "DBMS", chapter: "db-normal", type: "MCQ", marks: 1, difficulty: "Easy", text: "R(A, B, C) with F = {A → B, B → C}. The highest normal form R satisfies is:", options: ["1NF", "2NF", "3NF", "BCNF"], answer: "B", explanation: "Key is A (single attribute) so no partial dependency ⇒ 2NF. B → C is transitive: B is not a superkey and C is non-prime ⇒ 3NF fails.", formula: "3NF: X superkey or A prime" }),
    ],
  },

  "dm-logic": {
    chapter: "dm-logic",
    everyday: "Logic is a way to check whether a conclusion is forced by what you already know. An implication 'if it rains, the road is wet' only breaks in one situation: it rained and the road is dry.",
    simpleExample: "p = 'it rains', q = 'road wet'. p → q is false only when p is true and q is false. If it didn't rain, the promise wasn't broken, so p → q is true.",
    logic: "Propositions combine with ¬, ∧, ∨, →, ↔. A formula is a tautology if true in every row, satisfiable if true in some row. With quantifiers, ∀ means 'every' and ∃ means 'at least one'; negation swaps them.",
    formula: ["p → q ≡ ¬p ∨ q", "¬(p → q) ≡ p ∧ ¬q", "Contrapositive: p → q ≡ ¬q → ¬p", "De Morgan: ¬(p ∧ q) ≡ ¬p ∨ ¬q", "¬∀x P(x) ≡ ∃x ¬P(x); ¬∃x P(x) ≡ ∀x ¬P(x)", "∃y∀x P(x,y) ⇒ ∀x∃y P(x,y) (not the reverse)"],
    worked: {
      problem: "Is ((p → q) ∧ (q → r)) → (p → r) a tautology?",
      steps: [
        "Instead of 8 rows, try to make it FALSE. An implication is false only when the left is true and the right is false.",
        "Right side p → r false ⇒ p = T, r = F.",
        "Left side must be true: p → q with p = T forces q = T.",
        "q → r with q = T forces r = T — but we needed r = F. Contradiction.",
        "No assignment makes it false ⇒ tautology.",
      ],
      answer: "Yes — it is a tautology (hypothetical syllogism).",
    },
    mistakes: ["Treating the converse q → p as equivalent", "'p only if q' means p → q (not q → p)", "Pushing ¬ through ∀ without flipping it to ∃"],
    gateTests: "Equivalences, validity of arguments, translating English to first-order logic, quantifier order — typically 1 question.",
    checks: [
      q({ id: "P-dm-logic-1", subject: "DM", chapter: "dm-logic", type: "MCQ", marks: 1, difficulty: "Easy", text: "Which formula is logically equivalent to ¬(p → q)?", options: ["¬p → ¬q", "p ∧ ¬q", "¬p ∨ q", "q → p"], answer: "B", explanation: "p → q ≡ ¬p ∨ q. Negate with De Morgan: ¬(¬p ∨ q) ≡ p ∧ ¬q.", whyOthersWrong: "A is the inverse; C is p → q itself; D is the converse.", formula: "p → q ≡ ¬p ∨ q" }),
      q({ id: "P-dm-logic-2", subject: "DM", chapter: "dm-logic", type: "MCQ", marks: 1, difficulty: "Medium", text: "¬∀x (P(x) → Q(x)) is equivalent to:", options: ["∃x (P(x) ∧ ¬Q(x))", "∀x (P(x) ∧ ¬Q(x))", "∃x (¬P(x) → Q(x))", "∃x (P(x) → ¬Q(x))"], answer: "A", explanation: "¬∀x φ ≡ ∃x ¬φ, and ¬(P → Q) ≡ P ∧ ¬Q.", formula: "¬∀ ≡ ∃¬" }),
      q({ id: "P-dm-logic-3", subject: "DM", chapter: "dm-logic", type: "NAT", marks: 1, difficulty: "Easy", text: "In the truth table over variables p, q, r, in how many rows is p → q FALSE?", answer: "2", explanation: "p → q is false only when p = T and q = F; r can be T or F ⇒ 2 rows.", formula: "Implication false only for T → F" }),
    ],
  },

  "em-prob": {
    chapter: "em-prob",
    everyday: "Probability measures how often something happens if you repeat an experiment many times. Conditional probability asks: once I know B happened, how likely is A?",
    simpleExample: "A box has 3 red and 2 blue balls. P(red) = 3/5. If you are told the ball is not blue, P(red | not blue) = 1.",
    logic: "Restrict the sample space to B, then measure the part where A also happens: P(A|B) = P(A∩B)/P(B). Bayes' theorem flips the condition using the total probability of B.",
    formula: ["P(A|B) = P(A ∩ B) / P(B)", "Total probability: P(B) = Σ P(B|Aᵢ) P(Aᵢ)", "Bayes: P(A|B) = P(B|A) P(A) / P(B)", "E[aX + b] = aE[X] + b; Var(X) = E[X²] − (E[X])²", "Binomial(n,p): mean np, variance np(1−p)", "Poisson(λ): mean = variance = λ", "Exponential(λ): P(X > x) = e^(−λx), mean 1/λ", "Uniform(a,b): mean (a+b)/2, variance (b−a)²/12"],
    worked: {
      problem: "1% of people have a disease. A test detects it 99% of the time (P(+|D) = 0.99) and gives false positives 5% of the time (P(+|no D) = 0.05). If a person tests positive, what is P(D | +)?",
      steps: [
        "P(D) = 0.01, P(no D) = 0.99.",
        "Total probability of a positive: P(+) = 0.99 × 0.01 + 0.05 × 0.99 = 0.0099 + 0.0495 = 0.0594.",
        "Bayes: P(D|+) = 0.0099 / 0.0594.",
        "0.0099 / 0.0594 = 1/6 ≈ 0.167.",
      ],
      answer: "≈ 0.167 — most positives are false positives because the disease is rare.",
    },
    mistakes: ["Confusing P(A|B) with P(B|A)", "Assuming independence without being told", "Reporting standard deviation when variance is asked"],
    gateTests: "Bayes/conditional probability, expectation and variance of standard distributions, counting-based probability — 1–2 questions per paper.",
    checks: [
      q({ id: "P-em-prob-1", subject: "EM", chapter: "em-prob", type: "NAT", marks: 1, difficulty: "Easy", text: "Two fair dice are rolled. Probability that the sum is 7? (Answer to 2 decimal places.)", answer: "0.16:0.17", explanation: "Favourable pairs: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6 of 36 ⇒ 1/6 ≈ 0.167.", formula: "P = favourable / total" }),
      q({ id: "P-em-prob-2", subject: "EM", chapter: "em-prob", type: "NAT", marks: 1, difficulty: "Easy", text: "X ~ Binomial(n = 10, p = 0.3). Find Var(X).", answer: "2.09:2.11", explanation: "Var = np(1 − p) = 10 × 0.3 × 0.7 = 2.1.", formula: "Var = np(1−p)" }),
      q({ id: "P-em-prob-3", subject: "EM", chapter: "em-prob", type: "MCQ", marks: 2, difficulty: "Medium", text: "X is exponential with mean 2. P(X > 2) equals:", options: ["e^(−2)", "e^(−1)", "1 − e^(−1)", "1/2"], answer: "B", explanation: "Mean 1/λ = 2 ⇒ λ = 0.5. P(X > 2) = e^(−0.5 × 2) = e^(−1).", whyOthersWrong: "A uses λ = 1; C is P(X ≤ 2); D is the median-style guess (median is 2 ln 2 ≈ 1.39, not 2).", formula: "P(X > x) = e^(−λx)" }),
    ],
  },

  "em-la": {
    chapter: "em-la",
    everyday: "A matrix is a machine that stretches and rotates vectors. Eigenvectors are the special directions it only stretches; eigenvalues are the stretch factors.",
    simpleExample: "A = [[2, 0], [0, 3]] stretches the x-direction by 2 and the y-direction by 3. Eigenvalues 2 and 3; eigenvectors along the axes.",
    logic: "λ is an eigenvalue when (A − λI)v = 0 has a non-zero solution, i.e. det(A − λI) = 0. A linear system Ax = b is consistent when rank(A) = rank([A|b]); the solution is unique when that rank equals the number of unknowns.",
    formula: ["det(A − λI) = 0 (characteristic equation)", "Σλᵢ = trace(A), Πλᵢ = det(A)", "Eigenvalues of A⁻¹: 1/λ; of Aᵏ: λᵏ; of A + cI: λ + c", "Triangular matrix: det = product of diagonal; eigenvalues = diagonal", "rank(A) = rank([A|b]) = n ⇒ unique; = r < n ⇒ infinitely many; ranks differ ⇒ no solution"],
    worked: {
      problem: "Find the eigenvalues of A = [[2, 1], [1, 2]].",
      steps: ["trace(A) = 4 and det(A) = 2·2 − 1·1 = 3.", "For 2×2: λ² − (trace)λ + det = 0 ⇒ λ² − 4λ + 3 = 0.", "Factor: (λ − 1)(λ − 3) = 0."],
      answer: "λ = 1 and λ = 3.",
    },
    mistakes: ["Forgetting a row swap flips the determinant's sign", "Assuming eigenvalues of A + B are sums of eigenvalues of A and B", "Mixing up 'no solution' and 'infinitely many' rank conditions"],
    gateTests: "Eigenvalue properties, rank and consistency of systems, determinants, occasionally LU — about 1–2 questions.",
    checks: [
      q({ id: "P-em-la-1", subject: "EM", chapter: "em-la", type: "NAT", marks: 1, difficulty: "Easy", text: "det of [[1, 2, 3], [0, 4, 5], [0, 0, 6]] = ?", answer: "24", explanation: "Upper triangular ⇒ product of diagonal = 1 × 4 × 6 = 24.", formula: "Triangular det = product of diagonal" }),
      q({ id: "P-em-la-2", subject: "EM", chapter: "em-la", type: "MCQ", marks: 1, difficulty: "Easy", text: "A 3×3 matrix A has eigenvalues 1, 2 and 3. det(A⁻¹) is:", options: ["6", "1/6", "1/3", "36"], answer: "B", explanation: "det(A) = 1·2·3 = 6 and det(A⁻¹) = 1/det(A) = 1/6.", formula: "Πλ = det" }),
      q({ id: "P-em-la-3", subject: "EM", chapter: "em-la", type: "MCQ", marks: 1, difficulty: "Easy", text: "The system x + y = 2, 2x + 2y = 5 has:", options: ["a unique solution", "infinitely many solutions", "no solution", "exactly two solutions"], answer: "C", explanation: "rank(A) = 1 but the augmented matrix has rank 2 (the second equation would need 4, not 5) ⇒ inconsistent.", formula: "rank(A) ≠ rank([A|b]) ⇒ no solution" }),
    ],
  },

  "pds-recursion": {
    chapter: "pds-recursion",
    everyday: "Recursion is solving a problem by trusting a smaller copy of the same problem — like Russian dolls: open one, and inside is a smaller doll of the same kind, until the smallest one that doesn't open (the base case).",
    simpleExample: "fact(3) = 3 × fact(2) = 3 × 2 × fact(1) = 3 × 2 × 1 = 6. fact(1) is the base case.",
    logic: "Each call gets its own activation record (parameters, locals, return address) on the stack. Calls go down until a base case returns; then results flow back up in reverse order. Draw the recursion tree to count calls and track print order.",
    formula: ["Every recursion needs a base case and progress toward it", "Calls of fib-style f(n) = f(n−1) + f(n−2): C(n) = 1 + C(n−1) + C(n−2)", "Work before the recursive call happens on the way down; work after happens on the way up"],
    worked: {
      problem: "int f(int n){ if (n <= 1) return 1; return f(n-1) + f(n-2); } — find f(4) and the total number of calls made by f(4).",
      steps: ["Values: f(0) = f(1) = 1, f(2) = 2, f(3) = 3, f(4) = 5.", "Calls: C(0) = C(1) = 1 (just itself).", "C(2) = 1 + C(1) + C(0) = 3; C(3) = 1 + C(2) + C(1) = 5; C(4) = 1 + C(3) + C(2) = 9."],
      answer: "f(4) = 5 and 9 calls in total.",
    },
    mistakes: ["Confusing print-before-call (pre-order) with print-after-call (post-order)", "Missing a base case ⇒ infinite recursion / stack overflow", "Forgetting that static variables are shared by all calls"],
    gateTests: "Tracing output and return values of recursive C functions, counting calls — almost every paper.",
    checks: [
      q({ id: "P-pds-recursion-1", subject: "PDS", chapter: "pds-recursion", type: "NAT", marks: 2, difficulty: "Medium", text: "void p(int n){ if (n == 0) return; p(n-1); printf(\"%d\", n); p(n-1); }\nHow many numbers are printed by p(3)?", answer: "7", explanation: "P(n) = 2P(n−1) + 1 with P(0) = 0 ⇒ P(1) = 1, P(2) = 3, P(3) = 7.", formula: "P(n) = 2P(n−1) + 1 ⇒ 2ⁿ − 1" }),
      q({ id: "P-pds-recursion-2", subject: "PDS", chapter: "pds-recursion", type: "NAT", marks: 1, difficulty: "Easy", text: "int g(int n){ if (n == 0) return 0; return n % 10 + g(n / 10); }\nValue of g(4096)?", answer: "19", explanation: "g sums decimal digits: 4 + 0 + 9 + 6 = 19.", formula: "n % 10 = last digit, n / 10 drops it" }),
      q({ id: "P-pds-recursion-3", subject: "PDS", chapter: "pds-recursion", type: "MCQ", marks: 1, difficulty: "Easy", text: "void r(int n){ if (n > 0){ printf(\"%d \", n); r(n - 2); } }\nOutput of r(5):", options: ["1 3 5", "5 3 1", "5 3 1 -1", "5 4 3 2 1"], answer: "B", explanation: "Prints before recursing: 5, then r(3) prints 3, r(1) prints 1, r(−1) stops.", formula: "Print before call ⇒ top-down order" }),
    ],
  },

  "algo-complexity": {
    chapter: "algo-complexity",
    everyday: "Complexity answers: if the input doubles, how much slower does my program get? We ignore constants and keep only how the cost grows.",
    simpleExample: "Checking every pair of n students for the same birthday takes about n²/2 comparisons; sorting first and scanning takes about n log n. For n = 1,000,000 that is the difference between hours and a second.",
    logic: "f(n) = O(g(n)) means f grows no faster than g (up to a constant, for large n); Ω is 'no slower', Θ is 'same rate'. Recursive algorithms give recurrences; the master theorem solves T(n) = aT(n/b) + f(n) by comparing f(n) with n^(log_b a).",
    formula: ["Growth: 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ", "Master: f(n) = O(n^(log_b a − ε)) ⇒ Θ(n^(log_b a))", "f(n) = Θ(n^(log_b a)) ⇒ Θ(n^(log_b a) log n)", "f(n) = Ω(n^(log_b a + ε)) (+ regularity) ⇒ Θ(f(n))", "Loop i = 1, 2, 4, … ≤ n runs ⌊log₂ n⌋ + 1 times", "log(n!) = Θ(n log n)"],
    worked: {
      problem: "Solve T(n) = 2T(n/2) + n.",
      steps: ["a = 2, b = 2 ⇒ n^(log₂ 2) = n.", "f(n) = n = Θ(n^(log_b a)) ⇒ case 2.", "T(n) = Θ(n log n)."],
      answer: "Θ(n log n) — the merge-sort recurrence.",
    },
    mistakes: ["Using the master theorem when a, b are not constants (e.g. T(n) = T(√n) + 1 — substitute instead)", "Forgetting the extra log factor in case 2", "Treating 2^(2n) as O(2ⁿ) — it is 4ⁿ"],
    gateTests: "Ordering functions, solving recurrences, analysing loops/code fragments — 1–3 questions per paper.",
    checks: [
      q({ id: "P-algo-complexity-1", subject: "ALGO", chapter: "algo-complexity", type: "MCQ", marks: 1, difficulty: "Easy", text: "T(n) = 4T(n/2) + n solves to:", options: ["Θ(n log n)", "Θ(n²)", "Θ(n² log n)", "Θ(n)"], answer: "B", explanation: "n^(log₂ 4) = n². f(n) = n is polynomially smaller ⇒ case 1 ⇒ Θ(n²).", formula: "Compare f(n) with n^(log_b a)" }),
      q({ id: "P-algo-complexity-2", subject: "ALGO", chapter: "algo-complexity", type: "MCQ", marks: 1, difficulty: "Easy", text: "for (i = 1; i <= n; i *= 2) for (j = 1; j <= n; j++) x++;\nThe time complexity is:", options: ["Θ(n)", "Θ(log n)", "Θ(n log n)", "Θ(n²)"], answer: "C", explanation: "Outer loop runs about log₂ n times; inner loop n times each ⇒ Θ(n log n).", formula: "Doubling loop ⇒ log n iterations" }),
      q({ id: "P-algo-complexity-3", subject: "ALGO", chapter: "algo-complexity", type: "MSQ", marks: 2, difficulty: "Medium", text: "Which of the following are TRUE?", options: ["n² = O(n³)", "2^(n+1) = O(2ⁿ)", "2^(2n) = O(2ⁿ)", "log(n!) = Θ(n log n)"], answer: "A;B;D", explanation: "A: yes. B: 2^(n+1) = 2·2ⁿ, constant factor. C: 2^(2n) = 4ⁿ grows faster than any constant × 2ⁿ. D: Stirling ⇒ log n! ≈ n log n − n.", formula: "Constants in the exponent matter" }),
    ],
  },

  "algo-graph": {
    chapter: "algo-graph",
    everyday: "A graph is a map: places (vertices) joined by roads (edges). BFS explores level by level like ripples; DFS goes as deep as possible first. A minimum spanning tree connects all places with the cheapest total road length.",
    simpleExample: "Four towns A, B, C, D. To connect them all with the least cable, repeatedly take the cheapest cable that doesn't form a loop — that's Kruskal's algorithm.",
    logic: "MST algorithms are greedy and correct because of the cut property: the lightest edge crossing any cut is safe. Dijkstra is greedy too but needs non-negative weights; Bellman–Ford relaxes every edge V−1 times and handles negatives.",
    formula: ["BFS/DFS: O(V + E) with adjacency lists", "Spanning tree of n vertices has n − 1 edges", "Kruskal: O(E log E); Prim with binary heap: O(E log V)", "Dijkstra (binary heap): O((V + E) log V); fails with negative edges", "Bellman–Ford: O(VE), detects negative cycles", "Floyd–Warshall: O(V³) all pairs"],
    worked: {
      problem: "Edges: AB = 1, BC = 2, AC = 3, CD = 4, BD = 5. Find the MST weight with Kruskal.",
      steps: ["Sort: AB(1), BC(2), AC(3), CD(4), BD(5).", "Take AB. Take BC. AC would close cycle A–B–C ⇒ skip.", "Take CD. Now 3 edges for 4 vertices ⇒ done.", "Weight = 1 + 2 + 4 = 7."],
      answer: "MST weight 7 (edges AB, BC, CD).",
    },
    mistakes: ["Running Dijkstra with negative edges", "Assuming DFS finds shortest paths", "Forgetting that equal weights may give multiple MSTs (same total weight)"],
    gateTests: "MST weight/uniqueness, Dijkstra/Bellman–Ford traces, BFS/DFS properties, topological order — 2–3 questions per paper.",
    checks: [
      q({ id: "P-algo-graph-1", subject: "ALGO", chapter: "algo-graph", type: "NAT", marks: 1, difficulty: "Easy", text: "A connected undirected graph has 10 vertices. How many edges does any spanning tree of it have?", answer: "9", explanation: "A tree on n vertices has n − 1 edges.", formula: "|E(tree)| = n − 1" }),
      q({ id: "P-algo-graph-2", subject: "ALGO", chapter: "algo-graph", type: "MCQ", marks: 1, difficulty: "Easy", text: "Dijkstra's algorithm may give incorrect shortest paths when the graph:", options: ["has cycles", "is directed", "has negative edge weights", "is dense"], answer: "C", explanation: "Dijkstra finalises a vertex assuming no later path can be shorter; a negative edge can break that.", formula: "Non-negative weights required" }),
      q({ id: "P-algo-graph-3", subject: "ALGO", chapter: "algo-graph", type: "MCQ", marks: 1, difficulty: "Easy", text: "BFS from s on an unweighted graph computes:", options: ["a minimum spanning tree", "shortest paths (in number of edges) from s", "a topological order", "strongly connected components"], answer: "B", explanation: "BFS visits vertices in order of distance (edge count) from s.", formula: "BFS layers = distances" }),
    ],
  },

  "algo-dp": {
    chapter: "algo-dp",
    everyday: "Dynamic programming is 'remember answers you have already worked out'. If a big problem reuses the same small subproblems many times, solve each once and store it in a table.",
    simpleExample: "Ways to climb stairs taking 1 or 2 steps: ways(n) = ways(n−1) + ways(n−2). Computing naively repeats work; a table from the bottom up takes n steps.",
    logic: "DP needs optimal substructure (the best solution is built from best sub-solutions) and overlapping subproblems. Define the state, write the recurrence, set base cases, and fill the table in an order where dependencies are already computed.",
    formula: ["LCS: L[i][j] = L[i−1][j−1] + 1 if xᵢ = yⱼ else max(L[i−1][j], L[i][j−1]); O(mn)", "0/1 knapsack: K[i][w] = max(K[i−1][w], vᵢ + K[i−1][w − wᵢ]); O(nW), pseudo-polynomial", "Matrix chain: m[i][j] = min over k of m[i][k] + m[k+1][j] + p(i−1)·p(k)·p(j); O(n³)"],
    worked: {
      problem: "Number of ways to climb 5 stairs taking 1 or 2 steps at a time.",
      steps: ["Base: ways(1) = 1, ways(2) = 2.", "ways(3) = 2 + 1 = 3; ways(4) = 3 + 2 = 5; ways(5) = 5 + 3 = 8."],
      answer: "8 ways.",
    },
    mistakes: ["Wrong base row/column (e.g. LCS row 0 must be 0)", "Calling O(nW) knapsack polynomial", "Using greedy for 0/1 knapsack"],
    gateTests: "Recurrences and table values (LCS, knapsack, matrix chain), time complexity of DP solutions — about 1–2 questions.",
    checks: [
      q({ id: "P-algo-dp-1", subject: "ALGO", chapter: "algo-dp", type: "NAT", marks: 2, difficulty: "Medium", text: "0/1 knapsack with capacity 5. Items (weight, value): (1, 1), (2, 6), (3, 10), (4, 12). Maximum total value?", answer: "16", explanation: "Feasible best combinations: {2,3} weight 5 value 16; {1,4} weight 5 value 13; {1,3} value 11; {1,2} value 7. Maximum = 16.", formula: "K[i][w] = max(skip, take)" }),
      q({ id: "P-algo-dp-2", subject: "ALGO", chapter: "algo-dp", type: "NAT", marks: 1, difficulty: "Easy", text: "Number of ways to climb 6 stairs taking 1 or 2 steps at a time?", answer: "13", explanation: "ways: 1, 2, 3, 5, 8, 13 for n = 1..6.", formula: "ways(n) = ways(n−1) + ways(n−2)" }),
      q({ id: "P-algo-dp-3", subject: "ALGO", chapter: "algo-dp", type: "MCQ", marks: 1, difficulty: "Easy", text: "The standard DP for matrix-chain multiplication of n matrices runs in:", options: ["Θ(n²)", "Θ(n³)", "Θ(2ⁿ)", "Θ(n log n)"], answer: "B", explanation: "Θ(n²) subproblems (i, j), each trying O(n) split points k.", formula: "states × choices" }),
    ],
  },

  "os-memory": {
    chapter: "os-memory",
    everyday: "Virtual memory gives every program the illusion of its own large, private memory. The OS keeps a page table — a lookup book that says where each page of the program really sits in RAM (or on disk).",
    simpleExample: "With 4 KB pages, virtual address 8200 is in page 2 (8200 / 4096 = 2, remainder 8). If page 2 lives in frame 7, the physical address is 7 × 4096 + 8 = 28680.",
    logic: "Address = page number | offset. Page-table size = number of pages × entry size. The TLB caches recent translations; a miss costs an extra page-table walk. When RAM is full, a page-replacement policy picks a victim.",
    formula: ["Offset bits = log₂(page size)", "Pages = 2^(VA bits) / page size; page table = pages × PTE size", "EMAT (1-level, TLB): h(t + m) + (1 − h)(t + 2m)", "EAT with page faults: (1 − p)·m + p·(fault service time)", "FIFO can show Belady's anomaly; LRU and Optimal cannot"],
    worked: {
      problem: "32-bit virtual address, 4 KB pages, 4-byte page-table entries. Size of a single-level page table?",
      steps: ["Page size 4 KB = 2¹² ⇒ 12 offset bits.", "Pages = 2³² / 2¹² = 2²⁰.", "Table = 2²⁰ × 4 B = 4 MB."],
      answer: "4 MB per process.",
    },
    mistakes: ["Forgetting the TLB lookup time on a miss", "Mixing bits and bytes in entry sizes", "Counting the initial loads as non-faults in replacement problems"],
    gateTests: "Address translation and page-table sizes (multi-level), EMAT with TLB, page-replacement fault counts — 2–3 questions per paper.",
    checks: [
      q({ id: "P-os-memory-1", subject: "OS", chapter: "os-memory", type: "NAT", marks: 2, difficulty: "Medium", text: "TLB hit ratio 0.9, TLB access 10 ns, memory access 100 ns, single-level paging. Effective memory access time in ns?", answer: "120", explanation: "Hit: 10 + 100 = 110. Miss: 10 + 100 (page table) + 100 = 210. EMAT = 0.9 × 110 + 0.1 × 210 = 99 + 21 = 120 ns.", formula: "h(t + m) + (1 − h)(t + 2m)" }),
      q({ id: "P-os-memory-2", subject: "OS", chapter: "os-memory", type: "NAT", marks: 2, difficulty: "Medium", text: "FIFO replacement with 3 frames (initially empty), reference string 1 2 3 4 1 2 5 1 2 3 4 5. Number of page faults?", answer: "9", explanation: "Faults on 1,2,3,4,1,2,5 (7), hits on 1,2, then faults on 3,4 (9), hit on 5. Total 9.", formula: "Trace the frame queue step by step" }),
      q({ id: "P-os-memory-3", subject: "OS", chapter: "os-memory", type: "MCQ", marks: 1, difficulty: "Easy", text: "Belady's anomaly can occur with:", options: ["LRU", "Optimal", "FIFO", "none of these"], answer: "C", explanation: "Stack algorithms (LRU, Optimal) never fault more with more frames; FIFO can.", formula: "Stack property" }),
    ],
  },

  "coa-memory": {
    chapter: "coa-memory",
    everyday: "A cache is a small, fast notebook next to the CPU holding copies of recently used memory blocks. Mapping rules decide which notebook line a block may be written in.",
    simpleExample: "With 8 cache lines in direct mapping, memory block 13 can only go to line 13 mod 8 = 5. Block 5 would also want line 5 — they evict each other (a conflict).",
    logic: "Split the address into tag | index | offset. Offset selects the byte inside a block; index selects the line (direct) or set (set-associative); tag identifies which block is present. More associativity ⇒ fewer conflict misses but more tag comparison.",
    formula: ["Offset bits = log₂(block size)", "Direct mapped: index = log₂(cache size / block size)", "k-way: sets = lines / k; index = log₂(sets)", "Tag = address bits − index − offset", "Hierarchical: T = h·tc + (1 − h)(tc + tm)", "Simultaneous: T = h·tc + (1 − h)·tm"],
    worked: {
      problem: "32-bit addresses, 64 KB direct-mapped cache, 32-byte blocks. Find tag, index and offset bits.",
      steps: ["Offset = log₂ 32 = 5.", "Lines = 64 KB / 32 B = 2¹⁶ / 2⁵ = 2¹¹ ⇒ index 11.", "Tag = 32 − 11 − 5 = 16."],
      answer: "Tag 16, index 11, offset 5.",
    },
    mistakes: ["Using number of lines instead of sets for set-associative index", "Mixing hierarchical and simultaneous access formulas — read the wording", "Forgetting valid/dirty bits in tag-directory size"],
    gateTests: "Address bit splits, hit/miss traces, AMAT, tag-directory size, memory interfacing — 2–3 questions per paper.",
    checks: [
      q({ id: "P-coa-memory-1", subject: "COA", chapter: "coa-memory", type: "NAT", marks: 1, difficulty: "Easy", text: "32-bit addresses, 64 KB 4-way set-associative cache, 32-byte blocks. Number of tag bits?", answer: "18", explanation: "Lines = 2¹¹, sets = 2¹¹ / 4 = 2⁹ ⇒ index 9; offset 5; tag = 32 − 9 − 5 = 18.", formula: "Tag = A − log₂(sets) − log₂(block)" }),
      q({ id: "P-coa-memory-2", subject: "COA", chapter: "coa-memory", type: "NAT", marks: 1, difficulty: "Easy", text: "Hit ratio 0.8, cache access 10 ns, main memory 100 ns, memory accessed only after a cache miss (hierarchical). Average access time in ns?", answer: "30", explanation: "T = 0.8 × 10 + 0.2 × (10 + 100) = 8 + 22 = 30 ns.", formula: "h·tc + (1 − h)(tc + tm)" }),
      q({ id: "P-coa-memory-3", subject: "COA", chapter: "coa-memory", type: "MCQ", marks: 1, difficulty: "Easy", text: "With cache size and block size fixed, increasing associativity mainly reduces:", options: ["compulsory misses", "conflict misses", "capacity misses", "hit time"], answer: "B", explanation: "More ways per set lets blocks that map to the same set coexist. Compulsory misses are unchanged; hit time usually increases.", formula: "3 C's of misses" }),
    ],
  },

  "cn-ip": {
    chapter: "cn-ip",
    everyday: "An IP packet is a parcel with an address label. If a road (link) only allows small parcels, the parcel is split into fragments that are reassembled at the destination.",
    simpleExample: "A /24 network like 192.168.1.0/24 has 256 addresses; the first is the network address and the last is broadcast, so 254 hosts.",
    logic: "CIDR /k means the first k bits are the network part; 32 − k bits are for hosts. During fragmentation each fragment's data (except the last) must be a multiple of 8 bytes, because the offset field counts in 8-byte units.",
    formula: ["Hosts in /k = 2^(32−k) − 2", "Fragment data ≤ MTU − header, rounded down to a multiple of 8", "Offset = (bytes before this fragment) / 8", "MF = 1 on every fragment except the last", "Longest-prefix match decides forwarding"],
    worked: {
      problem: "An IP datagram has 20-byte header and 4000 bytes of data. Link MTU = 1500. Give data size, offset and MF for each fragment.",
      steps: ["Max data per fragment = 1500 − 20 = 1480 (1480 / 8 = 185 ✓ multiple of 8).", "Fragment 1: 1480 bytes, offset 0, MF 1.", "Fragment 2: 1480 bytes, offset 1480/8 = 185, MF 1.", "Fragment 3: 4000 − 2960 = 1040 bytes, offset 2960/8 = 370, MF 0."],
      answer: "3 fragments: (1480, 0, 1), (1480, 185, 1), (1040, 370, 0).",
    },
    mistakes: ["Forgetting the 8-byte unit of the offset", "Including the header in the data size", "Subtracting 2 for hosts when the question asks for addresses"],
    gateTests: "Subnetting/CIDR, forwarding by longest prefix, fragmentation fields, NAT — 1–2 questions per paper.",
    checks: [
      q({ id: "P-cn-ip-1", subject: "CN", chapter: "cn-ip", type: "NAT", marks: 1, difficulty: "Easy", text: "How many usable host addresses does a /26 subnet have?", answer: "62", explanation: "2^(32−26) − 2 = 64 − 2 = 62.", formula: "2^(32−k) − 2" }),
      q({ id: "P-cn-ip-2", subject: "CN", chapter: "cn-ip", type: "NAT", marks: 2, difficulty: "Medium", text: "A datagram with 20-byte header and 3000 bytes of data crosses a link with MTU 1000. What is the fragment offset field of the LAST fragment?", answer: "366", explanation: "Max data = 980 → round down to multiple of 8 = 976. Fragments: 976, 976, 976, 72. Last starts at byte 2928 ⇒ offset 2928/8 = 366.", formula: "Offset = bytes before / 8" }),
      q({ id: "P-cn-ip-3", subject: "CN", chapter: "cn-ip", type: "MCQ", marks: 1, difficulty: "Easy", text: "Which address belongs to 192.168.10.64/27?", options: ["192.168.10.63", "192.168.10.96", "192.168.10.90", "192.168.10.100"], answer: "C", explanation: "/27 ⇒ blocks of 32. The block starting at .64 covers .64–.95; only .90 is inside.", formula: "Block size = 2^(32−k)" }),
    ],
  },

  "toc-regular": {
    chapter: "toc-regular",
    everyday: "A finite automaton is a machine with a fixed number of moods (states) that reads a string one symbol at a time. It can only remember which state it is in — no counting beyond that.",
    simpleExample: "To check if a binary number is divisible by 3, keep only the remainder so far (0, 1 or 2). Reading bit b changes remainder r to (2r + b) mod 3. Three states suffice.",
    logic: "Regular languages = languages of DFAs = NFAs = regular expressions. A DFA can't count unboundedly, so {aⁿbⁿ} is not regular (pumping lemma). Regular languages are closed under union, intersection, complement, concatenation, star and reversal.",
    formula: ["NFA → DFA: subset construction, ≤ 2ⁿ states", "Minimal DFA via merging equivalent states (include the dead state when counting, if required)", "Pumping lemma: |xy| ≤ p, |y| ≥ 1, xyⁱz ∈ L for all i ≥ 0", "Closure: ∪, ∩, complement, ·, *, reversal, homomorphism"],
    worked: {
      problem: "How many states does the minimal DFA for binary strings (read MSB first) whose value is divisible by 3 have?",
      steps: ["State = remainder so far ∈ {0, 1, 2}; start = 0 (also accepting).", "Transition: r → (2r + b) mod 3.", "All three remainders are distinguishable (they lead to acceptance on different suffixes)."],
      answer: "3 states.",
    },
    mistakes: ["Forgetting the dead (trap) state when the question counts it", "Thinking every subset of a regular language is regular", "Using the pumping lemma to 'prove' a language is regular"],
    gateTests: "Minimal DFA state counts, regular-expression equivalence, identifying regular vs non-regular languages, closure properties — 2–3 questions per paper.",
    checks: [
      q({ id: "P-toc-regular-1", subject: "TOC", chapter: "toc-regular", type: "NAT", marks: 1, difficulty: "Easy", text: "Minimum number of states in a DFA accepting strings over {a, b} whose length is divisible by 4?", answer: "4", explanation: "Track length mod 4: states 0, 1, 2, 3; state 0 accepting. No dead state needed.", formula: "Counting mod k ⇒ k states" }),
      q({ id: "P-toc-regular-2", subject: "TOC", chapter: "toc-regular", type: "MCQ", marks: 1, difficulty: "Easy", text: "Which language is NOT regular?", options: ["{aⁿbᵐ | n, m ≥ 0}", "{aⁿbⁿ | n ≥ 0}", "strings over {a, b} with an even number of a's", "(ab)*"], answer: "B", explanation: "Matching n a's with n b's needs unbounded counting; the pumping lemma breaks it.", formula: "Pumping lemma for regular languages" }),
      q({ id: "P-toc-regular-3", subject: "TOC", chapter: "toc-regular", type: "MSQ", marks: 2, difficulty: "Medium", text: "Regular languages are closed under:", options: ["complement", "intersection", "reversal", "infinite union"], answer: "A;B;C", explanation: "Complement (swap accepting states), intersection (product automaton) and reversal (reverse edges) preserve regularity. An infinite union of regular languages can be non-regular, e.g. ∪ {aⁿbⁿ} over all n.", formula: "Closure properties" }),
    ],
  },
};

export const lessonFor = (chapter: string): Lesson | undefined => LESSONS[chapter];
