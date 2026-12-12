import Link from "next/link";
import { ChevronRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Tool, TOOLS } from "@/lib/tools-config"; // 🔥 TOOLS import kiya
import { AdSlot } from "@/components/ads/ad-slot";
import { PrivacyTrustLine } from "@/components/common/privacy-trust-line";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function ToolLayout({
  tool,
  children,
}: {
  tool: Tool;
  children: React.ReactNode;
}) {
  const Icon = tool.icon;
  const midSlot = process.env.NEXT_PUBLIC_AD_SLOT_INARTICLE;
  const bottomSlot = process.env.NEXT_PUBLIC_AD_SLOT_HORIZONTAL;

  // 🔥 FETCH REAL RELATED TOOLS DATA
  const relatedToolsData = tool.related
    .map((slug) => TOOLS.find((t) => t.slug === slug))
    .filter((t): t is Tool => t !== undefined);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1">
        {/* HERO */}
        <section className="border-b border-gray-200 bg-white pt-24 pb-12">
          <div className="container-page">
            
            {/* 🔥 Semantic Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-sm font-medium text-gray-500">
                <li>
                  <Link href="/" className="transition-colors hover:text-primary">Home</Link>
                </li>
                <li><ChevronRight className="h-4 w-4" aria-hidden="true" /></li>
                <li>
                  <Link href="/tools" className="transition-colors hover:text-primary">Tools</Link>
                </li>
                <li><ChevronRight className="h-4 w-4" aria-hidden="true" /></li>
                <li aria-current="page" className="text-gray-900">{tool.title}</li>
              </ol>
            </nav>

            <div className="flex flex-col items-center text-center">
              <div
                className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm ${tool.color}`}
              >
                <Icon className="h-8 w-8" aria-hidden="true" />
              </div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
                {tool.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base text-gray-600 sm:text-lg">
                {tool.description}
              </p>
            </div>
          </div>
        </section>

        {/* WORKSPACE */}
        <section className="relative z-10 -mt-6">
          <div className="container-page">
            <div className="mb-4 flex items-center justify-center px-3 sm:px-4">
              <div className="relative max-w-full overflow-hidden rounded-full border border-gray-200/80 bg-white/95 px-3.5 py-1 text-[11px] shadow-xs backdrop-blur-xs sm:px-4 sm:text-xs">
                <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-1000 ease-out hover:translate-x-full" />
                <PrivacyTrustLine variant="text" className="mt-0" />
              </div>
            </div>

            <div className="mx-auto max-w-4xl rounded-3xl border border-gray-200 bg-white p-6 shadow-xl shadow-gray-200/50 sm:p-10">
              {children}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="border-b border-gray-100 bg-white py-16 md:py-24">
          <div className="container-page">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold text-gray-900">How to {tool.title}</h2>
              <p className="mt-2 text-gray-500">Three simple steps to get your work done.</p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {tool.steps.map((step, i) => (
                <div
                  key={i}
                  className="relative flex flex-col items-center rounded-2xl border border-gray-100 bg-gray-50 p-6 text-center"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-white shadow-md">
                    {i + 1}
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-gray-900">{step.title}</h3>
                  <p className="text-gray-600">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MID-ARTICLE AD */}
        <section className="bg-[#F8FAFC]">
          <div className="container-page max-w-4xl py-5">
            <AdSlot
              slot={midSlot}
              format="auto"
              layout="in-article"
              label="Advertisement"
              minHeight={120}
            />
          </div>
        </section>

        {/* KEY FEATURES */}
        <section className="bg-[#F8FAFC] py-16">
          <div className="container-page max-w-4xl">
            <div className="flex flex-col items-center gap-10 rounded-3xl border border-gray-200 bg-white p-8 shadow-sm md:flex-row md:p-12">
              <div className="flex-1">
                <h2 className="mb-6 text-2xl font-bold text-gray-900">
                  Why use our {tool.title} tool?
                </h2>
                <ul className="space-y-4">
                  {tool.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-green-500" aria-hidden="true" />
                      <span className="font-medium text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex w-full justify-center md:w-1/3">
                <div className="flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-teal-400/20">
                  <ShieldCheck className="h-20 w-20 text-primary" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-gray-100 bg-white py-16 md:py-24">
          <div className="container-page max-w-3xl">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-bold text-gray-900">Frequently Asked Questions</h2>
              <p className="mt-2 text-gray-500">
                Everything you need to know about the {tool.title} tool.
              </p>
            </div>

            <Accordion className="w-full">
              {tool.faqs.map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border-gray-200">
                  <AccordionTrigger className="text-left font-semibold text-gray-900 hover:text-primary hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-gray-600">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* BOTTOM AD */}
        <section className="bg-white">
          <div className="container-page max-w-3xl py-5">
            <AdSlot
              slot={bottomSlot}
              format="horizontal"
              label="Advertisement"
              minHeight={90}
            />
          </div>
        </section>

        {/* 🔥 RELATED TOOLS (UPDATED WITH REAL DATA) */}
        {relatedToolsData.length > 0 && (
          <section className="border-t border-gray-200 bg-[#F8FAFC] py-16">
            <div className="container-page">
              <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">Explore Related Tools</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
                {relatedToolsData.map((relTool) => {
                  const RelIcon = relTool.icon;
                  return (
                    <Link
                      key={relTool.slug}
                      href={`/tools/${relTool.slug}`}
                      className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5"
                    >
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${relTool.color}`}>
                        <RelIcon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 group-hover:text-primary transition-colors truncate">
                          {relTool.title}
                        </h3>
                        <p className="text-xs text-gray-500 truncate">{relTool.description}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}