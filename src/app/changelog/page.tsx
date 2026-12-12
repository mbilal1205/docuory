import type { Metadata } from "next";
import Link from "next/link";
import {
  Sparkles,
  Bug,
  Zap,
  ShieldCheck,
  Trash2,
  ArrowRight,
  Rss,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CHANGELOG, type ChangeType } from "@/lib/changelog";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Every Docuory update, fix, and improvement — dated and documented. What changed, when, and why.",
  alternates: { canonical: `${SITE}/changelog` },
};

const TYPE_STYLES: Record<
  ChangeType,
  { icon: React.ComponentType<{ className?: string }>; label: string; className: string }
> = {
  new: {
    icon: Sparkles,
    label: "New",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  improved: {
    icon: Zap,
    label: "Improved",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  fix: {
    icon: Bug,
    label: "Fixed",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  security: {
    icon: ShieldCheck,
    label: "Security",
    className: "bg-violet-100 text-violet-800 border-violet-200",
  },
  removed: {
    icon: Trash2,
    label: "Removed",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function ChangelogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        {/* Hero */}
        <section className="border-b border-border bg-gradient-to-b from-primary/5 to-transparent py-14">
          <div className="container-page max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <Rss className="h-3.5 w-3.5" />
              Changelog
            </div>
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Every update, documented.
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              An active changelog is a sign of a living product. We ship
              improvements regularly, and every change here is dated and
              attributed — no silent deployments.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
              {Object.entries(TYPE_STYLES).map(([key, val]) => {
                const Icon = val.icon;
                return (
                  <span key={key} className="inline-flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" />
                    {val.label}
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="container-page max-w-3xl py-14">
          <div className="space-y-12">
            {CHANGELOG.map((release, i) => (
              <article key={release.version} className="relative">
                {/* Timeline dot + line */}
                <div className="flex gap-5">
                  <div className="flex flex-col items-center">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background text-xs font-bold text-primary">
                      {release.version.split(".")[1]}
                    </div>
                    {i < CHANGELOG.length - 1 && (
                      <div className="mt-2 w-px flex-1 bg-border" />
                    )}
                  </div>

                  <div className="flex-1 pb-2">
                    {/* Header */}
                    <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h2 className="text-xl font-bold text-foreground">
                        v{release.version}
                      </h2>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(release.date)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {release.title}
                    </h3>
                    {release.summary && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {release.summary}
                      </p>
                    )}

                    {/* Entries */}
                    <ul className="mt-4 space-y-2">
                      {release.entries.map((entry, j) => {
                        const style = TYPE_STYLES[entry.type];
                        const Icon = style.icon;
                        return (
                          <li
                            key={j}
                            className="flex items-start gap-2 text-sm"
                          >
                            <span
                              className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.className}`}
                            >
                              <Icon className="h-3 w-3" />
                              {style.label}
                            </span>
                            <span className="text-foreground/90">
                              {entry.text}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-16 rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
            <h2 className="text-lg font-bold text-foreground">
              Have a feature request?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We build based on real feedback. Tell us what you&apos;d use.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}