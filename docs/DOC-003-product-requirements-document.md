# CODEARN

# DOC-003 — Product Requirements Document (PRD)

| Document control | Value |
|---|---|
| Document ID | DOC-003 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | **Approved as provisional requirements baseline v0.1** |
| Owner | Product Owner / Founder |
| Related documents | DOC-001 — Project Charter (Approved v0.1); DOC-002 — Product Discovery & Market Validation Report (Approved by founder) |

---

## 1. Purpose of this document

This Product Requirements Document (PRD) defines the proposed product behavior, user needs, functional requirements, non-functional requirements, scope boundaries and acceptance criteria for Docuory.

The PRD answers **what the product must do and why**. It does not prescribe detailed implementation choices such as database tables, API contracts, PDF libraries or deployment configuration. Those belong in the Software Architecture and Technical Specification documents.

### 1.1 Important status note

DOC-002 records that the market opportunity, primary customer segment, willingness to pay and differentiation have not yet been validated through primary customer research. Therefore:

- This is a **provisional requirements baseline**, not authorization to build every proposed feature.
- Candidate features are subject to customer interviews and competitor workflow testing.
- The final MVP scope must be approved after validation.
- No uniqueness, guaranteed portal acceptance, unlimited-free usage or competitor-performance claims are approved by this document.

## 2. Product summary

Docuory is a proposed web-based PDF productivity platform intended to help people complete common document preparation tasks through a clear, reliable and accessible interface.

The initial product hypothesis combines a small set of PDF utilities with an opportunity to improve a specific end-to-end document workflow. The exact primary workflow remains to be selected using customer evidence.

### 2.1 Product vision

Make common PDF preparation tasks easier to understand, complete and verify.

### 2.2 Product mission

Provide reliable document-processing workflows with transparent limits, clear feedback and responsible handling of user files.

### 2.3 Product positioning hypothesis

A straightforward PDF workspace for people who need to prepare and organize documents without learning complex editing software.

This positioning is a hypothesis. It must be tested against specific customer segments and existing alternatives.

## 3. Problem statement and evidence status

### 3.1 Problem hypotheses

The discovery report identified the following problems for further investigation:

1. People may need to combine PDFs and images into one correctly ordered document.
2. People may need to split, rotate, reorder or remove pages before sharing or submitting a file.
3. People may face PDF or image file-size restrictions and need to reduce file size without unacceptable quality loss.
4. People may need to check file type, size or page-count requirements before uploading documents to another service.
5. People may repeat similar document-preparation workflows and want reusable settings or checklists.

### 3.2 Evidence status

These are **problem hypotheses**, not confirmed findings from Docuory customer interviews. Competitor feature pages show that vendors offer related capabilities; they do not prove the size of the unmet need or willingness to pay.

### 3.3 Required validation before scope freeze

Before final MVP approval, CodEarn must:

- Select one primary customer segment.
- Interview people with a recent real document-preparation experience.
- Observe or reproduce the current workflow and workaround.
- Test relevant competitors with the same sample tasks and files.
- Identify the most painful unmet part of the workflow.
- Decide whether the product should be a general utility toolkit, a specialized workflow tool, or a narrower alternative.

See DOC-002, Sections 9–12, for the proposed research plan and decision thresholds.

## 4. Goals and non-goals

### 4.1 Product goals

| ID | Goal | How it will be evaluated |
|---|---|---|
| G-01 | Let a user complete a selected PDF task without unnecessary steps. | Usability tests and task-completion observations. |
| G-02 | Produce valid, usable output for every supported operation. | Automated tests and a representative PDF test corpus. |
| G-03 | Explain unsupported files and failures clearly. | Error-state test cases and usability review. |
| G-04 | Minimize unnecessary exposure of user documents. | Data-flow review and network inspection. |
| G-05 | Work on common desktop and mobile browsers. | Supported-browser and responsive test matrix. |
| G-06 | Create a foundation that can be extended without building every tool at once. | Maintainability and architecture review. |
| G-07 | Validate a real customer segment and an acquisition path before expanding scope. | Interview evidence, usability tests and measured landing-page experiments. |

### 4.2 Non-goals for the initial release

The following are not part of the initial release unless discovery provides strong evidence and a separate scope decision is approved:

- A complete replacement for desktop PDF editing software.
- PDF-to-Word or Word-to-PDF conversion with guaranteed layout fidelity.
- Advanced OCR or searchable-PDF reconstruction.
- AI chat with PDF documents or AI document summarization.
- Legally binding electronic-signature services or identity verification.
- Long-term cloud storage or document management accounts.
- Team workspaces, organization administration or enterprise audit logs.
- Direct integrations with government, university, recruitment or other external portals.
- A comprehensive portal-rule directory or a guarantee that a third-party portal will accept a file.
- A promise of unlimited free processing.

