"use client";

import { SecurityProvider } from "./context";
import { SecurityHeader } from "./header";
import { SecuritySidebar } from "./sidebar";
import { SecurityCanvas } from "./canvas";

export function SecurityStudio() {
  return (
    <SecurityProvider>
      {/* 🔥 h-screen ko h-[100dvh] se replace kiya */}
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
        <SecurityHeader />
        <div className="flex flex-1 overflow-hidden relative">
          <SecuritySidebar />
          <SecurityCanvas />
        </div>
      </div>
    </SecurityProvider>
  );
}