# CodEarn

# DOC-006 — Technical Specification

| Document control | Value |
|---|---|
| Document ID | DOC-006 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | Draft — founder review required |
| Owner | Founder / Engineering |
| Depends on | DOC-003, DOC-005 |

---

## 1. Purpose and scope

This document translates the approved provisional PRD and proposed architecture into implementation-level behavior for the candidate Merge PDF workflow. It is a technical baseline for a proof of concept, not permission to build deferred tools or to publish untested limits.

## 2. Proposed application structure

A candidate Next.js App Router structure:

```text
src/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx
│   │   ├── tools/merge-pdf/page.tsx
│   │   ├── privacy/page.tsx
│   │   ├── terms/page.tsx
│   │   └── contact/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── layout/
│   ├── marketing/
│   ├── pdf/
│   │   ├── file-dropzone.tsx
│   │   ├── selected-file-list.tsx
│   │   ├── merge-toolbar.tsx
│   │   ├── processing-status.tsx
│   │   └── result-panel.tsx
│   └── ui/
├── features/
│   └── merge-pdf/
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       ├── types/
│       └── validation/
├── workers/
│   └── pdf-merge.worker.ts
├── lib/
│   ├── file-validation/
│   └── utils/
└── styles/
```

Adjust folder names to actual project conventions, but preserve boundaries between route UI, feature logic, validation, worker logic and shared utilities.

## 3. Route specification

| Route | Type | Responsibility | MVP status |
|---|---|---|---|
| `/` | Public page | Explain product and link to released tool | Required |
| `/tools/merge-pdf` | Interactive tool page | File selection, order, merge, download | Candidate P0 |
| `/privacy` | Legal content | Approved privacy notice | Required before public launch |
| `/terms` | Legal content | Approved terms | Required before public launch |
| `/contact` | Support page | Provide monitored support contact | Required before public launch |

No accounts, billing, cloud document storage or tool APIs are defined for the candidate MVP.

## 4. Merge workflow specification

### 4.1 Input

- Accept user-selected PDF files only for the candidate merge operation.
- Support file picker; drag-and-drop is an enhancement if accessible and stable.
- The minimum number of files required to merge is two unless UX research supports single-file use as a separate operation.
- File extension and browser-provided MIME type are hints, not proof of a valid PDF.
- Attempt parsing with the selected PDF engine inside a controlled worker or validation boundary.
- Determine and publish maximum file size/page count only after benchmark evidence.

### 4.2 File metadata shown to user

Show only useful information such as display name, file size and ordering position. Do not upload filenames or file metadata to analytics. Sanitize display text to avoid unsafe HTML rendering.

### 4.3 Ordering

- The selected list order is the canonical merge order.
- Each item must expose accessible Move Up / Move Down controls.
- Drag-and-drop may supplement but never replace accessible controls.
- Removing an item updates the order immediately.
- Output page order must match the final list order.

### 4.4 Processing

- User presses Merge.
- UI validates there are enough valid input files and no operation is already running.
- UI sends a typed request to the Worker with an operation ID and ordered file payloads.
- Worker reads/parses the files, merges pages in order and returns a Blob or transferable output representation.
- UI validates that the result is non-empty and presents download state.
- On worker error, timeout or memory failure, show a recoverable message without a false success state.

### 4.5 Output

- Suggested filename: `docuory-merged.pdf` or a safe user-selected filename if that option is later approved.
- Output should have the PDF media type.
- Create object URL only when needed for download/preview.
- Revoke the object URL when replaced, cleared or component lifecycle ends.
- Do not claim output fidelity until validated against the QA corpus.

## 5. Worker message contract (proposed TypeScript shape)

```ts
export type MergeWorkerRequest = {
  type: "MERGE_PDFS";
  operationId: string;
  files: Array<{
    id: string;
    file: File;
    order: number;
  }>;
};

export type MergeWorkerResponse =
  | {
      type: "MERGE_SUCCESS";
      operationId: string;
      output: Blob;
      pageCount?: number;
    }
  | {
      type: "MERGE_FAILURE";
      operationId: string;
      code:
        | "INVALID_INPUT"
        | "UNSUPPORTED_PDF"
        | "ENCRYPTED_OR_RESTRICTED"
        | "PROCESSING_FAILED"
        | "RESOURCE_LIMIT"
        | "UNKNOWN";
      userMessage: string;
    };
```

The exact library exceptions and transferable data strategy must be implemented and tested. Do not expose raw parser exceptions to users. Avoid transferring full document-derived details to telemetry.

## 6. Validation and error handling

