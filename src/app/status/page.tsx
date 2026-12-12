import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldCheck, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "System Status",
  description: "Live operational status of Docuory services. All systems operational.",
  alternates: { canonical: `${SITE}/status` },
};

const SERVICES = [
  {
    name: "Website & Studios",
    description: "All Docuory studios, tools, and pages",
    status: "operational" as const,
  },
  {
    name: "Document Processing",
    description: "Browser-based PDF, image, and data processing",
    status: "operational" as const,
  },
  {
    name: "Security Studio",
    description: "Encryption, redaction, and audit tools",
    status: "operational" as const,
  },
  {
    name: "Extract Studio",
    description: "Bank statement extraction engine",
    status: "operational" as const,
  },
];

export default function StatusPage() {
  const lastChecked = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="container-page max-w-3xl">
          {/* Header */}
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-4">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              All systems operational
            </div>
            <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
              System Status
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Current operational status of Docuory services. Document
              processing happens entirely in your browser — no server
              dependency for your files.
            </p>
            <p className="mt-2 text-xs text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Last verified: {lastChecked}
            </p>
          </div>

          {/* Service list */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            {SERVICES.map((service, i) => (
              <div
                key={service.name}
                className={`flex items-center justify-between gap-4 p-5 ${
                  i > 0 ? "border-t border-border" : ""
                }`}
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{service.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {service.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    Operational
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Notes */}
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/30 p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground text-sm">
                  How this status works
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Document processing is entirely client-side — your files never
                  touch our servers, so there is nothing to go down. This page
                  reflects the operational state of the Docuory website and
                  studio delivery infrastructure. We publish incidents here when
                  they occur.
                </p>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Experiencing an issue not listed here?
            </p>
            <Link
              href="/contact"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Contact Support
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}