"use client";

import { useEffect, useRef } from "react";
import { Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";

declare global {
  interface Window { adsbygoogle: any[]; }
}

type AdFormat = "auto" | "fluid" | "rectangle" | "horizontal" | "vertical";
type AdLayout = "display" | "in-article";

type AdSlotProps = {
  slot?: string;
  format?: AdFormat;
  layout?: AdLayout;
  className?: string;
  minHeight?: number;
  label?: string;
  disabled?: boolean;
};

export function AdSlot({
  slot,
  format = "auto",
  layout = "display",
  className,
  minHeight = 120,
  label = "Advertisement",
  disabled = false,
}: AdSlotProps) {
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (disabled || !client || !slot || pushed.current) return;
    if (!insRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch (e) {
      console.warn("[adsense]", e);
    }
  }, [client, slot, disabled]);

  if (disabled) return null;

  if (!client || !slot) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div
        className={cn(
          "relative flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border border-dashed border-border bg-gradient-to-br from-muted/30 via-muted/20 to-muted/30 px-4 py-4 text-center",
          className
        )}
        style={{ minHeight }}
        role="complementary"
        aria-label={label}
      >
        <span className="flex items-center gap-1.5 rounded-full bg-card px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground shadow-sm">
          <Megaphone className="h-2.5 w-2.5" />
          {label}
        </span>
        <p className="max-w-xs text-[11px] leading-relaxed text-muted-foreground/70">
          Ad space · Set{" "}
          <code className="rounded bg-card px-1 py-0.5 font-mono text-[10px]">NEXT_PUBLIC_ADSENSE_CLIENT</code>{" "}
          + <code className="rounded bg-card px-1 py-0.5 font-mono text-[10px]">NEXT_PUBLIC_AD_SLOT_*</code>
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-1.5", className)} role="complementary" aria-label={label}>
      <p className="text-center text-[9px] font-medium uppercase tracking-[0.15em] text-muted-foreground/60">
        {label}
      </p>
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/40">
        <ins
          ref={insRef}
          className="adsbygoogle block"
          style={{ display: "block", minHeight }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format={format}
          data-ad-layout={layout === "in-article" ? "in-article" : undefined}
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}