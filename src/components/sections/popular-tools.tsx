"use client";

import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import { TOOLS } from "@/lib/tools-config";
import { Reveal } from "@/components/common/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const POPULAR_SLUGS = [
  "merge-pdf",
  "compress-pdf",
  "pdf-to-jpg",
  "image-to-pdf",
  "pdf-to-docx",
  "split-pdf",
  "heic-to-jpg",
  "pdf-to-png",
];

const POPULAR_TOOLS = POPULAR_SLUGS
  .map((slug) => TOOLS.find((t) => t.slug === slug))
  .filter((t): t is (typeof TOOLS)[number] => !!t && t.status === "active");

export function PopularTools() {
  return (
    <section
      id="tools"
      className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-background to-[#F8FAFC] py-16 md:py-24"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden>
        <div className="absolute left-1/4 top-1/3 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-brand-teal/10 blur-3xl" />
      </div>

      <div className="container-page">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <Badge
              variant="outline"
              className="mb-4 gap-1.5 border-primary/30 bg-primary/5 px-3 py-1 text-[11px] font-semibold text-primary"
            >
              <TrendingUp className="h-3 w-3" /> Most-used tools
            </Badge>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              The tools you need, right now
            </h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Handpicked by millions of users. Fast, private, and completely free —
              no uploads, no signup.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {POPULAR_TOOLS.map((tool, i) => (
            <Reveal key={tool.slug} delay={i * 40} className="h-full">
              <PopularToolCard tool={tool} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={300}>
          <div className="mt-12 flex flex-col items-center justify-center gap-2">
  <Button asChild size="lg" className="gap-2 shadow-md">
  <Link href="/tools">
    Explore all {TOOLS.length} tools
    <ArrowRight className="h-4 w-4" />
  </Link>
</Button>


            <p className="text-xs text-muted-foreground">
              Every tool free · No signup · 100% in your browser
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function PopularToolCard({ tool }: { tool: (typeof TOOLS)[number] }) {
  const Icon = tool.icon;
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/0 blur-2xl transition-all duration-300 group-hover:bg-primary/10" />

      <div className="flex items-start justify-between">
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110",
            tool.color
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
        <Badge variant="secondary" className="h-5 px-1.5 text-[9px] font-bold uppercase">
          {tool.category}
        </Badge>
      </div>

      <div className="mt-4 flex-1">
        <h3 className="font-semibold text-foreground transition-colors group-hover:text-primary">
          {tool.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-all group-hover:opacity-100">
        Open tool
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}