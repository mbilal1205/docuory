import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface PrivacyTrustLineProps {
  /** Optional variant — "pill" (rounded badge) or "text" (inline) */
  variant?: "pill" | "text";
  /** Optional className for layout tweaks */
  className?: string;
  /** Optional override for the copy */
  text?: string;
}

function CalmShieldBadge() {
  return (
    <span
      className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-600/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-400"
      aria-hidden="true"
    >
      {/* Very subtle, slow calm glow without harsh ping/flash */}
      <span className="absolute inset-0 rounded-full bg-emerald-500/10 opacity-40 animate-pulse [animation-duration:4.5s]" />
      <ShieldCheck className="relative h-3 w-3" strokeWidth={2.2} />
    </span>
  );
}

/**
 * Privacy trust line shown in the studio or under file upload boxes.
 * Links to /verify so users can test the claim themselves.
 */
export function PrivacyTrustLine({
  variant = "pill",
  className,
  text,
}: PrivacyTrustLineProps) {
  const message =
    text ??
    "Processed locally in your browser — your file never leaves this device.";

  if (variant === "text") {
    return (
      <div
        className={cn(
          "inline-flex max-w-full items-center gap-2 text-xs text-muted-foreground",
          className
        )}
      >
        <CalmShieldBadge />
        <p className="min-w-0 leading-snug">
          <span className="line-clamp-1 sm:line-clamp-none">{message}</span>{" "}
          <Link
            href="/verify"
            className="inline-flex shrink-0 font-semibold text-foreground/90 underline-offset-4 hover:underline"
          >
            Verify it yourself →
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex max-w-full items-center gap-2.5 rounded-full border border-border/80 bg-card/90 px-3.5 py-1.5 text-[11px] font-medium text-foreground/85 shadow-2xs backdrop-blur-xs sm:text-xs",
        className
      )}
    >
      <CalmShieldBadge />
      <span className="min-w-0 truncate">{message}</span>
      <span className="h-3 w-px shrink-0 bg-border" aria-hidden="true" />
      <Link
        href="/verify"
        className="shrink-0 font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
      >
        Verify it yourself →
      </Link>
    </div>
  );
}