# CodEarn

# DOC-007 — Development Plan & Product Backlog

| Document control | Value |
|---|---|
| Document ID | DOC-007 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | Draft — founder review required |
| Owner | Founder / Engineering |
| Depends on | DOC-003, DOC-004, DOC-005, DOC-006 |

---

## 1. Purpose

Define the order of work, candidate backlog, delivery gates, Git workflow and completion standards for Docuory. This is a solo-founder plan inspired by Agile practices. The goal is not to imitate a large company's ceremonies; it is to keep work visible, small, testable and tied to approved requirements.

## 2. Delivery approach

Use short iterations. A “sprint” is a planning and review window, not a promise of a fixed calendar duration. Do not estimate delivery dates until the technical proof of concept and first implementation tasks are understood.

Every feature follows:

1. Problem/requirement confirmed.
2. User story and acceptance criteria written.
3. UI state and technical design understood.
4. Small implementation task created.
5. Code implemented and locally tested.
6. Review and automated tests completed.
7. Acceptance criteria verified.
8. Documentation and backlog status updated.

## 3. Delivery phases and gates

| Phase | Main work | Exit gate |
|---|---|---|
| 0. Discovery closeout | Interviews, segment selection, competitor task tests, problem evidence | Founder records go / pivot / no-go decision |
| 1. Technical proof | Test PDF engine, Web Worker, memory, output integrity and network behavior | Proof-of-concept report accepted |
| 2. UX and visual baseline | Confirm key flows, responsive screens and design tokens | Founder approves UX prototype |
| 3. Project foundation | Repository, Next.js setup, lint/type-check/test/build, preview deployment | Clean baseline passes CI/build |
| 4. Merge workflow | File selection, validation, ordering, worker processing, result/download | P0 acceptance criteria pass |
| 5. QA and closed beta | Test corpus, browser matrix, accessibility, privacy/security review | No open critical/high defects; release gates pass |
| 6. Public launch | Legal pages, support contact, analytics/consent decision, SEO and production deployment | Founder signs release checklist |
| 7. Post-launch learning | Monitor reliability, user interviews, task completion and economics | Roadmap decisions based on evidence |

Do not start full implementation before Phase 0 and Phase 1 produce enough evidence to justify the chosen first workflow.

## 4. Candidate backlog

Priority: P0 = required for approved initial task; P1 = important later; P2 = deferred/experiment.

| ID | Priority | User story / task | Acceptance summary | Status |
|---|---|---|---|---|
| DISC-01 | P0 | Interview users in at least one candidate segment | Interview notes capture actual recent workflow, frequency, workarounds and impact | Not started |
| DISC-02 | P0 | Test competitor workflows manually | Record task steps, limits, output quality and friction with date/evidence | Not started |
| DISC-03 | P0 | Select primary segment and job-to-be-done | Founder records evidence-based go/pivot decision | Not started |
| POC-01 | P0 | Evaluate candidate PDF library | Merge output and parser support validated against test corpus | Not started |
| POC-02 | P0 | Test Web Worker processing | UI stays responsive and failure behavior is handled | Not started |
| POC-03 | P0 | Benchmark realistic files/devices | File/page envelope is documented; no unsupported limit claims | Not started |
| POC-04 | P0 | Inspect browser network requests | Confirm whether file contents leave the device | Not started |
| UX-01 | P0 | Build Merge PDF wireframe/prototype | Empty, ready, error, progress and success states represented | Not started |
| SETUP-01 | P0 | Create GitHub repository and project conventions | README, ignore rules, branch rules and baseline scripts committed | Not started |
| SETUP-02 | P0 | Configure Next.js + TypeScript | Lint, type check and production build pass | Not started |
| SETUP-03 | P0 | Configure Vercel preview deployment | Preview deploy succeeds; no sensitive secrets exposed | Not started |
| MERGE-01 | P0 | Build file selection | Supported PDF inputs can be selected and removed | Not started |
| MERGE-02 | P0 | Build file validation | Invalid/unsupported inputs are identified with useful feedback | Not started |
| MERGE-03 | P0 | Build ordered file list | User can inspect and change order accessibly | Not started |
| MERGE-04 | P0 | Implement worker merge | Output page order matches selected order | Not started |
| MERGE-05 | P0 | Build processing states | Busy, failure and success states are correct | Not started |
| MERGE-06 | P0 | Build download and workspace reset | Result downloads and temporary resources are released where possible | Not started |
| QA-01 | P0 | Add automated unit/integration tests | Validation and merge behavior have regression coverage | Not started |
| QA-02 | P0 | Add browser end-to-end tests | Primary journey and failure journeys pass | Not started |
| QA-03 | P0 | Complete accessibility/responsive review | Core flow usable on supported devices and by keyboard | Not started |
| LEGAL-01 | P0 | Complete Privacy Policy using actual data map | No placeholders or inaccurate claims remain | Not started |
| LEGAL-02 | P0 | Complete Terms of Service and company details | Reviewed and approved before public service | Not started |
| OPS-01 | P0 | Configure production domain | DNS, HTTPS and canonical host verified | Not started |
| OPS-02 | P0 | Prepare monitoring and incident process | Owner, alert path and rollback steps documented | Not started |
| SEO-01 | P1 | Publish useful tool-specific SEO content | Page accurately describes tested operation and limits | Not started |
| ANALYTICS-01 | P1 | Decide privacy-preserving analytics | Provider, event schema and consent approved | Not started |
| SPLIT-01 | P2 | Evaluate Split PDF demand | Evidence and acceptance criteria approved before build | Deferred |
| COMPRESS-01 | P2 | Evaluate Compress PDF feasibility | Quality/size trade-off and benchmark report accepted | Deferred |
| ACC-01 | P2 | Evaluate accounts/premium | Customer demand and economics justify persistence | Deferred |

