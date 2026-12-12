import Link from "next/link";
import {
  Home,
  Search,
  FileText,
  LayoutGrid,
  ArrowRight,
  Compass,
} from "lucide-react";
import { PrivacyTrustLine } from "@/components/common/privacy-trust-line";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16 sm:py-24">
        {/* Subtle ambient glow matching Docuory's clean workspace */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/8 blur-3xl"
          aria-hidden="true"
        />

        <div className="mx-auto w-full max-w-xl text-center">
          {/* Status Pill + 404 Mark */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-2xs">
            <Compass className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Error 404 · Route Not Found</span>
          </div>

          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/12 via-primary/5 to-transparent shadow-xs">
            <span className="font-heading text-3xl font-black tracking-tight text-primary sm:text-4xl">
              404
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            This page isn&apos;t here
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            The link you followed may be broken, outdated, or moved. Jump back
            into a workspace or browse all available PDF and document tools.
          </p>

          {/* Primary Recovery Links */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              href="/"
              className="group flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-semibold text-foreground shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent/60 hover:shadow-sm"
            >
              <Home
                className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary"
                aria-hidden="true"
              />
              <span>Home</span>
            </Link>

            <Link
              href="/tools"
              className="group flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-semibold text-foreground shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent/60 hover:shadow-sm"
            >
              <FileText
                className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary"
                aria-hidden="true"
              />
              <span>All Tools</span>
            </Link>

            <Link
              href="/studios"
              className="group flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-sm font-semibold text-foreground shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent/60 hover:shadow-sm"
            >
              <LayoutGrid
                className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary"
                aria-hidden="true"
              />
              <span>Studios</span>
            </Link>
          </div>

          {/* Directory & Quick Jump Card */}
          <div className="mt-8 rounded-2xl border border-border/80 bg-card/80 p-5 text-left shadow-2xs backdrop-blur-xs sm:p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
                  <Search className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Looking for a specific tool or studio?
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Explore 66+ browser-based tools for converting, merging,
                    redacting, and extracting PDFs.
                  </p>
                </div>
              </div>

              <Link
                href="/tools"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-2xs transition-colors hover:bg-primary/90"
              >
                <span>Browse Tools</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Subtle Privacy Trust Line */}
          <div className="mt-6 flex justify-center">
            <PrivacyTrustLine variant="text" className="mt-0" />
          </div>
        </div>
      </main>
    </div>
  );
}