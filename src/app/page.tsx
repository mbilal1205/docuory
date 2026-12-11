import { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { TrustStrip } from "@/components/sections/trust-strip";
import { PopularTools } from "@/components/sections/popular-tools";
import { HowItWorks } from "@/components/sections/how-it-works";
import { PrivacySection } from "@/components/sections/privacy-section";
import { FAQ } from "@/components/sections/faq";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Docuory — Fast, Private PDF Tools & Document Workspace",
  description: "Merge, compress, convert, and secure your PDFs with Docuory. 100% browser-based processing. No uploads, no signup, total privacy.",
  alternates: { canonical: SITE },
  openGraph: {
    title: "Docuory — Fast, Private PDF Tools",
    description: "Merge, compress, convert, and secure your PDFs with 100% privacy.",
    url: SITE,
    siteName: "Docuory",
    images: [{ url: `${SITE}/og-image.jpg`, width: 1200, height: 630 }],
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustStrip />
        <PopularTools/>
        <HowItWorks />
        <PrivacySection />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}