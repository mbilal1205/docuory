# CodEarn

# DOC-008 — QA & Release Plan

| Document control | Value |
|---|---|
| Document ID | DOC-008 |
| Product | Docuory (working name; brand clearance pending) |
| Company | CodEarn |
| Version | 0.1 |
| Prepared on | 2026-12-06 |
| Status | Draft — founder review required |
| Owner | Founder / QA & Release |
| Depends on | DOC-003, DOC-005, DOC-006, DOC-007 |

---

## 1. Purpose

Define the quality strategy, test coverage, defect severity, beta criteria, production release checklist and post-release response for the candidate Docuory MVP.

## 2. Quality objectives

- Valid supported input files produce correct merged output.
- Page order matches the user's final selection order.
- Unsupported inputs fail clearly without a false success state.
- The UI remains usable during processing on the supported device matrix.
- No file-content transmission occurs in the local-processing flow unless a separately approved feature and notice explicitly require it.
- The product is keyboard accessible and responsive.
- Production release does not proceed with unresolved critical/high defects.

## 3. Test levels

| Test level | What to test | Suggested tools / method |
|---|---|---|
| Unit | File validation, ordering, state transitions, filename logic | Vitest or chosen test runner |
| Integration | Worker messages, PDF library invocation, result Blob creation | Test runner + worker test harness |
| End-to-end | Select → reorder → merge → download; failures and reset | Playwright or equivalent |
| Compatibility | Supported desktop/mobile browsers | Defined device/browser matrix |
| Accessibility | Keyboard, focus, labels, announcements, contrast | Manual checks plus automated scanner |
| Performance | Processing time, memory behavior, UI responsiveness | Browser performance tools and repeatable test corpus |
| Security/privacy | Malformed input, dependency review, network traffic, telemetry | Manual threat review and browser network inspection |
| SEO/content | Metadata, canonical URLs, indexable useful content, legal links | Search-console checks and page inspection |

## 4. Test data policy

Create and maintain a test corpus using synthetic or properly authorized, non-sensitive documents only. Never place real customer passports, IDs, payslips, medical documents or confidential business records in a public repository or routine test fixtures.

### Suggested test corpus cases

- Simple one-page PDF.
- Multi-page PDF.
- Mixed page sizes and orientations.
- Rotated pages.
- Image-heavy/scanned PDF.
- Text-based PDF with selectable text.
- PDF with annotations/forms/bookmarks, to observe preservation behavior.
- Large PDF near tested capacity.
- Zero-byte file.
- Non-PDF renamed with `.pdf` extension.
- Truncated/corrupt PDF.
- Password-protected/encrypted PDF.
- Two different files with the same filename.
- Duplicate selection of the same file.

Record expected page counts, source order and known features for every fixture.

## 5. Core test scenarios

| Test ID | Scenario | Expected result |
|---|---|---|
| MERGE-T01 | Select two valid PDFs | Both appear in selected-file list |
| MERGE-T02 | Select unsupported file | Clear validation error; file is not merged |
| MERGE-T03 | Select a corrupted PDF | Safe failure; no false success |
| MERGE-T04 | Reorder selected files | UI order changes and output follows that order |
| MERGE-T05 | Remove one selected file | Removed file is excluded from output |
| MERGE-T06 | Select fewer than minimum files | Merge action remains unavailable with explanation |
| MERGE-T07 | Start merge | Busy state appears; duplicate operation is prevented |
| MERGE-T08 | Merge valid files | Non-empty output is generated |
| MERGE-T09 | Open output in independent PDF readers | Output opens and page content/order is correct |
| MERGE-T10 | Download output | Downloaded file matches generated output |
| MERGE-T11 | Clear workspace | State resets and temporary object URL is revoked where possible |
| MERGE-T12 | Worker throws/crashes | Recoverable error appears; app remains usable |
| MERGE-T13 | Very large input | Tested limit/unsupported explanation; no silent freeze |
| MERGE-T14 | Password-protected input | Behavior matches documented support; no silent page loss |
| MERGE-T15 | Network inspection during local merge | No PDF bytes or extracted document content sent to external endpoints |

Add tests for all approved requirements in DOC-003. This table is a starter set, not the complete final test suite.

## 6. Output correctness checks

- Compare expected and actual page count.
- Verify page ordering using fixture-specific markers.
- Open generated output using at least two independent PDF readers.
- Inspect mixed page size/orientation and image-heavy pages.
- Inspect form, annotations, bookmarks and metadata preservation; document known limitations rather than implying preservation.
- Confirm output MIME type and successful download.
- Confirm no page is silently omitted.

