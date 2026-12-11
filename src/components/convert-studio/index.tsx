"use client";

import { ConvertProvider } from "./context";
import { ConvertHeader } from "./header";
import { ConvertSidebar } from "./sidebar";
import { ConvertCanvas } from "./canvas";

export function ConvertStudio() {
  return (
    <ConvertProvider>
      {/* 🔥 h-screen ko h-[100dvh] se replace kiya */}
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
        <ConvertHeader />
        <div className="flex flex-1 overflow-hidden relative">
          <ConvertSidebar />
          <ConvertCanvas />
        </div>
      </div>
    </ConvertProvider>
  );
}