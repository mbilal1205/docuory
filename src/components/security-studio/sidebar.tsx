"use client";

import { useMemo, useRef, useState } from "react";
import { Search, X, ChevronDown, ChevronRight } from "lucide-react";
import { SECURITY_CATEGORIES, SECURITY_TOOLS } from "./tools-registry";
import { useSecurity } from "./context";
import type { ToolDef } from "./types";
import { cn } from "@/lib/utils";

export function SecuritySidebar() {
  const { tool, pickTool } = useSecurity();
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const mobileDetailsRef = useRef<HTMLDetailsElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SECURITY_TOOLS;
    return SECURITY_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }, [query]);

  const grouped = useMemo(() => {
    const map: Record<string, ToolDef[]> = {};
    for (const t of filtered) {
      if (!map[t.category]) map[t.category] = [];
      map[t.category].push(t);
    }
    return map;
  }, [filtered]);

  const toggleCat = (id: string) =>
    setCollapsed((c) => ({ ...c, [id]: !c[id] }));

  const handleMobilePick = (t: ToolDef) => {
    pickTool(t);
    if (mobileDetailsRef.current) {
      mobileDetailsRef.current.open = false;
    }
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="border-b border-border p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Security tools ({filtered.length})
          </p>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools…"
              className="w-full rounded-lg border border-input bg-background py-1.5 pl-8 pr-7 text-xs text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2">
          {filtered.length === 0 && (
            <p className="p-4 text-center text-xs text-muted-foreground">
              No tools match &ldquo;{query}&rdquo;
            </p>
          )}
          {SECURITY_CATEGORIES.map((cat) => {
            const list = grouped[cat.id] ?? [];
            if (list.length === 0) return null;
            const isOpen = !collapsed[cat.id];
            return (
              <div key={cat.id} className="mb-1">
                <button
                  type="button"
                  onClick={() => toggleCat(cat.id)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground"
                >
                  <span>
                    {cat.label}{" "}
                    <span className="ml-1 font-normal">({list.length})</span>
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3" />
                  )}
                </button>
                {isOpen && (
                  <div className="space-y-0.5">
                    {list.map((t) => (
                      <ToolItem
                        key={t.id}
                        tool={t}
                        active={tool?.id === t.id}
                        onPick={() => pickTool(t)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Mobile bottom sheet */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card lg:hidden">
        <details ref={mobileDetailsRef} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5">
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {filtered.length}
              </span>
              {tool ? tool.name : "Choose a tool"}
            </span>
            <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <div className="max-h-[50vh] overflow-y-auto border-t border-border p-2">
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools…"
                className="w-full rounded-lg border border-input bg-background py-1.5 pl-8 pr-7 text-xs text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="space-y-0.5">
              {filtered.map((t) => (
                <ToolItem
                  key={t.id}
                  tool={t}
                  active={tool?.id === t.id}
                  onPick={() => handleMobilePick(t)}
                />
              ))}
            </div>
          </div>
        </details>
      </div>
    </>
  );
}

function ToolItem({
  tool,
  active,
  onPick,
}: {
  tool: ToolDef;
  active: boolean;
  onPick: () => void;
}) {
  const Icon = tool.icon;
  return (
    <button
      type="button"
      onClick={onPick}
      className={cn(
        "group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-all",
        active ? "bg-red-500/10 ring-1 ring-red-500/30" : "hover:bg-muted"
      )}
    >
      <div
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
          active ? "bg-red-500 text-white" : "bg-red-500/10 text-red-600"
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-xs font-medium",
            active ? "text-red-600" : "text-foreground"
          )}
        >
          {tool.name}
        </p>
        <p className="truncate text-[10px] text-muted-foreground">
          {tool.description}
        </p>
      </div>
      {tool.status === "beta" && (
        <span className="shrink-0 rounded-full bg-warning/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-warning">
          Beta
        </span>
      )}
    </button>
  );
}
