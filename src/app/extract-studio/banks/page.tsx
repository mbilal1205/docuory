import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FileSpreadsheet,
  Globe,
  Lock,
  FileText,
  Download,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BankSampleDownloader } from "@/components/extract-studio/bank-sample-downloader";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Supported Banks",
  description:
    "The 15+ banks auto-detected by Docuory Extract Studio. Sample statements, expected output, accuracy notes, and guidance for password-protected statements.",
  alternates: { canonical: `${SITE}/extract-studio/banks` },
};

const BANKS = [
  {
    region: "Pakistan",
    flag: "🇵🇰",
    banks: ["HBL", "Meezan Bank", "UBL", "MCB", "Allied Bank", "Bank Alfalah"],
  },
  {
    region: "United States",
    flag: "🇺🇸",
    banks: ["Chase", "Wells Fargo", "Bank of America"],
  },
  {
    region: "United Kingdom",
    flag: "🇬🇧",
    banks: ["Barclays", "HSBC UK"],
  },
  {
    region: "India",
    flag: "🇮🇳",
    banks: ["ICICI Bank", "HDFC Bank"],
  },
  {
    region: "UAE",
    flag: "🇦🇪",
    banks: ["Emirates NBD"],
  },
  {
    region: "Global",
    flag: "🌍",
    banks: ["Standard Chartered"],
  },
];

const ACCURACY = [
  {
    label: "Supported banks (digital statements)",
    value: "95–99%",
    note: "Rows extract correctly on the first pass.",
    tone: "good" as const,
  },
  {
    label: "Unknown banks (auto-detection)",
    value: "70–95%",
    note: "Depends on layout complexity. Manual column mapping available.",
    tone: "ok" as const,
  },
  {
    label: "Scanned statements (image PDFs)",
    value: "Requires OCR",
    note: "Run PDF → Searchable first, then feed the OCR'd PDF into Extract Studio.",
    tone: "warn" as const,
  },
  {
    label: "Handwritten amendments",
    value: "Not supported",
    note: "Extract Studio reads printed text only. Handwritten changes need manual review.",
    tone: "warn" as const,
  },
];

