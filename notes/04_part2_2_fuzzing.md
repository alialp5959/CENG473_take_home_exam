# Part II-2: Web Application and SQL Fuzzing, 5 real-world cases (research notes)

> Same rules: links opened and checked (Dec 2026), notes are bullet points, write your own sentences.
> ⚠️ The assignment says **"Do not reproduce exploit payloads."** Don't copy any crashing SQL query or
> attack string from these papers into the report. Describe them in words only.
> Sources: 3 peer-reviewed papers (IEEE S&P, CCS, ICSE), Microsoft Research, Google Project Zero,
> **NVD (CVE-2025-6965)**, The Hacker News, and OWASP (×2). That's more than the 5 required.

---

## 0. Background (for a short intro)

| Technique | Idea | Case that uses it |
|---|---|---|
| **Black-box web fuzzing** | Send unusual or malicious-looking inputs to a running web app and watch the responses (e.g. OWASP ZAP, Burp) | baseline Witcher compares against (Case 1) |
| **Grey-box, coverage-guided fuzzing** | Instrument the program; keep inputs that reach new code (AFL, libFuzzer) | Witcher (1), Squirrel (2), OSS-Fuzz (5) |
| **Mutation-based fuzzing** | Take valid inputs and change them randomly (bit flips, insert or delete tokens) | Witcher (1), Squirrel (2) |
| **Generation / grammar-based fuzzing** | Build inputs from a grammar or spec, so they're always syntactically valid | Squirrel (2), SQLancer (3), RESTler (4) |
| **API / stateful fuzzing** | Generate *sequences* of API calls from an OpenAPI spec, respecting dependencies | RESTler (4) |
| **Test oracles for logic bugs** | Not just crashes: check whether the *answer* is wrong | SQLancer (3) |
| **AI-assisted vulnerability discovery** | An LLM agent reads code and hypothesizes bugs that fuzzers miss | Big Sleep (5) |

OWASP describes fuzzing as "the art of automatic bug finding": a fuzzer injects semi-random data into a program
and detects the resulting bugs (OWASP Fuzzing page). Main challenge for SQL: **most random inputs are rejected by the parser**,
so naive mutation never reaches deep code. Every case below is a different answer to that problem.

---

## Case 1: Witcher, coverage-guided fuzzing for SQL and command injection in web apps
- **Affected systems:** 18 real web applications written in PHP, Python, Node.js, Java, Ruby and C.
- **Source:** E. Trickel, F. Pagani, C. Zhu, L. Dresel, G. Vigna, C. Kruegel, R. Wang, T. Bao, Y. Shoshitaishvili, A. Doupé,
  "Toss a Fault to Your Witcher: Applying Grey-box Coverage-Guided Mutational Fuzzing to Detect SQL and Command Injection Vulnerabilities",
  *IEEE Symposium on Security and Privacy (S&P)*, **May 2023**. DOI 10.1109/SP46215.2023.10179317
  PDF: https://pagabuc.me/docs/oakland23_witcher.pdf · Code: https://github.com/sefcom/Witcher
- **Notes:**
  - Problem with black-box scanners: they use a **hand-written list of attack inputs**, which leads to false negatives, and they have to *guess* whether an attack worked, which leads to false positives.
  - Witcher instead measures **code coverage** inside the web app and uses **"fault escalation"**: it turns a malformed SQL query into a detectable crash, so detection is reliable.
  - Results: found 23 of 36 known vulnerabilities (64%) and **67 previously unknown ones, 4 of which received CVEs**. It beat state-of-the-art scanners on both bugs found and coverage.
- **Technique:** web application fuzzing + grey-box coverage-guided + mutation-based.
- **Impact:** SQL injection leads to **unauthorized data access, data modification or deletion, and authentication bypass**; command injection leads to full **system compromise** of the web server.
- **Mitigation link:** these flaws exist because the apps build queries with string concatenation, so the fix is **parameterized queries** (OWASP). Witcher-style fuzzing belongs in **CI testing**, before attackers find the bugs.

## Case 2: SQUIRREL, fuzzing DBMSs with language validity + coverage feedback
- **Affected systems:** SQLite, MySQL, PostgreSQL, MariaDB (the database engines themselves).
- **Source:** R. Zhong, Y. Chen, H. Hu, H. Zhang, W. Lee, D. Wu, "SQUIRREL: Testing Database Management Systems with Language Validity and Coverage Feedback",
  *ACM CCS 2020*, pp. 955–970. arXiv **Jun 2020**: https://arxiv.org/abs/2006.02398 · Code: https://github.com/s3team/Squirrel
