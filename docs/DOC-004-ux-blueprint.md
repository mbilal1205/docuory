# CodEarn

# DOC-004 — UX Blueprint

| Document control | Value |
|---|---|
| Document ID | DOC-004 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | Draft — founder review required |
| Owner | Founder / Product Owner |
| Depends on | DOC-001, DOC-002, DOC-003 |

---

## 1. Purpose

Define the first information architecture, user journeys, page responsibilities, interaction states and design-system direction for the **candidate** Docuory MVP. This blueprint translates requirements into a design plan; it does not approve visual designs or expand the MVP scope.

## 2. UX objectives

1. Let a first-time visitor understand what a tool does before selecting files.
2. Keep the main task obvious and reduce unnecessary steps.
3. Make file order visible and controllable before processing.
4. Explain progress, errors and recovery actions in plain English.
5. Keep the interface responsive and keyboard operable.
6. Explain processing location and privacy claims accurately.
7. Avoid obstructive ads, deceptive buttons and unnecessary account prompts.

## 3. Audience status

The primary persona has **not** been selected. The current candidate groups are students/applicants, job seekers, professionals, freelancers, small businesses and general users. Before final visual design, customer interviews must identify the lead segment and its vocabulary, workflow and device context.

## 4. Information architecture

### 4.1 Candidate public sitemap

```text
/
├── /tools/merge-pdf
├── /about                 (publish only when real company copy is ready)
├── /contact               (publish with a monitored support address)
├── /privacy
└── /terms
```

Future tool routes such as `/tools/split-pdf`, `/tools/compress-pdf` and `/tools/image-to-pdf` must not be presented as available until implemented, tested and approved. Do not create thin or empty SEO pages for tools that do not work.

### 4.2 Global navigation

- Wordmark / home link.
- Tools navigation with only released tools.
- About (optional; only if it contains accurate information).
- Help / Contact.
- Clear footer links to Privacy and Terms.

No login or account navigation in the candidate MVP because accounts are explicitly deferred in DOC-003.

## 5. Primary user journey — Merge PDF

```mermaid
flowchart TD
  A[Visitor opens Merge PDF page] --> B[Reads purpose and supported inputs]
  B --> C[Selects PDF files]
  C --> D{Files valid?}
  D -- No --> E[Show file-specific reason and recovery action]
  E --> C
  D -- Yes --> F[Show selected files and order]
  F --> G[User reorders or removes files]
  G --> H{Enough valid files?}
  H -- No --> C
  H -- Yes --> I[User starts merge]
  I --> J[Worker processes files]
  J --> K{Processing successful?}
  K -- No --> L[Explain error; preserve recoverable selection]
  L --> F
  K -- Yes --> M[Show result summary and download]
  M --> N[User downloads output]
  N --> O[User clears workspace or starts another task]
```

## 6. Page specifications

### 6.1 Homepage `/`

**Purpose:** Explain Docuory's actual available value and direct visitors to released tools.

Suggested sections:
1. Hero: clear one-sentence value proposition and primary CTA to Merge PDF.
2. Available tools: only tools currently released and QA-approved.
3. How it works: select files, arrange, process, download.
4. Processing/privacy explanation: state local or server processing only after verified implementation.
5. FAQ: input support, limits, encryption, privacy, output handling.
6. Footer: company/contact details, Privacy, Terms.

Do not claim “the world's best”, “100% secure”, “unlimited”, “first”, “unique” or guaranteed portal acceptance without substantiation.

### 6.2 Merge PDF `/tools/merge-pdf`

**Initial layout regions:**
- Breadcrumb and page title.
- Short explanation and input/support notes.
- File selection/drop area.
- Selected-file list with name, size and order.
- Accessible move-up/move-down controls; drag-and-drop may be an enhancement, not the only reorder method.
- Remove-file action.
- Primary Merge button with disabled/busy states.
- Processing status and errors.
- Success summary with output filename/page count if known and Download action.
- Clear workspace action.
- Short FAQ and privacy/process explanation.

### 6.3 Legal and support pages

Privacy and Terms must be linked in the footer. Contact details must be real and monitored. The legal drafts DOC-009 and DOC-010 must be reviewed and approved before publication.

## 7. Interaction states