## 7. Browser/device matrix

Do not publish a supported-browser promise until a matrix is tested. The initial matrix should include:

- Current stable Chrome on desktop.
- Current stable Edge on desktop.
- Current stable Firefox on desktop.
- Current stable Safari on macOS, if available for testing.
- Current stable Safari on iOS and Chrome on Android for mobile behavior.
- At least one lower-memory mobile device.

Record exact versions, device model, OS, file fixture, processing time, memory symptoms and outcome. Recheck before a major release.

## 8. Performance testing

Do not set a public max file size based only on a developer workstation. Establish repeatable test sizes/page counts after selecting the PDF library. Record:
- Input bytes and page count.
- Device/browser and available memory context where possible.
- Processing duration.
- Peak memory symptoms / tab crash.
- UI responsiveness.
- Output size and quality observations.

Set a conservative public input envelope from the worst supported target environment, then revisit with production evidence.

## 9. Security and privacy testing

- Test malformed and misleadingly named inputs.
- Inspect worker and main-thread boundaries.
- Inspect all network requests while files are selected and processed.
- Confirm no upload endpoint is called by the local workflow.
- Verify analytics do not receive filenames, page text or file contents.
- Review third-party scripts, cookies, CSP and dependencies.
- Check that error messages do not expose stack traces, paths or secrets.
- Verify environment secrets are not present in client bundles.
- Complete a production privacy data map before publishing DOC-009.

## 10. Defect severity

| Severity | Definition | Release impact |
|---|---|---|
| Critical | Data exposure, security compromise, widespread crash, corrupted/incorrect output with serious impact | Block release immediately |
| High | Core merge flow broken, pages silently lost/reordered, major browser failure | Block release |
| Medium | Important workflow degraded but workaround exists | Fix before public launch unless founder documents accepted risk |
| Low | Cosmetic or minor friction with no material task impact | May be scheduled after launch |

Every bug report should include ID, environment, reproduction steps, expected result, actual result, evidence, severity, status and regression test.

## 11. Beta acceptance gate

A limited beta may begin only when:
- All approved P0 acceptance criteria pass.
- Core merge tests pass against the test corpus.
- No critical or high-severity defect remains.
- Supported browser/device matrix is written.
- Memory/file limits are documented.
- Network inspection confirms the actual processing model.
- Privacy and Terms are finalized and approved for the actual implementation.
- A monitored contact method exists.
- Monitoring and an incident/rollback path are ready.
- Founder signs the beta checklist.

## 12. Production release checklist

### Product and QA
- [ ] All P0 requirements tested.
- [ ] Test suite green.
- [ ] No critical/high open defects.
- [ ] Desktop and mobile test matrix passed.
- [ ] Accessibility review completed.
- [ ] File-size and page-count boundaries documented.

### Privacy and legal
- [ ] Privacy Policy accurately describes current processing and every active vendor.
- [ ] Terms of Service reviewed for the actual operating entity and launch jurisdictions.
- [ ] Cookie/analytics consent behavior implemented where required.
- [ ] Support contact and complaint process monitored.
- [ ] No unverified privacy/security claim appears in marketing copy.

### Infrastructure
- [ ] GitHub main branch protected/review process understood.
- [ ] Vercel production build passes.
- [ ] Correct production domain connected through Hostinger DNS.
- [ ] HTTPS and canonical redirect verified.
- [ ] Environment variables checked; no secrets in client build.
- [ ] Error/availability monitoring active.
- [ ] Rollback procedure tested or documented.

### SEO and public content
- [ ] Page titles and descriptions are accurate.
- [ ] Sitemap/robots configuration reviewed.
- [ ] No thin pages for unavailable tools.
- [ ] Legal and contact links visible.
- [ ] Mobile layout and performance checked.

## 13. Monitoring and incident response

For each incident:
1. Record start time, affected release and observed impact.
2. Prioritize user data/privacy/security incidents above ordinary defects.
3. Disable the affected feature or roll back when required.
4. Preserve only necessary diagnostic information; do not collect document contents to debug.
5. Investigate root cause and impact.
6. Determine legal/customer notification obligations with qualified advice where relevant.
7. Add a regression test and update documentation.

The founder is the initial incident owner until a support/engineering team exists.

## 14. Approval

| Approval role | Name | Status | Date |
|---|---|---|---|
| Founder / Product Owner | Muhammad Bilal | Pending | — |

---

**End of DOC-008 — QA & Release Plan**