## 5. Users and audience hypotheses

The audiences below are candidates from DOC-001. They are not yet approved as the primary target segment.

| Candidate user | Possible job to be done | Evidence required |
|---|---|---|
| Student / university applicant | Prepare, order and submit application documents. | Recent application workflow, repeated issues and existing workarounds. |
| Job seeker / professional | Combine or adjust certificates, résumé attachments and supporting documents. | Frequency, submission rules and consequences of errors. |
| Freelancer / remote worker | Prepare client-facing PDFs, combine files or reduce file sizes. | Frequency, business impact and current paid tools. |
| Small business / service provider | Process similar documents for customers or internal operations. | Workflow volume, time cost, budget owner and security expectations. |
| General individual user | Perform an occasional PDF operation. | Acquisition source, task completion and repeat-use behavior. |

### 5.1 Primary persona decision

**Status: Not selected.** The primary persona will be selected after customer interviews. The PRD must not treat all candidate groups as one homogeneous user.

### 5.2 Initial market hypothesis

The proposed initial markets are the United States, United Kingdom, Canada and Australia. Market prioritization, localization requirements and acquisition economics remain unverified.

## 6. Product principles

1. **Task-first experience:** Each supported operation should explain what it does and what the user needs to provide.
2. **Honest capability claims:** Clearly state file limits, quality trade-offs, unsupported features and processing location.
3. **Privacy by design:** Do not upload or retain documents unless a documented feature genuinely requires it and the user is informed.
4. **Quality over tool count:** A small number of reliable operations is better than a large catalogue of unreliable tools.
5. **Recoverable errors:** Explain what failed and what the user can do next.
6. **Accessible by default:** Core tasks should be usable with keyboard navigation, readable contrast and assistive technologies.
7. **Mobile-aware:** Important workflows should remain usable on supported mobile browsers, subject to realistic device-memory limits.

## 7. Proposed MVP candidate and scope controls

### 7.1 MVP decision status

**Proposed candidate — not approved for full implementation.**

The following is a deliberately small candidate scope to support a product prototype and validation. It must be narrowed or changed if interviews show that a different workflow has a stronger problem/evidence fit.

### 7.2 Candidate P0 capabilities

| ID | Capability | User outcome | Scope status |
|---|---|---|---|
| P0-01 | Select and validate supported input files | User knows which files can be processed before starting. | Candidate |
| P0-02 | Merge multiple PDFs | User receives one PDF in the intended order. | Candidate |
| P0-03 | Preview and reorder selected files/pages before merging | User can verify order before creating output. | Candidate |
| P0-04 | Download the processed PDF | User can save the result to their device. | Candidate |
| P0-05 | Clear progress, success and failure feedback | User understands what the application is doing. | Candidate |
| P0-06 | Reset the workspace and release temporary resources | User can start another task without stale file state. | Candidate |

### 7.3 Candidate P1 capabilities — validate before inclusion

| ID | Capability | Reason for deferral |
|---|---|---|
| P1-01 | Split PDF by page range or individual pages | Confirm demand and define page-selection behavior. |
| P1-02 | Rotate, remove and extract pages | Confirm whether these are needed in the same primary workflow. |
| P1-03 | Compress PDF with clear quality options | Compression quality and target-size behavior require a dedicated technical proof. |
| P1-04 | Convert JPG/PNG images to PDF | Confirm whether image intake is essential to the selected audience. |
| P1-05 | File requirement checker | Existing competitors provide similar validators; validate a specific unmet need first. |
| P1-06 | Reusable submission profiles | Requires evidence of repeated use and a carefully maintained rules model. |
| P1-07 | Batch processing | Requires user evidence and performance/cost testing. |

### 7.4 Explicitly deferred capabilities

PDF-to-Word, Word-to-PDF, OCR, AI features, e-signatures, accounts, cloud storage, payment subscriptions and team functionality are outside the candidate MVP.

### 7.5 Scope change rule

Any feature added to P0 must include:

- A validated user problem or a clearly stated experiment hypothesis.
- A user story and acceptance criteria.
- A technical feasibility assessment.
- A testing plan.
- A documented trade-off against current MVP scope.
- Founder approval.

## 8. User journeys

### 8.1 Candidate merge-PDF journey

