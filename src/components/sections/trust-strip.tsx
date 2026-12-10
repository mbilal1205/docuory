import { Gift, Globe, ShieldCheck, Zap } from "lucide-react";

const items = [
  { icon: ShieldCheck, label: "Browser-based", sub: "Files never leave" },
  { icon: Zap, label: "Instant merge", sub: "Under 2 seconds" },
  { icon: Gift, label: "Free to use", sub: "No credit card" },
  { icon: Globe, label: "No signup", sub: "Start immediately" },
];

export function TrustStrip() {
  return (
    <section className="border-y border-border bg-card/40">
      <div className="container-page grid grid-cols-2 gap-5 py-8 sm:gap-6 md:grid-cols-4 md:py-10">
        {items.map(({ icon: Icon, label, sub }) => (
          <div key={label} className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{label}</p>
              <p className="truncate text-xs text-muted-foreground">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}