import type { Metadata } from "next";
import { LegalLayout } from "@/components/layout/legal-layout";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";
export const metadata: Metadata = {
  title: "Privacy Policy — Docuory",
  description: "Learn how Docuory (by CodEarn Tech) handles your data. We process files 100% locally in your browser. No uploads, no tracking.",
  alternates: { canonical: `${SITE}/privacy` },
};

const SECTIONS = [
  { id: "introduction", title: "1. Introduction" },
  { id: "local-processing", title: "2. 100% Local Processing" },
  { id: "information-we-collect", title: "3. Information We Collect" },
  { id: "how-we-use", title: "4. How We Use Information" },
  { id: "cookies", title: "5. Cookies & Analytics" },
  { id: "third-party", title: "6. Third-Party Services" },
  { id: "your-rights", title: "7. Your Privacy Rights" },
  { id: "children", title: "8. Children's Privacy" },
  { id: "changes", title: "9. Changes to this Policy" },
  { id: "contact", title: "10. Contact Us" },
];

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="December 10, 2026" sections={SECTIONS}>
      
      <section id="introduction" className="scroll-mt-28">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Introduction</h2>
        <p className="text-gray-600 mb-4">
          Docuory is a document productivity platform operated by <strong>CodEarn Tech</strong> ("we", "us", or "our"). We are committed to protecting your privacy. This Privacy Policy explains how we handle your information when you use our website and tools.
        </p>
        <p className="text-gray-600">
          By using Docuory, you agree to the practices described in this policy.
        </p>
      </section>

      <section id="local-processing" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">2. 100% Local Processing (The Docuory Difference)</h2>
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-5 mb-4">
          <p className="text-teal-800 font-medium">
            <strong>Your files never leave your device.</strong> Unlike other platforms, Docuory processes your PDFs, images, and documents entirely within your web browser using WebAssembly and client-side scripts.
          </p>
        </div>
        <p className="text-gray-600">
          Because processing happens locally, we do not upload, store, or have access to the contents of your files. Your documents are not transmitted to our servers or any third-party servers during the processing phase.
        </p>
      </section>

      <section id="information-we-collect" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Information We Collect</h2>
        <p className="text-gray-600 mb-4">While we do not collect your documents, we may collect limited information to ensure the website functions properly:</p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li><strong>Usage Data:</strong> Anonymous data such as browser type, device type, and pages visited (to improve our service).</li>
          <li><strong>Contact Information:</strong> If you contact us via our form, we collect your name and email to respond to your inquiry.</li>
          <li><strong>Cookies:</strong> Essential cookies required for the website to function (see Section 5).</li>
        </ul>
      </section>

      <section id="how-we-use" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">4. How We Use Information</h2>
        <p className="text-gray-600 mb-4">We use the limited information we collect to:</p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>Provide and maintain our services.</li>
          <li>Respond to support requests and inquiries.</li>
          <li>Monitor and analyze usage trends to improve user experience.</li>
          <li>Ensure the security and integrity of our platform.</li>
        </ul>
      </section>

      <section id="cookies" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Cookies & Analytics</h2>
        <p className="text-gray-600 mb-4">
          We use strictly necessary cookies to ensure the website works correctly (e.g., remembering your UI preferences). We may also use privacy-friendly analytics to understand aggregate usage.
        </p>
        <p className="text-gray-600">
          We do not use intrusive tracking cookies or sell your browsing data to advertisers.
        </p>
      </section>

      <section id="third-party" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Third-Party Services</h2>
        <p className="text-gray-600 mb-4">We rely on trusted providers to host our website infrastructure:</p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li><strong>Vercel:</strong> For website hosting and deployment.</li>
          <li><strong>Hostinger:</strong> For domain management.</li>
        </ul>
        <p className="text-gray-600 mt-4">
          These providers may collect standard server logs (like IP addresses) as part of normal web hosting operations, subject to their own privacy policies.
        </p>
      </section>

      <section id="your-rights" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Your Privacy Rights (GDPR & CCPA)</h2>
        <p className="text-gray-600 mb-4">
          Depending on your location (e.g., EU, UK, California), you may have rights regarding your personal data, including the right to access, correct, or delete the information we hold about you.
        </p>
        <p className="text-gray-600">
          To exercise these rights, please contact us at <strong>privacy@codearntech.com</strong>.
        </p>
      </section>

      <section id="children" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Children's Privacy</h2>
        <p className="text-gray-600">
          Docuory does not knowingly collect personal information from children under 13. If you believe a child has provided us with personal data, please contact us immediately.
        </p>
      </section>

      <section id="changes" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Changes to this Policy</h2>
        <p className="text-gray-600">
          We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last Updated" date.
        </p>
      </section>

      <section id="contact" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Contact Us</h2>
        <p className="text-gray-600">
          If you have any questions about this Privacy Policy, please contact us at:
          <br />
          <strong>Email:</strong> privacy@codearntech.com
          <br />
          <strong>Operator:</strong> CodEarn Tech
        </p>
      </section>

    </LegalLayout>
  );
}