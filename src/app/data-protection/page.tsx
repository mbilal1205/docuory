import type { Metadata } from "next";
import { LegalLayout } from "@/components/layout/legal-layout";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";
export const metadata: Metadata = {
  title: "Data Protection — Docuory",
  description: "Learn about Docuory's commitment to data protection and compliance. A product by CodEarn Tech.",
   alternates: { canonical: `${SITE}/privacy` },
};

const SECTIONS = [
  { id: "commitment", title: "1. Our Commitment" },
  { id: "architecture", title: "2. Privacy-by-Design Architecture" },
  { id: "gdpr", title: "3. GDPR Compliance" },
  { id: "ccpa", title: "4. CCPA / CPRA Compliance" },
  { id: "data-retention", title: "5. Data Retention" },
  { id: "contact", title: "6. Data Protection Officer" },
];

export default function DataProtectionPage() {
  return (
    <LegalLayout title="Data Protection" lastUpdated="December 10, 2026" sections={SECTIONS}>
      
      <section id="commitment" className="scroll-mt-28">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Our Commitment to Data Protection</h2>
        <p className="text-gray-600 mb-4">
          At CodEarn Tech, we believe that data protection is not just a legal requirement—it's a fundamental human right. Docuory was built from the ground up to minimize data collection and maximize user privacy.
        </p>
      </section>

      <section id="architecture" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Privacy-by-Design Architecture</h2>
        <p className="text-gray-600 mb-4">
          Our primary data protection measure is simple: <strong>we do not collect your data in the first place.</strong>
        </p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li><strong>No Document Storage:</strong> Because files are processed in your browser, we never receive, store, or process your documents on our servers.</li>
          <li><strong>No Account Required:</strong> You can use 99% of our tools without creating an account or providing personal details.</li>
          <li><strong>Encryption:</strong> When you use our security tools, encryption happens locally using your browser's Web Crypto API.</li>
        </ul>
      </section>

      <section id="gdpr" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">3. GDPR Compliance (EU & UK)</h2>
        <p className="text-gray-600 mb-4">
          For users in the European Union and the United Kingdom, we comply with the General Data Protection Regulation (GDPR).
        </p>
        <p className="text-gray-600 mb-4">
          Since we do not collect personal data during the document processing workflow, our GDPR obligations are minimal. For contact forms, we act as a Data Controller and rely on legitimate interest or consent as our lawful basis for processing.
        </p>
      </section>

      <section id="ccpa" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">4. CCPA / CPRA Compliance (California)</h2>
        <p className="text-gray-600 mb-4">
          For residents of California, under the CCPA/CPRA:
        </p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>We <strong>do not sell</strong> your personal information.</li>
          <li>We <strong>do not share</strong> your personal information for cross-context behavioral advertising.</li>
          <li>You have the right to request the deletion of any personal information we might hold (e.g., support emails).</li>
        </ul>
      </section>

      <section id="data-retention" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Data Retention</h2>
        <p className="text-gray-600 mb-4">
          <strong>Documents:</strong> We do not retain documents (they are processed locally).
        </p>
        <p className="text-gray-600">
          <strong>Support Emails:</strong> If you contact us, we retain the email correspondence for as long as necessary to resolve your issue, after which it is periodically deleted.
        </p>
      </section>

      <section id="contact" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Data Protection Officer</h2>
        <p className="text-gray-600">
          If you have any questions regarding data protection or wish to exercise your rights, please contact our team at:
          <br />
          <strong>Email:</strong> dpo@codearntech.com
        </p>
      </section>

    </LegalLayout>
  );
}