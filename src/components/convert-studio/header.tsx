"use client";

import Link from "next/link";
import { ArrowLeft, Download, Loader2, RotateCcw } from "lucide-react";
import { useConvert } from "./context";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function ConvertHeader() {
  const { status, result, downloadResult, reset, tool } = useConvert();

  return (
    <TooltipProvider>
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/80 px-3 backdrop-blur-sm sm:px-4">
        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href="/"
                  aria-label="Back to home"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "icon" }),
                    "h-8 w-8"
                  )}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              }
            />
            <TooltipContent side="bottom">Back to home</TooltipContent>
          </Tooltip>

          <div className="flex items-center gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary via-primary to-teal-500 shadow-sm">
              <span className="text-xs font-black text-primary-foreground">C</span>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-foreground">
                Convert Studio
              </span>
              {tool ? (
                <span className="text-[10px] text-muted-foreground">
                  {tool.name}
                </span>
              ) : (
                <span className="text-[10px] text-muted-foreground">
                  40+ conversion tools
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
              <span className="hidden sm:inline">Converting…</span>
            </Badge>
          )}

          {status === "done" && result && (
            <>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      onClick={downloadResult}
                      size="sm"
                      className="h-9 gap-1.5 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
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
