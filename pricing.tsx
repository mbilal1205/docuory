"use client";

import { useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { ArrowRight, FileUp, Lock, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/common/reveal";
import { cn } from "@/lib/utils";

const QUICK_TOOLS = [
  { label: "Merge PDF", href: "/tools/merge-pdf" },
  { label: "Compress PDF", href: "/tools/compress-pdf" },
  { label: "Split PDF", href: "/tools/split-pdf" },
  { label: "PDF to Word", href: "/tools/pdf-to-word" },
];

export function Hero() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState<string[]>([]);

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const names = Array.from(e.dataTransfer.files).map((f) => f.name);
    if (names.length) setFiles(names);
  };

  return (
    <section className="relative overflow-hidden bg-brand-midnight text-white">
      {/* Glow — blue + teal, Docuory brand only */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-brand-blue/30 blur-[120px]" />
        <div className="absolute top-40 -left-20 h-72 w-72 rounded-full bg-brand-teal-bright/20 blur-[100px]" />
        <div className="absolute top-40 -right-20 h-72 w-72 rounded-full bg-brand-blue-bright/20 blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      </div>

      <div className="container-page relative py-16 md:py-24">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="border-white/15 bg-white/10 text-white hover:bg-white/15">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-brand-teal-bright" />
              Free • No signup • Private by default
            </Badge>

            <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
              Every PDF tool you need,
              <span className="block bg-gradient-to-r from-blue-400 via-brand-blue-bright to-brand-teal-bright bg-clip-text text-transparent">
                in one place.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Merge, split, compress, convert and sign PDFs — fast, secure
              and free. No install, no watermark, your files stay yours.
            </p>
          </div>
        </Reveal>

        {/* Dropzone — white card on midnight */}
        <Reveal delay={120}>
          <div className="mx-auto mt-10 max-w-2xl">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "cursor-pointer rounded-3xl border-2 border-dashed bg-white p-8 text-center text-foreground shadow-2xl transition-all sm:p-10",
                dragOver
                  ? "border-brand-blue bg-brand-soft-blue scale-[1.01]"
                  : "border-slate-300 hover:border-brand-blue/60"
              )}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf"
                multiple
                className="hidden"
                onChange={(e) => {
                  const names = Array.from(e.target.files ?? []).map(
                    (f) => f.name
                  );
                  if (names.length) setFiles(names);
                }}
              />
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-midnight text-white">
                <FileUp className="h-7 w-7" />
              </div>
              <p className="mt-4 text-lg font-semibold">
                Drop PDF files here
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                or click to browse — files are processed securely and deleted
                automatically
              </p>
              <Button size="lg" className="mt-6" onClick={(e) => e.stopPropagation()}>
                Select PDF files
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              {files.length > 0 && (
                <div className="mt-6 rounded-xl bg-brand-cloud p-3 text-left text-sm">
                  <p className="font-medium text-brand-midnight">
                    {files.length} file{files.length > 1 ? "s" : ""} selected:
                  </p>
                  <ul className="mt-1 space-y-1 text-muted-foreground">
                    {files.slice(0, 3).map((name) => (
                      <li key={name} className="truncate">
                        • {name}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="mt-3 w-full" variant="secondary">
                    <Link href="#tools">Choose a tool for these files</Link>
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-sm text-slate-400">Popular:</span>
              {QUICK_TOOLS.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
                >
                  {tool.label}
                </Link>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Trust strip */}
        <Reveal delay={200}>
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { icon: Zap, title: "Lightning fast", sub: "Done in seconds" },
              { icon: ShieldCheck, title: "100% private", sub: "Auto-deleted in 1 hour" },
              { icon: Lock, title: "Secure by design", sub: "SSL encrypted" },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 backdrop-blur"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-teal/30 text-brand-teal-bright">
                  <item.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="block text-xs text-slate-400">{item.sub}</span>
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
