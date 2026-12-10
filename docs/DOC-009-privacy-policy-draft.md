# CodEarn

# DOC-009 — Docuory Privacy Policy (Publication Draft)

| Document control | Value |
|---|---|
| Document ID | DOC-009 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | **DRAFT — NOT APPROVED FOR PUBLICATION** |
| Owner | Founder / Privacy Owner |
| Related documents | DOC-003, DOC-005, DOC-006, DOC-008 |

> **Important:** This is a product-specific drafting template, not legal advice and not a statement that CodEarn is compliant with every privacy law. It contains unresolved placeholders and architecture assumptions. Do not publish until the legal entity, contact details, real data flows, vendors, retention periods, cookie behavior and applicable jurisdictional duties have been verified. Obtain qualified legal review for launch markets.

---

## Privacy Policy

**Effective date:** [INSERT EFFECTIVE DATE]  
**Last updated:** [INSERT DATE]  
**Website:** [INSERT VERIFIED DOMAIN]  
**Operator / legal entity:** [INSERT FULL LEGAL ENTITY NAME AND FORM]  
**Registered or principal address:** [INSERT ADDRESS]  
**Privacy contact:** [INSERT MONITORED PRIVACY EMAIL]

### 1. Who we are

Docuory is a document and PDF productivity service operated by **[INSERT FULL LEGAL ENTITY NAME]**, trading as **CodEarn / Docuory** where applicable (“CodEarn”, “we”, “us” or “our”). The exact contracting and data-controller entity must be confirmed before publication.

For privacy questions or requests, contact us at **[INSERT PRIVACY EMAIL]**. Do not publish this policy until the email address is operational and monitored.

### 2. Scope

This Policy explains how we handle personal information when you visit our website, use released Docuory tools, contact us, create an account or purchase a paid service if those features are introduced.

Some features may process files entirely in your browser. Other future features could require server processing or persistent account data. The processing description shown in the tool must match the actual feature being used.

### 3. Files you select for PDF processing

**Proposed candidate behavior — must be verified before this section is used as a public promise:**

For a tool clearly labelled **Local Processing**, the intended design is to read and process the files you select within your browser and create the result on your device. The application should not send the contents of those files to CodEarn's PDF-processing servers.

This statement may be published only after CodEarn has tested the production build, inspected network requests, reviewed all third-party scripts and confirmed that file contents, extracted text and document-derived data are not transmitted during the relevant workflow.

When local processing is used, files may remain temporarily in your browser's memory while the task is active. You can use the tool's Clear action to reset its workspace. Browser memory and temporary resources are controlled partly by the browser and operating system; we cannot promise forensic erasure from device memory, browser caches, crash dumps, backups or other software outside our control.

If a future feature requires a file to be uploaded or processed on our or a provider's server, we must:
- clearly identify that feature and its processing location before upload;
- explain why the file is needed and who processes it;
- state the actual retention and deletion period;
- use appropriate security controls; and
- update this Policy and obtain any required consent before release.

Do not claim “files are automatically deleted after one hour” or any other server deletion period unless a server-processing feature exists and the deletion process has been implemented and tested.

### 4. Personal information we may collect

The categories below must be reconciled with the production data inventory before publication.

| Category | Examples | Why it may be handled |
|---|---|---|
| Website and device data | IP address, browser type/version, operating system, request timestamp, page requested, approximate device information | Hosting, security, troubleshooting and service reliability |
| Contact information | Email address, name and the content of a message you send us | Responding to support, privacy requests and enquiries |
| Usage/diagnostic data | Tool route, broad event type, error category, duration bucket | Reliability and product improvement, only if analytics/diagnostics are enabled and lawfully configured |
| Account data | Email, authentication identifiers and account settings | Only if account functionality is later introduced |
| Transaction data | Payment status, plan, transaction/reference identifiers and billing-related details | Only if paid functionality is later introduced; card details should be handled by the payment provider, not stored by CodEarn unless specifically justified and securely designed |
| Document data | PDF/image contents, filename, page information or extracted text | Only as necessary for the specific tool; local-processing behavior is described in Section 3 and must be technically verified |

We do not intend to collect document contents for advertising, user profiling or unrelated analytics. Do not enable features or third-party scripts that cause such collection without a documented review and an updated notice.

### 5. How we use information

Subject to the final data inventory, we may use information to:
- provide and operate the website and requested tools;
- respond to questions, support requests and privacy rights requests;
- protect the service against abuse, malicious traffic and technical attacks;
- diagnose errors and improve reliability;
- administer accounts or subscriptions if those features are introduced;
- meet legal obligations and establish or defend legal claims.

