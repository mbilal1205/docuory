import Link from "next/link";
import {
  Check,
  Star,
  Heart,
  Sparkles,
  Shield,
  Gift,
  ArrowRight,
  Infinity as InfinityIcon,
  Zap,
  Lock,
  ExternalLink,
  BadgeCheck,
  Eye,
  Server,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ShareButton } from "@/components/pricing/share-button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/* ═══════════════════ CONFIG — REPLACE THESE ═══════════════════ */
const GOOGLE_REVIEW_URL = "https://g.page/r/REPLACE_WITH_YOUR_PLACE_ID/review";
const DONATION_URL = "https://buymeacoffee.com/mbilal1205"; // Stripe, PayPal, Ko-fi — jo bhi ho
/* ════════════════════════════════════════════════════════════════ */

export const metadata = {
  title: "Pricing — Free Forever, No Catch | Docuory",
  description:
    "Docuory is 100% free — forever. All 66+ tools, unlimited use, no signup, no watermarks. Our honest story: supported by ads and optional donations.",
  alternates: { canonical: "https://docuory.com/pricing" },
  openGraph: {
    title: "Pricing — Free Forever, No Catch | Docuory",
    description:
      "All 66+ tools free forever. No signup, no uploads, no watermarks. Here's our honest model.",
    url: "https://docuory.com/pricing",
    siteName: "Docuory",
    type: "website",
  },
};

const FREE_FEATURES = [
  "All 66+ PDF, image & data tools — no daily limits",
  "Unlimited conversions, forever",
  "Files stay 100% in your browser — never uploaded to any server",
  "No signup, no email, no tracking cookies",
  "No watermarks on output files",
  "No 'premium' tier hiding basic features",
  "Works on mobile, tablet & desktop",
  "New tools added every month",
];

const HONEST_POINTS = [
  {
    icon: Eye,
    iconBg: "bg-blue-100",
    iconColor: "text-brand-blue",
    title: "We're new — and honest about it",
    desc: "Docuory launched recently. We don't have thousands of reviews yet, and we won't fake them. If you like what we built, one review goes a long way.",
  },
  {
    icon: Server,
    iconBg: "bg-teal-100",
    iconColor: "text-brand-teal",
    title: "Server costs are real",
    desc: "Even browser-based tools need servers for the site itself. Small, respectful ads through Google AdSense cover most of it. No popups, no redirects, no tracking of your files.",
  },
  {
    icon: BadgeCheck,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    title: "No hidden pricing model",
    desc: "What you see is what you get. No 'free trial' that expires. No 'basic' plan that's actually useless. No paid tier hiding features behind a paywall.",
  },
];

