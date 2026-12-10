# CodEarn — Docuory Project Documentation

**Project:** Docuory (working name; brand/domain clearance pending)  
**Company:** CodEarn  
**Documentation baseline date:** 2026-12-06  
**Owner:** Muhammad Bilal, Founder / Product Owner

## Document register

| ID | File | Purpose | Status |
|---|---|---|---|
| DOC-001 | `DOC-001-project-charter.md` | Project identity, vision, scope direction and ownership | Approved v0.1 |
| DOC-002 | `DOC-002-product-discovery-market-validation.md` | Competitor research, hypotheses, evidence gaps and validation plan | Approved v0.1; market not yet validated |
| DOC-003 | `DOC-003-product-requirements-document.md` | Product requirements and provisional candidate MVP | Approved as provisional baseline v0.1 |
| DOC-004 | `DOC-004-ux-blueprint.md` | Sitemap, journeys, page behavior and UX direction | Approved as planning baseline v0.1 |
| DOC-005 | `DOC-005-software-architecture.md` | Architecture, technology boundaries, security and ADRs | Approved as planning baseline v0.1; technical proof required |
| DOC-006 | `DOC-006-technical-specification.md` | Merge workflow, worker contract, validation and technical details | Approved as planning baseline v0.1; implementation choices remain open |
| DOC-007 | `DOC-007-development-plan-and-backlog.md` | Delivery phases, backlog, DoR/DoD and Git workflow | Approved as planning baseline v0.1 |
| DOC-008 | `DOC-008-qa-and-release-plan.md` | Test strategy, acceptance gates and production release | Approved as planning baseline v0.1 |
| DOC-009 | `DOC-009-privacy-policy-draft.md` | Privacy policy publication draft | Legal draft only — not publish-ready |
| DOC-010 | `DOC-010-terms-of-service-draft.md` | Terms of service publication draft | Legal draft only — not publish-ready |
| DOC-011 | `DOC-011-discovery-closeout-execution-pack.md` | Interview protocol, competitor benchmark, scorecard and founder decision gate | Ready for execution; results not yet recorded |

## Approval and interpretation rules

- DOC-001 through DOC-008 are accepted by the founder as project/planning baselines.
- Approval of DOC-004 through DOC-008 does not mean the product has been built, tested or released. Open decisions remain open until evidence closes them.
- DOC-003 remains a provisional PRD. Candidate feature scope must not be treated as a final build commitment before discovery closeout and the technical proof of concept.
- DOC-009 and DOC-010 are legal drafts only. They are not approved for publication. They require accurate operator/company details, verified implementation and data flows, vendor/retention information and qualified legal review.
- No privacy, local-processing, security, performance, file-size or competitor-superiority claim may be published until verified against the actual product and test evidence.

## Current project stage

**Stage 0 — Discovery closeout (active).** Use DOC-011 to conduct 15 qualified problem interviews across the three candidate segments, run controlled task tests on 5–7 relevant competitors and record a GO / NARROW / PIVOT / STOP decision.

**Stage 1 — Technical proof of concept (next, conditional).** If the founder records GO or a scoped NARROW decision, execute the isolated PDF Merge POC in DOC-005/DOC-006 and report correctness, compatibility, worker responsiveness, memory, performance, network behavior and license review.

**Do not start full product implementation until both the market decision and technical feasibility gate justify it.**

## Suggested repository location

Copy these files into the product repository under `docs/`:

```text
docs/
├── README-documentation-index.md
├── DOC-001-project-charter.md
├── DOC-002-product-discovery-market-validation.md
├── DOC-003-product-requirements-document.md
├── DOC-004-ux-blueprint.md
├── DOC-005-software-architecture.md
├── DOC-006-technical-specification.md
├── DOC-007-development-plan-and-backlog.md
├── DOC-008-qa-and-release-plan.md
├── DOC-009-privacy-policy-draft.md
├── DOC-010-terms-of-service-draft.md
└── DOC-011-discovery-closeout-execution-pack.md
```

**End of documentation index.**
