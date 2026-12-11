"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Download, Loader2, RotateCcw } from "lucide-react";
import { useSecurity } from "./context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function SecurityHeader() {
  const { status, result, tool, reset } = useSecurity();

  const download = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <TooltipProvider delay={300}>
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card/80 px-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur-sm sm:gap-3 sm:px-4">
        {/* ── LEFT: back + brand + tool name ── */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 shrink-0 sm:h-8 sm:w-8"
                >
                  <Link href="/studios" aria-label="Back to home">
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                </Button>
              }
            />
            <TooltipContent side="bottom">Back to home</TooltipContent>
          </Tooltip>

          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            {/* 🔥 YOUR LOGO */}
            <Image
              src="/logo.webp"
              alt="Docuory"
              width={32}
              height={32}
              priority
              className="h-8 w-8 shrink-0 rounded-lg object-contain"
            />

            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-semibold text-foreground">
                Security Studio
              </span>
              <span className="truncate text-[10px] text-muted-foreground">
                {tool ? tool.name : "Encrypt · Redact · Protect"}
              </span>
            </div>
          </div>
        </div>

        {/* ── RIGHT: status + actions (never shrinks) ── */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {status === "converting" && (
            <Badge
              variant="secondary"
              className="gap-1.5 border border-primary/20 bg-primary/10 text-primary"
            >
              <Loader2 className="h-3 w-3 animate-spin" />
              <span className="hidden sm:inline">Processing…</span>
            </Badge>
          )}

          {status === "done" && result && (
            <>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      onClick={download}
                      size="sm"
                      className="h-9 gap-1.5 bg-success text-success-foreground shadow-sm hover:bg-success/90"
                    >
                      <Download className="h-4 w-4" />
                      <span className="hidden sm:inline">Download</span>
                    </Button>
                  }
                />
                <TooltipContent side="bottom">
                  Download {result.filename}
                </TooltipContent>
              </Tooltip>

              <Separator orientation="vertical" className="h-6" />

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      onClick={reset}
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      aria-label="Start over"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </Button>
                  }
                />
                <TooltipContent side="bottom">Start over</TooltipContent>
              </Tooltip>
            </>
          )}
        </div>
      </header>
    </TooltipProvider>
  );
}