We will not use document contents for unrelated purposes. If we introduce analytics, advertising, AI processing, account features or server-side document services, the purposes and data flows must be described here before those features go live.

### 6. Legal bases and choices

Where a privacy law requires a lawful basis, the basis will depend on the purpose and applicable jurisdiction. The final version must map each purpose to the correct basis. Potential bases may include:

| Purpose | Potential basis to assess — not a final legal determination |
|---|---|
| Deliver a tool or respond to a requested service | Performance of a contract or steps requested before a contract |
| Site security and abuse prevention | Legitimate interests, where permitted and balanced against individual rights |
| Optional analytics | Consent where required; otherwise another valid basis only after legal assessment |
| Non-essential advertising cookies or targeted advertising | Consent/opt-out controls as required by the relevant law |
| Legal compliance | Compliance with a legal obligation |

Where consent is used, it must be specific, informed, freely given where required, and as easy to withdraw as to give. Do not treat continued browsing as consent where an opt-in is required.

### 7. Cookies and similar technologies

The production cookie inventory has not yet been approved. Before launch, list each cookie or similar technology, its provider, purpose, type, expiry and whether it is essential or optional.

- **Strictly necessary technologies:** May be used for core functions, security or user-requested features where permitted by law.
- **Analytics:** Do not enable until the provider, event payloads, retention and consent requirements have been reviewed.
- **Advertising / measurement:** Do not enable until the ad provider, tracking behavior, data sharing, consent mechanism and applicable opt-out rights have been assessed.

Where required, non-essential cookies or similar technologies must remain off until the user gives valid consent. Provide a way to change or withdraw choices.

**Cookie inventory to complete before publication:** [INSERT CURRENT COOKIE/SDK INVENTORY].

### 8. Who we share information with

The current product plan does not include selling personal information. Before enabling advertising, analytics or other data-sharing technologies, CodEarn must assess whether any resulting disclosure or targeted advertising is treated as a sale, share or similar activity under applicable law, and update this Policy and its user controls accordingly.

Potential service-provider categories and current project status:

| Provider/category | Intended role | Status and publication action |
|---|---|---|
| Vercel | Website hosting, deployment and infrastructure logs | Planned hosting provider; confirm contract, processing locations, log contents and retention before publication |
| Hostinger | Domain registration and DNS management | Planned registrar/DNS provider; distinguish domain account data from Docuory visitor data and confirm terms/processing |
| Neon | Database hosting | Not required for candidate guest-only MVP; do not describe as an active processor until enabled |
| Payment provider | Payment processing | Not selected; add provider and data flows before paid plans launch |
| Analytics provider | Product analytics | Not selected; add provider, events, cookies and consent details before activation |
| Advertising partner | Advertising and measurement | Not selected; add partner and any sale/share/targeted advertising disclosures before activation |
| Support/email provider | Receiving and managing support messages | Not selected; document provider and retention before launch |

Service providers may process information on our behalf under applicable contracts. The final list must name providers or provide sufficiently specific categories as required by applicable law.

### 9. International transfers

CodEarn's operating location, provider locations, hosting region and support-provider locations must be confirmed. Information may be stored or accessed in countries other than the country where you live.

Before launch, document each relevant transfer, destination, provider, applicable transfer mechanism and safeguards. If UK GDPR or EU GDPR applies, assess the required adequacy decision, contractual safeguards or other lawful transfer mechanism. Do not promise that data is stored only in a particular country unless configuration and provider arrangements establish that fact.

### 10. Retention

We keep personal information only for as long as needed for the disclosed purpose, subject to legal, security and dispute-resolution requirements. The final policy must provide specific retention periods or meaningful criteria.

| Data category | Proposed handling | Exact retention to approve before publication |
|---|---|---|
| Locally processed document content | Intended not to be sent to CodEarn servers; temporary browser memory only | Verify local data flow and cleanup behavior |
| Hosting/security logs | Provider-controlled infrastructure logging | Obtain provider retention terms and state appropriate criteria/period |
| Support messages | Retained to respond and maintain a reasonable support record | [INSERT PERIOD] |
| Account data | Not in candidate MVP | Define deletion and backup schedule before accounts launch |
| Billing records | Not in candidate MVP | Define statutory/business retention with legal/accounting advice before billing launch |
| Consent records | Only if a consent-management function is introduced | Define purpose, access and retention before launch |

Do not publish arbitrary retention periods. Confirm provider defaults, backups, deletion queues and legal requirements.

### 11. Security

