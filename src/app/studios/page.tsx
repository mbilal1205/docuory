import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StudiosDirectory } from "@/components/studios-hub/directory";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Professional Studio Hub — Docuory",
  description: "Access all Docuory professional workspaces in one place. Convert, Redact, Extract Data, and Edit PDFs completely in your browser.",
  alternates: { canonical: `${SITE}/studios` },
};

export default function StudiosPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] dark:bg-background">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <StudiosDirectory />
      </main>
      <Footer />
    </div>
  );
}