"use client";

import { useState, useMemo } from "react";
import { Search, X, HelpCircle, MessageSquare, Shield, FileText, Zap } from "lucide-react";
import { Reveal } from "@/components/common/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

// FAQs Data
const ALL_FAQS = [
  { category: "General", q: "Are my files uploaded to a server?", a: "No. Docuory processes files entirely in your browser. Your files never leave your device, and nothing is stored on our servers." },
  { category: "General", q: "Is Docuory free?", a: "Yes. All core tools are free to use with no signup, no watermark, and no hidden fees." },
  { category: "General", q: "What is the maximum file size?", a: "It depends on your device's memory, but most modern browsers handle files up to 100 MB each comfortably." },
  { category: "General", q: "Which browsers are supported?", a: "Docuory works on all modern browsers — Chrome, Edge, Firefox, and Safari." },
  { category: "Merge PDF", q: "How do I merge PDF files?", a: "Upload your PDFs, drag them into the order you want, and click 'Merge'. It's instant and secure." },
  { category: "Merge PDF", q: "Will merging reduce the quality?", a: "No. Our engine merges the original pages without re-encoding, preserving 100% quality." },
  { category: "Merge PDF", q: "Can I merge password-protected PDFs?", a: "You must unlock them first. Our tool will show an error if a file is encrypted." },
  { category: "Security", q: "How does AES-256 encryption work?", a: "We use the browser's native Web Crypto API to encrypt your file locally before you download it." },
  { category: "Security", q: "Is my password saved anywhere?", a: "Absolutely not. The password is used locally in your browser and is never sent over the internet." },
  { category: "Security", q: "What is 'True Redaction'?", a: "Unlike black boxes that just cover text, our redaction tool permanently deletes the underlying text data from the PDF." },
  { category: "Convert", q: "Does PDF to Word preserve formatting?", a: "We use advanced parsing to keep paragraphs, tables, and basic styling intact, though complex layouts may vary." },
  { category: "Convert", q: "Can I convert scanned PDFs to text?", a: "For scanned PDFs, you need our 'OCR (Searchable PDF)' tool which extracts text from images." },
];

const ICONS: Record<string, any> = {
  General: HelpCircle, "Merge PDF": FileText, Security: Shield, Convert: Zap,
};

export function FAQ() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const cats = Array.from(new Set(ALL_FAQS.map((f) => f.category)));
    return ["All", ...cats];
  }, []);

  const filteredFaqs = useMemo(() => {
    return ALL_FAQS.filter((faq) => {
      const matchesSearch = faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || faq.a.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === "All" || faq.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  // 🔥 FIX: Split FAQs into 2 separate columns to prevent empty space stretching
  const mid = Math.ceil(filteredFaqs.length / 2);
  const leftColumn = filteredFaqs.slice(0, mid);
  const rightColumn = filteredFaqs.slice(mid);

  return (
    <section id="faq" className="border-t border-gray-200 bg-[#F8FAFC] py-16 md:py-24">
      <div className="container-page max-w-6xl mx-auto">
        
        {/* Header & Search (Same as before) */}
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary mb-4">
              <MessageSquare className="h-3.5 w-3.5" /> Help Center
            </span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900">
              Frequently Asked Questions
            </h2>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="max-w-3xl mx-auto mb-10 space-y-6">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search for answers (e.g., 'password', 'merge')..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-12 text-sm md:text-base text-gray-900 shadow-sm outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide md:justify-center md:flex-wrap">
              {categories.map((cat) => {
                const Icon = ICONS[cat] || HelpCircle;
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs md:text-sm font-semibold transition-all",
                      isActive ? "bg-gray-900 text-white shadow-md" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                    )}
                  >
                    {cat !== "All" && <Icon className={cn("h-4 w-4", isActive ? "text-white" : "text-gray-400")} />}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* 🔥 FIXED MASONRY LAYOUT (Flex Columns) */}
        <Reveal delay={200}>
          {filteredFaqs.length > 0 ? (
            <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-start">
              
              {/* Left Column */}
              <div className="w-full md:w-1/2 flex flex-col gap-4">
                {leftColumn.map((faq, i) => (
                  <FAQItem key={`left-${i}`} faq={faq} index={i} />
                ))}
              </div>

              {/* Right Column */}
              <div className="w-full md:w-1/2 flex flex-col gap-4">
                {rightColumn.map((faq, i) => (
                  <FAQItem key={`right-${i}`} faq={faq} index={i + mid} />
                ))}
              </div>

            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 max-w-2xl mx-auto shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mx-auto mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">No results found</h3>
              <p className="text-gray-500 mt-2 max-w-sm mx-auto">We couldn't find any answers for "{searchQuery}".</p>
              <button onClick={() => { setSearchQuery(""); setActiveCategory("All"); }} className="mt-6 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-primary/90">
                Clear Search
              </button>
            </div>
          )}
        </Reveal>

      </div>
    </section>
  );
}

// 🔥 Extracted FAQ Item Component for cleaner code
function FAQItem({ faq, index }: { faq: any, index: number }) {
  return (
    <Accordion  className="w-full">
      <AccordionItem 
        value={`item-${index}`} 
        className="border border-gray-200 bg-white rounded-xl px-5 shadow-sm transition-all data-[state=open]:border-primary/30 data-[state=open]:shadow-md"
      >
        <AccordionTrigger className="text-left font-semibold text-sm md:text-[15px] text-gray-900 hover:text-primary hover:no-underline py-5">
          {faq.q}
        </AccordionTrigger>
        <AccordionContent className="text-gray-600 text-sm leading-relaxed pb-5">
          {faq.a}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}