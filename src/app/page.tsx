import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { TrustStrip } from "@/components/sections/trust-strip";
import { ToolsGrid } from "@/components/sections/tools-grid";
import { HowItWorks } from "@/components/sections/how-it-works";
import { PrivacySection } from "@/components/sections/privacy-section";
import { FAQ } from "@/components/sections/faq";
import { PopularTools } from "@/components/sections/popular-tools";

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