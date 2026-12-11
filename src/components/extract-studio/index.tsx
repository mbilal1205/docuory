"use client";

import { ExtractProvider, useExtract } from "./context";
import { ExtractHeader } from "./header";
import { UploadStage } from "./stages/upload-stage";
import { ConfirmStage } from "./stages/confirm-stage";
import { ReviewStage } from "./stages/review-stage";
import { ExportStage } from "./stages/export-stage";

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
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <ExtractHeader />
      <div className="flex flex-1 overflow-hidden">
        {stage === "upload" && <UploadStage />}
        {stage === "processing" && <UploadStage />}
        {stage === "confirm" && <ConfirmStage />}
        {stage === "review" && <ReviewStage />}
        {stage === "export" && <ExportStage />}
      </div>
    </div>
  );
}