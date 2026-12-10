import type { Metadata } from "next";
import { SecurityStudio } from "@/components/security-studio";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Security Studio — Encrypt, Redact & Protect PDFs | Docuory",
  description:
    "Password-protect PDFs with AES-256, redact sensitive data, remove hidden metadata — 19 professional security tools, all in your browser.",
  alternates: { canonical: `${SITE}/security-studio` },
  openGraph: {
    title: "Security Studio — Encrypt, Redact & Protect PDFs | Docuory",
    description: "19 professional security tools: AES-256 encryption, true redaction, metadata cleanup.",
    url: `${SITE}/security-studio`,
    siteName: "Docuory",
    type: "website",
  },
};

export default function SecurityStudioPage() {
  return <SecurityStudio />;
}