import { Download, MousePointerClick, UploadCloud } from "lucide-react";
import { Reveal } from "@/components/common/reveal";

const STEPS = [
  {
    icon: UploadCloud,
    step: "Step 1",
    title: "Upload your PDF",
    description:
      "Drag and drop your file, or pick it from your device, Google Drive or Dropbox.",
  },
  {
    icon: MousePointerClick,
    step: "Step 2",
    title: "Choose a tool",
    description:
      "Pick Merge, Compress, Convert or any other tool. Adjust the settings if you need to.",
  },
  {
    icon: Download,
    step: "Step 3",
    title: "Download the result",
    description:
      "Your new file is ready in seconds. Download it, share it, or process another one.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-background py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              How it works
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Done in 3 simple steps
            </h2>
          </div>
        </Reveal>

        <div className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          <div
            aria-hidden
            className="absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-border md:block"
          />
          {STEPS.map((item, i) => (
            <Reveal key={item.title} delay={i * 100}>
              <div className="relative text-center">
                <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                  <item.icon className="h-6 w-6" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-brand-teal text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-primary">
                  {item.step}
                </p>
                <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
