import type { Metadata } from "next";
import { ExtractStudio } from "@/components/extract-studio";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Extract Studio — Bank Statement to Excel | Docuory",
  description:
    "Convert bank statements to Excel in seconds. Auto-detects 15+ banks, extracts transactions, validates balances. 100% in your browser — no uploads, no signup.",
  alternates: { canonical: `${SITE}/extract-studio` },
  openGraph: {
    title: "Extract Studio — Bank Statement to Excel | Docuory",
    description:
      "Auto-detect bank layout, extract transactions, validate balances. Excel/CSV/JSON export. 100% browser-based.",
    url: `${SITE}/extract-studio`,
    siteName: "Docuory",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Extract Studio — Bank Statement to Excel",
    description: "Auto-extract transactions from any bank statement. Private, instant, free.",
  },
};

export default function ExtractStudioPage() {
  return <ExtractStudio />;
}