const FAQS = [
  {
    q: "Is Docuory really 100% free?",
    a: "Yes — every tool, every conversion, every feature. No premium tier, no 'free trial' expiry, no hidden upgrade prompts. The only thing on this page is transparency about how we keep it running.",
  },
  {
    q: "Do I need to sign up or give my email?",
    a: "No. No account, no email, no tracking cookies. Just open a tool and start converting. Your files never leave your browser.",
  },
  {
    q: "How do you actually pay for servers?",
    a: "Two ways: (1) Small, respectful ads through Google AdSense. (2) Optional donations from users who want to support us. Neither is required — the tools stay free for everyone regardless.",
  },
  {
    q: "Do my files stay private?",
    a: "Yes. All processing happens locally in your browser using WebAssembly and modern JavaScript APIs. Your files never touch our servers. We physically cannot see them.",
  },
  {
    q: "Are you tracking me or selling my data?",
    a: "No. We don't sell data, we don't build user profiles, and we don't require an account. The only tracking is standard Google AdSense (which you can block via browser extensions or your ad settings).",
  },
  {
    q: "Will there ever be a paid tier?",
    a: "The core tools you see today will stay free forever. If we ever add advanced features (batch processing, API access, enterprise integrations), those might have a paid tier — but the free experience you have today stays free.",
  },
  {
    q: "Why should I trust you over iLovePDF or Smallpdf?",
    a: "Because your files never leave your device. Those services upload your PDFs to their servers, process them, then delete them (they say). With Docuory, we can't see your files even if we wanted to — the processing happens on your computer.",
  },
  {
    q: "How can I say thanks?",
    a: "Three optional things: (1) Leave a Google review. (2) Share Docuory with one friend. (3) Send a small donation. Any one of these helps us stay free for the next person.",
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* ═══════════════ HERO ═══════════════ */}
        <section className="relative overflow-hidden border-b border-border py-20 md:py-28">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-soft-blue/60 via-background to-background" />
          <div
            className="absolute inset-0 -z-10 opacity-[0.35]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, var(--color-border) 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="absolute left-1/2 top-0 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-blue/10 blur-3xl" />

          <div className="container-page max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              <Gift className="h-4 w-4" />
              Our gift to you — free forever
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
              <span className="bg-gradient-to-r from-brand-blue via-brand-blue-bright to-brand-teal bg-clip-text text-transparent">
                $0. Forever.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg md:text-xl">
              No pricing table because there are no prices. Every tool, every
              conversion, every feature — free. Forever. Here&apos;s our honest
              story, no asterisks.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/tools"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 sm:text-base"
              >
                Start Using Free Tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#support"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground transition hover:bg-accent hover:text-accent-foreground sm:text-base"
              >
                How to Support Us
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" strokeWidth={3} />
                No signup
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" strokeWidth={3} />
                No credit card
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" strokeWidth={3} />
                No uploads
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" strokeWidth={3} />
                No watermarks
              </span>
            </div>
          </div>
        </section>

        {/* ═══════════════ MAIN FREE CARD ═══════════════ */}
        <section className="py-16 md:py-24">
          <div className="container-page max-w-2xl">
            <div className="relative rounded-3xl border-2 border-primary/20 bg-card p-7 shadow-xl md:p-10">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg">
                The Only Plan
              </div>

              <div className="text-center">
                <h2 className="text-2xl font-bold text-foreground md:text-3xl">
                  Everything. Forever.
                </h2>
                <div className="mt-5 flex items-baseline justify-center gap-1.5">
                  <span className="text-6xl font-black text-foreground md:text-7xl">
                    $0
                  </span>
                  <span className="text-lg font-medium text-muted-foreground">
                    / forever
                  </span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground md:text-base">
                  No hidden fees. No expiry. No asterisks.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {FREE_FEATURES.map((f) => (
                  <div key={f} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                      <Check
                        className="h-3 w-3 text-emerald-600"
                        strokeWidth={3}
                      />
                    </div>
                    <span className="text-sm leading-relaxed text-foreground md:text-base">
                      {f}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-10">
                <Link
                  href="/tools"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
                >
                  Start Using Docuory
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  No signup required. Takes 10 seconds to try.
                </p>
              </div>
            </div>

            {/* Trust row */}
            <div className="mt-10 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-border bg-card p-4">
                <InfinityIcon className="mx-auto h-5 w-5 text-brand-teal" />
                <p className="mt-2 text-xs font-semibold text-foreground">
                  Unlimited
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  No daily caps
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <Lock className="mx-auto h-5 w-5 text-brand-blue" />
                <p className="mt-2 text-xs font-semibold text-foreground">
                  Private
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Browser-only
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <Zap className="mx-auto h-5 w-5 text-amber-500" />
                <p className="mt-2 text-xs font-semibold text-foreground">
                  Fast
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  No waiting
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════ HONEST TRANSPARENCY ═══════════════ */}
        <section className="border-y border-border bg-brand-soft-blue/30 py-16 md:py-24">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                <Shield className="h-3.5 w-3.5" />
                Full transparency
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                The honest part
              </h2>
              <p className="mt-3 text-muted-foreground">
                No marketing spin. Here&apos;s exactly how we operate and what
                keeps us going.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
              {HONEST_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div
                    key={point.title}
                    className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${point.iconBg} ${point.iconColor}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-foreground">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {point.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* AdSense detail box */}
            <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Server className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-foreground">
                    About the ads — straight talk
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    We use Google AdSense. They&apos;re small, non-intrusive,
                    and we don&apos;t allow popups, redirects, or auto-play
                    videos. Ad partners never get access to your files —
                    because your files never leave your browser.
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Prefer no ads? An optional donation covers our costs without
                    them. But ads make sure{" "}
                    <span className="font-semibold text-foreground">
                      everyone — regardless of budget — gets the full experience.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════ HOW TO SUPPORT ═══════════════ */}
        <section id="support" className="py-16 md:py-24">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5" />
                Zero pressure
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                Three ways to help
              </h2>
              <p className="mt-3 text-muted-foreground">
                All completely optional. Any one of these keeps Docuory free for
                the next person.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
              {/* CARD 1 — SHARE (working button) */}
              <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-brand-blue">
                  <Star className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">
                  Share with a friend
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  Know someone who deals with PDFs daily? One share — free for
                  them, free forever.
                </p>
                <div className="mt-5">
                  <ShareButton className="w-full" label="Share Docuory" />
                </div>
              </div>

              {/* CARD 2 — REVIEW (Google) */}
              <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <BadgeCheck className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">
                  Leave a review
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  A single Google review goes further than you&apos;d imagine.
                  It helps others find Docuory.
                </p>
                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-accent hover:text-accent-foreground"
                >
                  Write a Review
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              {/* CARD 3 — DONATE */}
              <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <Heart className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">
                  Optional donation
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  Server costs are real. If you love what we built, a small gift
                  keeps the lights on.
                </p>
                <a
                  href={DONATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-accent hover:text-accent-foreground"
                >
                  Support Us
                  <Heart className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════ FAQ ═══════════════ */}
        <section className="border-t border-border bg-brand-soft-blue/20 py-16 md:py-24">
          <div className="container-page max-w-3xl">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                Frequently asked questions
              </h2>
              <p className="mt-3 text-muted-foreground">
                Everything you want to know — including the awkward questions.
              </p>
            </div>

            <Accordion className="mt-10 w-full space-y-3">
              {FAQS.map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="rounded-xl border border-border bg-card px-5 shadow-sm md:px-6"
                >
                  <AccordionTrigger className="py-4 text-left text-base font-semibold text-foreground hover:text-primary hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* ═══════════════ FINAL CTA ═══════════════ */}
        <section className="border-t border-border bg-gradient-to-b from-background to-brand-soft-blue/50 py-20 md:py-24">
          <div className="container-page max-w-2xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-teal shadow-lg">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <h2 className="mt-6 text-3xl font-extrabold tracking-tight md:text-4xl">
              Ready when you are.
            </h2>
            <p className="mt-3 text-muted-foreground">
              No signup. No credit card. No catches. Just free tools, forever.
            </p>
            <Link
              href="/tools"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 sm:text-base"
            >
              Explore Free Tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}