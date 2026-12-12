"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TOOL_COUNTS } from "@/lib/tool-counts";
import { 
  Search, UploadCloud, ArrowRight, Sparkles, CheckCircle2, 
  Shield, Zap, X, FileText 
} from "lucide-react";
import { TOOLS } from "@/lib/tools-config"; // Apne tools ke array ka path check kar lein
import { Reveal } from "@/components/common/reveal";
import { cn } from "@/lib/utils";

const POPULAR_TOOLS = ["merge-pdf", "compress-pdf", "pdf-to-word", "image-to-pdf", "security-protect-pdf"];

export function Hero() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // 🔥 SUPER FAST REAL-TIME SEARCH (useMemo for 0ms lag)
  const searchResults = useMemo(() => {
    if (searchQuery.trim() === "") return [];
    const query = searchQuery.toLowerCase();
    
    // Agar aapke paas Convert aur Security Tools alag arrays mein hain, to unhe yahan combine kar lein
    // e.g., const allTools = [...TOOLS, ...SECURITY_TOOLS];
    return TOOLS.filter((tool) => 
      tool.title.toLowerCase().includes(query) || 
      tool.description.toLowerCase().includes(query) ||
      tool.category.toLowerCase().includes(query)
    ).slice(0, 6); // Top 6 results
  }, [searchQuery]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Drag & Drop Logic
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // 🔥 User file drop kare to seedha Convert Studio par bhejien
      router.push("/convert-studio");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      router.push("/convert-studio");
    }
  };

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24 bg-[#F8FAFC]">
      {/* Background Magic */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(37,99,235,0.08),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,24,40,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,24,40,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      </div>

      <div className="container-page max-w-6xl mx-auto">
        
        {/* 2-Column Grid */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: Text & Search */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/80 px-4 py-1.5 text-xs sm:text-sm font-medium text-gray-600 shadow-sm backdrop-blur-md mb-6">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>{TOOL_COUNTS.total}+ Tools. 100% Free. No Signup.</span>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="font-heading text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl leading-[1.1]">
                Search. Drop. <br className="hidden sm:block" />
                <span className="bg-gradient-to-r from-primary via-blue-600 to-teal-500 bg-clip-text text-transparent">
                  Done.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-5 max-w-lg text-base text-gray-600 sm:text-lg">
                Your complete document workspace. Find the perfect tool or drop your file to convert, edit, and secure it instantly.
              </p>
            </Reveal>

            {/* THE SMART SEARCH BAR */}
            <Reveal delay={240} className="w-full mt-8 relative z-50">
              <div ref={searchRef} className="relative w-full">
                <div className="flex items-center rounded-2xl bg-white px-4 py-3.5 shadow-lg shadow-gray-200/50 border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/50 transition-all">
                  <Search className="h-5 w-5 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    placeholder={`Search ${TOOL_COUNTS.total}+ tools (e.g., 'Compress', 'Word to PDF')...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent px-3 text-sm md:text-base text-gray-900 outline-none placeholder:text-gray-400"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")} className="p-1 hover:bg-gray-100 rounded-full text-gray-400">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Real-time Search Results Dropdown */}
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl animate-in fade-in slide-in-from-top-2 max-h-[350px] overflow-y-auto">
                    {searchResults.map((tool) => {
                      const Icon = tool.icon;
                      return (
                        <Link
                          key={tool.slug}
                          href={`/tools/${tool.slug}`}
                          onClick={() => setSearchQuery("")}
                          className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-gray-50 transition-colors group"
                        >
                          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", tool.color)}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="text-left flex-1 min-w-0">
                            <p className="font-semibold text-sm text-gray-900 truncate group-hover:text-primary transition-colors">{tool.title}</p>
                            <p className="text-xs text-gray-500 truncate">{tool.description}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-primary transition-colors" />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </Reveal>

            {/* Popular Tags */}
            <Reveal delay={320} className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-1">Popular:</span>
              {POPULAR_TOOLS.map((slug) => {
                const tool = TOOLS.find(t => t.slug === slug);
                if (!tool) return null;
                return (
                  <Link
                    key={slug}
                    href={`/tools/${slug}`}
                    className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 shadow-sm transition-all hover:border-primary/40 hover:text-primary hover:shadow-md"
                  >
                    {tool.title}
                  </Link>
                );
              })}
            </Reveal>

          </div>

          {/* RIGHT COLUMN: The Dropzone */}
          <Reveal delay={200} className="w-full h-full min-h-[400px] flex items-center justify-center relative">
            {/* Decorative elements */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-teal-500/5 rounded-3xl transform rotate-3 scale-105 -z-10 blur-xl"></div>
            
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={cn(
                "relative flex flex-col items-center justify-center w-full h-full min-h-[380px] rounded-3xl border-2 border-dashed p-8 transition-all duration-300 cursor-pointer overflow-hidden",
                isDragging 
                  ? "border-primary bg-primary/5 scale-[1.02] shadow-2xl shadow-primary/20" 
                  : "border-gray-300 bg-white/60 backdrop-blur-sm hover:border-primary/50 hover:bg-white"
              )}
            >
              <input
                type="file"
                onChange={handleFileSelect}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 z-20"
                title=""
              />
              
              {/* Animated Background pattern inside dropzone */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.04)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

              <div className={cn(
                "relative z-10 flex h-24 w-24 items-center justify-center rounded-full mb-6 transition-all duration-300",
                isDragging ? "bg-primary text-white scale-110 shadow-lg shadow-primary/30" : "bg-primary/5 text-primary group-hover:scale-105"
              )}>
                <UploadCloud className="h-10 w-10" />
              </div>
              
              <h3 className="relative z-10 text-2xl font-bold text-gray-900 mb-2">
                {isDragging ? "Drop it like it's hot! 🔥" : "Drag & Drop File Here"}
              </h3>
              
              <p className="relative z-10 text-sm text-gray-500 mb-6 text-center max-w-[250px]">
                Upload PDF, Word, Images, or Excel to auto-detect the best tools.
              </p>
              
              <div className="relative z-10 inline-flex h-10 items-center justify-center rounded-xl bg-gray-900 px-6 text-sm font-semibold text-white shadow-md hover:bg-gray-800 transition-colors pointer-events-none">
                Or Click to Browse
              </div>
              
              <div className="relative z-10 mt-6 flex items-center gap-4 text-xs font-medium text-gray-400">
                <span className="flex items-center gap-1"><Shield className="h-3.5 w-3.5 text-teal-500" /> Secure</span>
                <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-blue-500" /> Fast</span>
                <span className="flex items-center gap-1"><FileText className="h-3.5 w-3.5 text-orange-500" /> No Limits</span>
              </div>
            </div>
          </Reveal>

        </div>
      </div>
    </section>
  );
}