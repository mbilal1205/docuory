import type { Metadata } from "next";
import Link from "next/link";
import {
  HelpCircle,
  Shield,
  FileText,
  Wrench,
  Gift,
  ArrowRight,
  ExternalLink,
  Zap,
  Search,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description:
    "Formats, file limits, troubleshooting, and the account-free model explained. Find the answer you need, or reach our support team.",
  alternates: { canonical: `${SITE}/help` },
};

const CATEGORIES = [
  {
    icon: Zap,
    title: "Getting started",
    desc: "How the tools work, what to expect on your first conversion.",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: Shield,
    title: "Privacy & security",
    desc: "How local processing works, what leaves your device, encryption details.",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: FileText,
    title: "Formats & limits",
    desc: "What files we accept, size limits, page limits, batch limits.",
    color: "bg-purple-100 text-purple-700",
  },
  {
    icon: Wrench,
    title: "Troubleshooting",
    desc: "Fixes for common issues: file too large, password-protected, blank output.",
    color: "bg-amber-100 text-amber-700",
  },
  {
    icon: Gift,
    title: "The account-free model",
    desc: "Why no signup, how we make money, what happens if you want to donate.",
    color: "bg-rose-100 text-rose-700",
  },
];

interface FAQ {
  category: string;
  q: string;
  a: string;
}

const FAQS: FAQ[] = [
  // ═══ Getting started ═══
  {
    category: "Getting started",
    q: "Do I need to sign up or create an account?",
    a: "No. Docuory is entirely account-free. No signup, no email, no password. Just open a tool and use it. There is no login wall anywhere on the site.",
  },
  {
    category: "Getting started",
    q: "How do I know which tool to use?",
    a: "Visit /tools for the full directory, or /studios for the four professional workspaces (Convert, Extract, Security, Editor). Each tool page has step-by-step instructions and related tools at the bottom.",
  },
  {
    category: "Getting started",
    q: "Do the tools work on mobile?",
    a: "Yes — every tool is fully responsive on Android Chrome and iOS Safari. Upload, process, and download from your phone. Files over 200 MB may struggle on low-memory devices, but most documents work fine.",
  },
  {
    category: "Getting started",
    q: "What happens to my file after processing?",
    a: "Nothing. When you close the tab, the file is gone from browser memory. There is no session to clean up, no cloud storage, no recovery after close. If you need to keep the file, download it before closing the tab.",
  },
  {
    category: "Getting started",
    q: "Is there a limit to how many files I can process?",
    a: "No daily limit, no monthly limit, no account throttling. The only limit is your device's memory. Most phones handle 50–100 MB PDFs, most laptops handle 200+ MB comfortably.",
  },

  // ═══ Privacy & security ═══
  {
    category: "Privacy & security",
    q: "How can I be sure my file isn't uploaded?",
    a: "Run the three tests on /verify — airplane mode, network tab, or a sample file. All three prove the same thing: processing happens in your browser, not on our servers. You don't have to trust us — you can verify it.",
  },
  {
    category: "Privacy & security",
    q: "What encryption does Security Studio use?",
    a: "AES-256 (PDF 2.0 spec) for password protection. The implementation uses Web Crypto API and pdf-lib, entirely client-side. Passwords are never transmitted or stored — they're held in memory only during the operation and discarded.",
  },
  {
    category: "Privacy & security",
    q: "Is redaction truly permanent?",
    a: "Yes. We re-render the page as a new image with the redacted area filled — the original text layer is stripped and cannot be recovered. This is not an overlay. Verify it yourself: redact a sample, then try to copy the underlying text. There will be nothing to copy.",
  },
  {
    category: "Privacy & security",
    q: "Do you send any data to AI providers?",
    a: "No — not currently. Today, no Docuory tool calls an external AI API. If we add AI features in the future, they will be opt-in, clearly labeled, and disclosed in the exceptions table on /verify before they ship.",
  },
  {
    category: "Privacy & security",
    q: "What about Google AdSense and analytics?",
    a: "Standard ad requests and analytics events (page views, tool used) leave your device. Neither ever includes document contents, file names, or extracted data. Full details are in our Privacy Policy (Section 5 & 6) and disclosed in the exceptions table on /verify.",
  },

  // ═══ Formats & limits ═══
  {
    category: "Formats & limits",
    q: "Which file formats are supported?",
    a: "Input: PDF, JPG, PNG, WebP, HEIC, SVG, TXT, MD, HTML, DOCX, CSV, JSON, XML, RTF, XLSX. Output: PDF, JPG, PNG, WebP, SVG, TXT, DOCX, HTML, CSV, JSON, YAML, ZIP. Not all formats work with all tools — each tool page lists its accepted inputs.",
  },
  {
    category: "Formats & limits",
    q: "What's the maximum file size?",
    a: "Browser memory is the limit. As a rule of thumb: phones handle up to ~100 MB, laptops up to ~200–300 MB. There is no artificial cap from Docuory. For very large files, use a desktop browser rather than mobile.",
  },
  {
    category: "Formats & limits",
    q: "Is there a page limit?",
    a: "No. Tools like Merge, Split, and Extract Pages have no hard page limit. Performance depends on your device — a 500-page PDF may take 20–30 seconds on a modern laptop, longer on mobile. Most users process documents under 100 pages easily.",
  },
  {
    category: "Formats & limits",
    q: "Which banks does Extract Studio support?",
    a: "15+ banks auto-detected: HBL, Meezan, UBL, MCB, Allied, Bank Alfalah (Pakistan); Chase, Wells Fargo, BofA (US); Barclays, HSBC (UK); ICICI, HDFC (India); Emirates NBD (UAE); Standard Chartered (global). Unknown banks work via auto-detection with manual column mapping. See /extract-studio/banks for details.",
  },

  // ═══ Troubleshooting ═══
  {
    category: "Troubleshooting",
    q: "My file won't process — what should I check?",
    a: "Four common causes: (1) File is password-protected — unlock it first in Security Studio. (2) File is corrupted — try opening it in your PDF reader. (3) File is too large for your device's memory — try a smaller file or desktop browser. (4) Unsupported format — check the tool page for accepted inputs.",
  },
  {
    category: "Troubleshooting",
    q: "The output PDF looks blank or corrupted.",
    a: "This usually happens with scanned PDFs that have no text layer. Try the OCR tool (PDF to Searchable) first, then run your conversion. If the original opens fine but the output doesn't, contact us with the file format and tool name (never the actual file — we can't see it).",
  },
  {
    category: "Troubleshooting",
    q: "The browser freezes or crashes during processing.",
    a: "This is a memory issue. Try: (1) Close other tabs to free memory. (2) Use a desktop browser instead of mobile. (3) Split large PDFs into smaller parts (use PDF to ZIP by pages). (4) Reduce image resolution settings in the tool. If it persists, tell us which tool and file size.",
  },
  {
    category: "Troubleshooting",
    q: "I forgot my password on a protected PDF.",
    a: "We can't help with this — and that's by design. AES-256 has no backdoor. If you know the password, use Unlock PDF in Security Studio. If you don't, no tool on earth can recover it without brute-forcing, which would take centuries.",
  },
  {
    category: "Troubleshooting",
    q: "A tool shows \"Coming soon\" instead of allowing upload.",
    a: "This is intentional. SOON tools do not exist yet, and we will never ask for a file we can't process. When a tool is ready, it will automatically show the upload zone. Until then, choose a different tool from the sidebar — there are 40+ working tools in Convert Studio alone.",
  },

  // ═══ Account-free model ═══
  {
    category: "The account-free model",
    q: "Why is Docuory free?",
    a: "Two reasons: (1) We believe core document tools should be accessible to everyone, regardless of budget. (2) Small, respectful ads through Google AdSense cover our server costs. Optional donations support further development. Neither is required — the tools stay free either way.",
  },
  {
    category: "The account-free model",
    q: "Will there ever be a paid tier?",
    a: "The core tools you see today will stay free forever. If we add advanced features in the future (batch API, enterprise SLA, bulk processing), those might have a paid tier. But the free experience will not shrink or move behind a paywall.",
  },
  {
    category: "The account-free model",
    q: "How do I contact support?",
    a: "Email us at support@codearntech.com — we respond within 1 business day. For privacy questions: privacy@codearntech.com. For security disclosures: security@codearntech.com (acknowledged within 48 hours). The contact form on /contact also works.",
  },
  {
    category: "The account-free model",
    q: "Can I donate to keep Docuory free?",
    a: "Yes — and it's completely optional. The support page at /pricing has a donation link. Every contribution goes directly to server costs and development. If you'd rather support us by sharing Docuory with one person who deals with PDFs, that helps just as much.",
  },
];

