"use client";

import { useState } from "react";
import { Share2, Check, Loader2 } from "lucide-react";
import { TOOL_COUNTS } from "@/lib/tool-counts";
interface ShareButtonProps {
  className?: string;
  label?: string;
}

export function ShareButton({ className = "", label = "Share Docuory" }: ShareButtonProps) {
  const [state, setState] = useState<"idle" | "loading" | "copied">("idle");

  const handleShare = async () => {
    const shareUrl = "https://docuory.com/tools";
    const shareData = {
      title: `Docuory — ${TOOL_COUNTS.total}+ Free PDF & Document Tools`,
      text: "Free forever PDF tools. No signup, no uploads — 100% private. Check it out!",
      url: shareUrl,
    };

    // 1. Native share (mobile + modern browsers)
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        setState("loading");
        await navigator.share(shareData);
        setState("idle");
        return;
      } catch (err: any) {
        // User cancelled — silent fail
        if (err?.name === "AbortError") {
          setState("idle");
          return;
        }
        // fall through to clipboard
      }
    }

    // 2. Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(shareUrl);
      setState("copied");
      setTimeout(() => setState("idle"), 2200);
    } catch {
      // 3. Last-resort fallback: prompt
      window.prompt("Copy this link and share:", shareUrl);
      setState("idle");
    }
  };

  const Icon = state === "copied" ? Check : state === "loading" ? Loader2 : Share2;
  const text = state === "copied" ? "Link Copied!" : label;

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-70 ${className}`}
      disabled={state === "loading"}
    >
      <Icon className={`h-4 w-4 ${state === "loading" ? "animate-spin" : ""}`} />
      {text}
    </button>
  );
}