1. User arrives on the Merge PDF page.
2. User reads a concise explanation of supported inputs and known limits.
3. User selects or drops multiple PDF files.
4. The application validates file type and basic readability.
5. The application displays the selected files and their order.
6. User reorders files if required.
7. User starts the merge operation.
8. The application displays progress and prevents accidental duplicate submissions.
9. The application confirms success and offers the output for download.
10. User downloads the PDF or starts a new task.

### 8.2 Error / recovery journey

1. User selects an unsupported, invalid, encrypted or unreadable file.
2. The application identifies the file that caused the issue where possible.
3. The application explains the problem in plain language.
4. The application explains a safe next step, such as selecting another file or removing the unsupported file.
5. The user can recover without refreshing the entire website where technically possible.

### 8.3 Future submission-readiness journey — research only

A user provides a set of document requirements, selects files, checks basic properties, arranges documents and reviews a result. This flow is not committed to the MVP until CodEarn validates a specific segment, real requirement set and meaningful advantage over existing tools.

## 9. Functional requirements

Priority definitions:

- **Must:** Required for the candidate P0 prototype to be testable.
- **Should:** Important, but can be omitted from the first experiment if necessary.
- **Could:** Potential later improvement.
- **Deferred:** Not in the initial release.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-001 | The system shall provide a dedicated page explaining the selected PDF operation. | Must | Page states purpose, supported input types, basic steps and known limits before upload. |
| FR-002 | The system shall let users select multiple PDF files through a file picker. | Must | User can select more than one file; unsupported file types are rejected with a clear message. |
| FR-003 | The system should support drag-and-drop file selection on compatible desktop browsers. | Should | Dropped files are handled consistently with file-picker selection; keyboard alternative remains available. |
| FR-004 | The system shall validate selected files before processing. | Must | Empty, unsupported, unreadable and otherwise invalid inputs produce a recoverable error; validation does not rely only on filename extension. |
| FR-005 | The system shall show the selected input files and their current order. | Must | User can distinguish each selected file and verify the merge sequence before processing. |
| FR-006 | The system shall allow users to change the order of input files before merging. | Must | The resulting document follows the displayed order; keyboard-accessible controls are provided as an alternative to drag-and-drop. |
| FR-007 | The system shall merge supported PDF inputs into one PDF. | Must | For valid test files, output opens in supported PDF readers and page order matches the selected order. |
| FR-008 | The system shall show processing state and prevent duplicate processing actions. | Must | A visible progress/busy state is shown; repeated clicks do not start conflicting operations. |
| FR-009 | The system shall provide a downloadable result after successful processing. | Must | Download action saves a non-empty PDF that opens and contains the expected pages. |
| FR-010 | The system shall display a clear error if processing cannot be completed. | Must | No false success state is shown; the user receives a useful recovery action where possible. |
| FR-011 | The system shall let users remove a selected file before processing. | Must | Removed file no longer appears in the merge input set. |
| FR-012 | The system shall let users clear the current workspace. | Must | Selected files, previews and temporary references are reset. |
| FR-013 | The system should release temporary browser resources when a task is cleared or the page is closed. | Should | Object URLs, worker resources and in-memory references are released where the browser permits. |
| FR-014 | The system should show a basic output summary such as filename and page count when available. | Should | Summary matches the generated output; values are omitted rather than guessed when unavailable. |
| FR-015 | The system may support split-by-range as a separate operation. | Could | If approved later, each output contains only the specified pages in the requested order. |
| FR-016 | The system may support compression presets. | Deferred | Must not ship until output quality, file-size behavior and supported-file limits have been benchmarked. |
| FR-017 | The system may provide requirement checks for user-specified limits. | Deferred | Must not imply official portal acceptance; the exact checks and limitations must be visible. |

## 10. Business and product rules

1. Guest usage is the default candidate experience. User registration is not required for the candidate merge workflow.
2. No account, saved cloud document or cross-device document history is included in the candidate MVP.
3. The product must not claim a generated document is guaranteed to be accepted by a third-party portal.
4. If a future feature checks file size or page count, it must explain whether the check uses decimal MB or binary MiB and how the limit is interpreted.
5. Any future portal-specific rule must have a source URL, jurisdiction or portal identifier, last-verified date and a process owner. Outdated rules must be marked or removed.
6. No “unlimited free” claim may be made until infrastructure, abuse controls and operating costs support it.
7. Advertising must not obstruct the core task, obscure safety/privacy explanations or cause accidental clicks.
8. The product must not request sensitive documents merely for analytics, support or user profiling.

## 11. Non-functional requirements

The requirements below define quality expectations. Numeric performance and file-size limits must be set after a technical proof using representative devices and a documented test corpus; they must not be invented in the PRD.

