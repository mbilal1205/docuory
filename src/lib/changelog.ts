/**
 * ═══════════════════════════════════════════════════════════════
 * CHANGELOG DATA
 * ═══════════════════════════════════════════════════════════════
 * Single source of truth for /changelog page.
 * Add new entries at the TOP (newest first).
 *
 * Entry types:
 *  - new:       New tool, page, or feature
 *  - improved:  Enhancement to existing functionality
 *  - fix:       Bug fix
 *  - security:  Security-related change
 *  - removed:   Feature or content removed
 * ═══════════════════════════════════════════════════════════════
 */

export type ChangeType = "new" | "improved" | "fix" | "security" | "removed";

export interface ChangeEntry {
  type: ChangeType;
  text: string;
}

export interface Release {
  version: string;
  date: string; // ISO format: "2026-12-12"
  title: string;
  summary?: string;
  entries: ChangeEntry[];
}

export const CHANGELOG: Release[] = [
  {
    version: "0.9.0",
    date: "2026-12-12",
    title: "Pre-launch hardening",
    summary:
      "Trust, transparency, and stability pass ahead of public launch. Every P0 issue from the audit is now resolved.",
    entries: [
      { type: "new", text: "Verify page — three live privacy tests (airplane mode, network tab, sample files) plus a live network monitor demo." },
      { type: "new", text: "Security & Trust Center at /security — processors, encryption specifics, honest audit status." },
      { type: "new", text: "System Status page at /status — live operational state, honestly labeled." },
      { type: "new", text: "Supported Banks page for Extract Studio with sample statements and accuracy notes." },
      { type: "new", text: "Help hub at /help — formats, limits, troubleshooting, account-free model explained." },
      { type: "new", text: "Privacy trust line below every file upload box, linking to /verify." },
      { type: "improved", text: "Tool counts now come from a single source of truth — no more drift across pages." },
      { type: "improved", text: "About page rebuilt with founder identity, direct engineering access, and honest tech stack." },
      { type: "improved", text: "Privacy Policy now discloses every processor: Google AdSense, GTM, Vercel, Hostinger, and the AI opt-in model." },
      { type: "improved", text: "Pricing page simplified — removed unverifiable review link and added honest FAQ." },
      { type: "improved", text: "Blog hero rewritten with Docuory-specific copy — no agency leftovers." },
      { type: "fix", text: "Studios hub cards now link to correct Studio routes (previously returned 404)." },
      { type: "fix", text: "SOON tools no longer show a file upload zone — a \"Coming soon\" card is displayed instead." },
      { type: "fix", text: "Footer status link now opens the real /status page (previously 404)." },
      { type: "fix", text: "Social icons now point to real Docuory profiles (YouTube, Instagram, Facebook, TikTok)." },
      { type: "fix", text: "Branded 404 page with recovery navigation added site-wide." },
      { type: "fix", text: "Page titles no longer duplicate the \"| Docuory\" suffix." },
      { type: "security", text: "Redirects added for legacy /studios/* paths so external bookmarks don't break." },
    ],
  },
  {
    version: "0.8.0",
    date: "2026-11-20",
    title: "Security Studio — Batch B",
    summary:
      "Redaction tools ship. True text removal, not overlays. PII scanner added for document pre-flight audits.",
    entries: [
      { type: "new", text: "Redact PDF Text — true removal, re-renders page without underlying text layer." },
      { type: "new", text: "Auto-Redact SSN & Tax IDs — regex-based, marked Beta for honesty." },
      { type: "new", text: "Auto-Redact Credit Card Numbers — Luhn-validated to reduce false positives." },
      { type: "new", text: "Auto-Redact Emails & Phones — independent toggles per filter type." },
      { type: "new", text: "Redact Images & Faces — manual selection, private by design." },
      { type: "new", text: "Search & Redact Keywords — comma-separated multi-keyword support." },
      { type: "new", text: "PDF PII Scanner — read-only audit for SSNs, cards, emails, phones." },
      { type: "new", text: "Blur / Pixelate Area — adjustable blur strength with true removal." },
      { type: "new", text: "Whiteout PDF Content — cosmetic white cover, permanent." },
      { type: "improved", text: "Security Studio now uses the same shell as Convert Studio for consistency." },
    ],
  },
  {
    version: "0.7.0",
    date: "2026-10-08",
    title: "Extract Studio launch",
    summary:
      "Bank statement to Excel engine ships. Auto-detection for 15+ banks, balance validation, and multi-statement merge.",
    entries: [
      { type: "new", text: "Extract Studio — bank statement PDF to Excel/CSV/JSON with auto-detected columns." },
      { type: "new", text: "Balance validation (opening + credits − debits = closing) per statement." },
      { type: "new", text: "Duplicate detection across multiple statements in one run." },
      { type: "new", text: "Signature matcher for cross-statement identity verification." },
      { type: "new", text: "Landing page at /tools/bank-statement-to-excel for SEO." },
      { type: "improved", text: "Confidence scoring per row — every transaction shows extraction confidence." },
    ],
  },
  {
    version: "0.6.0",
    date: "2026-09-15",
    title: "Convert Studio — Batch 2",
    summary:
      "21 more converters: image formats, data formats, and PDF utilities. Studio now covers 40+ tools.",
    entries: [
      { type: "new", text: "Image format converters: PNG ↔ JPG ↔ WebP, HEIC → JPG/PNG, SVG → PNG/PDF." },
      { type: "new", text: "Data converters: XML ↔ JSON, JSON → YAML, HTML → PDF, CSV → PDF, XLSX → PDF, RTF → PDF." },
      { type: "new", text: "PDF utilities: PDF → PDF/A, PDF → High Contrast, Extract Images from PDF." },
      { type: "new", text: "PDF → WebP, PDF → SVG converters." },
      { type: "improved", text: "Settings panel now shows advanced options conditionally — cleaner default view." },
    ],
  },
  {
    version: "0.5.0",
    date: "2026-08-20",
    title: "Convert Studio launch",
    summary:
      "The core conversion engine ships. 15 tools covering PDF → Image, Text, and Data conversions.",
    entries: [
      { type: "new", text: "Convert Studio shell with sidebar, category picker, and settings panel." },
      { type: "new", text: "PDF → JPG, PNG, TXT, DOCX, HTML, WebP, SVG converters." },
      { type: "new", text: "TXT, MD, HTML, RTF, DOCX → PDF converters." },
      { type: "new", text: "JSON ↔ CSV, MD → HTML converters." },
      { type: "new", text: "PDF → Grayscale, PDF → ZIP, PDF → Searchable (OCR)." },
      { type: "new", text: "Success page with size comparison (before/after)." },
      { type: "new", text: "Progress bar with per-page status during processing." },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-07-01",
    title: "Initial release",
    summary:
      "Docuory launches with the core PDF tools. Everything runs in the browser. No signup, no uploads.",
    entries: [
      { type: "new", text: "11 core PDF tools: Merge, Compress, Split, Rotate, Crop, Watermark, Page Numbers, Extract Pages, Remove Pages, PDF to Image, Image to PDF." },
      { type: "new", text: "Tools directory at /tools with search and category filter." },
      { type: "new", text: "Docuory Editor (Beta) — basic page organization and signature tools." },
      { type: "new", text: "PWA support — installable on mobile and desktop." },
      { type: "new", text: "Privacy policy, terms, and data protection pages." },
    ],
  },
];