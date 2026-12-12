"use client";

import { ConvertProvider } from "./context";
import { ConvertHeader } from "./header";
import { ConvertSidebar } from "./sidebar";
import { ConvertCanvas } from "./canvas";
import { PrivacyTrustLine } from "../common/privacy-trust-line";

export function ConvertStudio() {
  return (
    <ConvertProvider>
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
        <ConvertHeader />

        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <ConvertSidebar />

          {/* Canvas wrapper taake pill sirf canvas ke center mein aaye */}
          <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
            <div className="flex shrink-0 items-center justify-center px-3 pt-3 pb-1 sm:px-4">
              <div className="relative max-w-full overflow-hidden rounded-full border border-border/50 bg-muted/40 px-3.5 py-1 text-[11px] sm:px-4 sm:text-xs">
                {/* Subtle one-time light shine on hover or load */}
                <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-1000 ease-out hover:translate-x-full" />
                <PrivacyTrustLine />
              </div>
            </div>

            <ConvertCanvas />
          </div>
        </div>
      </div>
    </ConvertProvider>
  );
}