export default function HelpPage() {
  // Group FAQs by category
  const grouped = FAQS.reduce<Record<string, FAQ[]>>((acc, faq) => {
    if (!acc[faq.category]) acc[faq.category] = [];
    acc[faq.category].push(faq);
    return acc;
  }, {});

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        {/* Hero */}
        <section className="border-b border-border bg-gradient-to-b from-primary/5 to-transparent py-14">
          <div className="container-page max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <HelpCircle className="h-3.5 w-3.5" />
              Help Center
            </div>
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              How can we help?
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Formats, limits, troubleshooting, and the account-free model —
              answered clearly. If you can&apos;t find it here, our support team
              responds within one business day.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/verify"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                <Shield className="h-4 w-4" />
                Verify Privacy
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:bg-accent"
              >
                Contact Support
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Category grid */}
        <section className="container-page max-w-5xl py-14">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const id = cat.title.toLowerCase().replace(/\s+/g, "-");
              return (
                <a
                  key={cat.title}
                  href={`#${id}`}
                  className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${cat.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-bold text-foreground group-hover:text-primary">
                    {cat.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {cat.desc}
                  </p>
                </a>
              );
            })}
          </div>
        </section>

        {/* FAQ sections */}
        <section className="container-page max-w-3xl pb-16">
          {Object.entries(grouped).map(([category, faqs]) => {
            const id = category.toLowerCase().replace(/\s+/g, "-");
            return (
              <div key={category} id={id} className="mb-12 scroll-mt-24">
                <h2 className="mb-4 text-2xl font-bold text-foreground">
                  {category}
                </h2>
                <Accordion className="w-full space-y-3">
                  {faqs.map((faq, i) => (
                    <AccordionItem
                      key={i}
                      value={`${id}-${i}`}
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
            );
          })}
        </section>

        {/* Still stuck CTA */}
        <section className="container-page max-w-3xl">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 md:p-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <h3 className="font-bold text-amber-900">
                  Still stuck? We&apos;re real people.
                </h3>
                <p className="mt-2 text-sm text-amber-800">
                  Email <strong>support@codearntech.com</strong> with: (1) the
                  tool you used, (2) your browser and OS, (3) the error message
                  if any. Do <strong>not</strong> attach the actual file — we
                  can&apos;t see it, and you shouldn&apos;t send it. We&apos;ll
                  reproduce the issue with a sample.
                </p>
                <Link
                  href="/contact"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-900 hover:underline"
                >
                  Contact Support
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}