### 11.1 Performance

- NFR-001: The interface shall remain responsive during supported PDF processing by using an appropriate background-processing approach where feasible.
- NFR-002: The product shall provide visible progress or a clear busy state for operations that take noticeable time.
- NFR-003: CodEarn shall benchmark processing time and memory use across representative file sizes, page counts and devices before publishing file limits.
- NFR-004: The application shall handle resource exhaustion gracefully and explain when a file is too large for the current device or browser.

### 11.2 Reliability and output integrity

- NFR-005: Generated PDFs shall be checked against a representative test corpus and opened in supported PDF readers during QA.
- NFR-006: The application shall not report success if output generation or download preparation fails.
- NFR-007: Processing failures must not silently omit pages or reorder content.
- NFR-008: Regression tests shall cover supported input types and known edge cases before a production release.

### 11.3 Privacy

- NFR-009: The preferred architecture for the candidate guest workflow is local browser processing, subject to technical verification.
- NFR-010: The application shall not transmit document contents to CodEarn servers for the candidate local-processing workflow.
- NFR-011: Product analytics shall not collect document contents, full filenames, page text or other unnecessary document data.
- NFR-012: If a future feature requires server-side processing, the data flow, purpose, retention period, deletion behavior and user notice must be documented before release.
- NFR-013: Privacy statements must accurately describe actual data flows; no deletion or privacy guarantee may be published unless technically implemented and verified.

### 11.4 Security

- NFR-014: File validation shall not trust filename extensions alone; content and parser errors must be handled safely.
- NFR-015: The application shall defend against malformed files, unexpected input sizes and resource exhaustion to the extent supported by the chosen processing engine.
- NFR-016: Third-party scripts and analytics shall be minimized and reviewed before production.
- NFR-017: Secrets, payment credentials and database credentials must never be exposed in client-side code.
- NFR-018: If backend endpoints are added later, they must include appropriate input validation, rate limiting and authorization controls.

### 11.5 Usability and accessibility

- NFR-019: Core workflows shall be usable without a mouse.
- NFR-020: Form controls, errors, progress and success messages shall have accessible names and states.
- NFR-021: Text and controls shall meet the project's chosen WCAG 2.2 AA accessibility target where applicable.
- NFR-022: The layout shall adapt to supported desktop, tablet and mobile viewport sizes.
- NFR-023: Important instructions and errors shall use plain, consistent English in the initial release.

### 11.6 Compatibility

- NFR-024: The team shall define a supported-browser matrix before beta release.
- NFR-025: The product shall detect or explain unsupported browser capabilities rather than failing without feedback.
- NFR-026: File-processing behavior shall be tested on a representative range of current desktop and mobile devices.

### 11.7 SEO and discoverability

- NFR-027: Each released public tool shall have a unique, useful page title, meta description, canonical URL and indexable explanatory content where appropriate.
- NFR-028: SEO pages shall accurately describe supported functionality and limits; pages must not be generated solely to target near-duplicate keywords.
- NFR-029: The site shall provide a clear navigation structure and discoverable links between genuinely related tools.

## 12. Input, output and edge-case requirements

The following cases must be included in test design for each operation that supports them:

- No file selected.
- One file selected where multiple files are required.
- Unsupported file type or misleading filename extension.
- Zero-byte or truncated file.
- Corrupted or malformed PDF.
- Password-protected or encrypted PDF.
- Very large file or excessive page count.
- Duplicate file selected more than once.
- Same filename used by different input files.
- Unusual Unicode characters in filenames.
- Browser tab refreshed or closed during processing.
- Device runs low on memory or processing is interrupted.
- User removes a file or resets the workspace during preparation.
- Output download is blocked or interrupted by the browser.

The product must define operation-specific behavior for each applicable case in the test cases document. Where a file cannot be supported safely, the application must fail clearly rather than silently corrupting it.

## 13. Analytics and success measurement

### 13.1 Event candidates

Analytics may record the following product events, provided the chosen analytics setup and consent/privacy requirements permit them:

- `tool_page_viewed`
- `file_selection_started`
- `file_validation_failed`
- `processing_started`
- `processing_succeeded`
- `processing_failed`
- `download_completed`
- `workspace_cleared`

Events should include only necessary operational metadata, such as tool identifier, broad file-count bucket, error category and processing duration bucket. Do not collect file contents, page text or full filenames.

### 13.2 Success metrics

