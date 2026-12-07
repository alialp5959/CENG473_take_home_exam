# Part I: 25 real-world incidents (research notes)

> **How to use this file**
> - Every link below was opened and checked (Dec 2026). Dates are the article's publication date.
> - "Trigger sentence" lines quote the source **exactly**, with **bold** on the trigger words.
>   In the report, quote only the short trigger phrase (a few words). Long quotes raise the similarity score.
> - "Notes" are bullet points. Turn them into **your own sentences**. Don't paste them as they are.
> - Type definitions: see `01_event_types.md` and cite Trong et al. (2020), Table 5 / Table 6.
> - Many incidents have **more than one** event type (the assignment says "type(s)"). The primary type comes
>   first, and secondary ones are listed so you can show deeper understanding.

---

## TYPE 1: DISCOVER.SQL Injection Flaw (Table 5, ID 5)
*Definition in a few words: an injection flaw is found or mentioned, where unvalidated input reaches an interpreter (usually in web apps).*

### 1.1 MOVEit Transfer zero-day (CVE-2023-34362)
- **Source:** The Hacker News, "MOVEit Transfer Under Attack: Zero-Day Vulnerability Actively Being Exploited", R. Lakshmanan, **2 Jun 2023**
  https://thehackernews.com/2023/06/moveit-transfer-under-attack-zero-day.html
- **Trigger sentence:** "An SQL injection vulnerability has been **found** in the MOVEit Transfer web application that could allow an unauthenticated attacker to **gain unauthorized access** to MOVEit Transfer's database"
- **Types:** DISCOVER.SQL Injection Flaw (trigger: *found*) · also ATTACK.Web Compromise (exploited web app, web shell "human2.aspx") · IMPACT.Breach/Disclosure (*exfiltrate*)
- **Notes:** Progress Software file-transfer product. Mass-exploited in May–June 2023. About 2,500 instances exposed online. Attackers dropped a web shell and created fake admin sessions. Later attributed to the Cl0p/Lace Tempest group.
- **Consequences:** Data theft from hundreds of organizations (one of the largest supply-chain data theft campaigns of 2023). Attackers could also alter or delete database content. CISA issued an alert.

### 1.2 LayerSlider WordPress plugin (CVE-2024-2879)
- **Source:** The Hacker News, "Critical Security Flaw Found in Popular LayerSlider WordPress Plugin", **3 Apr 2024**
  https://thehackernews.com/2024/04/critical-security-flaw-found-in-popular.html
- **Trigger sentence:** "The flaw **discovered** in the tool stems from a case of insufficient escaping of user supplied parameters and the absence of wpdb::prepare(), enabling unauthenticated attackers to append additional SQL queries"
- **Types:** DISCOVER.SQL Injection Flaw · PATCH.SQL Injection Flaw (fixed in 7.10.1 on 27 Mar 2024)
- **Notes:** CVSS 9.8. Time-based blind SQLi. Plugin claims "millions of users". The root cause is a **missing prepared statement**, which is a good link to II-2 mitigations.
- **Consequences:** Extraction of sensitive DB data such as **password hashes**, which can lead to admin takeover of WordPress sites.

### 1.3 FortiClient EMS (CVE-2023-48788)
- **Source:** BleepingComputer, "Fortinet warns of critical RCE bug in endpoint management software", S. Gatlan, **13 Mar 2024**
  https://www.bleepingcomputer.com/news/security/fortinet-warns-of-critical-rce-bug-in-endpoint-management-software/
- **Trigger sentence:** "The security flaw (CVE-2023-48788) is an **SQL injection** in the DB2 Administration Server (DAS) component, which was **discovered and reported** by the UK's National Cyber Security Centre (NCSC)"
- **Types:** DISCOVER.SQL Injection Flaw · ATTACK.Arbitrary Code Execution (potential: RCE as SYSTEM) · PATCH.SQL Injection Flaw
- **Notes:** EMS manages the endpoints of a whole company. Affects versions 7.0.1–7.0.10 and 7.2.0–7.2.2. Unauthenticated, low complexity, no user interaction. Later confirmed as exploited in the wild (CISA KEV, Mar 2024).
- **Consequences:** Full takeover of the management server could let attackers push malicious changes to every managed endpoint.

