"use client";

import { SecurityProvider } from "./context";
import { SecurityHeader } from "./header";
import { SecuritySidebar } from "./sidebar";
import { SecurityCanvas } from "./canvas";

export function SecurityStudio() {
  return (
    <SecurityProvider>
      <div className="flex h-screen flex-col overflow-hidden bg-background">
        <SecurityHeader />
        <div className="flex flex-1 overflow-hidden">
          <SecuritySidebar />
          <SecurityCanvas />
        </div>
      </div>
    </SecurityProvider>
  );
}