We intend to use reasonable technical and organizational safeguards appropriate to the information and service, such as access controls, secure configuration, dependency updates and minimization of stored data. No website or transmission method can be guaranteed completely secure. The actual controls must be implemented and periodically reviewed; this section must not be used to imply certification or controls that do not exist.

### 12. Your privacy rights

Depending on where you live and which laws apply, you may have rights to request access, correction, deletion, portability, restriction or objection, withdraw consent, or opt out of certain forms of sale, sharing or targeted advertising. Some rights are subject to exceptions and verification requirements.

To submit a request, contact **[INSERT PRIVACY EMAIL]**. We may need to verify your identity and will respond within the time required by applicable law. If you believe we have mishandled your personal information, contact us first; you may also have the right to complain to the relevant privacy regulator in your jurisdiction.

For California residents, assess whether CodEarn meets the statutory definition and thresholds of a covered business and, if applicable, provide the specific notices, rights and request methods required by California law. Do not claim that the CCPA/CPRA applies or does not apply until assessed.

### 13. Children

Docuory is not designed to knowingly collect personal information from children below the applicable minimum age. The final minimum age and parental-consent approach must be set after reviewing the markets in which the service is offered. If you believe a child has provided personal information unlawfully, contact **[INSERT PRIVACY EMAIL]**.

### 14. Third-party websites

Our website may link to third-party websites. Their privacy practices are governed by their own notices. We are not responsible for third-party sites that we do not operate.

### 15. Changes to this Policy

We may update this Policy when the service, providers, processing activities or applicable legal requirements change. We will update the “Last updated” date and provide additional notice where required. Material changes must be reviewed before the corresponding feature or processing begins.

### 16. Contact and complaints

**Privacy contact:** [INSERT MONITORED PRIVACY EMAIL]  
**Legal entity:** [INSERT FULL LEGAL ENTITY NAME]  
**Address:** [INSERT REGISTERED OR PRINCIPAL ADDRESS]  
**Website:** [INSERT VERIFIED DOMAIN]

If you are in a jurisdiction with a relevant privacy regulator, you may have the right to complain to that regulator. The final policy should identify the relevant regulator/contact route where required and appropriate.

---

## Publication blockers — must be completed

- [ ] Confirm legal entity name, legal form, country and address.
- [ ] Confirm whether CodEarn is incorporated or operated by an individual/sole proprietor, and use the correct contracting party.
- [ ] Confirm monitored privacy contact email.
- [ ] Verify production file-processing behavior with network inspection.
- [ ] Inventory hosting, DNS, analytics, advertising, email, payment and database vendors actually enabled.
- [ ] Confirm vendor regions, data-processing terms, subprocessors and international-transfer safeguards.
- [ ] Confirm cookies/local storage/SDKs and consent requirements.
- [ ] Set realistic retention periods for each data category.
- [ ] Assess UK GDPR, EU GDPR/representative duties where applicable, Canadian federal/provincial privacy laws, Australian Privacy Act/APPs and applicable US state privacy laws.
- [ ] Assess whether any non-essential advertising or analytics constitutes sale/share/targeted advertising under relevant laws.
- [ ] Obtain qualified privacy/legal review.
- [ ] Ensure the published policy matches production behavior exactly.

## Regulatory reference points for legal review

These are official starting points, not a complete jurisdictional legal analysis:

1. UK Information Commissioner's Office — information that privacy notices should provide: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/ (reviewed 2026-12-06).
2. UK ICO — when privacy information should be provided: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/when-should-we-provide-privacy-information/ (reviewed 2026-12-06).
3. California Privacy Protection Agency — CCPA statute effective 2026-01-01: https://cppa.ca.gov/regulations/pdf/ccpa_statute_eff_20260101.pdf (reviewed 2026-12-06).
4. Office of the Australian Information Commissioner — APP 1 open and transparent management, guidance updated 2026-09-30: https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-1-app-1-open-and-transparent-management-of-personal-information (reviewed 2026-12-06).
5. Office of the Privacy Commissioner of Canada — PIPEDA Privacy Guide for Businesses: https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/pipeda-compliance-help/guide_org/ (reviewed 2026-12-06).
6. OAIC APP 1 guideline: amendments concerning certain computer-program decisions are stated to commence on 2026-12-10. The current candidate merge tool is not designed to make decisions with significant effects on a person; reassess before adding automated eligibility, ranking or other consequential decision features: https://www.oaic.gov.au/__data/assets/pdf_file/0032/263777/12-May-Consolidated-APP-Guidelines-Updated-Chapter-3.pdf (reviewed 2026-12-06).

**End of DOC-009 — Privacy Policy (Publication Draft)**