- **Notes:**
  - Mutation fuzzers (like plain AFL) produce mostly **invalid SQL**, which the parser rejects. Generation tools produce valid SQL but use **no coverage feedback**.
  - Squirrel converts SQL into an **intermediate representation (IR)** and mutates it type-aware (insert, delete or replace statements), then fixes **semantic dependencies** (e.g. a column must exist in the table).
  - Results: **51 bugs in SQLite, 7 in MySQL, 5 in MariaDB**; 52 fixed, **12 CVEs assigned**. It reached 2.4×–243.9× higher semantic correctness than other fuzzers.
  - The bugs are mostly **memory errors** (crashes, memory corruption) in the DB engine.
- **Technique:** grammar/IR-aware mutation-based + coverage-guided (a hybrid). SQL fuzzing.
- **Impact:** a memory error inside the DBMS, triggered by a query, can lead to **crashes (DoS), memory leaks (information disclosure) or code execution** in the database server process. This is dangerous wherever users can run SQL (e.g. via an SQL injection in a web app, or apps that embed SQLite).
- **Mitigation link:** vendors fixed and patched the bugs; users should **keep DB engines patched**; apps should not let untrusted users run arbitrary SQL (parameterized queries, least privilege DB accounts).

## Case 3: SQLancer, finding *logic* bugs in database engines
- **Affected systems:** SQLite, MySQL, PostgreSQL.
- **Source:** M. Rigger, Z. Su (ETH Zurich), "Testing Database Engines via Pivoted Query Synthesis", arXiv **13 Jan 2020** (later at USENIX OSDI 2020).
  https://arxiv.org/abs/2001.04174 · Tool: https://github.com/sqlancer/sqlancer
- **Notes:**
  - Crash-oriented fuzzers can't see **logic bugs**, where the DB returns the **wrong rows** without crashing.
  - Pivoted Query Synthesis: pick one random row (the "pivot"), generate a query that **must** return that row, and if the DB doesn't return it, that's a bug (a "containment oracle").
  - Results: **123 bugs reported, 99 fixed or verified**.
  - Later SQLancer oracles (e.g. Ternary Logic Partitioning) found many more. Mention briefly, no numbers unless you check them.
- **Technique:** generation/grammar-based SQL fuzzing + a **test oracle** (a kind of differential/metamorphic testing).
- **Impact:** wrong query results mean **silent data integrity problems**. A security filter like `WHERE owner = current_user` could return **other users' rows**, which is information disclosure (good link to II-1 data segregation!), or skip rows, which breaks access control.
- **Mitigation link:** DB vendors used SQLancer in their own testing (continuous fuzzing). Apps should not rely on a **single** query condition for security; use defence in depth (row-level security + app checks).

## Case 4: RESTler, stateful REST API fuzzing of cloud services (Microsoft)
- **Affected systems:** GitLab (open source) and several **Microsoft Azure and Office 365** cloud services.
- **Sources:**
  - V. Atlidakis, P. Godefroid, M. Polishchuk, "RESTler: Stateful REST API Fuzzing", *ICSE 2019*.
    https://www.microsoft.com/en-us/research/publication/restler-stateful-rest-api-fuzzing/
  - Microsoft Research Blog, "RESTler finds security and reliability bugs through automated fuzzing", **16 Nov 2020**.
    https://www.microsoft.com/en-us/research/blog/restler-finds-security-and-reliability-bugs-through-automated-fuzzing/
    Code: https://github.com/microsoft/restler-fuzzer
- **Notes:**
  - Reads the **OpenAPI/Swagger spec** of a service and generates **sequences** of requests. It infers that request B needs an ID created by request A (producer-consumer dependency).
  - Learns from responses: if a sequence is rejected, it avoids it in the future. This lets it reach **deep service states** that random single requests never reach.
  - Results: **28 bugs in GitLab** and several bugs in each Azure and Office 365 service tested. All confirmed and fixed by the service owners.
  - Follow-up work added **security checkers** (e.g. a resource that is still reachable after deletion, or resources leaking across users).
