import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Plane,
  WifiOff,
  Wifi,
  Network,
  FileDown,
  Cpu,
  Lock,
  Eye,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LiveDemo } from "@/components/verify/live-demo";
import { SampleDownloader } from "@/components/verify/sample-downloader";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Verify Privacy",
  description:
    "Don't take our word for it — test it yourself. Docuory processes every document inside your browser. Run the airplane-mode test, the network-tab test, or upload a sample to prove zero uploads.",
  alternates: { canonical: `${SITE}/verify` },
  openGraph: {
    title: "Verify Docuory Privacy — Test It Yourself",
    description:
      "Run three live tests that prove Docuory processes documents entirely in your browser. No uploads, no servers, no doubts.",
    url: `${SITE}/verify`,
    siteName: "Docuory",
    type: "website",
  },
};

const FAQS = [
  {
    q: "How do you make money if it's free?",
    a: "Two ways, both disclosed upfront: (1) Small, non-intrusive ads through Google AdSense. (2) Optional donations from users who want to support us. Neither is required. Neither ever sees your files.",
  },
  {
    q: "Do you store my files?",
    a: "No. Files are read from your device into browser memory, processed, and discarded when you close the tab. Our servers have no code path to receive, store, or access your documents — because the processing never leaves your browser.",
  },
  {
    q: "What happens when I close the tab?",
    a: "Everything in memory — your file, the working copy, extracted data — is freed by the browser. Nothing persists. There is no server-side session, no cache, no recovery.",
  },
  {
    q: "Can my employer or government see my documents through Docuory?",
    a: "Not through Docuory. Because we never receive your files, there is nothing for us to hand over — even if compelled. What your employer can see on your device is a separate question (that's about your device, not us).",
  },
  {
    q: "How is this different from iLovePDF or Smallpdf?",
    a: "Those services upload your file to their servers, process it there, then delete it (they say). With Docuory, we literally cannot see your files — processing happens on your computer using WebAssembly and browser APIs.",
  },
  {
    q: "Why haven't you done a third-party security audit?",
    a: "We plan to. An external security review is scheduled for Q1 2027. Until then, we rely on a stronger proof than any badge: letting you test the claim yourself with three reproducible methods.",
  },
  {
    q: "Are there any tools that are NOT fully local?",
    a: "None of our current tools call any external API. If we ever add AI tools (like summarization), they will be opt-in, clearly labeled, and disclosed in the exceptions table below.",
  },
  {
    q: "Can I see the source code?",
    a: "Parts of Docuory are open-source-friendly (built on pdf-lib, pdf.js, standard WASM libraries). We plan to open-source select engine modules in early 2027. This page will be updated.",
  },
];

const EXCEPTIONS: { tool: string; sent: string; to: string; stored: string }[] = [
  {
    tool: "All PDF tools (merge, split, compress, rotate, etc.)",
    sent: "Nothing",
    to: "—",
    stored: "No",
  },
  {
    tool: "Image converters (PNG ↔ JPG, HEIC, WebP, SVG)",
    sent: "Nothing",
    to: "—",
    stored: "No",
  },
  {
    tool: "Data converters (JSON, CSV, XML, YAML, MD)",
    sent: "Nothing",
    to: "—",
    stored: "No",
  },
  {
    tool: "Security Studio (encrypt, redact, PII scan)",
    sent: "Nothing",
    to: "—",
    stored: "No",
  },
  {
    tool: "Extract Studio (bank statement to Excel)",
    sent: "Nothing",
    to: "—",
    stored: "No",
  },
  {
    tool: "OCR (PDF to Searchable)",
    sent: "Nothing (language model downloads once from our CDN, then runs locally)",
    to: "Vercel CDN (static model file only)",
    stored: "No",
  },
];

