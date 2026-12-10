import {
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  Smartphone,
  Zap,
} from "lucide-react";
import { Reveal } from "@/components/common/reveal";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Zap,
    title: "Lightning fast",
    description:
      "Most tools finish in seconds. No waiting, no queues, no slow uploads — just drag, click, download.",
    span: "md:col-span-2",
    dark: true,
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    description:
      "Your files are encrypted in transit and auto-deleted after 1 hour. We never read, store or sell them.",
    span: "",
    dark: false,
  },
  {
    icon: Layers,
    title: "Batch processing",
    description:
      "Process many files at once. Merge 20 PDFs or compress a whole folder in one go.",
    span: "",
    dark: false,
  },
  {
    icon: Globe,
    title: "Works everywhere",
    description:
      "Windows, Mac, Linux, Android and iPhone. Everything runs in your browser — nothing to install.",
    span: "",
    dark: false,
  },
  {
    icon: Smartphone,
    title: "Mobile friendly",
    description:
      "Full tools on your phone. Upload from Google Drive, Dropbox or your camera roll.",
    span: "",
    dark: false,
  },
  {
    icon: Lock,
    title: "Secure & compliant",
    description:
      "SSL encryption, GDPR-friendly handling and password protection for sensitive documents.",
    span: "md:col-span-2",
    dark: false,
  },
];

export function Features() {
  return (
    <section id="features" className="bg-card py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Why Docuory
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Built for speed, privacy and trust
            </h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Everything a modern PDF tool should be — without the clutter.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <Reveal key={feature.title} delay={i * 60} className={feature.span}>
              <div
                className={cn(
                  "flex h-full flex-col rounded-3xl border p-6 transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]",
                  feature.dark
                    ? "border-brand-midnight bg-brand-midnight text-white"
                    : "border-border bg-background"
                )}
              >
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl",
                    feature.dark
                      ? "bg-white/10 text-brand-teal-bright"
                      : "bg-brand-soft-blue text-brand-blue"
                  )}
                >
                  <feature.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p
                  className={cn(
                    "mt-1.5 text-sm leading-relaxed",
                    feature.dark ? "text-slate-300" : "text-muted-foreground"
                  )}
                >
                  {feature.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