- **Technique:** API fuzzing, stateful / grammar (spec)-based.
- **Impact:** API bugs lead to **service crashes (500 errors, DoS)**, resource leaks, and broken authorization (one user reaching another user's resource), which means **unauthorized data access or manipulation** in multi-tenant cloud services.
- **Mitigation link:** run API fuzzing **in the development pipeline** (Microsoft built a "REST API Fuzzing" platform that also integrates OWASP ZAP); strict server-side validation of every request; authorization checks on every object.

## Case 5: SQLite and Google Big Sleep vs. OSS-Fuzz (2024–2025)
- **Affected system:** SQLite (embedded in browsers, phones, OSes and countless apps).
- **Sources:**
  - Google Project Zero / Big Sleep team, "From Naptime to Big Sleep: Using Large Language Models To Catch Vulnerabilities In Real-World Code", **1 Nov 2024**.
    https://googleprojectzero.blogspot.com/2024/10/from-naptime-to-big-sleep.html
  - NVD, **CVE-2025-6965** (published **15 Jul 2025**; CVSS 7.2): https://nvd.nist.gov/vuln/detail/CVE-2025-6965
  - The Hacker News, "Google AI 'Big Sleep' Stops Exploitation of Critical SQLite Vulnerability Before Hackers Act", **16 Jul 2025**.
    https://thehackernews.com/2025/07/google-ai-big-sleep-stops-exploitation.html
- **Notes:**
  - 2024: an AI agent (Big Sleep, a Project Zero + DeepMind collaboration) found an **exploitable stack buffer underflow** in SQLite. It was reported in early October 2024 and fixed the same day, **before it reached a release**.
  - Key point for fuzzing: Google asked **why fuzzers had missed it**. The OSS-Fuzz harness was built **without the extension** that contained the bug, and the other harness had **old code**. When they tried AFL, even after adding SQL keywords to its dictionary, it did not find the bug quickly. Their conclusion: **fuzzing SQLite has reached saturation**.
  - 2025: **CVE-2025-6965**, memory corruption in SQLite before 3.50.2 (the number of aggregate terms can exceed the available columns). Google said it was "known only to threat actors and was at risk of being exploited", and Big Sleep plus threat intelligence found it first. SQLite maintainers: an attacker who can **inject arbitrary SQL** into an application could trigger it.
- **Technique:** coverage-guided / grammar-aware fuzzing (OSS-Fuzz, AFL with a dictionary) **compared with** AI-assisted analysis. Shows the **limits of fuzzing**: harness configuration determines what code is tested.
- **Impact:** memory corruption in a library used by billions of devices could lead to **crashes or code execution**. Combined with an SQL injection in an app, the attacker could escalate from the DB to the host. It was stopped before exploitation.
- **Mitigation link:** **upgrade SQLite to 3.50.2 or later** (NVD); **review fuzzing harness coverage** (build with all features enabled); combine fuzzing with code review and AI tools; most importantly, **prevent SQL injection in apps** so attackers can't send arbitrary SQL to the engine.

---

## Mitigation summary (for the end of II-2)
| Measure | Why | Source |
|---|---|---|
| **Prepared statements / parameterized queries** | The query structure is fixed and user data can't change it (the main SQLi defence) | OWASP SQL Injection Prevention Cheat Sheet ("Primary Defenses") |
| Stored procedures (safe ones), **allow-list input validation** | For parts that can't be parameterized (table names, sort order) | same |
| **Least privilege DB accounts**, SQL views | Limit the damage if injection happens | same ("Least Privilege" section) |
| Secure input handling / output encoding | Also stops XSS and command injection | OWASP |
| **Fuzzing in CI/CD** (web, API, DBMS) | Find bugs before attackers do (Cases 1–4); review harness coverage (Case 5) | OWASP Fuzzing; RESTler; OSS-Fuzz |
| Patch management | DB engine bugs (Cases 2, 3, 5) are fixed by vendors, but only help once installed | NVD |

**OWASP sources:**
- SQL Injection Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- OWASP Community, "Fuzzing": https://owasp.org/www-community/Fuzzing

**Link to Part I:** the Part I SQLi cases (MOVEit, LayerSlider, FortiWeb…) are real examples of what Witcher-style
web fuzzing aims to catch. FortiWeb's fix literally replaced string formatting with prepared statements. One sentence
connecting the parts makes the report look coherent.
