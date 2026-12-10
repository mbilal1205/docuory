import { Eye, HardDrive, Lock, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/common/reveal";

const features = [
  {
    icon: HardDrive,
    title: "On your device",
    description: "Files are read and merged in your browser — never sent to a server.",
  },
  {
    icon: Lock,
    title: "Nothing stored",
    description: "We don't keep copies, backups, or logs of your documents.",
  },
  {
    icon: Eye,
    title: "Nothing tracked",
    description: "No document content is collected for analytics.",
  },
  {
    icon: ShieldCheck,
    title: "Your control",
    description: "Clear the workspace anytime to reset everything instantly.",
  },
];

export function PrivacySection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container-page">
        <div className="grid gap-12 md:grid-cols-2 md:items-center md:gap-16">
          <Reveal>
            <div>
              <span className="inline-block rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-teal">
                Privacy first
              </span>
              <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Your files never leave your device.
              </h2>
              <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                Unlike most PDF services, Docuory processes everything locally in
                your browser. No uploads, no servers, no retention.
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                Sensitive documents — IDs, contracts, medical records — should
                never sit on an unknown server. With Docuory, they don't.
              </p>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {features.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-sm sm:p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-teal/10 text-brand-teal">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-foreground">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}