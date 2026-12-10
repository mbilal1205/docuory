# CODEARN

# DOC-002 — Product Discovery & Market Validation Report

| Document control | Value |
|---|---|
| Document ID | DOC-002 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | **Approved v0.1 — founder accepted findings and research gaps** |
| Owner | Product Owner / Founder |
| Related document | DOC-001 — Project Charter, Approved v0.1 |

---

## 1. Purpose

This report records the initial market and competitor discovery for Docuory. It identifies what established PDF platforms already offer, tests whether the proposed differentiation is genuinely missing from the market, records assumptions that still need customer evidence, and recommends the next validation activities.

This is an initial desk-research report. It is **not** proof of product-market fit, total addressable market, search demand, customer willingness to pay, or competitor performance.

## 2. Executive summary

### 2.1 Main findings

1. The general online PDF-tools category is highly competitive. Established products already offer merge, split, compression, conversion, organization, editing, signing, OCR, and related utilities.
2. Several competitors already offer strong free propositions. PDF24 advertises free, unrestricted use funded by advertising; BentoPDF advertises local browser processing, no signup, no limits and open-source availability; PDFgear advertises a free online tool suite.
3. The proposed differentiator, **PDF Submission Studio**, is not unique as currently described. DocNimble already offers portal preflight, exact-size compression, portal-oriented rules and an application-pack builder. Safha offers an application-pack workflow. CodexValley and Fileswich offer file-requirement checking.
4. Public product pages establish that these solutions exist; they do not establish their traffic, adoption, reliability, customer satisfaction, or revenue.
5. No defensible market gap or willingness to pay has yet been validated through direct customer interviews or paid experiments.

### 2.2 Current recommendation

**Do not proceed directly into building a broad all-in-one PDF clone.** Keep the overall Docuory project active, but treat both the generic toolkit and Submission Studio positioning as hypotheses until primary customer research is completed.

The next product decision should be based on interviews and observed workflows with a specific customer segment. If those tests do not reveal a painful, repeated problem with evidence of willingness to pay or a credible acquisition channel, CodEarn should pivot before investing in a large feature set.

## 3. Product hypothesis under review

### 3.1 Initial product hypothesis

Docuory is a web-based PDF and document productivity platform. The initial concept combines common PDF utilities with a guided workflow that helps people prepare and check files before submitting them to an external portal.

### 3.2 Initial target markets

- United States
- United Kingdom
- Canada
- Australia

These are proposed target markets from DOC-001. Their demand and acquisition economics have not yet been validated.

### 3.3 Initial audience hypotheses

- Students and university applicants
- Job seekers and professionals
- Freelancers and remote workers
- Individuals preparing digital documents
- Small businesses and service providers

These groups are too broad to be treated as one customer segment. Research must identify which group has the most frequent, costly and underserved problem.

## 4. Research method and evidence quality

### 4.1 Research completed

- Reviewed publicly available product and pricing pages from major PDF platforms.
- Reviewed publicly available product pages for specialist document-preparation and file-validation tools.
- Compared advertised features, free-plan positioning, privacy claims and workflow coverage.
- Recorded the date of research so future reviews can identify changes.

### 4.2 Research not yet completed

- No customer interviews have been conducted for this project.
- No usability tests have been conducted against competitor products.
- No competitor speed, compression quality or output-fidelity benchmark has been run on a controlled test set.
- No search-volume data has been verified using Google Keyword Planner or another keyword research provider.
- No trustworthy market-size or competitor-traffic dataset has been obtained.
- No pricing or willingness-to-pay experiment has been run.

### 4.3 Evidence rules

- A competitor's website is evidence of what that competitor **claims to offer**, not independent proof that the feature works perfectly.
- A feature appearing on a competitor website is enough to reject an unsupported claim that the feature is completely absent from the market.
- A competitor's existence does not prove that the competitor has meaningful adoption or that customers are satisfied.
- Search-result snippets and vendor pricing pages can change. Recheck them before making pricing or launch decisions.
- No search-volume, revenue, market-share or conversion figures will be invented in this report.