export default function BanksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        {/* Hero */}
        <section className="border-b border-border bg-gradient-to-b from-emerald-50/50 to-transparent py-14">
          <div className="container-page max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Building2 className="h-3.5 w-3.5" />
              Extract Studio · Supported Banks
            </div>
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              15+ banks auto-detected.
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Extract Studio auto-detects the bank, columns, and every
              transaction. Balance is validated (opening + credits − debits =
              closing). Unknown banks still work via auto-detection with
              optional manual mapping.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/extract-studio"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Open Extract Studio
              </Link>
              <Link
                href="/verify"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:bg-accent"
              >
                Verify local processing
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Bank list grouped by region */}
        <section className="container-page max-w-4xl py-14">
          <div className="grid gap-4 sm:grid-cols-2">
            {BANKS.map((group) => (
              <Card key={group.region}>
                <CardContent className="p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-xl">{group.flag}</span>
                    <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                      {group.region}
                    </h3>
                    <Badge
                      variant="secondary"
                      className="ml-auto h-5 text-[10px]"
                    >
                      {group.banks.length}
                    </Badge>
                  </div>
                  <ul className="space-y-1.5">
                    {group.banks.map((bank) => (
                      <li
                        key={bank}
                        className="flex items-center gap-2 text-sm text-foreground"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        {bank}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-start gap-2">
              <Globe className="h-4 w-4 shrink-0 text-blue-700 mt-0.5" />
              <p className="text-xs text-blue-900">
                <strong>Don&apos;t see your bank?</strong> It probably still
                works. Extract Studio auto-detects columns and rows on any
                digital statement — the list above is just the banks we&apos;ve
                explicitly tuned for. Unknown banks use generic auto-detection
                with optional manual mapping.
              </p>
            </div>
          </div>
        </section>

        {/* Sample statement download */}
        <section className="border-y border-border bg-muted/30 py-14">
          <div className="container-page max-w-4xl">
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-foreground">
                Try before you upload
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Download a sample statement. Use it with Extract Studio to see
                the output before testing on your real document.
              </p>
            </div>
            <BankSampleDownloader />
          </div>
        </section>

        {/* Accuracy */}
        <section className="container-page max-w-4xl py-14">
          <div className="mb-6 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Accuracy expectations
            </div>
            <h2 className="text-2xl font-bold text-foreground">
              What to expect — honestly
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">
              No extraction tool is 100% accurate. Here&apos;s what you can
              realistically expect, and what to do when it falls short.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-semibold text-foreground">
                    Scenario
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground">
                    Accuracy
                  </th>
                  <th className="text-left p-4 font-semibold text-foreground hidden md:table-cell">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody>
                {ACCURACY.map((row) => (
                  <tr key={row.label} className="border-t border-border">
                    <td className="p-4 font-medium text-foreground">
                      {row.label}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                          row.tone === "good"
                            ? "bg-emerald-100 text-emerald-800"
                            : row.tone === "ok"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {row.value}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground hidden md:table-cell">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <p className="text-xs text-amber-900">
                <strong>Always review before relying on the output.</strong>{" "}
                Extract Studio shows a confidence score per row and flags
                balance mismatches, but no tool should be trusted blindly for
                financial data. For high-stakes use (tax filing, loan
                applications), spot-check the final Excel against the original
                PDF.
              </p>
            </div>
          </div>
        </section>

        {/* Password-protected */}
        <section className="border-y border-border bg-muted/30 py-14">
          <div className="container-page max-w-3xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Password-protected statements
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Many banks encrypt statements with a password (often your
                  account number, DOB, or a shared secret). Extract Studio
                  cannot open encrypted PDFs directly — for good reason: it
                  processes locally, and there&apos;s no server to try
                  passwords against.
                </p>
                <div className="mt-4 rounded-lg border border-border bg-card p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Recommended workflow
                  </p>
                  <ol className="mt-2 space-y-1.5 text-sm text-foreground">
                    <li>
                      <strong>1.</strong> Open{" "}
                      <Link
                        href="/security-studio"
                        className="text-primary hover:underline"
                      >
                        Security Studio
                      </Link>
                      .
                    </li>
                    <li>
                      <strong>2.</strong> Use <strong>Unlock PDF</strong> with
                      your known password.
                    </li>
                    <li>
                      <strong>3.</strong> Download the unlocked PDF.
                    </li>
                    <li>
                      <strong>4.</strong> Feed it into Extract Studio.
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Limits */}
        <section className="container-page max-w-3xl py-14">
          <h2 className="mb-6 text-2xl font-bold text-foreground">
            Limits you should know
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                label: "Max pages per statement",
                value: "Memory-bound (typically 200+ pages fine)",
              },
              {
                label: "Max file size",
                value: "~100 MB on mobile, ~300 MB on desktop",
              },
              {
                label: "Batch processing",
                value: "Unlimited statements per run — merged into one Excel",
              },
              {
                label: "Output formats",
                value: "Excel (.xlsx), CSV, JSON",
              },
              {
                label: "Currency detection",
                value: "PKR, USD, GBP, EUR, INR, AED + auto",
              },
              {
                label: "Date formats",
                value: "DD/MM/YYYY, MM/DD/YYYY, DD-MMM-YYYY, ISO 8601",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border bg-card p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {item.label}
                </p>
                <p className="mt-1 text-sm text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="container-page max-w-2xl">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
            <h2 className="text-xl font-bold text-foreground">
              Ready to extract?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Open Extract Studio, drop your statement, and get a clean Excel in
              under 30 seconds. Runs entirely in your browser.
            </p>
            <Link
              href="/extract-studio"
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Open Extract Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}