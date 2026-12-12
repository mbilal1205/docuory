import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  ServerOff,
  FileSearch,
  Mail,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Security & Trust Center",
  description:
    "How Docuory protects your documents: client-side processing, AES-256 encryption, transparent data processors, and responsible disclosure.",
  alternates: { canonical: `${SITE}/security` },
};

const PROCESSORS = [
  {
    name: "Vercel",
    purpose: "Website hosting and CDN",
    data: "Server logs (IP, timestamp, user agent) — no file contents",
    location: "United States",
  },
  {
    name: "Hostinger",
    purpose: "Domain management",
    data: "DNS records only",
    location: "Lithuania / Global",
  },
  {
    name: "Google Tag Manager",
    purpose: "Analytics container",
    data: "Page views, events — no file names, no document content",
    location: "United States",
  },
  {
    name: "Google AdSense",
    purpose: "Advertising (keeps Docuory free)",
    data: "Ad requests, cookie-based ad personalization",
    location: "United States",
  },
  {
    name: "OpenAI",
    purpose: "AI features (only when user opts in via AI tools)",
    data: "Only the specific text you submit to AI tools — never automatic",
    location: "United States",
  },
];

export default function SecurityPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        {/* Hero */}
        <section className="border-b border-border bg-gradient-to-b from-primary/5 to-transparent py-16">
          <div className="container-page max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary mb-5">
              <ShieldCheck className="h-3.5 w-3.5" />
              Security & Trust Center
            </div>
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Your documents.
              <br />
              <span className="text-primary">Your device. Your control.</span>
            </h1>
            <p className="mt-5 text-base text-muted-foreground max-w-2xl mx-auto sm:text-lg">
              Docuory processes documents locally in your browser. This page
              explains exactly how, what leaves your device, and what
              doesn&apos;t.
            </p>
          </div>
        </section>

        <div className="container-page max-w-4xl py-16 space-y-16">
          {/* Pillar 1 — Client-side processing */}
          <section>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                <ServerOff className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Client-Side Processing
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Every tool on Docuory processes your file inside your browser
                  tab using WebAssembly and browser APIs. Your PDFs, images,
                  and data are never transmitted to any server during
                  processing. When you close the tab, the file is gone from
                  memory.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "No file uploads",
                    "No server-side processing",
                    "No file storage",
                    "No account required",
                  ].map((point) => (
                    <span
                      key={point}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {point}
                    </span>
                  ))}
                </div>
                <Link
                  href="/verify"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Verify this yourself
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>

          {/* Pillar 2 — Encryption */}
          <section>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700 shrink-0">
                <Lock className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Encryption Specifics
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Our Security Studio uses industry-standard encryption and
                  PDF permission controls, applied entirely in your browser.
                </p>
                <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { k: "Encryption standard", v: "AES-256 (PDF 2.0 spec)" },
                    { k: "Implementation", v: "Web Crypto API + pdf-lib (client-side)" },
                    { k: "Password handling", v: "Never transmitted, never stored" },
                    { k: "Redaction", v: "True removal — underlying text destroyed" },
                  ].map((item) => (
                    <div
                      key={item.k}
                      className="rounded-xl border border-border bg-card p-4"
                    >
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {item.k}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {item.v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* Pillar 3 — Data processors */}
          <section>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700 shrink-0">
                <FileSearch className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-foreground">
                  Data Processors
                </h2>
                <p className="mt-2 text-muted-foreground">
                  These are the only third parties that ever receive any data
                  when you use Docuory. None of them ever receive your document
                  contents.
                </p>
                <div className="mt-4 overflow-hidden rounded-xl border border-border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-semibold text-foreground">
                          Processor
                        </th>
                        <th className="text-left p-3 font-semibold text-foreground hidden sm:table-cell">
                          Purpose
                        </th>
                        <th className="text-left p-3 font-semibold text-foreground">
                          Data received
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {PROCESSORS.map((p) => (
                        <tr key={p.name} className="border-t border-border">
                          <td className="p-3 font-medium text-foreground">
                            {p.name}
                          </td>
                          <td className="p-3 text-muted-foreground hidden sm:table-cell">
                            {p.purpose}
                          </td>
                          <td className="p-3 text-muted-foreground text-xs">
                            {p.data}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Full details in our{" "}
                  <Link href="/privacy" className="text-primary hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* Pillar 4 — Audit status (honest) */}
          <section>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700 shrink-0">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Audit & Certification Status
                </h2>
                <p className="mt-2 text-muted-foreground">
                  <strong className="text-foreground">
                    We do not currently hold any third-party security audit or
                    certification.
                  </strong>{" "}
                  We believe in stating this honestly rather than making claims
                  we cannot back up. An external security review is planned for
                  Q1 2027, and this page will be updated when complete.
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  Until then, we rely on the strongest possible proof: letting
                  you verify client-side processing yourself.
                </p>
                <Link
                  href="/verify"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Open the Verify page
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>

          {/* Pillar 5 — Responsible disclosure */}
          <section>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-700 shrink-0">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Responsible Disclosure
                </h2>
                <p className="mt-2 text-muted-foreground">
                  If you believe you have found a security issue in Docuory,
                  please report it responsibly. We will acknowledge receipt
                  within 48 hours and provide an estimated fix timeline.
                </p>
                <div className="mt-4 rounded-xl border border-border bg-card p-4">
                  <p className="text-sm">
                    <strong className="text-foreground">Security contact:</strong>{" "}
                    <a
                      href="mailto:security@codearntech.com"
                      className="text-primary hover:underline"
                    >
                      security@codearntech.com
                    </a>
                  </p>
                  <p className="mt-2 text-sm">
                    <strong className="text-foreground">Privacy / DPO:</strong>{" "}
                    <a
                      href="mailto:dpo@codearntech.com"
                      className="text-primary hover:underline"
                    >
                      dpo@codearntech.com
                    </a>
                  </p>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Please do not publicly disclose issues before we have had a
                  reasonable opportunity to address them.
                </p>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
            <h2 className="text-xl font-bold text-foreground">
              Don&apos;t take our word for it
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
              The strongest proof of local processing is to test it yourself.
              Open any tool, disconnect your Wi-Fi, and process a file — it
              still works.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/verify"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/90 transition-colors"
              >
                Open Verify Page
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/privacy"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground hover:bg-accent transition-colors"
              >
                Privacy Policy
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}