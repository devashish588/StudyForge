# GATE 2027 CS — Official Syllabus (verified 29 Nov 2026)

**Sources (official):**
- CS syllabus: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf
- GA syllabus: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf
- Both are linked from https://gate2027.iitm.ac.in/exam_papers_and_syllabus.
- The CS text is identical to the revised Information Brochure (17 Oct 2026): https://gate2027ib.iitm.ac.in/GATE2027-IB.pdf

## Changes vs GATE 2026 (word-level diff against the GATE 2026 brochure, pp. 53–54)

- **Unchanged:** Sections 1, 4, 5, 6, 8 and 9. Section 7 changed spelling only ("optimisation").
- **Digital Logic:** the minimisation techniques are now named explicitly (algebraic, Karnaugh map, tabular), and "Design of" combinational and sequential circuits is added.
- **COA:** "ALU, data-path and control unit" and "main memory and secondary storage" are replaced by:
  - ALU design
  - hardwired and microprogrammed control-unit design
  - memory interfacing
  - hierarchy performance
  - cache memory mapping
- **Computer Networks (substantially reduced):**
  - **Removed:** OSI/TCP-IP stack wording, framing, Ethernet bridging, shortest-path and flooding routing, general IP addressing, ARP/DHCP/ICMP, UDP, SMTP, FTP and Email.
  - **Added:** performance metrics and socket API.
  - The application layer is now DNS and HTTP only.
- Whether unlisted topics can still appear is **not stated officially** (unverified).

## Official text → app chapters

| Official section and items | App chapter id(s) |
|---|---|
| **1. Engineering Mathematics.** Discrete: propositional and first-order logic | `dm-logic` |
| Sets, relations, functions | `dm-sets` |
| Partial orders, lattices | `dm-posets` |
| Monoids, groups | `dm-groups` |
| Graphs: connectivity, matching, colouring | `dm-graphs` |
| Combinatorics: counting, recurrence relations, generating functions | `dm-combinatorics` |
| Linear Algebra: matrices, determinants, linear systems, eigenvalues and eigenvectors, LU | `em-la` |
| Calculus: limits, continuity and differentiability, maxima and minima, MVT, integration | `em-calc` |
| Probability and Statistics: random variables, uniform/normal/exponential/Poisson/binomial, mean/median/mode/SD, conditional probability, Bayes | `em-prob` |
| **2. Digital Logic.** Boolean algebra and minimisation (algebraic, K-map, tabular) | `dl-boolean` |
| Design of combinational circuits / sequential circuits | `dl-comb` / `dl-seq` |
| Number representation and arithmetic (fixed, floating point) | `dl-number` |
| **3. COA.** Instruction set and addressing modes | `coa-isa` |
| Design of ALU; design of control unit (hardwired, microprogrammed) | `coa-control` |
| Memory interfacing and hierarchy: performance, cache memory mapping | `coa-memory` |
| I/O interface (interrupt and DMA) | `coa-io` |
| Instruction pipelining, pipeline hazards | `coa-pipeline` |
| **4. Programming and DS.** Programming in C | `pds-c` |
| Recursion | `pds-recursion` |
| Arrays, stacks, queues, linked lists | `pds-linear` |
| Trees, BSTs, binary heaps | `pds-trees` |
| Graphs | `pds-graphs` |
| **5. Algorithms.** Searching, sorting | `algo-search-sort` |
| Hashing | `algo-hashing` |
| Asymptotic worst-case time and space complexity | `algo-complexity` |
| Greedy / DP / divide and conquer | `algo-greedy` / `algo-dp` / `algo-dnc` |
| Graph traversals, MSTs, shortest paths | `algo-graph` |
| **6. TOC.** Regular expressions and FA; regular languages; pumping lemma | `toc-regular` |
| CFGs and PDA; CFLs; pumping lemma | `toc-cfl` |
| Turing machines and undecidability | `toc-tm` |
| **7. Compiler Design.** Lexical analysis | `cd-lexical` |
| Parsing | `cd-parsing` |
| Syntax-directed translation | `cd-sdt` |
| Runtime environments | `cd-runtime` |
| Intermediate code generation | `cd-icg` |
| Local optimisation; data-flow: constant propagation, liveness, CSE | `cd-optimisation` |
| **8. OS.** System calls, processes, threads, IPC | `os-process` |
| Concurrency and synchronisation | `os-sync` |
| Deadlock | `os-deadlock` |
| CPU scheduling | `os-cpu-sched` |
| Memory management and virtual memory | `os-memory` |
| I/O scheduling, file systems | `os-fs-io` |
| **9. Databases.** ER model; relational model; integrity constraints | `db-er` |
| Relational algebra, tuple calculus, SQL | `db-query` |
| Normal forms | `db-normal` |
| File organisation, indexing (B and B+ trees) | `db-file-index` |
| Transactions and concurrency control | `db-txn` |
| **10. Computer Networks.** Principles of layering; switching (circuit, packet, VC); performance metrics | `cn-basics` |
| DLL: error detection, MAC, Ethernet | `cn-dll` |
| Distance vector and link state routing | `cn-routing` |
| IPv4: fragmentation, CIDR, NAT | `cn-ip` |
| TCP flow and congestion control; socket API | `cn-transport` |
| DNS and HTTP | `cn-app` |
| **GA.** Verbal: grammar, vocabulary, reading comprehension, narrative sequencing | `ga-verbal` |
| Quantitative: data interpretation, plots/maps/tables, numerical computation and estimation, mensuration and geometry, elementary statistics and probability | `ga-quant` |
| Analytical: deduction and induction, analogy, numerical relations | `ga-analytical` |
| Spatial: transformation of shapes, paper folding, cutting, patterns | `ga-spatial` |

Coverage is enforced by `scripts/gate-hub.test.ts`, which checks 130+ official items and checks that topics removed in 2027 are absent.

## Exam pattern (official)

- 65 questions: 10 GA + 55 subject. 100 marks. 180 minutes.
- CS split: GA 15, Engineering Mathematics 13, subject 72.
- Question types: MCQ, MSQ and NAT.
- **Negative marking:**
  - wrong MCQ: −1/3 (1-mark) or −2/3 (2-mark)
  - MSQ and NAT: no negative marking
- **No partial marking:** an MSQ scores only for the exact correct set.
- NAT answers are entered on a virtual keypad. Only the on-screen virtual scientific calculator is allowed (brochure).
- Source: https://gate2027.iitm.ac.in/question_paper_pattern