### 1.4 Ivanti Endpoint Manager (CVE-2024-29824)
- **Source:** The Hacker News, "Ivanti Endpoint Manager Flaw Actively Targeted, CISA Warns Agencies to Patch", **3 Oct 2024**
  https://thehackernews.com/2024/10/ivanti-endpoint-manager-flaw-actively.html
- **Trigger sentence:** "An unspecified **SQL Injection vulnerability** in Core server of Ivanti EPM 2022 SU5 and prior allows an unauthenticated attacker within the same network to **execute arbitrary code**"
- **Types:** DISCOVER.SQL Injection Flaw · ATTACK.Arbitrary Code Execution (via MS-SQL xp_cmdshell)
- **Notes:** CVSS 9.6. Advisory dated 21 May 2024. Added to CISA KEV on 2 Oct 2024. Federal deadline was 23 Oct 2024. A "limited number of customers" were targeted.
- **Consequences:** A database flaw turns into operating system-level control. This shows how SQLi can go beyond data theft.

### 1.5 FortiWeb Fabric Connector (CVE-2025-25257)
- **Source:** The Hacker News, "Fortinet Releases Patch for Critical SQL Injection Flaw in FortiWeb (CVE-2025-25257)", **11 Jul 2025**
  https://thehackernews.com/2025/07/fortinet-releases-patch-for-critical.html
- **Trigger sentence:** "attacker-controlled input … is **passed directly to an SQL database query without adequate sanitization**" and "Kentaro Kawane from GMO Cybersecurity … has been acknowledged for **discovering** the issue"
- **Types:** DISCOVER.SQL Injection Flaw · PATCH.SQL Injection Flaw (the fix replaced format-string queries with **prepared statements**)
- **Notes:** FortiWeb is itself a **web application firewall**, so the security product was vulnerable. Unauthenticated access via the Bearer token header. CVSS 9.6.
- **Consequences:** It could be chained into RCE (writing files with SELECT … INTO OUTFILE). Public PoCs appeared quickly, which raised the risk of mass exploitation.

---

## TYPE 2: PATCH.Buffer Overflow (Table 5, ID 12)
*Definition: an update is released to fix a vulnerability of type DISCOVER.Buffer Overflow.*

### 2.1 Chrome / libwebp heap buffer overflow (CVE-2023-4863)
- **Source:** The Hacker News, "Google Rushes to Patch Critical Chrome Vulnerability Exploited in the Wild", **12 Sep 2023**
  https://thehackernews.com/2023/09/google-rushes-to-patch-critical-chrome.html
- **Trigger sentence:** "Google on Monday **rolled out out-of-band security patches to address** a critical security flaw … described as a case of **heap buffer overflow** that resides in the WebP image format"
- **Types:** PATCH.Buffer Overflow · DISCOVER.Buffer Overflow (reported by Apple SEAR and Citizen Lab)
- **Notes:** Exploited before the patch (zero-day). libwebp is used by many apps (Firefox, Electron apps, Android), so the patch had to spread to many vendors.
- **Consequences:** Arbitrary code execution just by opening a malicious image. Billions of browsers were affected until updated.

### 2.2 Ivanti Connect Secure VPN (CVE-2025-0282)
- **Source:** The Hacker News, "Ivanti Flaw CVE-2025-0282 Actively Exploited, Impacts Connect Secure and Policy Secure", **9 Jan 2025**
  https://thehackernews.com/2025/01/ivanti-flaw-cve-2025-0282-actively.html
