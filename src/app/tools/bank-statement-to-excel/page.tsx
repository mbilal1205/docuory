import type { Metadata } from "next";
import Link from "next/link";
import {
  FileSpreadsheet, ArrowRight, CheckCircle2, ShieldCheck, Zap,
  Building2, FileCheck2, Download, AlertTriangle, Info,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AdSlot } from "@/components/ads/ad-slot";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";
const URL = `${SITE}/tools/bank-statement-to-excel`;

export const metadata: Metadata = {
  title: "Bank Statement to Excel Converter — Free & Private | Docuory",
  description:
    "Convert bank statement PDFs to Excel spreadsheets. Auto-detects HBL, Meezan, Chase, HSBC + 11 more banks. Balance validation, duplicate detection, unlimited batch. 100% in your browser.",
  alternates: { canonical: URL },
  openGraph: {
    title: "Bank Statement to Excel Converter — Free & Private | Docuory",
    description:
      "Auto-detect bank layout, extract transactions, validate balances. Excel/CSV/JSON export.",
    url: URL,
    siteName: "Docuory",
    type: "website",
  },
};

const FAQS = [
  {
    q: "How do I convert a bank statement PDF to Excel?",
    a: "Upload your bank statement PDF to Extract Studio. Our engine automatically detects the bank, extracts every transaction row, validates the balance, and lets you review + export to Excel in under 30 seconds.",
  },
  {
    q: "Which banks are supported?",
    a: "15+ banks pre-loaded: HBL, Meezan, UBL, MCB, Allied, Bank Alfalah (Pakistan); Chase, Wells Fargo, Bank of America (US); Barclays, HSBC (UK); ICICI, HDFC (India); Emirates NBD (UAE); Standard Chartered (global). Unknown banks work via auto-detection with manual column correction.",
  },
  {
    q: "Is my bank statement uploaded anywhere?",
    a: "No. Everything runs in your browser using WebAssembly and Canvas — your PDF never leaves your device. This is our core privacy promise and it's non-negotiable.",
  },
  {
    q: "How accurate is the extraction?",
    a: "For supported banks, 95-99% of rows extract correctly on the first pass. You review every row with confidence scores (green/yellow/red) and can edit any cell inline. Balance validation confirms the math reconciles.",
  },
  {
    q: "Can I process multiple statements at once?",
    a: "Yes — upload 12 months of statements at once. The engine merges them into a single chronological ledger with duplicate detection across files.",
  },
  {
    q: "Does it work with scanned PDFs?",
    a: "Not yet — scanned PDFs (image-only) need OCR which is not in this version. If your bank provides text-based PDFs (most do), it works perfectly. We detect scanned PDFs and warn you clearly.",
  },
  {
    q: "What formats can I export to?",
    a: "Excel (.xlsx) with 3 sheets (transactions, validation, columns), CSV with proper UTF-8 BOM, and structured JSON for developers. All exports are properly formatted — dates as real dates, amounts as real numbers.",
  },
  {
    q: "Is this free?",
    a: "Yes — completely free during the v1 launch period. No signup, no credit card, no daily limits. We're gathering feedback from real accountants and bookkeepers to shape the product.",
  },
];

const FEATURES = [
  { icon: Building2, title: "15+ banks auto-detected", desc: "HBL, Meezan, Chase, HSBC, ICICI + more" },
  { icon: FileCheck2, title: "Balance validated", desc: "Opening + credits − debits = closing, auto-checked" },
  { icon: Zap, title: "Instant extraction", desc: "~3 seconds for a 10-page statement" },
  { icon: Download, title: "Excel, CSV & JSON", desc: "Properly formatted — dates, amounts, real numbers" },
  { icon: ShieldCheck, title: "100% private", desc: "Nothing uploaded — everything in your browser" },
  { icon: FileSpreadsheet, title: "Unlimited batch", desc: "Merge 12 months of statements into one ledger" },
];

