"use client";

import { ConvertProvider } from "./context";
import { ConvertHeader } from "./header";
import { ConvertSidebar } from "./sidebar";
import { ConvertCanvas } from "./canvas";

export function ConvertStudio() {
  return (
    <ConvertProvider>
      <div className="flex h-screen flex-col overflow-hidden bg-background">
        <ConvertHeader />
        <div className="flex flex-1 overflow-hidden">
          <ConvertSidebar />
          <ConvertCanvas />
        </div>
      </div>
    </ConvertProvider>
  );
}