- **Trigger sentence:** "a **stack-based buffer overflow** that affects Ivanti Connect Secure before version 22.7R2.5" and "The vulnerabilities, **addressed in version 22.7R2.5**"
- **Types:** PATCH.Buffer Overflow · ATTACK.Arbitrary Code Execution · ATTACK.Trojan/Installed Malware (Mandiant: SPAWN malware family)
- **Notes:** CVSS 9.0. Exploited since mid-Dec 2024. Detected by Ivanti's Integrity Checker Tool.
- **Consequences:** Unauthenticated RCE on the **VPN gateway**, which is the front door of the corporate network. This enables espionage and persistence.

### 2.3 FortiOS / FortiProxy SSL-VPN "XORtigate" (CVE-2023-27997)
- **Source:** The Hacker News, "Critical FortiOS and FortiProxy Vulnerability Likely Exploited - Patch Now!", **13 Jun 2023**
  https://thehackernews.com/2023/06/critical-fortios-and-fortiproxy.html
- **Trigger sentence:** "a **newly patched** critical flaw … concerns a **heap-based buffer overflow** vulnerability in FortiOS and FortiProxy SSL-VPN" and "It was **addressed** by Fortinet on June 9, 2023"
- **Types:** PATCH.Buffer Overflow · ATTACK.Arbitrary Code Execution (potential)
- **Notes:** CVSS 9.2. Found by LEXFO researchers and also in Fortinet's own code audit. "Exploited in a limited number of cases" (government, manufacturing, critical infrastructure).
- **Consequences:** Remote code execution on firewalls. It was later listed among the most exploited CVEs of 2023, and many devices stayed unpatched for months.

### 2.4 Fortinet FortiVoice and others (CVE-2025-32756)
- **Source:** The Hacker News, "Fortinet Patches CVE-2025-32756 Zero-Day RCE Flaw Exploited in FortiVoice Systems", **14 May 2025**
  https://thehackernews.com/2025/05/fortinet-patches-cve-2025-32756-zero.html
- **Trigger sentence:** "Fortinet **has patched** a critical security flaw …" and "A **stack-based overflow** vulnerability [CWE-121] in FortiVoice, FortiMail, FortiNDR, FortiRecorder, and FortiCamera"
- **Types:** PATCH.Buffer Overflow · ATTACK.Arbitrary Code Execution
- **Notes:** CVSS 9.6. Attackers scanned networks, **erased crash logs** to hide traces, and enabled fcgi debugging to log credentials. The workaround is to disable the HTTP/HTTPS admin interface.
- **Consequences:** Takeover of phone and mail security appliances, plus credential theft. The log deletion also shows anti-forensics.

### 2.5 glibc "Looney Tunables" (CVE-2023-4911)
- **Source:** BleepingComputer, "CISA orders federal agencies to patch Looney Tunables Linux bug", S. Gatlan, **21 Nov 2023**
  https://www.bleepingcomputer.com/news/security/cisa-orders-federal-agencies-to-patch-looney-tunables-linux-bug/
- **Trigger sentence:** "this security vulnerability is due to a **buffer overflow** weakness in the GNU C Library's ld.so dynamic loader" and "Administrators are urged to **patch** their systems as soon as possible"
- **Types:** PATCH.Buffer Overflow · ATTACK.Root Compromise (local privilege escalation to root) · DISCOVER.Kernel Flaws? **No.** glibc is a user-space library, not the kernel, so don't label it a kernel flaw (good point to mention!)
- **Notes:** Discovered by Qualys (Oct 2023). Default installs of Fedora, Ubuntu and Debian were affected. Added to CISA KEV, with a federal patch deadline of 12 Dec 2023. Exploited by Kinsing malware in cloud environments.
- **Consequences:** Any local user, or an attacker with a low-privilege foothold, can become root.

---

## TYPE 3: ATTACK.Denial of Service (Table 6, ID 26)
*Definition: an attack that denies a victim access to a resource or service (DoS/DDoS).*

### 3.1 HTTP/2 Rapid Reset (CVE-2023-44487)
- **Source:** The Hacker News, "HTTP/2 Rapid Reset Zero-Day Vulnerability Exploited to Launch Record DDoS Attacks", **10 Oct 2023**
  https://thehackernews.com/2023/10/http2-rapid-reset-zero-day.html
