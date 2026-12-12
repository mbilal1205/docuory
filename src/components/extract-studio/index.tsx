"use client";

import { ExtractProvider, useExtract } from "./context";
import { ExtractHeader } from "./header";
import { UploadStage } from "./stages/upload-stage";
import { ConfirmStage } from "./stages/confirm-stage";
import { ReviewStage } from "./stages/review-stage";
import { ExportStage } from "./stages/export-stage";
import { PrivacyTrustLine } from "../common/privacy-trust-line";

export function ExtractStudio() {
  return (
    <ExtractProvider>
      <StudioShell />
    </ExtractProvider>
  );
}

function StudioShell() {
  const { stage } = useExtract();

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
      <ExtractHeader />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-center px-3 pt-3 pb-1 sm:px-4">
          <div className="relative max-w-full overflow-hidden rounded-full border border-border/50 bg-muted/40 px-3.5 py-1 text-[11px] sm:px-4 sm:text-xs">
            {/* Subtle one-time light shine on hover or load */}
            <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-1000 ease-out hover:translate-x-full" />
            <PrivacyTrustLine />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {stage === "upload" && <UploadStage />}
          {stage === "processing" && <UploadStage />}
          {stage === "confirm" && <ConfirmStage />}
          {stage === "review" && <ReviewStage />}
          {stage === "export" && <ExportStage />}
        </div>
      </div>
    </div>
  );
}