"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight, FileText, ShieldCheck, FileSpreadsheet, PenTool,
  Sparkles, Search, LayoutGrid, CheckCircle2, Shield, Zap, Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PrivacyTrustLine } from "@/components/common/privacy-trust-line";
import { cn } from "@/lib/utils";
import { TOOL_COUNTS } from "@/lib/tool-counts";

/**
- ✅ P0-1 FIX: All hrefs point to real routes (/convert-studio, not /studios/convert-studio)
- ✅ P0-5 FIX: Counts come from TOOL_COUNTS (single source of truth)
 */
const STUDIOS = [
  {
    id: "convert",
    title: "Convert Studio",
    slug: "convert-studio",
    description: `Transform PDFs, images, documents, and data formats instantly. ${TOOL_COUNTS.convertStudio}+ conversion tools built for power users.`,
    href: "/convert-studio", // ✅ FIXED
    icon: FileText,
    color: "from-blue-500 to-indigo-600",
    textColor: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-500/10",
    badge: `${TOOL_COUNTS.convertStudio}+ Tools`,
    features: ["PDF ↔ Image", "Data parsing", "Document conversion"],
  },
  {
    id: "extract",
    title: "Extract Studio",
    slug: "extract-studio",
    description: "Turn bank statement PDFs into clean, formatted Excel spreadsheets with automated layout detection and balance validation.",
    href: "/extract-studio", // ✅ FIXED
    icon: FileSpreadsheet,
    color: "from-emerald-500 to-teal-600",
    textColor: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10",
    badge: "Automation Engine",
    features: ["Bank → Excel", "Auto-detection", "Balance validation"],
  },
  {
    id: "security",
    title: "Security Studio",
    slug: "security-studio",
    description: "Enterprise-grade document protection. Encrypt with AES-256, redact sensitive data permanently, and audit metadata.",
    href: "/security-studio", // ✅ FIXED
    icon: ShieldCheck,
    color: "from-red-500 to-rose-600",
    textColor: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-500/10",
    badge: `${TOOL_COUNTS.securityStudio} Tools`,
    features: ["AES-256 Encryption", "True Redaction", "PII Scanner"],
  },
  {
    id: "editor",
    title: "Docuory Editor",
    slug: "studio",
    description: "A complete browser-based PDF workspace. Edit text, add annotations, organize pages, and finalize your documents.",
    href: "/studio", // ✅ FIXED
    icon: PenTool,
    color: "from-violet-500 to-purple-600",
    textColor: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-500/10",
    badge: "PDF Workspace",
    features: ["Edit PDFs", "Add Signatures", "Page Organization"],
  },
];

export function StudiosDirectory() {
  const [search, setSearch] = useState("");
  const [recentStudio, setRecentStudio] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("docuory_recent_studio");
    if (saved) setRecentStudio(saved);
  }, []);

  const handleStudioClick = (slug: string) => {
    localStorage.setItem("docuory_recent_studio", slug);
  };

  const filteredStudios = STUDIOS.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()) ||
      s.features.some((f) => f.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="container-page max-w-6xl">
      {/* HERO & SEARCH */}
      <div className="mx-auto max-w-2xl text-center mb-12">
        <Badge variant="outline" className="mb-4 border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
          <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Work Smarter
        </Badge>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Your Document<br className="hidden sm:block" /> Workspace
        </h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Four powerful, privacy-first studios. Pick the one you need and get straight to work — no signups, no uploads, no limits.
        </p>

        <div className="mt-8 relative max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search studios and features (e.g. Excel, Redact, Image)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 bg-card shadow-sm border-border/60 text-sm focus-visible:ring-primary/20"
          />
        </div>
      </div>

      {/* TRUST STRIP */}
      <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 mb-6 py-4 border-y border-border/50">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Shield className="h-4 w-4 text-emerald-500" /> 100% Browser-Based
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Zap className="h-4 w-4 text-amber-500" /> No Signups Required
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-blue-500" /> {TOOL_COUNTS.total} Tools Total
        </div>
      </div>

      {/* TOP SHIMMER PRIVACY PILL */}
      <div className="mb-10 flex items-center justify-center px-3 sm:px-4">
        <div className="relative max-w-full overflow-hidden rounded-full border border-border/50 bg-muted/40 px-3.5 py-1 text-[11px] sm:px-4 sm:text-xs">
          <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-1000 ease-out hover:translate-x-full" />
          <PrivacyTrustLine variant="text" className="mt-0" />
        </div>
      </div>

      {/* RECENT STUDIO */}
      {recentStudio && !search && (
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> Pick up where you left off
          </p>
          <div className="flex flex-wrap gap-2">
            {STUDIOS.filter((s) => s.slug === recentStudio).map((s) => (
              <Link
                key={`recent-${s.id}`}
                href={s.href}
                onClick={() => handleStudioClick(s.slug)}
                className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
              >
                <s.icon className="h-4 w-4" />
                Continue {s.title}
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* STUDIO GRID */}
      <div className="grid gap-6 sm:grid-cols-2">
        {filteredStudios.map((studio) => {
          const Icon = studio.icon;
          return (
            <Link
              key={studio.id}
              href={studio.href}
              onClick={() => handleStudioClick(studio.slug)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30"
            >
              <div className={cn(
                "absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-[0.03] blur-3xl transition-opacity group-hover:opacity-[0.08] bg-gradient-to-br",
                studio.color
              )} />

              <div>
                <div className="flex items-start justify-between mb-6">
                  <div className={cn(
                    "flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110",
                    studio.bgColor, studio.textColor
                  )}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <Badge variant="secondary" className="bg-muted/50 text-muted-foreground">
                    {studio.badge}
                  </Badge>
                </div>

                <h2 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                  {studio.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {studio.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {studio.features.map((f) => (
                    <span key={f} className="inline-flex items-center rounded-md bg-muted/50 px-2 py-1 text-[11px] font-medium text-muted-foreground">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm font-semibold text-foreground">Launch Studio</span>
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 group-hover:translate-x-1",
                  "bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground"
                )}>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {filteredStudios.length === 0 && (
        <div className="text-center py-20">
          <LayoutGrid className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">No studios found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            We couldn&apos;t find any studio matching &quot;{search}&quot;.
          </p>
          <Button variant="outline" onClick={() => setSearch("")} className="mt-4">
            Clear search
          </Button>
        </div>
      )}

      <div className="mt-16 rounded-3xl bg-gradient-to-r from-primary/10 via-background to-primary/5 border border-border p-8 sm:p-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-card border border-border shadow-sm mb-4">
          <LayoutGrid className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-foreground">Looking for a specific tool?</h3>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          We also have {TOOL_COUNTS.total} standalone tools available. If you just need one quick conversion, check out the main tools directory.
        </p>
        <Button asChild variant="outline" className="mt-6 bg-background">
          <Link href="/tools">Browse all tools</Link>
        </Button>
      </div>
    </div>
  );
}