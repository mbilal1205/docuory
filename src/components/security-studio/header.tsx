"use client";

import Link from "next/link";
import { ArrowLeft, Download, Loader2, RotateCcw, ShieldCheck } from "lucide-react";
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
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/80 px-3 backdrop-blur-sm sm:px-4">
        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger
              render={
               <Button asChild variant="ghost" size="icon" className="h-8 w-8">
  <Link href="/" aria-label="Back to home">
    <ArrowLeft className="h-4 w-4" />
  </Link>
</Button>
              }
            />
            <TooltipContent side="bottom">Back to home</TooltipContent>
          </Tooltip>

          <div className="flex items-center gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 via-red-600 to-rose-700 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-foreground">Security Studio</span>
              {tool ? (
                <span className="text-[10px] text-muted-foreground">{tool.name}</span>
              ) : (
                <span className="text-[10px] text-muted-foreground">
                  Encrypt · Redact · Protect
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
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
                <TooltipContent side="bottom">Download {result.filename}</TooltipContent>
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
