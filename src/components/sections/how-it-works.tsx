"use client";

import { UploadCloud, Zap, ShieldCheck, Download, Wand2, Search } from "lucide-react";
import { Reveal } from "@/components/common/reveal";
import { cn } from "@/lib/utils";
import { TOOL_COUNTS } from "@/lib/tool-counts";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-16 md:py-24 bg-white overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="container-page relative z-10 max-w-5xl mx-auto">
        
        {/* Section Header */}
        <Reveal>
          <div className="mx-auto max-w-3xl text-center mb-10 md:mb-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4 md:mb-6">
              <Zap className="h-4 w-4" /> The 2-Second Workflow
            </div>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900">
              Done in <span className="text-primary">2 Seconds.</span> <br className="hidden sm:block" />
              Literally.
            </h2>
            <p className="mt-3 md:mt-4 text-base md:text-lg text-gray-600">
              No waiting. No uploading. No signups. Just drop your file and let our smart engine do the magic.
            </p>
          </div>
        </Reveal>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-6">
          
          {/* Card 1: Big Dropzone */}
          <Reveal delay={100} className="md:col-span-2">
            <div className="group relative h-full flex flex-col justify-between rounded-2xl md:rounded-3xl border border-gray-200 bg-white p-5 md:p-8 shadow-sm transition-all hover:shadow-xl hover:border-primary/30 overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity hidden md:block">
                <UploadCloud className="w-32 h-32" />
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2 md:mb-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-blue-100 text-blue-600 font-bold text-sm md:text-lg">1</div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-900">Upload or Search</h3>
                </div>
                <p className="text-sm md:text-base text-gray-600 md:max-w-sm">
                 Drag & drop any PDF, Image, or Word file. Or search from our {TOOL_COUNTS.total}+ tools directly.
                </p>
              </div>

              {/* Mockup (Hidden on Mobile to save space) */}
              <div className="hidden md:flex relative z-10 mt-6 items-center gap-3 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-4 transition-colors group-hover:border-blue-400 group-hover:bg-blue-50">
                <Search className="h-5 w-5 text-blue-500" />
                <div className="h-2 w-32 bg-blue-200 rounded-full"></div>
                <div className="ml-auto rounded-md bg-white px-3 py-1 text-xs font-bold text-blue-600 shadow-sm">Or Drop File</div>
              </div>
            </div>
          </Reveal>

          {/* Card 2: The 2-Second Speed */}
          <Reveal delay={200}>
            <div className="group relative h-full flex flex-col justify-between rounded-2xl md:rounded-3xl border border-gray-200 bg-gradient-to-br from-primary/5 to-blue-50 p-5 md:p-8 shadow-sm transition-all hover:shadow-xl hover:border-primary/30 overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2 md:mb-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-orange-100 text-orange-600 font-bold text-sm md:text-lg">2</div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-900">Lightning Fast</h3>
                </div>
                <p className="text-sm md:text-base text-gray-600">
                  Our browser-first engine processes files instantly.
                </p>
              </div>

              <div className="relative z-10 mt-4 md:mt-6 flex items-center md:flex-col md:justify-center gap-3 md:gap-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl md:text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-primary">2</span>
                  <span className="text-xl md:text-3xl font-bold text-primary">s</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-[10px] md:text-xs font-bold text-orange-600 uppercase tracking-wider md:mt-2">
                  <Zap className="h-3 w-3" /> Average
                </span>
              </div>
            </div>
          </Reveal>

          {/* Card 3: 100% Privacy */}
          <Reveal delay={300}>
            <div className="group relative h-full flex flex-col justify-between rounded-2xl md:rounded-3xl border border-gray-200 bg-white p-5 md:p-8 shadow-sm transition-all hover:shadow-xl hover:border-teal-500/30 overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2 md:mb-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-teal-100 text-teal-600 font-bold text-sm md:text-lg">3</div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-900">100% Secure</h3>
                </div>
                <p className="text-sm md:text-base text-gray-600">
                  Files never leave your device. Processed locally.
                </p>
              </div>

              <div className="relative z-10 mt-4 md:mt-6 flex items-center gap-3 rounded-xl bg-teal-50 p-3 md:p-4 border border-teal-100">
                <ShieldCheck className="h-6 w-6 md:h-8 md:w-8 text-teal-500 shrink-0" />
                <div>
                  <p className="text-xs md:text-sm font-bold text-teal-900">Zero Uploads</p>
                  <p className="text-[10px] md:text-xs text-teal-700">Your privacy is absolute.</p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Card 4: Smart Magic & Export */}
          <Reveal delay={400} className="md:col-span-2">
            <div className="group relative h-full flex flex-col justify-between rounded-2xl md:rounded-3xl border border-gray-200 bg-white p-5 md:p-8 shadow-sm transition-all hover:shadow-xl hover:border-purple-500/30 overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity hidden md:block">
                <Wand2 className="w-32 h-32 text-purple-600" />
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2 md:mb-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-purple-100 text-purple-600 font-bold text-sm md:text-lg">4</div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-900">Smart Magic & Export</h3>
                </div>
                <p className="text-sm md:text-base text-gray-600 md:max-w-md">
                  Our AI detects what needs to be done. Hit download and get your perfect file instantly.
                </p>
              </div>

              {/* Tags (Made scrollable on mobile) */}
              <div className="relative z-10 mt-4 md:mt-6 flex flex-wrap gap-2">
                {[
                  { name: "Convert", color: "bg-blue-100 text-blue-700" },
                  { name: "Compress", color: "bg-green-100 text-green-700" },
                  { name: "Security", color: "bg-red-100 text-red-700" },
                  { name: "Export", color: "bg-gray-100 text-gray-700" }
                ].map((tool, i) => (
                  <span key={i} className={cn("rounded-lg px-2.5 py-1 md:px-3 md:py-1.5 text-[10px] md:text-xs font-bold", tool.color)}>
                    {tool.name}
                  </span>
                ))}
                <span className="rounded-lg px-2.5 py-1 md:px-3 md:py-1.5 text-[10px] md:text-xs font-bold bg-gray-900 text-white flex items-center gap-1 shadow-md">
                  <Download className="h-3 w-3" /> Download
                </span>
              </div>
            </div>
          </Reveal>

        </div>
      </div>
    </section>
  );
}