| Condition | Expected behavior |
|---|---|
| No files selected | Keep Merge disabled and explain requirement. |
| Fewer than two supported PDFs | Ask user to add another file or revise task. |
| Extension/MIME mismatch | Attempt safe content parsing; reject if unsupported. |
| Zero-byte/truncated/corrupt file | Reject the affected file with a plain-language explanation. |
| Encrypted/password-protected PDF | Handle according to tested engine support; do not silently produce incomplete output. |
| Large file/page count | Enforce benchmarked limit and explain it; do not freeze the page. |
| Duplicate file | Allow or block according to approved UX rule; if allowed, merge twice as selected. |
| Same filenames | Keep separate internal IDs; do not treat filename as identity. |
| Worker crash | Show processing failure and allow safe retry. |
| Download preparation fails | Do not show success; allow retry if output can be recovered. |
| User clears workspace | Reset state and release object URLs/references where possible. |

Do not promise encrypted-PDF support until verified with the selected engine and test corpus.

## 7. API specification

### 7.1 Candidate MVP

**No custom API endpoints.** The PDF merge operation is local to the browser. Do not create an upload route or an unused backend endpoint.

### 7.2 Future APIs — not part of current implementation

Potential endpoints may be designed later for account management, subscription state or saved preferences. Their authentication, schemas, authorization and retention policy must be documented in a new specification before implementation.

## 8. Database specification

### Current state

No Neon database and no ORM are required for the candidate guest-only MVP.

### Future state

If an approved product requirement introduces persistent user data, create a separate database specification covering:
- Data minimization and purpose for each column.
- ERD and foreign-key behavior.
- Unique constraints and indexes.
- Retention/deletion behavior.
- Authorization boundaries.
- Backup and restoration.
- Migration and rollback process.

Do not store source PDFs or output PDFs in the database.

## 9. State model

Suggested state machine:

```text
EMPTY
  -> SELECTING
  -> VALIDATING
  -> READY
  -> PROCESSING
  -> SUCCESS
  -> EMPTY (after clear/new task)

VALIDATING -> INVALID_INPUT -> SELECTING/READY
PROCESSING -> FAILURE -> READY
PROCESSING -> RESOURCE_LIMIT -> READY
```

State transitions must be explicit. A stale worker response from an earlier operation must not overwrite the current workspace; compare `operationId` before applying results.

## 10. Configuration and environment variables

For a no-backend MVP, keep environment variables to the minimum, for example:

```dotenv
NEXT_PUBLIC_SITE_URL=https://[YOUR-VERIFIED-DOMAIN]
```

Do not add `DATABASE_URL`, payment secrets or analytics keys until the corresponding feature is approved and implemented. Any secret must be server-side only and must never use the `NEXT_PUBLIC_` prefix.

## 11. Logging and telemetry

Permitted candidate telemetry should be coarse and non-document-specific, for example operation type, success/failure category and duration bucket, only after analytics/privacy review. Do not log:
- File bytes or file contents.
- Full filenames or file paths.
- Extracted text or page contents.
- Document IDs derived from content.
- Passwords or encryption keys.

## 12. Build quality requirements

- Strict TypeScript; avoid `any` unless justified and contained.
- Validate all external/user-controlled input.
- Keep feature logic testable and separate from presentation components.
- Handle asynchronous worker lifecycle and cleanup.
- Avoid global mutable state for individual file workspaces unless justified.
- Use semantic HTML and accessible component patterns.
- Add tests for success, failure and edge cases before declaring the feature complete.
- Keep dependencies minimal and review licenses/security advisories.

## 13. Technical proof of concept — required before full feature implementation

Build a small isolated experiment using a representative non-sensitive PDF set. Verify:

1. Merge at least two PDFs in selected order.
2. Page count and page order match expectations.
3. Output opens in at least two independent PDF readers.
4. Rotated pages, mixed page sizes, image-heavy pages and metadata behave acceptably.
5. Corrupt, empty and password-protected inputs fail clearly.
6. Browser UI remains responsive on target devices.
7. Memory use and processing time are recorded across test cases.
8. No document bytes are transmitted during the local flow.
9. Library license and attribution obligations are understood.

## 14. Open decisions

| ID | Decision | Status |
|---|---|---|
| TECH-01 | Final PDF library and version | Open — proof of concept |
| TECH-02 | Exact max file size / page count | Open — benchmark |
| TECH-03 | Encrypted PDF behavior | Open — compatibility test |
| TECH-04 | Browser support matrix | Open — QA |
| TECH-05 | Any analytics provider and consent implementation | Deferred |
| TECH-06 | Database, accounts or payments | Deferred |

## 15. Approval

| Approval role | Name | Status | Date |
|---|---|---|---|
| Founder / Product Owner | Muhammad Bilal | Pending | — |

---

**End of DOC-006 — Technical Specification**
