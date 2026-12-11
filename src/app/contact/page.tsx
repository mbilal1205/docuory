import type { Metadata } from "next";
import { ContactForm } from "../../components/contact/contact-form";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Mail, Clock, HelpCircle, AlertCircle, ExternalLink } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/common/reveal";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Contact Us — Support & Enterprise Inquiries | Docuory",
  description: "Need help with a PDF tool? Contact Docuory support or reach out to CodEarn Tech for enterprise solutions.",
  alternates: { canonical: `${SITE}/contact` },
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <section className="relative py-12 md:py-16 text-center">
          <div className="container-page max-w-3xl mx-auto">
            <Reveal>
              <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight mb-4">We're here to help.</h1>
              <p className="text-lg text-muted-foreground">Whether you have a question, need support, or want to give feedback, our team is ready to listen.</p>
            </Reveal>
          </div>
        </section>

        <section className="container-page max-w-6xl mx-auto py-8">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
            <div className="lg:col-span-3">
              <ContactForm />
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
                <h3 className="text-lg font-bold mb-6">Other ways to reach us</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary"><Mail className="h-5 w-5" /></div>
                    <div>
                      <h4 className="font-semibold text-sm">Email Support</h4>
                      <a href="mailto:support@docuory.com" className="text-sm text-primary hover:underline">support@docuory.com</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary"><Clock className="h-5 w-5" /></div>
                    <div>
                      <h4 className="font-semibold text-sm">Response Time</h4>
                      <p className="text-sm text-muted-foreground">Usually within 24-48 hours (Mon-Fri).</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary"><HelpCircle className="h-5 w-5" /></div>
                    <div>
                      <h4 className="font-semibold text-sm">Help Center</h4>
                      <Link href="/#faq" className="text-sm text-primary hover:underline">Browse our FAQs</Link>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white p-6 md:p-8">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700 mb-4">
                  <AlertCircle className="h-3.5 w-3.5" /> Urgent / Enterprise
                </div>
                <h3 className="text-xl font-bold mb-2">Need immediate assistance?</h3>
                <p className="text-sm text-gray-600 mb-6">For critical issues or enterprise inquiries, contact our parent company <strong>CodEarn Tech</strong> directly.</p>
                <Link href="https://codearntech.com/contact" target="_blank" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                  Contact CodEarn Tech <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}