| State | UI behavior | Required user recovery |
|---|---|---|
| Empty | Explain the task and show file-selection action. | Select files. |
| Selecting | Show native selection interaction. | Cancel or choose files. |
| Validating | Brief status; avoid freezing the page. | Wait or remove invalid file. |
| Invalid input | Identify the affected file and reason where possible. | Replace/remove it. |
| Ready | Show valid files in exact merge order. | Reorder, remove or merge. |
| Processing | Disable duplicate action and announce progress. | Wait; offer cancellation only if technically reliable. |
| Success | Show output summary and download. | Download, clear or start again. |
| Failure | Explain that no successful output was produced. | Retry or revise inputs. |
| Unsupported capability | Explain browser/device limitation. | Try supported browser/device or alternative route when available. |

## 8. Wireframe guidance

### Desktop

- Content max width should keep the file list readable, not stretch across ultra-wide screens.
- File-selection area should be prominent but not dominate the whole page after files are selected.
- Processing/result panel should remain visually adjacent to the input list.
- Keep supporting content below the functional workspace.

### Mobile

- Single-column layout.
- Large tap targets for select, reorder, remove and download actions.
- Do not rely on drag gestures for ordering.
- Avoid fixed-height drop zones that consume the viewport.
- Show processing status without requiring horizontal scrolling.
- Test on low-memory phones before committing public file-size limits.

## 9. Design system direction

These are proposed tokens, not final approved brand values.

| Token | Proposed value | Intended use |
|---|---|---|
| Midnight | `#0B1220` | Primary text / dark navigation |
| Electric Blue | `#2563EB` | Primary action and links |
| Teal | `#0F9D93` | Success and positive status |
| Cloud White | `#F6F8FC` | Main application background |
| Text Ink | `#101828` | Body and heading text |
| Soft Blue | `#EAF0FF` | Subtle highlight surface |

Typography: Geist or Inter. Use semantic type scales, consistent spacing, restrained shadows and 12–16px corner radii. Confirm contrast ratios for actual foreground/background pairings; color must not be the only status indicator.

## 10. Accessibility requirements

- Target WCAG 2.2 AA for applicable components.
- All controls have visible focus indicators and accessible names.
- File reorder has keyboard-accessible controls.
- Errors and progress are announced to assistive technology.
- Do not use color alone for invalid/success states.
- Dialogs, menus and file lists support keyboard navigation.
- Respect reduced-motion preferences.

## 11. Content and microcopy rules

- Say “Merge PDF files” rather than vague marketing labels.
- Explain what a user needs before asking for files.
- Use specific error messages when known; do not expose raw stack traces.
- Distinguish “file selected”, “processing complete” and “download completed”.
- Never say a file was deleted from a server if the file was never uploaded or if deletion has not been verified.
- Never say a result is accepted by a third-party portal; it is the user's responsibility to confirm external requirements.

## 12. UX analytics events

Candidate events are listed in DOC-003. Event payloads must exclude file bytes, document text, full filenames and unnecessary sensitive metadata. Analytics and non-essential cookies must not be activated until the privacy/consent implementation has been reviewed.

## 13. Design handoff checklist

- [ ] Primary customer segment selected or the design is explicitly labelled as a general prototype.
- [ ] Homepage and Merge PDF desktop layouts completed.
- [ ] Mobile layouts completed.
- [ ] Empty, ready, invalid, processing, success and failure states designed.
- [ ] Keyboard and screen-reader behavior considered.
- [ ] All copy reflects implemented capabilities and real limits.
- [ ] Design tokens and components documented.
- [ ] Founder approves prototype before frontend implementation.

## 14. Open decisions

| ID | Decision | Status |
|---|---|---|
| UX-01 | Confirm final brand name and domain | Open — clearance required |
| UX-02 | Select primary customer segment | Open — discovery |
| UX-03 | Approve final design tokens | Open |
| UX-04 | Confirm exact responsive/browser support | Open — technical proof |
| UX-05 | Decide whether drag-and-drop is P0 or enhancement | Open — usability test |

## 15. Approval

| Approval role | Name | Status | Date |
|---|---|---|---|
| Founder / Product Owner | Muhammad Bilal | Pending | — |

---

**End of DOC-004 — UX Blueprint**
