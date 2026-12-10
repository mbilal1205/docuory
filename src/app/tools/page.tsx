import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ToolsDirectory } from "@/components/tools/tools-directory";
import { AdSlot } from "@/components/ads/ad-slot";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "All Tools — Free PDF & File Converters | Docuory",
  description:
    "Browse 47+ free online tools: PDF to JPG, Image to PDF, Merge, Compress, OCR, and more. All browser-based, no uploads, no signup.",
  alternates: { canonical: `${SITE}/tools` },
  openGraph: {
    title: "All Tools — Free PDF & File Converters | Docuory",
    description:
      "Browse 47+ free online tools: PDF to JPG, Image to PDF, Merge, Compress, OCR, and more.",
    url: `${SITE}/tools`,
    siteName: "Docuory",
    type: "website",
  },
};

export default function ToolsPage() {
  const bannerSlot = process.env.NEXT_PUBLIC_AD_SLOT_HORIZONTAL;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-20">
        {/* TOP BANNER AD — above directory */}
        <div className="container-page max-w-5xl pt-4">
          <AdSlot
            slot={bannerSlot}
            format="horizontal"
            label="Advertisement"
            minHeight={90}
          />
        </div>

        <ToolsDirectory />

        {/* BOTTOM BANNER AD — below directory */}
        <div className="container-page max-w-5xl pb-10">
          <AdSlot
            slot={bannerSlot}
            format="horizontal"
            label="Advertisement"
            minHeight={90}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}