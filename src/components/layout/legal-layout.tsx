import Link from "next/link";
import { ArrowLeft, ShieldCheck, FileText } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export function LegalLayout({
  title,
  lastUpdated,
  sections,
  children,
}: {
  title: string;
  lastUpdated: string;
  sections: { id: string; title: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />
      
      <main className="flex-1 pt-28 pb-20">
        <div className="container-page max-w-6xl mx-auto">
          
          {/* Header */}
          <div className="mb-12 border-b border-gray-200 pb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary mb-6 transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Link>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{title}</h1>
            </div>
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal-500" /> Last Updated: {lastUpdated}
            </p>
          </div>

          {/* Two Column Layout */}
          <div className="grid md:grid-cols-[250px_1fr] gap-12 items-start">
            
            {/* Sticky Table of Contents (Desktop only) */}
            <aside className="hidden md:block sticky top-28">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">On this page</h3>
              <nav className="space-y-1 border-l border-gray-200">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block border-l-2 border-transparent px-4 py-2 text-sm text-gray-600 hover:text-primary hover:border-primary transition-all -ml-px"
                  >
                    {section.title}
                  </a>
                ))}
              </nav>
            </aside>

            {/* Content */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 md:p-10 shadow-sm">
              <div className="prose prose-sm md:prose-base prose-gray max-w-none">
                {children}
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}