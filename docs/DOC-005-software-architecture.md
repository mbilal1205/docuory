# CodEarn

# DOC-005 — Software Architecture Document

| Document control | Value |
|---|---|
| Document ID | DOC-005 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | Draft — founder review required |
| Owner | Founder / Software Architect |
| Depends on | DOC-001, DOC-002, DOC-003, DOC-004 |

---

## 1. Purpose

Describe the proposed system structure, boundaries, major technology choices, data flows, infrastructure, security controls and architecture decisions for the candidate Docuory MVP.

This is a **proposed architecture**, not proof that every chosen library or processing approach meets production requirements. A technical proof of concept and representative-file benchmark are mandatory before final implementation choices are frozen.

## 2. Architecture drivers

1. Candidate MVP is guest-first and does not require accounts.
2. The candidate core workflow is PDF merge with file selection, validation, ordering, processing and download.
3. Avoid sending document contents to CodEarn servers when local browser processing can meet quality/performance needs.
4. Keep the public website SEO-friendly.
5. Keep infrastructure and operational complexity low for a solo founder.
6. Add database, payments, cloud storage or server processing only when an approved feature requires them.

## 3. Proposed architecture at a glance

```mermaid
flowchart TD
  U[Visitor Browser] --> V[ Vercel-hosted Next.js App ]
  V --> P[Public SEO Pages and Tool UI]
  P --> W[Web Worker]
  W --> L[Local PDF Processing Library]
  L --> M[In-memory Output Blob]
  M --> D[Browser Download]
  P -. future only .-> API[Next.js Server Routes]
  API -. future only .-> DB[(Neon PostgreSQL)]
  API -. future only .-> PAY[Payment Provider]
```

### Current candidate runtime

- Next.js serves the public website and tool UI.
- The browser reads user-selected files locally.
- The UI sends processing work to a Web Worker where supported and verified.
- The worker uses a selected PDF library to create the output.
- The browser prepares a downloadable Blob/object URL.
- The user downloads the result.
- No application database is required for the guest-only merge prototype.

## 4. Proposed technology choices

| Layer | Candidate technology | Reason | Verification required |
|---|---|---|---|
| Web framework | Next.js App Router + TypeScript | SEO pages plus interactive React UI | Build/deployment proof |
| Styling | Tailwind CSS | Consistent responsive styling | Design-system implementation |
| UI primitives | shadcn/ui | Accessible component starting point; ownership remains in repo | Accessibility review per component |
| PDF rendering/preview | PDF.js | Page rendering and previews if required | Worker setup, performance, license and browser tests |
| PDF manipulation | pdf-lib | Candidate for browser-side merge and page operations | Output correctness, encrypted/corrupt files, large-file memory and license review |
| Background processing | Web Workers | Keep heavy work off the main UI thread | Browser support and cancellation behavior |
| Hosting | Vercel | Next.js deployment and CDN | Commercial plan/cost review before revenue activity |
| Domain/DNS | Hostinger | Domain registration/DNS management | Verify exact DNS records in Vercel at setup time |
| Database | Neon PostgreSQL | Future persistent account/billing metadata if needed | Not required for guest-only MVP |
| ORM | Drizzle ORM | Type-safe future DB access if Neon is adopted | Add only with database feature |

Do not install Neon or Drizzle simply because they appear in the charter. A database without a user-value requirement adds cost, credentials and attack surface.

## 5. Runtime boundaries

### 5.1 Public / server-rendered boundary

Server-rendered pages may contain public product copy, tool instructions, FAQs and metadata. They must not receive file bytes for the candidate local-processing workflow.

### 5.2 Client boundary

The interactive merge workspace owns selected `File` references, order state, validation status, worker lifecycle, result Blob and temporary object URLs. Keep file content in memory only for the duration required by the task.

### 5.3 Worker boundary

The Web Worker is responsible for the CPU-intensive merge operation. Use typed messages, operation identifiers and explicit success/failure responses. The UI must not assume that the worker completed successfully until it receives a valid result.

### 5.4 Backend boundary

No custom application API is required for the guest-only candidate merge flow. Future account, billing, saved-preset or server-processing features must receive a separate data-flow and threat-model review before backend implementation.

## 6. Data-flow model

### Current candidate merge flow

1. User selects local PDF files through the browser file picker or a supported drop interaction.
2. The app validates metadata and attempts safe parsing in the browser.
3. The app stores file references and selected order in client memory.
4. The user initiates merge.
5. The worker parses supported PDFs and creates a merged output.
6. The app displays a result state and creates a temporary download URL.
7. The user downloads the output.
8. On clear/unmount, the app releases object URLs and references where possible.

**Privacy launch gate:** Verify with browser developer tools/network inspection and automated tests that document bytes and document-derived content are not sent to CodEarn or third-party endpoints during the locally processed tool flow. Do not publish a “files never leave your device” claim until verified against the production build and every third-party script.

## 7. Database strategy

### 7.1 Candidate MVP

**No database.** The guest merge feature has no requirement for accounts, stored jobs or document history. Do not store PDF files in PostgreSQL.

### 7.2 Future database trigger

Adopt Neon only if an approved feature requires persistent data, such as accounts, subscription state, or user-saved non-document preferences. Reassess whether each piece of data is truly necessary.

### 7.3 Possible future entities — not approved schema