- **Trigger sentence:** "AWS, Cloudflare, and Google … took steps to mitigate record-breaking **distributed denial-of-service (DDoS) attacks** that relied on a novel technique called HTTP/2 Rapid Reset"
- **Types:** ATTACK.Denial of Service · DISCOVER (protocol-level flaw; it doesn't fit neatly into a DISCOVER subtype, which is worth noting as a limitation of the taxonomy)
- **Notes:** Layer 7 attack. Peaks of 398M rps (Google), 201M (Cloudflare) and 155M (AWS). The attack abuses the RST_STREAM frame to open and cancel requests in quick succession.
- **Consequences:** Any HTTP/2 server could be overwhelmed by a small botnet. Vendors also had to respond: F5 issued an NGINX advisory telling customers to limit concurrent streams.

### 3.2 Microsoft Azure / Microsoft 365 outage
- **Source:** BleepingComputer, "Microsoft says massive Azure outage was caused by DDoS attack", S. Gatlan, **31 Jul 2024**
  https://www.bleepingcomputer.com/news/microsoft/microsoft-says-massive-azure-outage-was-caused-by-ddos-attack/
- **Trigger sentence:** "a nine-hour **outage** … which **took down and disrupted** multiple Microsoft 365 and Azure services worldwide, was triggered by a **distributed denial-of-service (DDoS) attack**"
- **Types:** ATTACK.Denial of Service · **IMPACT.Disrupt** (triggers: *outage, took down, disrupted*)
- **Notes:** Services hit included Entra, Intune, Power BI and the Azure portal. Microsoft admitted that "an error in the implementation of our defenses amplified the impact".
- **Consequences:** Global business disruption for about 9 hours. It also shows that a defense misconfiguration can make an attack worse.

### 3.3 Internet Archive DDoS (BlackMeta)
- **Source:** BleepingComputer, "Internet Archive hacked, data breach impacts 31 million users", L. Abrams, **9 Oct 2024** (updated later)
  https://www.bleepingcomputer.com/news/security/internet-archive-hacked-data-breach-impacts-31-million-users/
- **Trigger sentence:** "the Internet Archive suffered a **DDoS attack**, which has now been claimed by the BlackMeta hacktivist group" and "**DDoS attacks** have resumed, **taking archive.org and openlibrary.org offline** again"
- **Types:** ATTACK.Denial of Service · IMPACT.Disrupt · (separately in the same article: IMPACT.Breach/Disclosure, 31M user records; not believed to be connected)
- **Notes:** A hacktivist motive, unlike the profit motive of the other cases. Good for discussing **multiple events in one text**, which is exactly what event detection has to handle.
- **Consequences:** A public library or archive went offline for days, users lost access to the Wayback Machine, and public trust was damaged.

### 3.4 Mirai-variant botnet, 5.6 Tbps
- **Source:** The Hacker News, "Mirai Botnet Launches Record 5.6 Tbps DDoS Attack with 13,000+ IoT Devices", **22 Jan 2025**
  https://thehackernews.com/2025/01/mirai-botnet-launches-record-56-tbps.html
- **Trigger sentence:** "Cloudflare … said it detected and **blocked** a 5.6 Terabit per second (Tbps) **distributed denial-of-service (DDoS) attack**"
- **Types:** ATTACK.Denial of Service · ATTACK.Worm (Mirai spreads itself to IoT devices, the same family as the paper's Hajime example)
- **Notes:** Attack date was 29 Oct 2024, against an East-Asian ISP. UDP flood lasting 80 s from more than 13,000 IoT devices. Cloudflare blocked 21.3M DDoS attacks in 2024 (+53%).
- **Consequences:** It was mitigated automatically, so there was no outage, but an unprotected ISP would have gone down. Insecure IoT devices are the root cause.

### 3.5 AISURU botnet, 29.7 Tbps
- **Source:** The Hacker News, "Record 29.7 Tbps DDoS Attack Linked to AISURU Botnet with up to 4 Million Infected Hosts", **4 Dec 2025**
  https://thehackernews.com/2025/12/record-297-tbps-ddos-attack-linked-to.html
- **Trigger sentence:** "Cloudflare … said it detected and **mitigated** the largest ever **distributed denial-of-service (DDoS) attack** that measured at 29.7 terabits per second"
- **Types:** ATTACK.Denial of Service
- **Notes:** DDoS-for-hire botnet with 1–4M infected hosts. "UDP carpet-bombing" across about 15,000 ports per second. Targets telecoms, gaming, hosting and finance.
- **Consequences:** Attack sizes grew about 5× in one year (5.6 → 29.7 Tbps), so only very large providers can absorb them. Collateral damage to ISPs is likely.

---

## TYPE 4: ATTACK.Spyware (Table 6, ID 24)
*Definition: malware installed covertly to collect information without the owner's consent.*

### 4.1 Operation Triangulation (TriangleDB)
- **Source:** The Hacker News, "New Report Exposes Operation Triangulation's Spyware Implant Targeting iOS Devices", **21 Jun 2023**
  https://thehackernews.com/2023/06/new-report-exposes-operation.html
- **Trigger sentence:** "More details have emerged about the **spyware implant** that's delivered to iOS devices" and "The implant is deployed after the attackers **obtain root privileges** … by **exploiting a kernel vulnerability**"
- **Types:** ATTACK.Spyware · ATTACK.Root Compromise · DISCOVER.Kernel Flaws (iOS kernel; this one *is* a kernel flaw, unlike Looney Tunables)
- **Notes:** Discovered by Kaspersky on its own network. Zero-click attack via an invisible iMessage. The implant runs in memory and disappears after a reboot. It has a 30-day lifespan.
- **Consequences:** Full control of the device, with theft of location, Keychain and microphone recordings. Corporate espionage against a security company.

### 4.2 BLASTPASS / NSO Pegasus
- **Source:** The Hacker News, "Apple Rushes to Patch Zero-Day Flaws Exploited for Pegasus Spyware on iPhones", **8 Sep 2023**
  https://thehackernews.com/2023/09/apple-rushes-to-patch-zero-day-flaws.html
- **Trigger sentence:** "two zero-day flaws that have been **exploited in the wild to deliver** NSO Group's **Pegasus mercenary spyware**"
- **Types:** ATTACK.Spyware · PATCH.Buffer Overflow (CVE-2023-41064 in Image I/O, fixed in iOS 16.6.1) · ATTACK.Arbitrary Code Execution
- **Notes:** Found by Citizen Lab. Zero-click iMessage chain using PassKit attachments with malicious images. The target was an employee of a Washington D.C.-based civil-society organization.
- **Consequences:** Covert surveillance of activists and journalists. It shows how a PATCH event and an ATTACK event can occur in the same story.

### 4.3 Paragon Graphite against journalists
- **Source:** The Hacker News, "Apple Zero-Click Flaw in Messages Exploited to Spy on Journalists Using Paragon Spyware", **13 Jun 2025**
  https://thehackernews.com/2025/06/apple-zero-click-flaw-in-messages.html
- **Trigger sentence:** "One of the journalist's devices was **compromised with Paragon's Graphite spyware** in January and early February 2025" and "**infect** them with Paragon's Graphite **mercenary spyware**"
- **Types:** ATTACK.Spyware · ATTACK.User Compromise · PATCH (CVE-2025-43200 fixed in iOS 18.3.1; this is a *logic issue*, so it fits no PATCH subtype well)
- **Notes:** Citizen Lab forensics. Victims included Italian journalist Ciro Pellegrino and an unnamed European journalist. Apple notified them on 29 Apr 2025. "This infection would not have been visible to the target."
- **Consequences:** Press freedom is threatened and journalists' sources are exposed. It led to political controversy in Italy.

### 4.4 Intellexa leaks / Predator spyware
- **Source:** The Hacker News, "Intellexa Leaks Reveal Zero-Days and Ads-Based Vector for Predator Spyware Delivery", **5 Dec 2025**
  https://thehackernews.com/2025/12/intellexa-leaks-reveal-zero-days-and.html
- **Trigger sentence:** "a human rights lawyer … received a suspicious link on WhatsApp … marking the first time a civil society member in the country was **targeted** by Intellexa's **Predator spyware**" and "can **covertly harvest sensitive data** from targets' Android and iOS devices **without their knowledge**"
- **Types:** ATTACK.Spyware · DISCOVER.Social Engineering (1-click link sent through WhatsApp)
- **Notes:** Joint investigation by Amnesty, Haaretz, Inside Story and Inside IT, based on leaked internal documents. Covers the "Aladdin" ad-based zero-click vector. Pakistan denies the allegations.
- **Consequences:** Commercial spyware reaches new countries and human-rights defenders. It also showed that the vendor itself could reach customers' systems.

### 4.5 NoviSpy (Serbia), installed after a Cellebrite unlock
- **Source:** The Hacker News, "NoviSpy Spyware Installed on Journalist's Phone After Unlocking It With Cellebrite Tool", **16 Dec 2024**
  https://thehackernews.com/2024/12/novispy-spyware-installed-on.html
- **Trigger sentence:** "had his phone first **unlocked** by a Cellebrite tool and subsequently **compromised** by a previously undocumented **spyware** codenamed NoviSpy" and "NoviSpy allows for **capturing sensitive personal data** … and provides the ability to **turn on the phone's microphone or camera remotely**"
- **Types:** ATTACK.Spyware · ATTACK.User Compromise · IMPACT.Breach/Disclosure
- **Notes:** Amnesty International report (87 pages). The phone was infected **while in police custody** (physical access, not remote). Victims included journalist Slaviša Milanov and several activists.
- **Consequences:** State surveillance of civil society. Cellebrite later suspended Serbia as a customer.

---

## TYPE 5: IMPACT.Breach/Disclosure (Table 6, ID 30)
*Definition: information is disclosed to an attacker who should not have access, which can lead to further compromise.*

### 5.1 AT&T call/text records (Snowflake campaign)
- **Source:** The Hacker News, "AT&T Confirms Data Breach Affecting Nearly All Wireless Customers", **13 Jul 2024**
  https://thehackernews.com/2024/07/at-confirms-data-breach-affecting.html
- **Trigger sentence:** "threat actors managed to **access data** belonging to 'nearly all' of its wireless customers" and "Threat actors **unlawfully accessed** an AT&T workspace on a third-party cloud platform and … **exfiltrated files**"
- **Types:** IMPACT.Breach/Disclosure · ATTACK.User Compromise (stolen valid credentials, no MFA)
- **Notes:** About 109M customers. Metadata only (numbers, counts, durations, some cell-site IDs, no message content). Part of the Snowflake campaign (UNC5537 / ShinyHunters). **Also usable in II-1** (cloud tenant / credential issue).
- **Consequences:** Cell-site IDs allow **location tracking**. Combined with older leaks, the metadata can be mapped to identities. Regulatory and legal exposure.

### 5.2 Change Healthcare, 190 million people
- **Source:** BleepingComputer, "UnitedHealth now says 190 million impacted by 2024 data breach", L. Abrams, **26 Jan 2025**
  https://www.bleepingcomputer.com/news/security/unitedhealth-now-says-190-million-impacted-by-2024-data-breach/
- **Trigger sentence:** "190 million Americans had their personal and healthcare **data stolen** in the Change Healthcare **ransomware attack**"
- **Types:** IMPACT.Breach/Disclosure · IMPACT.Distort/Disrupt (ransomware encryption, nationwide pharmacy and claims outage) · ATTACK.User Compromise (stolen Citrix credentials without MFA)
- **Notes:** BlackCat/ALPHV attack in Feb 2024. The ransom paid was reportedly $22M. The figure was revised from 100M up to 190M. Stolen data included insurance details, medical records, billing data and some SSNs.
- **Consequences:** The **largest US healthcare breach**. Billions of dollars in losses, HIPAA implications, and disruption to patient care.

### 5.3 23andMe credential stuffing
- **Source:** BleepingComputer, "23andMe data breach: Hackers stole raw genotype data, health reports", S. Gatlan, **25 Jan 2024**
  https://www.bleepingcomputer.com/news/security/23andme-data-breach-hackers-stole-raw-genotype-data-health-reports/
- **Trigger sentence:** "hackers **stole** health reports and raw genotype data of customers affected by a **credential stuffing attack**" and "some of the stolen data was **posted on the BreachForums** hacking forum"
- **Types:** IMPACT.Breach/Disclosure · ATTACK.User Compromise (reused passwords)
- **Notes:** Went unnoticed for 5 months (29 Apr – 27 Sep 2023). About 14k accounts were compromised directly, but the "DNA Relatives" feature exposed **about 6.9M** people. This is a **data segregation** angle too (one account could see other users' data), so it could also be used in II-1.
- **Consequences:** Genetic data **cannot be changed** like a password. Ethnic-targeting lists were leaked. Lawsuits and settlements followed, and the company went bankrupt in 2025.

### 5.4 Coinbase insider data theft
- **Source:** The Hacker News, "Coinbase Agents Bribed, Data of ~1% Users Leaked; $20M Extortion Attempt Fails", **15 May 2025**
  https://thehackernews.com/2025/05/coinbase-agents-bribed-data-of-1-users.html
- **Trigger sentence:** "unknown cyber actors **broke into** its systems and **stole account data** for a small subset of its customers" and "convince a small group of insiders to **copy data** in our customer support tools"
- **Types:** IMPACT.Breach/Disclosure · DISCOVER.Social Engineering (bribing insiders, then impersonating Coinbase to victims)
- **Notes:** Overseas support agents were bribed. Stolen data: names, addresses, masked SSNs, government ID images. No keys or passwords. A $20M ransom was refused. Estimated cost was up to $400M. Shows an **insider / access-control** problem (support staff had too much data access, which is a good II-1 link).
- **Consequences:** Victims were targeted by follow-up scams. Financial losses, reputational damage and regulatory scrutiny.

### 5.5 National Public Data (SSN leak)
- **Source:** BleepingComputer, "National Public Data confirms breach exposing Social Security numbers", I. Ilascu, **16 Aug 2024**
  https://www.bleepingcomputer.com/news/security/national-public-data-confirms-breach-exposing-social-security-numbers/
- **Trigger sentence:** "National Public Data confirms that hackers **breached** its systems after threat actors **leaked a stolen database** with millions of social security numbers"
- **Types:** IMPACT.Breach/Disclosure
- **Notes:** Background-check data broker. The leaked dataset had about 2.7 billion records (many duplicates). Linked to a hacking attempt in Dec 2023. Records included names, addresses and SSNs in **plaintext**.
- **Consequences:** Large-scale identity-theft risk for people who were **never customers**. Class actions followed, and the actor "USDoD" was arrested in Brazil.

---

## Tips for writing the report
- **Suggested layout per incident:** a short paragraph (description + source + date), then a small table
  (Event type(s) | Trigger(s) | Why, with reference to the definition), then 2–3 sentences on consequences.
- **Points that earn credit:**
  - Show that one text can hold **several events** (e.g. 1.1: DISCOVER, ATTACK and IMPACT together).
  - Point out **borderline cases**: Looney Tunables is *not* a kernel flaw, and the Rapid Reset and Graphite
    CVEs fit no subtype. This shows you understood the definitions, not just matched keywords.
  - Note that the trigger is the **word that signals the event** (e.g. *found, patched, DDoS, stole*), not the whole sentence. The paper's annotation works the same way.
- **References:** use APA or IEEE style consistently. Include the paper itself plus the 25 URLs above.