| Metric | Definition | Why it matters |
|---|---|---|
| Task completion rate | Successful downloads divided by processing starts for the same operation. | Measures whether users can complete the job. |
| Processing failure rate | Failed operations divided by processing starts, categorized by error. | Reveals reliability problems. |
| Median processing time | Median elapsed time for supported operations. | Helps assess perceived performance. |
| Recovery rate | Share of recoverable failures followed by a successful completion. | Measures quality of error handling. |
| Return usage | Share of users who return and complete another task, measured with privacy-respecting analytics. | Helps assess repeat utility. |
| Acquisition by segment/channel | Qualified visits and completed tasks by landing page and source. | Helps assess a viable acquisition path. |
| Paid intent evidence | Paid-pilot commitments or actual purchases for a defined workflow. | Tests monetization beyond survey opinions. |

No numeric success targets are approved yet. Set baselines during prototype and beta testing; then approve targets based on observed data.

## 14. Release acceptance criteria

The candidate MVP may be considered ready for a limited beta only when:

1. Every approved P0 requirement has a corresponding test case.
2. Valid supported inputs produce correct output in the representative test corpus.
3. Invalid, corrupted and unsupported inputs produce clear and recoverable failures where possible.
4. File order in the output matches the order shown to the user.
5. Downloaded files open in the supported PDF readers used in QA.
6. No known critical or high-severity defect remains unresolved.
7. Browser memory and file-size limits have been tested and documented.
8. Local-processing and network behavior have been verified, not merely assumed.
9. Keyboard accessibility and responsive layouts have been checked for the core flow.
10. Privacy, terms, support and contact information are ready before public launch.
11. Product analytics do not collect document content or unnecessary sensitive metadata.
12. The founder has reviewed the beta checklist and explicitly approved release.

## 15. Dependencies and assumptions

### 15.1 Dependencies

- Selection and technical evaluation of a PDF processing engine.
- A representative, non-sensitive PDF test corpus.
- Browser and device test environments.
- UI/UX designs and design-system decisions (DOC-004).
- Architecture and security decisions (DOC-005).
- Detailed processing behavior and data-flow specifications (DOC-006).

### 15.2 Assumptions requiring validation

- Users prefer a browser-based workflow for the selected task.
- Local processing can meet expected device and file-size needs.
- Merge and document-ordering are sufficiently important to justify a first prototype.
- A simple guest experience is preferred for the initial task.
- SEO can provide a credible acquisition path for at least one selected segment.
- Advertising or premium features can support the economics after traffic and repeat usage are measured.

## 16. Open questions and decisions required

| ID | Question / decision | Owner | Status |
|---|---|---|---|
| Q-01 | Which single customer segment is the primary target? | Founder / Product Owner | Open — customer research |
| Q-02 | Which real workflow is the most painful and repeated? | Founder / Product Owner | Open — customer research |
| Q-03 | Should the first product be a general PDF utility, a specialized workflow or a narrower product? | Founder / Product Owner | Open — after validation |
| Q-04 | Is Merge PDF the best first prototype task, or should another operation be tested? | Founder / Product Owner | Open |
| Q-05 | What input file-size and page-count envelope can be reliably supported on target devices? | Engineering | Open — technical proof |
| Q-06 | Which PDF engine and processing approach meet output-quality, performance and license requirements? | Engineering | Open — architecture phase |
| Q-07 | Which browser versions and devices will be officially supported? | Engineering / QA | Open |
| Q-08 | Is a requirement checker valuable to a specific segment despite existing alternatives? | Product Owner | Open — customer research |
| Q-09 | Which analytics and consent approach is appropriate for the target markets? | Product Owner / Engineering | Open |
| Q-10 | Which monetization model has evidence of viable unit economics? | Founder / Product Owner | Open — market validation |

## 17. Traceability to previous documents

| PRD area | Source |
|---|---|
| Product vision, mission, audience hypotheses and initial technology direction | DOC-001 — Project Charter, Approved v0.1 |
| Competitor landscape and evidence limitations | DOC-002 — Product Discovery & Market Validation Report |
| Problem hypotheses and validation requirements | DOC-002, Sections 6–9 |
| Risks and go/no-go considerations | DOC-002, Sections 10–12 |

## 18. Approval

Founder approval of this provisional PRD confirms that the requirements and open questions are understood and authorizes the next design/engineering planning documents. It does **not** approve the complete feature list for implementation or prove product-market fit; final P0 scope still requires evidence and a separate scope-freeze decision.

| Approval role | Name | Status | Date |
|---|---|---|---|
| Founder / Product Owner | Muhammad Bilal | Approved as provisional baseline | 2026-12-06 |
| Company | CodEarn | Approved as provisional baseline | 2026-12-06 |

---

**End of DOC-003 — Product Requirements Document**