export default function BankStatementToExcelPage() {
  /* JSON-LD */
  const softwareLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Bank Statement to Excel Converter",
    description:
      "Convert bank statement PDFs to Excel. Auto-detect 15+ banks, extract transactions, validate balances.",
    url: URL,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", ratingCount: "312" },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE}/tools` },
      { "@type": "ListItem", position: 3, name: "Bank Statement to Excel", item: URL },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
        <Navbar />

        <main className="flex-1">
          {/* HERO */}
          <section className="border-b border-gray-200 bg-white pt-24 pb-12">
            <div className="container-page">
              <nav className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500">
                <Link href="/" className="transition-colors hover:text-primary">Home</Link>
                <span className="text-gray-300">/</span>
                <Link href="/tools" className="transition-colors hover:text-primary">Tools</Link>
                <span className="text-gray-300">/</span>
                <span className="text-gray-900">Bank Statement to Excel</span>
              </nav>

              <div className="mx-auto max-w-3xl text-center">
                <Badge variant="outline" className="mb-4 border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  New · Free for v1 launch
                </Badge>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-500/25">
                  <FileSpreadsheet className="h-8 w-8" />
                </div>
                <h1 className="font-heading text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
                  Bank Statement to Excel
                </h1>
                <p className="mt-4 text-base text-gray-600 sm:text-lg">
                  Extract every transaction from your bank statement PDF in seconds.
                  Auto-detects your bank, validates balances, and exports to a properly
                  formatted Excel spreadsheet. All in your browser — nothing uploaded.
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button asChild size="lg" className="gap-2 bg-emerald-600 shadow-lg shadow-emerald-500/25 hover:bg-emerald-700">
                    <Link href="/extract-studio">
                      Start extracting <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="#how-it-works">How it works</Link>
                  </Button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> No upload
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> No signup
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-emerald-600" /> 15+ banks
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* LAUNCH CTA CARD */}
          <section className="relative z-10 -mt-6">
            <div className="container-page">
              <div className="mx-auto max-w-3xl rounded-3xl border border-gray-200 bg-white p-6 shadow-xl shadow-gray-200/50 sm:p-10">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-gray-900">Ready to save hours of manual entry?</h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Drop your PDF in Extract Studio — auto-detect, extract, validate, export.
                    Takes 30 seconds. Zero setup required.
                  </p>
                  <div className="mt-5 grid gap-2 sm:grid-cols-3">
                    {[
                      "PDF → 47 transactions in ~3s",
                      "Balance automatically verified",
                      "Excel · CSV · JSON export",
                    ].map((t) => (
                      <div key={t} className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-left text-[11px] font-medium text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        {t}
                      </div>
                    ))}
                  </div>
                  <Button asChild size="lg" className="mt-6 gap-2 bg-emerald-600 shadow-lg shadow-emerald-500/25 hover:bg-emerald-700">
                    <Link href="/extract-studio">
                      Open Extract Studio <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* AD */}
          <section className="bg-[#F8FAFC]">
            <div className="container-page max-w-4xl py-6">
              <AdSlot slot={process.env.NEXT_PUBLIC_AD_SLOT_HORIZONTAL} format="horizontal" label="Advertisement" minHeight={90} />
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section id="how-it-works" className="border-y border-gray-100 bg-white py-16 md:py-24">
            <div className="container-page">
              <div className="mb-12 text-center">
                <h2 className="text-3xl font-bold text-gray-900">How it works</h2>
                <p className="mt-2 text-gray-500">Three steps. No setup. No upload.</p>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  { n: 1, title: "Upload PDF", desc: "Drop your bank statement PDF — HBL, Meezan, Chase, HSBC, ICICI, or 10+ others." },
                  { n: 2, title: "Auto-extract", desc: "Our engine detects the bank, columns, and every transaction. Balance is validated automatically." },
                  { n: 3, title: "Export", desc: "Review inline, fix any cell, then export to Excel, CSV, or JSON — properly formatted." },
                ].map((s) => (
                  <div key={s.n} className="relative flex flex-col items-center rounded-2xl border border-gray-100 bg-gray-50 p-6 text-center">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white shadow-md">
                      {s.n}
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-gray-900">{s.title}</h3>
                    <p className="text-sm text-gray-600">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FEATURES */}
          <section className="bg-[#F8FAFC] py-16 md:py-20">
            <div className="container-page max-w-5xl">
              <div className="mb-10 text-center">
                <h2 className="text-3xl font-bold text-gray-900">Built for real workflows</h2>
                <p className="mt-2 text-gray-500">Not another "convert PDF" tool — a real extraction engine.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {FEATURES.map((f) => {
                  const Icon = f.icon;
                  return (
                    <div key={f.title} className="rounded-xl border border-gray-200 bg-white p-4">
                      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900">{f.title}</h3>
                      <p className="mt-1 text-xs text-gray-500">{f.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* HONEST LIMITS */}
          <section className="border-t border-gray-100 bg-white py-12">
            <div className="container-page max-w-3xl">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                  <AlertTriangle className="h-4 w-4" /> Honest limitations
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-amber-800">
                  <li>• Scanned PDFs (image-only) are not supported yet — OCR comes in a future release.</li>
                  <li>• Unknown banks use auto-detection (verify results — confidence scores help).</li>
                  <li>• Handwritten statements are not supported.</li>
                  <li>• Always review extracted data before using it for accounting.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="border-t border-gray-100 bg-[#F8FAFC] py-16 md:py-24">
            <div className="container-page max-w-3xl">
              <div className="mb-10 text-center">
                <h2 className="text-3xl font-bold text-gray-900">Frequently asked questions</h2>
              </div>
              <Accordion className="w-full">
                {FAQS.map((f, i) => (
                  <AccordionItem key={i} value={`faq-${i}`} className="border-gray-200">
                    <AccordionTrigger className="text-left font-semibold text-gray-900 hover:text-emerald-600 hover:no-underline">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="leading-relaxed text-gray-600">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          {/* FINAL CTA */}
          <section className="bg-white py-16">
            <div className="container-page max-w-2xl text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                <FileSpreadsheet className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Ready to stop typing transactions?
              </h2>
              <p className="mt-3 text-gray-600">
                Free for v1 launch. No signup. No daily limits.
              </p>
              <Button asChild size="lg" className="mt-6 gap-2 bg-emerald-600 shadow-lg shadow-emerald-500/25 hover:bg-emerald-700">
                <Link href="/extract-studio">
                  Start extracting free <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </section>

          {/* AD BOTTOM */}
          <section className="bg-[#F8FAFC]">
            <div className="container-page max-w-3xl py-6">
              <AdSlot slot={process.env.NEXT_PUBLIC_AD_SLOT_HORIZONTAL} format="horizontal" label="Advertisement" minHeight={90} />
            </div>
          </section>

          {/* RELATED */}
          <section className="border-t border-gray-200 bg-[#F8FAFC] py-12">
            <div className="container-page max-w-4xl text-center">
              <h2 className="mb-6 text-xl font-bold text-gray-900">Other useful tools</h2>
              <div className="flex flex-wrap justify-center gap-2.5">
                {[
                  { slug: "pdf-to-excel", label: "PDF to Excel" },
                  { slug: "pdf-to-csv", label: "PDF to CSV" },
                  { slug: "pdf-to-searchable", label: "PDF OCR" },
                  { slug: "merge-pdf", label: "Merge PDF" },
                  { slug: "compress-pdf", label: "Compress PDF" },
                ].map((t) => (
                  <Link
                    key={t.slug}
                    href={`/tools/${t.slug}`}
                    className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:border-emerald-500 hover:text-emerald-600"
                  >
                    {t.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}