## 5. Definition of Ready (DoR)

A task is ready only when:
- It maps to an approved requirement or an explicitly approved experiment.
- User outcome and scope are clear.
- Acceptance criteria are testable.
- Design and technical dependencies are known.
- Error/empty/loading states are considered.
- Data/privacy/security implications are documented.

## 6. Definition of Done (DoD)

A task is done only when:
- Acceptance criteria pass.
- Code is readable, typed and reviewed by the founder against standards.
- Automated tests and relevant manual checks pass.
- No critical/high severity defect remains for the task.
- Keyboard and responsive behavior are checked where relevant.
- No sensitive information or document content is logged.
- Documentation and changelog are updated if behavior or decisions changed.
- The change is merged and the expected deployment/build check passes.

## 7. Git and code workflow

### Branches

- `main`: production-ready branch.
- `feature/<short-name>`: feature work.
- `fix/<short-name>`: bug fixes.
- `docs/<short-name>`: documentation-only changes.

### Pull request / self-review checklist

- Describe what changed and why.
- Link requirement/backlog ID.
- Provide screenshots or a short recording for UI changes.
- List tests run and results.
- Review error states, accessibility and mobile layout.
- Check secrets, file data and console logs.
- Confirm no deferred feature was added without approval.

### Commit convention

Use clear, consistent messages such as:
- `feat(merge): add ordered PDF selection`
- `fix(worker): handle invalid PDF input`
- `test(merge): cover page ordering`
- `docs(privacy): update local processing disclosure`

## 8. Documentation and change control

- Keep all approved project documents under `/docs` in the repository.
- Use semantic versions: major for structural baseline changes, minor for meaningful approved updates, patch for corrections.
- Record architecture decisions in the ADR section of DOC-005 or a separate ADR file.
- A scope change must identify the customer evidence, trade-off, risk and new testing cost.
- The founder is the final scope and release approver.

## 9. Solo-founder operating rhythm

For each iteration:
1. Choose one outcome, not a large collection of unrelated tasks.
2. Break it into tasks small enough to test independently.
3. Implement and test before adding more features.
4. Review the working product, not just the code diff.
5. Update backlog and documentation.
6. Decide whether the next iteration is still justified by user evidence.

## 10. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Building before customer validation | Keep discovery and POC as gates before scope freeze |
| Expanding into too many tools | Require founder-approved scope change with evidence |
| Browser memory failures | Benchmark on representative low/mid-range devices |
| PDF output defects | Keep a repeatable non-sensitive test corpus and regression tests |
| Privacy overclaims | Validate network behavior and vendor inventory before publishing policy |
| Solo-founder bottleneck | Prefer simple architecture, automation and small increments |
| Unclear legal operator details | Complete legal entity/contact placeholders before launch |

## 11. Approval

| Approval role | Name | Status | Date |
|---|---|---|---|
| Founder / Product Owner | Muhammad Bilal | Pending | — |

---

**End of DOC-007 — Development Plan & Product Backlog**
