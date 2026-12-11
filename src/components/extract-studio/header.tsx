"use client";

import Link from "next/link";
import { ArrowLeft, FileSpreadsheet } from "lucide-react";
import { useExtract } from "./context";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const STAGES = ["upload", "confirm", "review", "export"] as const;

export function ExtractHeader() {
  const { stage, statement, appliedTemplate } = useExtract();
  const stageIdx = STAGES.indexOf(stage as (typeof STAGES)[number]);

  return (
    <TooltipProvider delay={300}>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/80 px-3 backdrop-blur-sm sm:px-4 z-30">
        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href="/studios"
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
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 shadow-sm">
              <FileSpreadsheet className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-foreground">
                Extract Studio
              </span>
              <span className="text-[10px] text-muted-foreground">
                {statement?.bankSignature?.name ?? "Bank Statement → Excel"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {statement && (
            <Badge variant="secondary" className="hidden sm:inline-flex text-[10px]">
              {statement.rows.length} rows · {statement.pageCount}p
            </Badge>
          )}
          {appliedTemplate && (
            <Badge variant="outline" className="hidden md:inline-flex text-[10px]">
              Template: {appliedTemplate.name}
            </Badge>
          )}
          {stageIdx >= 0 && (
            <span className="text-[11px] font-medium text-muted-foreground">
              {stageIdx + 1} / {STAGES.length}
            </span>
          )}
        </div>
      </header>
    </TooltipProvider>
  );
}