const TECH_TABLE = [
  {
    tech: "WebAssembly",
    usedFor: "pdf-lib, PDF.js, Tesseract OCR engine",
    whatItDoes: "Runs compiled PDF/image processing code inside your browser tab",
  },
  {
    tech: "Web Crypto API",
    usedFor: "AES-256 encryption in Security Studio",
    whatItDoes: "Native browser encryption — passwords never leave your device",
  },
  {
    tech: "Canvas API",
    usedFor: "PDF → image rendering, redaction, watermark",
    whatItDoes: "Pixel-level rendering happens on your device",
  },
  {
    tech: "FileReader / Blob APIs",
    usedFor: "Reading and writing your files",
    whatItDoes: "Files are read into browser memory only — never POSTed anywhere",
  },
];

export default function VerifyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        {/* ═══════ HERO ═══════ */}
        <section className="relative overflow-hidden border-b border-border py-20 md:py-28">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,var(--brand-soft-blue),transparent_70%)] opacity-60"
          />
          <div className="container-page max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Proof Page
            </div>
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Don&apos;t take our word for it.
              <br />
              <span className="bg-gradient-to-r from-primary to-brand-teal bg-clip-text text-transparent">
                Test it yourself.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
              Every Docuory tool processes your file inside your browser tab.
              That means your document never gets uploaded — not to us, not to
              anyone. Don&apos;t believe us? Run any of the three tests below
              and see for yourself, in under 60 seconds.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#test-1"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                <Plane className="h-4 w-4" />
                Run the tests
              </a>
              <a
                href="#demo"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground transition hover:bg-accent"
              >
                <Network className="h-4 w-4" />
                Live network demo
              </a>
            </div>
          </div>
        </section>

        {/* ═══════ TEST 1 — AIRPLANE MODE ═══════ */}
        <section id="test-1" className="border-b border-border py-16 md:py-20">
          <div className="container-page max-w-4xl">
            <TestHeader
              number="01"
              icon={<Plane className="h-5 w-5" />}
              title="The Airplane-Mode Test"
              subtitle="The strongest, simplest proof. Disconnect the internet — then process a file anyway."
              time="~30 seconds"
            />
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                {[
                  {
                    step: "1",
                    text: "Open any Docuory tool (e.g. Merge PDF) in your browser and let it fully load.",
                  },
                  {
                    step: "2",
                    text: "Turn on Airplane Mode on your device — or simply disconnect Wi-Fi / unplug ethernet.",
                  },
                  {
                    step: "3",
                    text: "Upload a file and run the tool. It still works — because nothing was ever sent to a server.",
                  },
                  {
                    step: "4",
                    text: "Reconnect the internet. Open DevTools → Network tab → confirm no upload ever happened.",
                  },
                ].map((s) => (
                  <div key={s.step} className="flex gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {s.step}
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {s.text}
                    </p>
                  </div>
                ))}
              </div>
              <Card className="border-emerald-200 bg-emerald-50">
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4" />
                    What this proves
                  </div>
                  <p className="text-xs leading-relaxed text-emerald-800">
                    If your file had been uploaded, processing would fail the
                    moment the internet is gone. It doesn&apos;t fail — because
                    the file was never going anywhere.
                  </p>
                  <div className="rounded-lg border border-emerald-200 bg-white/60 p-2.5 text-[11px] text-emerald-900">
                    <strong>Exception:</strong> Tools that call AI providers
                    (currently none) would need internet. If we ever add one,
                    it&apos;ll be labeled and excluded from this test.
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* ═══════ TEST 2 — NETWORK TAB ═══════ */}
        <section className="border-b border-border py-16 md:py-20 bg-muted/30">
          <div className="container-page max-w-4xl">
            <TestHeader
              number="02"
              icon={<Network className="h-5 w-5" />}
              title="The Network-Tab Test"
              subtitle="For the technical skeptics. Watch every network request in real time."
              time="~45 seconds"
            />
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                {[
                  {
                    step: "1",
                    text: "Open any Docuory tool. Press F12 (or right-click → Inspect) to open DevTools.",
                  },
                  {
                    step: "2",
                    text: "Switch to the Network tab. Check 'Preserve log'. Clear existing entries.",
                  },
                  {
                    step: "3",
                    text: "Upload and process a file. Watch the Network tab update live.",
                  },
                  {
                    step: "4",
                    text: "Look for any POST or PUT request that carries your file. There will be none.",
                  },
                ].map((s) => (
                  <div key={s.step} className="flex gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {s.step}
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {s.text}
                    </p>
                  </div>
                ))}
              </div>
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-blue-900">
                    <Eye className="h-4 w-4" />
                    What you will see
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { color: "text-emerald-700", text: "Page assets (JS, CSS, fonts) — ✓ normal" },
                      { color: "text-emerald-700", text: "Analytics events (page views only) — ✓ normal" },
                      { color: "text-emerald-700", text: "Ad requests (if AdSense is showing) — ✓ normal" },
                      { color: "text-destructive", text: "Your document contents — ✗ never" },
                      { color: "text-destructive", text: "File names or sizes — ✗ never" },
                    ].map((row, i) => (
                      <p key={i} className={`text-xs ${row.color}`}>
                        {row.text}
                      </p>
                    ))}
                  </div>
                  <div className="rounded-lg border border-blue-200 bg-white/60 p-2.5 text-[11px] text-blue-900">
                    <strong>Pro tip:</strong> Filter the Network tab by
                    &quot;Fetch/XHR&quot; to see only data requests. During file
                    processing, this view will be empty.
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* ═══════ TEST 3 — SAMPLE FILES ═══════ */}
        <section className="border-b border-border py-16 md:py-20">
          <div className="container-page max-w-4xl">
            <TestHeader
              number="03"
              icon={<FileDown className="h-5 w-5" />}
              title="The Sample-File Test"
              subtitle="Test any tool with a safe dummy document — no risk to your real files."
              time="~1 minute"
            />
            <p className="mt-6 text-sm text-muted-foreground">
              Download a sample below. Use it with any Docuory tool. Everything
              runs locally — but with a dummy document, you can verify safely
              without exposing anything sensitive.
            </p>
            <div className="mt-8">
              <SampleDownloader />
            </div>
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <p className="text-xs text-amber-900">
                  <strong>Why this matters:</strong> The strongest test of any
                  PDF tool is to give it a fake file first — including a fake
                  bank statement, fake contract, or fake ID. If the tool is
                  safe, it doesn&apos;t matter what you upload. If it&apos;s
                  not, you&apos;ll know before risking real data.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════ LIVE DEMO ═══════ */}
        <section
          id="demo"
          className="border-b border-border py-16 md:py-20 bg-muted/30"
        >
          <div className="container-page max-w-3xl">
            <div className="mb-8 text-center">
              <Badge
                variant="outline"
                className="mb-3 border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary"
              >
                Live Proof
              </Badge>
              <h2 className="text-3xl font-bold text-foreground md:text-4xl">
                Watch the network in real time
              </h2>
              <p className="mt-3 text-sm text-muted-foreground md:text-base">
                Drop a PDF below. We&apos;ll intercept every network request
                during processing and show you exactly what happened.
              </p>
            </div>
            <LiveDemo />
          </div>
        </section>

        {/* ═══════ TECHNICAL EXPLANATION ═══════ */}
        <section className="border-b border-border py-16 md:py-20">
          <div className="container-page max-w-4xl">
            <div className="mb-8 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                <Cpu className="h-3.5 w-3.5" />
                Under the hood
              </div>
              <h2 className="text-3xl font-bold text-foreground md:text-4xl">
                How local processing actually works
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
                &quot;Local processing&quot; isn&apos;t a marketing phrase. It
                means specific browser technologies doing specific work on your
                device. Here&apos;s exactly what we use.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-semibold text-foreground">
                      Technology
                    </th>
                    <th className="text-left p-4 font-semibold text-foreground">
                      Used For
                    </th>
                    <th className="text-left p-4 font-semibold text-foreground hidden sm:table-cell">
                      What It Does
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {TECH_TABLE.map((row) => (
                    <tr key={row.tech} className="border-t border-border">
                      <td className="p-4 font-medium text-foreground">
                        {row.tech}
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {row.usedFor}
                      </td>
                      <td className="p-4 text-muted-foreground hidden sm:table-cell">
                        {row.whatItDoes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Card className="border-destructive/30 bg-destructive/5">
                <CardContent className="p-5">
                  <div className="mb-2 flex items-center gap-2 font-bold text-destructive">
                    <XCircle className="h-4 w-4" />
                    What NEVER leaves your device
                  </div>
                  <ul className="space-y-1.5 text-xs text-foreground">
                    {[
                      "Document contents",
                      "File names",
                      "File sizes (per-file)",
                      "Passwords (encryption)",
                      "Redacted text",
                      "Extracted data (CSV, Excel, JSON)",
                      "Signatures and annotations",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="text-destructive">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-emerald-300 bg-emerald-50">
                <CardContent className="p-5">
                  <div className="mb-2 flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    What DOES leave your device
                  </div>
                  <ul className="space-y-1.5 text-xs text-foreground">
                    {[
                      "Analytics events (page views, tool used) — no content",
                      "Ad requests to Google AdSense — no content",
                      "Contact form submissions (only when you submit)",
                      "Newsletter email (only when you subscribe)",
                      "Error reports (crash stack only — no file data)",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="text-emerald-700">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* ═══════ EXCEPTIONS ═══════ */}
        <section className="border-b border-border py-16 md:py-20 bg-muted/30">
          <div className="container-page max-w-4xl">
            <div className="mb-8 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                <Eye className="h-3.5 w-3.5" />
                Full disclosure
              </div>
              <h2 className="text-3xl font-bold text-foreground md:text-4xl">
                Exceptions table
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
                Every tool, exactly what leaves your device. If a tool ever
                calls an external API, it appears here — with no exceptions.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-semibold text-foreground">
                      Tool
                    </th>
                    <th className="text-left p-4 font-semibold text-foreground">
                      What is sent
                    </th>
                    <th className="text-left p-4 font-semibold text-foreground hidden md:table-cell">
                      To whom
                    </th>
                    <th className="text-left p-4 font-semibold text-foreground">
                      Stored?
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {EXCEPTIONS.map((row) => (
                    <tr key={row.tool} className="border-t border-border">
                      <td className="p-4 font-medium text-foreground">
                        {row.tool}
                      </td>
                      <td className="p-4 text-muted-foreground">{row.sent}</td>
                      <td className="p-4 text-muted-foreground hidden md:table-cell">
                        {row.to}
                      </td>
                      <td className="p-4">
                        {row.stored === "No" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                            <XCircle className="h-3 w-3" /> No
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {row.stored}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-xs text-blue-900">
                <strong>Note:</strong> Today, <strong>no Docuory tool calls an
                external AI API.</strong> If we add AI-powered tools in the
                future, they will be opt-in, clearly labeled, and added to the
                table above <em>before</em> they ship.
              </p>
            </div>
          </div>
        </section>

        {/* ═══════ SECURITY SPECIFICS ═══════ */}
        <section className="border-b border-border py-16 md:py-20">
          <div className="container-page max-w-4xl">
            <div className="mb-8 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                <Lock className="h-3.5 w-3.5" />
                Security specifics
              </div>
              <h2 className="text-3xl font-bold text-foreground md:text-4xl">
                Exact algorithms, no hand-waving
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  label: "Encryption algorithm",
                  value: "AES-256 (PDF 2.0 spec, AES-256-CBC)",
                },
                {
                  label: "Encryption implementation",
                  value: "Web Crypto API + pdf-lib, entirely client-side",
                },
                {
                  label: "Password handling",
                  value:
                    "Never transmitted, never stored. Held in memory only during the encryption/decryption operation.",
                },
                {
                  label: "Redaction",
                  value:
                    "True removal — original text layer is stripped, page is re-rendered as a new image. Underlying text cannot be recovered.",
                },
                {
                  label: "Permission flags",
                  value:
                    "Standard PDF permission bits (print, copy, modify, annotate). Honored by compliant readers; bypassable by specialist tools — this is a documented limit of the PDF format itself.",
                },
                {
                  label: "File limits",
                  value:
                    "Browser memory is the only limit. Most devices handle 100–200 MB PDFs comfortably. We do not impose artificial caps.",
                },
              ].map((item) => (
                <Card key={item.label}>
                  <CardContent className="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-1 text-sm text-foreground">{item.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ HONEST AUDIT STATUS ═══════ */}
        <section className="border-b border-border py-16 md:py-20 bg-muted/30">
          <div className="container-page max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              Honest status
            </div>
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              No external audit — yet
            </h2>
            <p className="mt-4 text-sm text-muted-foreground md:text-base">
              We do not currently hold any third-party security audit,
              certification, or penetration test. We believe it&apos;s better
              to say that clearly than to display a badge we haven&apos;t earned.
              Here&apos;s what we are doing:
            </p>
            <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border bg-card p-6 text-left">
              <div className="space-y-3">
                {[
                  {
                    when: "Now",
                    what: "Three reproducible privacy tests you can run yourself in under 60 seconds (this page).",
                    done: true,
                  },
                  {
                    when: "Q1 2027",
                    what: "Third-party penetration test on the client-side engine and website. Summary published on /security.",
                    done: false,
                  },
                  {
                    when: "Q2 2027",
                    what: "Open-source release of select processing modules so security researchers can review the code.",
                    done: false,
                  },
                ].map((item) => (
                  <div key={item.when} className="flex items-start gap-3">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        item.done
                          ? "bg-emerald-500 text-white"
                          : "border-2 border-muted-foreground/30 text-muted-foreground"
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <span className="text-[10px] font-bold">·</span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-primary">
                        {item.when}
                      </p>
                      <p className="mt-0.5 text-sm text-foreground">
                        {item.what}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">
              Full detail on our{" "}
              <Link
                href="/security"
                className="font-semibold text-primary hover:underline"
              >
                Security & Trust Center
              </Link>
              .
            </p>
          </div>
        </section>

        {/* ═══════ FAQ ═══════ */}
        <section className="border-b border-border py-16 md:py-20">
          <div className="container-page max-w-3xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-foreground md:text-4xl">
                Frequently asked questions
              </h2>
              <p className="mt-3 text-muted-foreground">
                The honest answers — including the awkward ones.
              </p>
            </div>
            <Accordion className="mt-10 w-full space-y-3">
              {FAQS.map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`verify-faq-${i}`}
                  className="rounded-xl border border-border bg-card px-5 shadow-sm md:px-6"
                >
                  <AccordionTrigger className="py-4 text-left text-base font-semibold text-foreground hover:text-primary hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* ═══════ CTA ═══════ */}
        <section className="py-16 md:py-24">
          <div className="container-page max-w-2xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-brand-teal shadow-lg">
              <ShieldCheck className="h-7 w-7 text-white" />
            </div>
            <h2 className="mt-6 text-3xl font-extrabold tracking-tight md:text-4xl">
              Try a tool now
            </h2>
            <p className="mt-3 text-muted-foreground">
              You&apos;ve seen the proof. Open any tool and process your first
              file — knowing it never leaves your device.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/tools"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 sm:text-base"
              >
                Browse All Tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/privacy"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground transition hover:bg-accent sm:text-base"
              >
                Privacy Policy
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

/* ═══════ Helper component ═══════ */
function TestHeader({
  number,
  icon,
  title,
  subtitle,
  time,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  time: string;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-black text-primary">
          {number}
        </div>
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-foreground md:text-3xl">
            <span className="text-primary">{icon}</span>
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground md:text-base">
            {subtitle}
          </p>
        </div>
      </div>
      <Badge
        variant="outline"
        className="h-7 shrink-0 gap-1 self-start border-border bg-card px-3 text-[11px] font-semibold text-muted-foreground"
      >
        ⏱ {time}
      </Badge>
    </div>
  );
}