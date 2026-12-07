# Part II-1: Data Segregation, 5 real-world cases (research notes)

> Same rules as Part I: links were opened and checked (Dec 2026), the notes are bullet points,
> so write your own sentences, and keep quotes short.
> The assignment asks for **5 cases + at least 5 credible sources**. We have 5 cases and 11 sources:
> Wiz research blogs (×3), UpGuard, MSRC (quoted via THN), Capital One, US OCC, CSA, and OWASP (×3).

---

## 0. Background (use this in a short intro paragraph)

**Data segregation** means keeping different users', tenants' or classification levels' data apart so that
one party can't read or change another party's data.

| Level | What it means | Example in our cases |
|---|---|---|
| **Physical separation** | Separate hardware or servers per tenant | (none of our cases; it's expensive, so cloud providers rarely do it) |
| **Logical separation** | Shared infrastructure, separated by software (containers, VMs, network rules) | Cosmos DB notebook containers (Case 1) |
| **Database-level isolation** | Separate DB per tenant, separate schema per tenant, or shared tables + row-level security | PostgreSQL Flexible Server (Case 2), Dataverse tables (Case 3) |
| **Access-control / identity isolation** | Authentication and authorization decide who can reach which data | Azure AD multi-tenant apps (Case 4), IAM role (Case 5) |

The OWASP Multi-Tenant Security Cheat Sheet compares the DB models:
*separate databases* (strongest isolation, highest cost) → *separate schemas* (needs disciplined grants and roles) →
*shared tables with row-level security* (needs a policy on every tenant-owned table, plus negative tests).

**Core idea for the report:** in all 5 cases the data was "segregated" on paper, but **one weak link**
(a container escape, a regex, a default setting, a checkbox or an IAM role) collapsed the boundary.

---

## Case 1: ChaosDB, Azure Cosmos DB (2021)
- **Organization / system:** Microsoft Azure, Cosmos DB (NoSQL database-as-a-service) and its built-in Jupyter Notebook feature.
- **Sources:**
  - Wiz Research (N. Ohfeld, S. Tzadik), "ChaosDB: How we hacked thousands of Azure customers' databases", **26 Aug 2021**
    https://www.wiz.io/blog/chaosdb-how-we-hacked-thousands-of-azure-customers-databases
- **What happened (notes):**
  - The Jupyter Notebook feature was added in 2019 and **auto-enabled for all Cosmos DBs in Feb 2021**.
  - A chain of misconfigurations in the notebook container allowed **privilege escalation into other customers' notebooks**.
  - From there the researchers harvested other customers' **Cosmos DB primary keys**, which are long-lived and give full read/write/delete access.
  - Result: "complete unrestricted access to the accounts and databases of several thousand Microsoft Azure customers", including Fortune 500 companies.
  - Wiz stresses that **customers were not at fault**. It was the provider's flaw.
  - Microsoft disabled the feature **within 48 hours** and told **over 30% of Cosmos DB customers** to rotate keys manually.
- **Segregation analysis:**
  - *Logical separation* between tenants relied on the notebook containers. That boundary broke (container to other tenants).
  - The *access control* model was weak: one static master key per account. Once stolen it worked from anywhere on the internet, with no identity check.
  - A newly added feature, turned on by default, quietly widened the attack surface (a "secure by default" failure).
- **Vulnerability type:** cross-tenant data exposure plus privilege escalation. Possible **data manipulation and deletion**, not just reading.
- **Impact:** confidentiality *and* integrity risk for thousands of companies' databases. Customers had to rotate keys and redesign access. It damaged trust in managed cloud DB isolation. Microsoft stated it found no evidence of malicious exploitation (cite MSRC through Wiz/news).
- **Mitigations:** rotate keys regularly; use **Azure AD/RBAC tokens** instead of master keys; **private endpoints** instead of public access; provider-side: tenant-dedicated sandboxes for features that run code; security review before enabling a feature for everyone.

## Case 2: ExtraReplica, Azure Database for PostgreSQL Flexible Server (2022)
- **Organization / system:** Microsoft Azure managed PostgreSQL (Flexible Server, public access option).
- **Sources:**
  - Wiz Research, "Wiz Research discovers 'ExtraReplica' — a cross-account database vulnerability in Azure PostgreSQL", **29 Apr 2022**
    https://www.wiz.io/blog/wiz-research-discovers-extrareplica-cross-account-database-vulnerability-in-azure-postgresql
  - The Hacker News, "Microsoft Azure Vulnerability Exposes PostgreSQL Databases to Other Customers", **29 Apr 2022** (quotes MSRC)
    https://thehackernews.com/2022/04/microsoft-azure-vulnerability-exposes.html
- **What happened (notes):**
  - Two-step chain: (1) **privilege escalation** in Azure's modified PostgreSQL engine, which gave code execution on the host; (2) **cross-account authentication bypass** for the replication user.
  - The bypass worked because certificate Common Names were checked with an **improperly anchored regular expression** (a wildcard at the end). The researchers got a certificate for their own domain that still matched.
  - Result: **read access to other customers' databases** in the same region, "effectively circumventing tenant isolation" (THN).
  - Microsoft mitigated within 48 hours (13 Jan 2022). Customers using the **private access** networking option were not affected. No CVE was assigned because it's a cloud service.
- **Segregation analysis:**
  - *Database-level isolation*: each customer has its own server, but the **replication/authentication layer was shared**, and its check was flawed.
  - Firewall rules didn't help: the attack came from inside Azure.
  - Shows that isolation is only as strong as the **weakest shared component**, such as an auth regex.
- **Vulnerability type:** cross-tenant read access (data leakage) plus privilege escalation on the host.
- **Impact:** confidentiality of every public-access Flexible Server customer in a region. Regulatory exposure (GDPR, HIPAA data in the DBs). Reputational impact on the "managed DB" promise.
- **Mitigations:** use **private networking** (VNet) for databases; strict, anchored validation of certificate identities; least privilege for internal service accounts such as the replication user; provider-side hardening of engine changes; regular third-party **security assessments and bug bounties** (Wiz found it).

## Case 3: Microsoft Power Apps portals, 38M records (2021)
- **Organization / system:** Microsoft Power Apps portals (low-code web apps) with Dataverse tables exposed via the **OData API**. 47 organizations were affected, including American Airlines, J.B. Hunt, the states of Indiana and Maryland, New York City, and Microsoft itself.
- **Source:**
  - UpGuard Research, "By Design: How Default Permissions on Microsoft Power Apps Exposed Millions", **22 Aug 2021**
    https://www.upguard.com/breaches/power-apps
- **What happened (notes):**
  - Portal lists can be served through an OData API. To limit who sees what, the developer must **also** turn on **"Enable Table Permissions"**. If they don't, the list data is **anonymously readable**.
  - The default at the time was *off*, so many developers didn't know their data was public.
  - First found on 24 May 2021, reported to MSRC on 24 Jun 2021. Over a thousand anonymously accessible lists across a few hundred portals.
  - Data included COVID-19 contact-tracing and vaccination records, SSNs of job applicants, and employee IDs.
  - After the research, Microsoft made **table permissions enabled by default**.
- **Segregation analysis:**
  - A *web application / API layer* problem: the database (Dataverse) held both public data (e.g. vaccination site locations) and private data, but the **separation relied on a setting the developer had to remember**.
  - No database-level separation between "public" and "sensitive" tables. Access control was opt-in, not deny-by-default.
  - This matches OWASP **A01: Broken Access Control**, where the principle is "except for public resources, deny by default".
- **Vulnerability type:** unauthorized data access / information disclosure to anonymous users. No exploitation skill needed, just knowing the URL pattern.
- **Impact:** privacy harm (health and identity data), regulatory issues (HIPAA, state privacy laws), reputational damage for public bodies, and a debate about vendor responsibility ("misconfiguration by design").
- **Mitigations:** **deny by default** / secure defaults; enforce table- or row-level permissions; keep public and sensitive data in **separate tables or environments**; automated configuration scanning (Microsoft later released a checking tool); periodic access reviews.

## Case 4: BingBang, Azure AD multi-tenant apps (2023)
- **Organization / system:** Microsoft Azure Active Directory (now Entra ID) app registrations; Microsoft's internal "Bing Trivia" app, which controlled a CMS behind Bing.com.
- **Source:**
  - Wiz Research (H. Ben-Sasson), "BingBang: AAD misconfiguration led to Bing.com results manipulation and account takeover", **29 Mar 2023**
    https://www.wiz.io/blog/azure-active-directory-bing-misconfiguration
- **What happened (notes):**
  - An AAD app can be single-tenant or **multi-tenant**, meaning users from *any* Azure tenant can sign in. With multi-tenant apps, the **app itself must check** which tenant the user comes from.
  - Many developers skipped that check, so anyone with any Azure account could log in.
  - Wiz scans: **about 25% of multi-tenant apps** were vulnerable to this authentication bypass.
  - With Bing Trivia, the researchers could **change Bing.com search results** and launch **XSS** against Bing users. That could have exposed users' Outlook emails and SharePoint documents.
  - Reported to MSRC, which fixed the apps, updated guidance and changed some AAD functionality.
- **Segregation analysis:**
  - *Identity / tenant isolation* failure: the boundary between "Microsoft employees" and "any Azure user on the internet" was missing.
  - Shows that tenant isolation is not only about **data stores**. The **authentication layer** decides who is "inside".
  - A shared-responsibility gap: the platform provided the option, and the developer misunderstood it.
- **Vulnerability type:** unauthorized access, which led to **privilege escalation** (admin of a CMS), data manipulation (search results) and potential mass data leakage via XSS.
- **Impact:** integrity of a search engine used by millions; potential confidentiality breach of Microsoft 365 data; reputational impact even on the cloud provider itself.
- **Mitigations:** use single-tenant apps unless multi-tenancy is really needed; **validate the tenant ID claim** in every token server-side (OWASP Multi-Tenant cheat sheet); RBAC inside the app; periodic review of app registrations; CSP and output encoding against the XSS part.

## Case 5: Capital One / AWS (2019)
- **Organization / system:** Capital One (US bank) on AWS: a web-facing server (described as a WAF) on EC2, an **IAM role**, and **S3 buckets** holding credit card application data.
- **Sources:**
  - Capital One, "Information on the Capital One Cyber Incident", statement from **29 Jul 2019** (page later updated)
    https://www.capitalone.com/digital/facts2019/
  - J. Stella (Fugue), republished by the Cloud Security Alliance, "A Technical Analysis of the Capital One Cloud Misconfiguration Breach", **9 Aug 2019**
    https://cloudsecurityalliance.org/blog/2019/08/09/a-technical-analysis-of-the-capital-one-cloud-misconfiguration-breach
  - US OCC, "OCC Assesses $80 Million Civil Money Penalty Against Capital One", **6 Aug 2020**
    https://www.occ.gov/news-issuances/news-releases/2020/nr-occ-2020-101.html
- **What happened (notes):**
  - Four steps (CSA/Fugue): **misconfigured firewall → access to an EC2 instance → IAM role credentials (from the instance metadata service) → S3 bucket discovery and copying**.
  - Capital One: about **100M people in the US and 6M in Canada**; about 140,000 SSNs and 80,000 linked bank account numbers. No card numbers or login credentials were taken. The attacker was arrested by the FBI.
  - The OCC fined the bank **$80M** for failing to set up effective risk assessment before moving IT operations to the public cloud.
- **Segregation analysis:**
  - Not a cross-*tenant* case but a failure of **internal segregation**: an internet-facing component's role could **list and read sensitive data buckets** it had no business need for (no least privilege).
  - No separation between the "edge / web tier" and the "sensitive data tier". Once the edge server was abused, the data was one API call away.
  - Note for the report: the CSA author says parts of the chain are **reconstructed or speculative** from the court complaint (SSRF is the widely accepted explanation). Mention this, because it shows critical reading.
- **Vulnerability type:** privilege escalation via an over-privileged role, leading to unauthorized access and large-scale data leakage.
- **Impact:** about 106M people affected; $80M regulatory penalty; a class-action settlement (preliminarily approved Feb 2022, per Capital One's page); major reputational damage; it became a textbook cloud-security case.
- **Mitigations:** **least-privilege IAM** (separate read and write roles, no bucket listing for web roles); segment the data tier from the web tier; enforce **IMDSv2** on EC2 against SSRF credential theft; **encryption** with tightly scoped KMS keys, so stolen bucket access alone isn't enough; anomaly detection (e.g. a role suddenly touching hundreds of buckets); regular cloud configuration audits.

---

## General mitigations (for the summary section)
| Measure | Which cases it would have helped |
|---|---|
| Database / tenant isolation (separate DB, schema or row-level security) | 2, 3 |
| RBAC and least privilege | 1, 4, 5 |
| Tenant-ID validation on every request | 4 |
| Deny-by-default / secure defaults | 1, 3, 4 |
| Encryption with per-tenant keys | 1, 2, 5 |
| Private networking instead of public endpoints | 1, 2 |
| Regular security assessments, bug bounties, config scanning | all (cases 1–4 were found by external researchers!) |

## Extra OWASP sources (cite in mitigation and intro)
- OWASP Top 10:2021, **A01 Broken Access Control**: https://owasp.org/Top10/2021/A01_2021-Broken_Access_Control/
- OWASP Cheat Sheet Series, **Multi Tenant Security Cheat Sheet**: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- OWASP **Cloud Tenant Isolation** project (incubator; defines cross-tenant vulnerabilities): https://owasp.org/www-project-cloud-tenant-isolation/

## Alternatives (if you want to swap a case)
- 23andMe, "DNA Relatives" (one account could see relatives' data, 6.9M people), already in Part I as 5.3
- Coinbase: support agents' tools exposed too much customer data (Part I 5.4)
- AT&T / Snowflake: shared cloud data platform, no MFA (Part I 5.1)