| Entity | Potential fields | Notes |
|---|---|---|
| users | id, email, created_at, status | Add only with account feature |
| subscriptions | id, user_id, provider_customer_id, plan, status, period_end | Avoid storing card data; provider token/reference only |
| saved_presets | id, user_id, name, rules_json, created_at | Must not include uploaded files or their contents |
| consent_records | id, user_id/session_ref, purpose, choice, policy_version, created_at | Design with legal/privacy review |

Do not build this schema until the related product requirements are approved. A consent log is not a substitute for a compliant consent experience.

## 8. Deployment topology

- Source control: GitHub repository owned by CodEarn.
- Build/deploy: Vercel connected to the GitHub repository.
- Production domain: purchased through Hostinger and connected using the DNS targets provided by Vercel.
- HTTPS: use the Vercel-managed domain certificate after verification.
- Environments: local development and production initially; add preview deployments for pull requests.
- Secrets: store server-only credentials in Vercel environment variables; never prefix secrets with `NEXT_PUBLIC_`.

Confirm Vercel plan suitability for commercial usage before monetization. Confirm current Hostinger and Vercel DNS instructions at implementation time rather than copying stale IP/CNAME values into this document.

## 9. Security architecture

- Validate files by content and parser behavior; do not trust extension or MIME string alone.
- Reject unsupported/invalid inputs with a recoverable error.
- Apply a tested file-size/page-count envelope after benchmarking; do not invent a public maximum.
- Keep PDF processing isolated from UI rendering where practical.
- Do not use `eval`, dynamic code execution or unreviewed PDF scripts.
- Keep dependencies pinned and review advisories before releases.
- Use a restrictive Content Security Policy appropriate to Next.js and worker requirements.
- Avoid third-party scripts until their data collection and security behavior are reviewed.
- Do not log file bytes, document text, full filenames or extracted metadata.
- If server APIs are added, include authentication/authorization where needed, validation, rate limiting, abuse controls and server-side logging minimization.
- Treat uploaded PDFs as untrusted input even when processing occurs locally.

## 10. Reliability and performance

- Worker processing must not block primary interactions unnecessarily.
- Prevent duplicate merge execution for the same active operation.
- Handle worker crash, tab close, memory exhaustion and output Blob creation failure.
- Preserve input order exactly.
- Never show success when output creation or preparation fails.
- Benchmarks must cover different page counts, file sizes, image-heavy files and target devices.
- Public size limits must be derived from reproducible tests, not a single powerful developer machine.

## 11. Observability and analytics

Initial monitoring should focus on website availability/build health and privacy-respecting client error categories. Product analytics are optional and must be selected only after legal and consent review. Do not include document content, full filename, page text or document-derived identifiers in telemetry.

## 12. Architecture Decision Records (ADRs)

### ADR-001 — Guest-first MVP, no account system

**Decision:** No authentication or accounts in candidate MVP.  
**Reason:** No approved MVP requirement needs persistence; reduces complexity and data collection.  
**Status:** Proposed; confirm during final MVP scope freeze.

### ADR-002 — Browser-first PDF processing

**Decision:** Prefer local browser processing for the merge workflow if the technical proof passes.  
**Reason:** Reduces document transfer, backend compute and file retention responsibilities.  
**Trade-offs:** Browser memory, device limitations, browser compatibility and parser constraints.  
**Status:** Proposed; verify with prototype and network inspection.

### ADR-003 — No database until required

**Decision:** Do not provision Neon for the guest-only MVP.  
**Reason:** Avoid infrastructure with no immediate requirement.  
**Status:** Proposed.

### ADR-004 — Web Worker for expensive processing

**Decision:** Run the merge operation in a worker where supported and beneficial.  
**Reason:** Protect UI responsiveness.  
**Status:** Proposed; validate worker bundling, memory and browser behavior.

### ADR-005 — No server upload endpoint for current merge flow

**Decision:** Do not create a file-upload API for the candidate merge feature.  
**Reason:** Local processing is the intended architecture and avoids server-side file handling.  
**Status:** Proposed; re-open only with a documented feature case.

### ADR-006 — Separate marketing pages from tool workspace

**Decision:** Keep public SEO content and interactive tool workspace as distinct route/component concerns.  
**Reason:** Enables crawlable educational content and maintainable interactive UI.  
**Status:** Proposed.

## 13. Architecture review checklist

- [ ] Technical proof passes with the chosen library and worker approach.
- [ ] Library license and notices reviewed.
- [ ] Large-file and device-memory behavior documented.
- [ ] Local-processing claim verified in production build.
- [ ] No accidental file upload or third-party transmission.
- [ ] CSP and worker requirements tested.
- [ ] Dependency/security review completed.
- [ ] Database remains deferred unless a requirement justifies it.
- [ ] Vercel commercial plan and ongoing cost are checked before business launch.
- [ ] Founder approves architecture baseline.

## 14. Open decisions

| ID | Decision | Status |
|---|---|---|
| ARC-01 | Select PDF manipulation library after proof of concept | Open |
| ARC-02 | Confirm browser support matrix | Open |
| ARC-03 | Confirm max file/page envelope using benchmark corpus | Open |
| ARC-04 | Confirm privacy-safe analytics strategy | Open |
| ARC-05 | Confirm whether any future backend/database feature is justified | Deferred |

## 15. Approval

| Approval role | Name | Status | Date |
|---|---|---|---|
| Founder / Product Owner | Muhammad Bilal | Pending | — |

---

**End of DOC-005 — Software Architecture Document**
