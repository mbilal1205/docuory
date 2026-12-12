import type { Metadata } from "next";
import { LegalLayout } from "@/components/layout/legal-layout";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn how Docuory (by CodEarn Tech) handles your data. Files are processed 100% locally in your browser. No uploads, no tracking of document content.",
  alternates: { canonical: `${SITE}/privacy` },
};

const SECTIONS = [
  { id: "introduction", title: "1. Introduction" },
  { id: "local-processing", title: "2. 100% Local Processing" },
  { id: "information-we-collect", title: "3. Information We Collect" },
  { id: "how-we-use", title: "4. How We Use Information" },
  { id: "cookies", title: "5. Cookies & Analytics" },
  { id: "third-party", title: "6. Third-Party Services & Processors" },
  { id: "ai-tools", title: "7. AI-Powered Tools" },
  { id: "your-rights", title: "8. Your Privacy Rights" },
  { id: "children", title: "9. Children's Privacy" },
  { id: "changes", title: "10. Changes to this Policy" },
  { id: "contact", title: "11. Contact Us" },
];

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      lastUpdated="December 12, 2026"
      sections={SECTIONS}
    >
      <section id="introduction" className="scroll-mt-28">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Introduction</h2>
        <p className="text-gray-600 mb-4">
          Docuory is a document productivity platform operated by{" "}
          <strong>CodEarn Tech</strong> (&quot;we&quot;, &quot;us&quot;, or
          &quot;our&quot;). We are committed to protecting your privacy. This
          Privacy Policy explains how we handle your information when you use our
          website and tools.
        </p>
        <p className="text-gray-600">
          By using Docuory, you agree to the practices described in this policy.
        </p>
      </section>

      <section id="local-processing" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          2. 100% Local Processing (The Docuory Difference)
        </h2>
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-5 mb-4">
          <p className="text-teal-800 font-medium">
            <strong>Your files never leave your device.</strong> Unlike other
            platforms, Docuory processes your PDFs, images, and documents
            entirely within your web browser using WebAssembly and client-side
            scripts.
          </p>
        </div>
        <p className="text-gray-600">
          Because processing happens locally, we do not upload, store, or have
          access to the contents of your files. Your documents are not
          transmitted to our servers or any third-party servers during the
          processing phase. When you close the browser tab, the file is removed
          from memory.
        </p>
      </section>

      <section id="information-we-collect" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          3. Information We Collect
        </h2>
        <p className="text-gray-600 mb-4">
          While we do not collect your documents, we may collect limited
          information to ensure the website functions properly:
        </p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>
            <strong>Usage Data:</strong> Anonymous data such as browser type,
            device type, pages visited, and error events (to improve our
            service). This data <strong>never</strong> includes file names,
            document content, or extracted text.
          </li>
          <li>
            <strong>Contact Information:</strong> If you contact us via our
            form, we collect your name and email to respond to your inquiry.
          </li>
          <li>
            <strong>Cookies:</strong> Cookies set by Google AdSense and Google
            Tag Manager for advertising and analytics (see Section 5).
          </li>
        </ul>
      </section>

      <section id="how-we-use" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          4. How We Use Information
        </h2>
        <p className="text-gray-600 mb-4">We use the limited information we collect to:</p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>Provide and maintain our services.</li>
          <li>Respond to support requests and inquiries.</li>
          <li>Monitor and analyze usage trends to improve user experience.</li>
          <li>Serve advertising that keeps Docuory free for everyone.</li>
          <li>Ensure the security and integrity of our platform.</li>
        </ul>
      </section>

      <section id="cookies" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          5. Cookies & Analytics
        </h2>
        <p className="text-gray-600 mb-4">
          We use the following cookies and similar technologies:
        </p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>
            <strong>Strictly necessary cookies:</strong> Required for the
            website to function (e.g., remembering UI preferences, recent
            studio).
          </li>
          <li>
            <strong>Google Tag Manager (GTM):</strong> Used to manage analytics
            tags. GTM may set cookies that identify your browser for aggregate
            analytics.
          </li>
          <li>
            <strong>Google AdSense:</strong> Used to display ads. AdSense may
            set cookies for ad personalization and frequency capping.
          </li>
        </ul>
        <p className="text-gray-600 mt-4">
          You can control cookies through your browser settings. Disabling
          cookies may affect ad personalization but will not affect document
          processing — which happens entirely in your browser and does not
          depend on cookies.
        </p>
      </section>

      <section id="third-party" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          6. Third-Party Services & Processors
        </h2>
        <p className="text-gray-600 mb-4">
          We rely on the following trusted providers. Each receives only the
          minimum data required for its role:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-3 font-semibold text-gray-900">Provider</th>
                <th className="text-left p-3 font-semibold text-gray-900">Purpose</th>
                <th className="text-left p-3 font-semibold text-gray-900">Data Received</th>
              </tr>
            </thead>
            <tbody className="text-gray-600">
              <tr className="border-t border-gray-200">
                <td className="p-3 font-medium text-gray-900">Vercel</td>
                <td className="p-3">Website hosting & CDN</td>
                <td className="p-3">Standard server logs (IP, timestamp, user agent)</td>
              </tr>
              <tr className="border-t border-gray-200">
                <td className="p-3 font-medium text-gray-900">Hostinger</td>
                <td className="p-3">Domain management</td>
                <td className="p-3">DNS records only</td>
              </tr>
              <tr className="border-t border-gray-200">
                <td className="p-3 font-medium text-gray-900">Google Tag Manager</td>
                <td className="p-3">Analytics container</td>
                <td className="p-3">Page views, anonymous events</td>
              </tr>
              <tr className="border-t border-gray-200">
                <td className="p-3 font-medium text-gray-900">Google AdSense</td>
                <td className="p-3">Advertising</td>
                <td className="p-3">Ad requests, cookie-based personalization</td>
              </tr>
              <tr className="border-t border-gray-200">
                <td className="p-3 font-medium text-gray-900">Newsletter provider</td>
                <td className="p-3">Email delivery</td>
                <td className="p-3">Email address (only if you subscribe)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-gray-600 mt-4">
          These providers may collect standard server logs (like IP addresses)
          as part of normal operations, subject to their own privacy policies.
          <strong> None of them ever receive your document contents.</strong>
        </p>
      </section>

      <section id="ai-tools" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          7. AI-Powered Tools
        </h2>
        <p className="text-gray-600 mb-4">
          Some tools (such as AI-powered PDF summarization) send the specific
          text you choose to submit to OpenAI for processing. This is{" "}
          <strong>always opt-in</strong> — no data is sent to any AI provider
          unless you explicitly run an AI tool on your document.
        </p>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li>
            <strong>What is sent:</strong> Only the text you submit to the AI
            tool.
          </li>
          <li>
            <strong>What is not sent:</strong> Any other files in your session,
            unrelated documents, or your browsing activity.
          </li>
          <li>
            <strong>Retention:</strong> Subject to OpenAI&apos;s API policies
            (see OpenAI&apos;s privacy policy).
          </li>
        </ul>
        <p className="text-gray-600 mt-4">
          All non-AI tools on Docuory (the vast majority) process data
          entirely client-side and never contact OpenAI or any other AI
          provider.
        </p>
      </section>

      <section id="your-rights" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          8. Your Privacy Rights (GDPR & CCPA)
        </h2>
        <p className="text-gray-600 mb-4">
          Depending on your location (e.g., EU, UK, California), you may have
          rights regarding your personal data, including the right to access,
          correct, or delete the information we hold about you.
        </p>
        <p className="text-gray-600">
          To exercise these rights, please contact us at{" "}
          <strong>privacy@codearntech.com</strong> or our Data Protection
          Officer at <strong>dpo@codearntech.com</strong>.
        </p>
      </section>

      <section id="children" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          9. Children&apos;s Privacy
        </h2>
        <p className="text-gray-600">
          Docuory does not knowingly collect personal information from children
          under 13. If you believe a child has provided us with personal data,
          please contact us immediately.
        </p>
      </section>

      <section id="changes" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          10. Changes to this Policy
        </h2>
        <p className="text-gray-600">
          We may update this Privacy Policy from time to time. We will notify
          you of any material changes by posting the new policy on this page and
          updating the &quot;Last Updated&quot; date.
        </p>
      </section>

      <section id="contact" className="scroll-mt-28 mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Contact Us</h2>
        <p className="text-gray-600">
          If you have any questions about this Privacy Policy, please contact us at:
          <br />
          <strong>Email:</strong> privacy@codearntech.com
          <br />
          <strong>DPO:</strong> dpo@codearntech.com
          <br />
          <strong>Operator:</strong> CodEarn Tech
        </p>
      </section>
    </LegalLayout>
  );
}