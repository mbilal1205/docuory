"use client";
import { EditorProvider, useEditor } from "./context";
import { StudioHeader } from "./header";
import { PagesPanel } from "./sidebar-left";
import { CenterCanvas } from "./canvas";
import { ToolsPanel } from "./sidebar-right";
import { DialogHost } from "./dialogs";
import { PrivacyTrustLine } from "../common/privacy-trust-line";
import { cn } from "@/lib/utils";

function StudioLayout() {
  const { showLeft, setShowLeft, showRight, setShowRight } = useEditor();

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background text-foreground">
      <StudioHeader />

      <div className="relative flex flex-1 overflow-hidden">
        {/* LEFT SIDEBAR */}
        <div
          className={cn(
            "shrink-0 flex flex-col bg-card z-40 transition-all duration-300 ease-in-out",
            "absolute inset-y-0 left-0 w-64 border-r border-border",
            "md:relative md:inset-auto",
            showLeft
              ? "translate-x-0 shadow-2xl md:shadow-none md:w-64"
              : "-translate-x-full md:w-0 md:border-r-0 md:overflow-hidden",
          )}
        >
          <PagesPanel onClose={() => setShowLeft(false)} />
        </div>

        {/* CENTER CANVAS */}
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center justify-center px-3 pt-3 pb-1 sm:px-4">
            <div className="relative max-w-full overflow-hidden rounded-full border border-border/50 bg-muted/40 px-3.5 py-1 text-[11px] sm:px-4 sm:text-xs">
              {/* Subtle one-time light shine on hover or load */}
              <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-1000 ease-out hover:translate-x-full" />
              <PrivacyTrustLine />
            </div>
          </div>

          <CenterCanvas />
        </div>

        {/* RIGHT SIDEBAR */}
        <div
          className={cn(
            "shrink-0 flex flex-col bg-card z-40 transition-all duration-300 ease-in-out",
            "absolute inset-y-0 right-0 w-72 border-l border-border",
            "md:relative md:inset-auto",
            showRight
              ? "translate-x-0 shadow-2xl md:shadow-none md:w-72"
              : "translate-x-full md:w-0 md:border-l-0 md:overflow-hidden",
          )}
        >
          <ToolsPanel onClose={() => setShowRight(false)} />
        </div>

        {/* MOBILE BACKDROP (Clicking outside closes sidebars) */}
        {(showLeft || showRight) && (
          <div
            className="absolute inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
            onClick={() => {
              setShowLeft(false);
              setShowRight(false);
            }}
          />
        )}
      </div>
      <DialogHost />
    </div>
  );
}

export function DocuoryStudio() {
  return (
    <EditorProvider>
      <StudioLayout />
    </EditorProvider>
  );
}