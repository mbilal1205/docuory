import type { Metadata } from "next";
import { LegalLayout } from "@/components/layout/legal-layout";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";
export const metadata: Metadata = {
  title: "Terms of Service — Docuory",
  description: "Read the Terms of Service for using Docuory. A product by CodEarn Tech.",
  alternates: { canonical: `${SITE}/privacy` },
};

const SECTIONS = [
  { id: "agreement", title: "1. Agreement to Terms" },
  { id: "description", title: "2. Description of Service" },
  { id: "responsibility", title: "3. User Responsibility" },
  { id: "acceptable-use", title: "4. Acceptable Use" },
  { id: "intellectual-property", title: "5. Intellectual Property" },
  { id: "disclaimers", title: "6. Disclaimers" },
  { id: "liability", title: "7. Limitation of Liability" },
  { id: "governing-law", title: "8. Governing Law" },
  { id: "contact", title: "9. Contact Information" },
];

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" lastUpdated="December 10, 2026" sections={SECTIONS}>
      
      <section id="agreement" className="scroll-mt-28">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Agreement to Terms</h2>
        <p className="text-gray-600 mb-4">
          These Terms of Service ("Terms") govern your access to and use of Docuory, operated by <strong>CodEarn Tech</strong>. By accessing or using our website and tools, you agree to be bound by these Terms.
        </p>
        <p className="text-gray-600">
          If you do not agree to these Terms, please do not use the service.
        </p>
      </section>

      <section id="description" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Description of Service</h2>
        <p className="text-gray-600 mb-4">
          Docuory provides a suite of browser-based document processing tools, including but not limited to PDF merging, splitting, compression, conversion, and security features.
        </p>
        <p className="text-gray-600">
          The service is provided "as is" and relies on your device's browser capabilities. We reserve the right to modify, suspend, or discontinue any part of the service at any time.
        </p>
      </section>

      <section id="responsibility" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">3. User Responsibility</h2>
        <p className="text-gray-600 mb-4">
          Because Docuory processes files locally on your device, you are solely responsible for:
        </p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>Ensuring you have the legal right to process the files you upload.</li>
          <li>Maintaining backups of your original files.</li>
          <li>Verifying the accuracy and integrity of the output files before using them for legal, business, or official purposes.</li>
        </ul>
      </section>

      <section id="acceptable-use" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Acceptable Use</h2>
        <p className="text-gray-600 mb-4">You agree not to use Docuory to:</p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>Process illegal, malicious, or infringing material.</li>
          <li>Attempt to reverse engineer, hack, or disrupt the website.</li>
          <li>Use automated scripts (bots) to abuse the service or overload our servers.</li>
        </ul>
      </section>

      <section id="intellectual-property" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Intellectual Property</h2>
        <p className="text-gray-600 mb-4">
          All content, branding, and code on Docuory (excluding your documents) are the intellectual property of CodEarn Tech and are protected by copyright laws.
        </p>
        <p className="text-gray-600">
          <strong>Your Files:</strong> We claim no ownership over the files you process. Since we never receive your files, your intellectual property remains entirely yours.
        </p>
      </section>

      <section id="disclaimers" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Disclaimers</h2>
        <p className="text-gray-600 mb-4">
          Docuory is provided without warranties of any kind, either express or implied. While we strive for perfection, we do not guarantee that the service will be uninterrupted, error-free, or that the output will meet every external portal's specific requirements.
        </p>
        <p className="text-gray-600">
          We are not liable for any file corruption or data loss that may occur during processing. Always keep a backup of your original documents.
        </p>
      </section>

      <section id="liability" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Limitation of Liability</h2>
        <p className="text-gray-600">
          To the maximum extent permitted by law, CodEarn Tech shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use of the service.
        </p>
      </section>

      <section id="governing-law" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Governing Law</h2>
        <p className="text-gray-600">
          These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which CodEarn Tech operates, without regard to its conflict of law provisions.
        </p>
      </section>

      <section id="contact" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Contact Information</h2>
        <p className="text-gray-600">
          For any questions regarding these Terms, please contact us at:
          <br />
          <strong>Email:</strong> legal@codearntech.com
        </p>
      </section>

    </LegalLayout>
  );
}