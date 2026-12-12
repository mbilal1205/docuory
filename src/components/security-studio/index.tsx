"use client";

import { SecurityProvider } from "./context";
import { SecurityHeader } from "./header";
import { SecuritySidebar } from "./sidebar";
import { SecurityCanvas } from "./canvas";
import { PrivacyTrustLine } from "../common/privacy-trust-line";

export function SecurityStudio() {
  return (
    <SecurityProvider>
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
        <SecurityHeader />

        <div className="relative flex flex-1 overflow-hidden">
          <SecuritySidebar />

          {/* Canvas wrapper taake pill sirf canvas ke center mein aaye */}
          <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
  <div className="flex shrink-0 items-center justify-center px-4 pt-3 pb-1">
    <div className="relative overflow-hidden rounded-full border border-border/50 bg-muted/40 px-4 py-1 text-xs">
      {/* Subtle one-time light shine on hover or load */}
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-1000 ease-out hover:translate-x-full" />
      <PrivacyTrustLine />
    </div>
  </div>

  <SecurityCanvas />
</div>
        </div>
      </div>
    </SecurityProvider>
  );
}