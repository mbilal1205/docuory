"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOOLS, type ToolCategory } from "@/lib/tools-config";
import { Reveal } from "@/components/common/reveal";
import { cn } from "@/lib/utils";

type Tool = (typeof TOOLS)[number];

const CATEGORIES: ("All" | ToolCategory)[] = [
  "All",
  "Organize",
  "Optimize",
  "Convert",
  "Edit",
  "Security",
  "AI",
];

export function ToolsGrid() {
  const [activeCategory, setActiveCategory] = useState<"All" | ToolCategory>("All");

  const filteredTools = TOOLS.filter((tool) =>
    activeCategory === "All" ? true : tool.category === activeCategory
  );

  return (
    <section id="tools" className="py-16 md:py-24 bg-[#F8FAFC]">
      <div className="container-page">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              All the tools you need
            </h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              A complete suite of professional PDF tools. Fast, private, and free to use.
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-all",
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-primary/50 hover:text-primary"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredTools.map((tool, i) => (
            <Reveal key={tool.slug} delay={i * 30} className="h-full">
              <ToolCard tool={tool} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  const isActive = tool.status === "active";

  const className = cn(
    "group relative flex h-full flex-col rounded-2xl border bg-white p-5 transition-all duration-300",
    isActive
      ? "border-gray-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_12px_32px_-12px_rgba(37,99,235,0.15)] cursor-pointer"
      : "border-gray-100 opacity-70 cursor-not-allowed grayscale-[30%]"
  );

  const content = (
    <>
      <div className="flex items-start justify-between">
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110",
            tool.color
          )}
        >
          <Icon className="h-6 w-6" />
        </div>

        {!isActive && (
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Soon
          </span>
        )}
      </div>

      <div className="mt-4 flex-1">
        <h3 className="font-semibold text-gray-900 group-hover:text-primary transition-colors">
          {tool.title}
        </h3>
        <p className="mt-1 text-sm text-gray-500 line-clamp-2">{tool.description}</p>
      </div>

      {isActive && (
        <div className="mt-4 flex items-center text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
          Open Tool{" "}
          <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      )}
    </>
  );

  if (isActive) {
    return (
      <Link href={`/tools/${tool.slug}`} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <div className={className} aria-disabled="true">
      {content}
    </div>
  );
}