## 5. Competitor landscape

### 5.1 Major all-in-one PDF platforms

| Competitor | Publicly advertised offer | Free / paid positioning | Implication for Docuory |
|---|---|---|---|
| [PDF24](https://tools.pdf24.org/en/all-tools) | Broad tool catalogue including merge, split, compress, convert, edit, sign, OCR and other PDF operations. | Advertises free use without registration or time restrictions, funded by advertising. Server-side tools state files are automatically deleted after one hour. | “Free tools”, “no signup” and basic privacy messaging are not unique differentiators. |
| [iLovePDF](https://www.ilovepdf.com/pricing) | Broad PDF suite, workflows, batch processing, conversion, security, signing and AI-related functionality. | Free tier has limited processing; Premium is advertised at US$5/month when billed annually on the pricing page reviewed. | Competing on number of tools alone is not attractive. Paid users are offered higher limits and workflow features. |
| [Smallpdf](https://smallpdf.com/pricing) | 30+ document tools, OCR, editing, strong compression, AI tools, mobile and signing ecosystem. | Free tier is limited; Pro advertises unlimited access to tools and downloads. | A polished user experience and a broad feature catalogue are already established in the category. |
| [Sejda](https://www.sejda.com/upgrade) | PDF editing and organization, merge/split, OCR, batch processing and large-file workflows. | Free tier has page, hourly, upload and tool-specific limits. Paid plans advertise multi-file processing and uploads up to 500 MB per file. | Free-versus-paid limits are a common monetization model, not a product differentiator. |
| [BentoPDF](https://www.bentopdf.com/docs) | 50+ browser-based PDF tools, including conversion, editing, merge, split, compression, signing and OCR. | Advertises no uploads, no signup, no limits, no watermarks and open-source/self-hosting options. | “Privacy-first”, “browser-based” and “unlimited free” are already occupied claims. |
| [PDFgear](https://www.pdfgear.com/online-tools/) | Online tools for editing, reading, compression, merge, crop, security and page organization. | Its online editor FAQ advertises no signup, no ads, no watermark and no usage limit, with a stated 100 MB per-PDF limit. | A free/no-watermark offer is not enough to stand out. |

### 5.2 Specialist document-preparation and validation products

| Competitor | Publicly advertised capability | Why it matters |
|---|---|---|
| [DocNimble](https://docnimble.com/) | Portal preflight checks file type, byte size, dimensions, page count and supported PDF rules; exact-size compression; portal-specific templates; application-pack builder; ZIP and optional merged PDF. | Direct overlap with the proposed Submission Studio concept. |
| [Safha](https://safhapdf.com/en/application-pack) | Turns document photos and PDFs into an ordered application PDF; supports photo cleanup, rotation/straightening, portal size targets and local browser processing. | Direct overlap with the proposed application-pack workflow. |
| [CodexValley File Requirements Validator](https://www.codexvalley.com/tools/file-requirements-validator) | Checks file type, file size, image dimensions and PDF page count; advertises batch checking of up to 50 files, each up to 100 MB. | Direct overlap with a generic upload-readiness checker. |
| [Fileswich Document Requirements Checker](https://fileswich.com/document-checker/) | Advertises browser-based batch checks against upload rules, with format, size, image-dimension and PDF page criteria; its wider suite includes file and PDF utilities. | Shows that multi-file rule checking is already present in the market. |
| [Job83](https://job83.org/tools/) | Job-application document merge workflow for PDF and image files, preview, and saved-file features for signed-in users. | Application packs are not an empty category. |
| [PDFMaple](https://pdfmaple.com/) | Promotes a document workspace for job application packs, invoice bundles and scan cleanup, with page previews and local processing for some actions. | End-to-end document workspace positioning is also being explored by competitors. |

### 5.3 Competitor research conclusion

The first competitor list (PDF24, iLovePDF, Smallpdf, Sejda, BentoPDF and PDFgear) already makes the general PDF-toolkit market difficult. Specialist products then weaken the original differentiation further: Submission Studio, application-pack creation and upload-rule validation already have direct alternatives.

**We must not advertise “the first PDF submission checker”, “the only application-pack builder” or “unique privacy-first PDF tools”. The available evidence does not support those claims.**

## 6. Customer problem hypotheses

The following are problem hypotheses worth testing. They are not yet validated customer findings.

| ID | Problem hypothesis | Potential user | Existing alternatives | Evidence status |
|---|---|---|---|---|
| P-01 | A person has multiple PDFs and images and needs to arrange them into the exact document pack requested by an external form. | Applicant, student, job seeker | DocNimble, Safha, Job83, PDF tools | Competitor products demonstrate a recognized use case; frequency and severity for our target segments remain unknown. |
| P-02 | A portal imposes file-type, size, page-count or image-dimension limits, and users need to check files before upload. | Applicant, administrator | DocNimble, CodexValley, Fileswich | The capability already exists; we still need to identify underserved rules, segments or workflow pain. |
| P-03 | A user must reduce a PDF or image to an exact size without making the content unreadable. | Applicant, student, office worker | DocNimble, Safha, PDF24 and other compressors | Relevant workflow exists in competitor products; comparative quality has not been benchmarked. |
| P-04 | A user wants to keep sensitive documents on-device rather than upload them to a third-party server. | Anyone processing identity or financial files | BentoPDF, PDFgear, DocNimble, Safha and local tools | Privacy is already a competitive feature; users' trust requirements and willingness to pay are unknown. |
| P-05 | A person repeatedly prepares documents for the same portal or organization and wants reusable requirements and a repeatable workflow. | Frequent applicants, recruiters, education or document-service providers | Some portal templates and saved-workspace features exist; exact coverage varies | Possible discovery area; no unique gap established. |

## 7. Potential opportunity areas to investigate

These are research directions, not approved product features.

### O-01 — Repeatable, reusable submission profiles

Test whether a clearly defined group repeatedly submits files under the same rules and needs saved profiles, reusable checklists, batch preflight, repair suggestions and a final verification report.

**Risk:** Existing products already offer portal templates, batch checks and pack-building features. A profile feature alone is not a defensible advantage.

### O-02 — Evidence-based portal rule coverage for one narrow segment

Investigate one market and one workflow (for example, a specific type of education or professional application). Requirements would need source links, last-verified dates, change monitoring and clear disclaimers.

**Risk:** Rules vary by portal and change over time. Keeping a rule library accurate could become a substantial maintenance burden. Never imply official affiliation or guaranteed acceptance.

### O-03 — Quality-controlled preparation workflow

Test whether users struggle more with the full workflow than with any single tool: capture/import, rotate/crop, order, target-size compression, visual comparison, file checks and correctly named output.

**Risk:** Safha and DocNimble already advertise closely related flows. We would need observed usability or quality advantages, not merely a feature checklist.

### O-04 — A specialized B2B workflow

Interview small organizations that process many similar documents (for example, education consultants, recruitment administrators or document-service providers). Look for measurable repetitive work, audit needs, error costs and a budget owner.

**Risk:** This may require accounts, team controls, support, data-processing commitments and stronger security than a solo-founder MVP can initially provide.

## 8. Market demand and monetization assessment

### 8.1 Demand status

- Search demand: **Not yet verified.** No numeric search volumes are included.
- User pain: **Plausible but not directly validated for Docuory.** Competitors' positioning is indirect evidence that vendors see these use cases as worth serving, not proof of our target customers' unmet needs.
- Repeat usage: **Unknown.** Some PDF tasks are occasional; repeated usage must be measured by segment.
- Willingness to pay: **Unknown.** Competitor subscription prices establish that paid products exist, not that our target customers will pay for Docuory.
- Acquisition economics: **Unknown.** Organic SEO difficulty, paid acquisition costs and achievable traffic have not been modelled.

### 8.2 Monetization hypotheses

| Model | Potential fit | Main risk | Validation needed |
|---|---|---|---|
| Advertising-supported free tools | High-volume, mostly one-off search traffic | Requires substantial qualified traffic; ads can damage usability and trust | Keyword demand, page-level traffic and ad revenue assumptions |
| Individual premium subscription | Frequent users who need limits, batch work or saved workflows | Occasional users may not subscribe | Paid pilot, price test and repeat-use data |
| Business/team plan | Organizations processing documents regularly | Higher security, support, reliability and compliance expectations | Interviews with budget owners and a paid pilot |

**Current monetization recommendation:** Do not set a final price or promise unlimited free processing yet. First determine which user segment returns often enough to support subscriptions, or whether advertising is viable for a utility-led SEO product.

## 9. Primary customer validation plan

### 9.1 Research objective

Identify one narrowly defined user segment with a recent, repeated and costly document-preparation problem that existing alternatives do not solve well enough.

### 9.2 Initial interview sample

Conduct at least 15 problem interviews, split across three candidate segments:

- 5 students or university applicants in the proposed target markets.
- 5 job seekers or professionals who recently submitted documents online.
- 5 small service providers or administrators who prepare documents for other people.

These are proposed research targets, not existing interview results. Recruit people who have completed a relevant document upload or submission in the last 90 days.

### 9.3 Interview questions

1. Tell me about the last time you had to prepare documents for an online application or portal.
2. What exact instructions did the portal give you (file type, size, page count, dimensions or number of files)?
3. What went wrong, if anything? What did the portal say?
4. How did you fix it? Which tools or people did you use?
5. How much time did the full process take?
6. Have you had the same issue more than once? How often?
7. Did you pay for a tool, service or person to solve it? What did you pay for?
8. Can you show the workflow or a redacted example of the instructions, without sharing sensitive personal documents?
9. Which part was most frustrating or risky?
10. What do you currently do to make sure the final files meet the requirements?

Do not ask only “Would you use our product?” or “Would you pay for this?” Past behavior, current workarounds, actual spending and observed tasks are stronger evidence than compliments or hypothetical intent.

### 9.4 Competitor usability testing

For the most relevant alternatives, use the same non-sensitive sample files and record:

- Time and number of steps to complete a task.
- Accepted file types, file-size limits and page limits.
- Whether processing occurs locally or on remote servers.
- Whether the output preserves page order, text, images, forms and relevant metadata.
- Whether compression meets a target while remaining readable.
- Error clarity and recovery when an input is invalid or encrypted.
- Mobile usability and browser compatibility.
- Actual free-plan restrictions shown during the test.

Do not claim a competitor is slow, poor-quality or ad-heavy unless a repeatable test supports that claim.

### 9.5 Suggested initial decision thresholds

These are internal go/no-go rules for the first discovery cycle, not industry benchmarks:

- At least 8 of 15 interviewees independently describe the same core problem from a real recent experience.
- At least 5 of 15 describe recurring use, a meaningful time cost, a failed submission or another concrete consequence.
- At least 3 interviewees agree to a specific follow-up test or pilot with real sample requirements.
- Run a landing-page test with at least 100 qualified visitors before treating sign-up interest as meaningful. Track the traffic source and target segment; do not use untargeted visits.
- Before committing to a paid SaaS build, seek at least 3 credible paid-pilot commitments or equivalent evidence from actual budget owners.

If these thresholds are not met, revise the segment, problem or product direction instead of expanding the feature list.

## 10. Risks and constraints

| Risk | Severity | Mitigation / decision |
|---|---|---|
| Strong incumbents and commodity features | High | Avoid competing on tool count; validate a narrow recurring workflow. |
| No proven unique differentiator | High | Complete primary research and competitor testing before locking the PRD. |
| Low repeat usage | High | Measure frequency by segment before subscription planning. |
| SEO competition and unknown search demand | High | Verify queries, intent, SERP competitors and content difficulty before building many landing pages. |
| PDF fidelity and compression quality | High | Create a representative test corpus and automated regression suite. |
| Browser memory and device compatibility | Medium–High | Define tested file-size/device envelopes; use workers and graceful failure paths. |
| Sensitive documents and privacy claims | High | Minimize data collection, default to local processing where feasible, document any server processing accurately, and obtain legal review for policies. |
| Portal rules change | High | Store source, jurisdiction, last-verified date and owner for any rule template; avoid guarantees. |
| Ad revenue may be insufficient | Medium–High | Treat advertising as a hypothesis and validate traffic economics. |

## 11. Initial product decision

### Decision: Continue discovery; do not freeze the product scope yet.

- Keep Docuory as the working product project under CodEarn.
- Keep a small set of core PDF utilities as a possible baseline, not as the claimed competitive advantage.
- Do not claim PDF Submission Studio is unique.
- Do not start building a large all-in-one tool catalogue.
- Validate one customer segment and one recurring workflow first.
- Revisit product positioning and MVP scope after interviews and hands-on competitor tests.

### What would justify moving to PRD

Move to DOC-003 (Product Requirements Document) only after CodEarn can state:

1. One primary customer segment.
2. One high-priority problem supported by real customer evidence.
3. The existing workaround and why it is insufficient.
4. A specific product outcome users value.
5. Evidence of repeat usage or a credible acquisition path.
6. A plausible monetization hypothesis with at least early willingness-to-pay signals.
7. A buildable MVP that a solo founder can deliver and support.

## 12. Next actions

| Priority | Action | Output |
|---|---|---|
| 1 | Select and recruit the first 15 interviewees across the proposed segments. | Interview notes and problem evidence |
| 2 | Conduct interviews focused on recent real tasks and workarounds. | Customer discovery findings |
| 3 | Test the core workflows in 5–7 relevant competitor products. | Competitor teardown matrix |
| 4 | Verify keyword demand and search intent for the selected segment and problem. | Keyword and SERP research appendix |
| 5 | Compare findings and choose: proceed, narrow, or pivot. | Product direction decision |

## 13. Approval

Founder approval means CodEarn accepts the documented findings and research gaps; it does **not** mean the market opportunity or product-market fit has been proven.

| Approval role | Name | Status | Date |
|---|---|---|---|
| Founder / Product Owner | Muhammad Bilal | Approved | 2026-12-06 |
| Company | CodEarn | Approved | 2026-12-06 |

---

## 14. Sources

The following public pages were reviewed on 2026-12-06. Vendor pages can change; revisit them before relying on pricing or feature limits.

### Major PDF platforms

1. PDF24 — All PDF tools: https://tools.pdf24.org/en/all-tools
2. PDF24 — Merge PDF and its stated free-use / server deletion policy: https://tools.pdf24.org/en/join-pdf
3. iLovePDF — Pricing: https://www.ilovepdf.com/pricing
4. iLovePDF — Security and data protection: https://www.ilovepdf.com/help/security
5. Smallpdf — Pricing: https://smallpdf.com/pricing
6. Sejda — Pricing and free-tier limitations: https://www.sejda.com/upgrade
7. BentoPDF — Documentation and product claims: https://www.bentopdf.com/docs
8. PDFgear — Online tools: https://www.pdfgear.com/online-tools/
9. PDFgear — Online PDF editor and stated limits: https://www.pdfgear.com/edit-pdf/

### Specialist document preparation and validation tools

10. DocNimble — Product and portal workflow: https://docnimble.com/
11. Safha — Application pack workflow: https://safhapdf.com/en/application-pack
12. CodexValley — File Requirements Validator: https://www.codexvalley.com/tools/file-requirements-validator
13. Fileswich — Document Requirements Checker: https://fileswich.com/document-checker/
14. Job83 — Document merge / application-pack tool: https://job83.org/tools/
15. PDFMaple — Document workspace: https://pdfmaple.com/

---

**End of DOC-002 — Product Discovery & Market Validation Report**
