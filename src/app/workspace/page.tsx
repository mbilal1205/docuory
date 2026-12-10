import type { Metadata } from "next";
import { WorkspaceClient } from "./workspace-client";

export const metadata: Metadata = {
  title: "Workspace — Docuory",
  description: "Manage, merge, and process your PDFs entirely in your browser.",
};

export default function WorkspacePage() {
  return (
    <main className="min-h-screen bg-cloud flex flex-col">
      <WorkspaceClient />
    </main>
  );
}