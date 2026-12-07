# CySecED event types (Tables 5 & 6)

Source: Trong, H. M. D., Le, D. T., Pouran Ben Veyseh, A., Nguyen, T., & Nguyen, T. H. (2020).
*Introducing a New Dataset for Event Detection in Cybersecurity Texts.* EMNLP 2020, pp. 5381–5390.
https://aclanthology.org/2020.emnlp-main.433.pdf

> Definitions below are short paraphrases for our reference. In the report, cite the paper
> (e.g. "Trong et al., 2020, Table 5") and don't copy its sentences word for word.

There are 30 types in 4 groups.

## DISCOVER: a vulnerability is found or mentioned (Table 5)
| ID | Type | Short definition |
|---|---|---|
| 1 | DISCOVER.Misconfiguration | A configuration flaw that lets attackers in |
| 2 | DISCOVER.Kernel Flaws | A flaw in the OS kernel |
| 3 | DISCOVER.Buffer Overflow | Weak or missing bounds check on user data, which can lead to code execution |
| 4 | DISCOVER.Insufficient Authentication Validation | The program does not properly verify user or app authentication |
| 5 | DISCOVER.SQL Injection Flaw | Unvalidated input reaches an interpreter, which allows code/query injection |
| 6 | DISCOVER.Cross-site Scripting (XSS) | Lack of validation lets malicious scripts run in the browser |
| 7 | DISCOVER.Backdoor | A hidden way to bypass authentication or encryption |
| 8 | DISCOVER.Incorrect Permission | Wrong file or directory permissions |
| 9 | DISCOVER.Social Engineering | Getting information by manipulating people |

## PATCH: a known vulnerability is fixed, or how to fix it is shown (Table 5)
| ID | Type |
|---|---|
| 10 | PATCH.Misconfiguration |
| 11 | PATCH.Kernel Flaws |
| 12 | PATCH.Buffer Overflow |
| 13 | PATCH.Insufficient Authentication Validation |
| 14 | PATCH.SQL Injection Flaw |
| 15 | PATCH.Cross-site Scripting (XSS) |
| 16 | PATCH.Backdoor |
| 17 | PATCH.Incorrect Permission |
Each one means "an update addressing the matching DISCOVER.* vulnerability".

## ATTACK: an attacker exploits a vulnerability (Table 6)
| ID | Type | Short definition |
|---|---|---|
| 18 | ATTACK.User Compromise | Unauthorized use of a normal user's privileges/account |
| 19 | ATTACK.Root Compromise | Gaining admin/root or any elevated privileges |
| 20 | ATTACK.Web Compromise | Attack through a website or web app (XSS, SQLi, malicious site) |
| 21 | ATTACK.Virus | Malware attached to files that replicates when executed |
| 22 | ATTACK.Worm | Standalone, self-replicating malware that needs no user action |
| 23 | ATTACK.Trojan | Malware that looks legitimate and does not self-replicate |
| 24 | ATTACK.Spyware | Covertly collects information without the owner's consent |
| 25 | ATTACK.Arbitrary Code Execution | Running the attacker's own code through a vulnerability |
| 26 | ATTACK.Denial of Service | Denying access to a resource or service (DoS/DDoS) |
(21–24 are subtypes of "ATTACK.Installed Malware".)

## IMPACT: consequence of an attack (Table 6)
| ID | Type | Short definition |
|---|---|---|
| 27 | IMPACT.Distort | Data is modified (e.g. files encrypted by ransomware) |
| 28 | IMPACT.Disrupt | Service is disrupted or access is removed |
| 29 | IMPACT.Destruct | Data is deleted or destroyed (the most severe) |
| 30 | IMPACT.Breach/Disclosure | Information is disclosed to an unauthorized party |

## Proposed 5 types for Part I (one from each group, plenty of real-world news)
1. **DISCOVER.SQL Injection Flaw**: lots of CVE/advisory examples, and it links to II-2
2. **PATCH.Buffer Overflow**: vendor patch notes (Apple, Microsoft, Fortinet, Ivanti…)
3. **ATTACK.Denial of Service**: record DDoS reports (Cloudflare, Google, AWS)
4. **ATTACK.Spyware**: Pegasus, Predator, Graphite (Citizen Lab, Amnesty, Google TAG)
5. **IMPACT.Breach/Disclosure**: data breaches (and it ties in with II-1)

Alternatives: ATTACK.Worm, IMPACT.Disrupt (ransomware outages), DISCOVER.Backdoor (xz-utils 2024).
