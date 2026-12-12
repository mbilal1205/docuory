import type { Metadata } from "next";
import Link from "next/link";
import {
  Globe, Code2, Sparkles, ArrowRight, MapPin, Briefcase, Settings,
  Smartphone, Users, Shield, Workflow, LayoutDashboard, Layers, Database, Cpu,
  UserCircle2,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Reveal } from "@/components/common/reveal";
import { TOOL_COUNTS } from "@/lib/tool-counts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "About",
  description: "Docuory is built by CodEarn Tech, a custom software and AI automation company serving clients across the UAE, Saudi Arabia, Bahrain, and worldwide.",
  alternates: { canonical: `${SITE}/about` },
  openGraph: {
    title: "About Docuory — Built by CodEarn Tech",
    description: "Learn about the engineering philosophy behind Docuory.",
    url: `${SITE}/about`,
    siteName: "Docuory",
    type: "website",
  },
};

export default function AboutPage() {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Docuory",
    description: "Docuory is a flagship product by CodEarn Tech.",
    publisher: {
      "@type": "Organization",
      name: "CodEarn Tech",
      url: "https://codearntech.com",
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        {/* HERO */}
        <section className="relative overflow-hidden py-16 md:py-24">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,var(--brand-soft-blue),transparent_70%)] opacity-50"
          />
          <div className="container-page max-w-4xl mx-auto text-center">
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground shadow-sm mb-6">
                <Sparkles className="h-4 w-4 text-primary" /> A Flagship Product by CodEarn Tech
              </div>
              <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1] mb-6">
                We build software <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-brand-teal">
                  that respects you.
                </span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Docuory is not just another PDF website. It is a product of
                CodEarn Tech&apos;s engineering philosophy: enterprise-grade
                performance with absolute, uncompromising privacy.
              </p>
            </Reveal>
          </div>
        </section>

        {/* FOUNDER / TEAM */}
        <section className="py-12 bg-card border-y border-border">
          <div className="container-page max-w-4xl mx-auto">
            <Reveal>
              <div className="rounded-2xl border border-border bg-background p-8 md:p-10">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-brand-teal/20 text-primary">
                    <UserCircle2 className="h-16 w-16" strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
                      Founder & Lead Engineer
                    </p>
                    <h2 className="text-2xl font-bold text-foreground">
                      Muhammad Bilal
                    </h2>
                    <p className="mt-3 text-muted-foreground leading-relaxed">
                      Docuory is built and maintained by Muhammad Bilal and the
                      engineering team at CodEarn Tech. Every tool is written
                      with a single question in mind:{" "}
                      <em>&quot;Would I trust this with my own bank statement?&quot;</em>{" "}
                      If the answer is no, it doesn&apos;t ship.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-brand-teal" />
                        Pakistan · Serving clients worldwide
                      </span>
                      <Link
                        href="https://codearntech.com"
                        target="_blank"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        CodEarn Tech
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* COMPANY STORY */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container-page max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <Reveal>
                <div>
                  <h2 className="text-3xl font-bold text-foreground mb-6">
                    The Company Behind Docuory
                  </h2>
                  <div className="space-y-5 text-muted-foreground leading-relaxed">
                    <p>
                      <strong className="text-foreground">CodEarn Tech</strong>{" "}
                      is a custom software and AI automation company. We build
                      custom SaaS platforms, web and mobile apps, and business
                      automation for growing companies across the{" "}
                      <strong className="text-foreground">
                        UAE, Saudi Arabia, Bahrain, and worldwide
                      </strong>
                      .
                    </p>
                    <p>
                      Our approach is simple: we work as a direct engineering
                      partner. No account managers, no middle layers. You get
                      direct access to the engineers building your product, with
                      written scope and milestones.
                    </p>
                    <p>
                      We noticed that the digital document space was broken.
                      Users were forced to upload sensitive files to unknown
                      servers. We decided to change the game with{" "}
                      <strong className="text-foreground">Docuory</strong> — by
                      moving the entire processing engine to the client-side
                      using WebAssembly, we eliminated the server entirely.
                    </p>
                    <p className="font-medium text-foreground border-l-4 border-primary pl-4 py-1 my-6 bg-secondary/50 rounded-r-lg">
                      &quot;Our mission is to give users absolute control over
                      their documents with zero compromise on privacy.&quot;
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href="https://codearntech.com"
                      target="_blank"
                      className="inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-semibold text-background transition-all hover:bg-foreground/90 hover:scale-105"
                    >
                      Visit CodEarn Tech <Globe className="h-4 w-4" />
                    </Link>
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-brand-teal" /> Serving UAE, KSA, Bahrain & Worldwide
                    </span>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={120}>
                <div className="relative">
                  <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-primary/20 via-brand-teal/10 to-transparent blur-2xl -z-10" />
                  <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-foreground/5 p-8">
                    <h3 className="text-xl font-bold text-foreground mb-6">
                      What CodEarn Tech Builds
                    </h3>
                    <div className="space-y-5">
                      {[
                        {
                          icon: LayoutDashboard,
                          color: "bg-blue-100 text-blue-600",
                          title: "SaaS Platforms",
                          desc: "Multi-tenant SaaS platforms with user accounts, subscriptions, dashboards, and admin tools.",
                        },
                        {
                          icon: Workflow,
                          color: "bg-teal-100 text-teal-600",
                          title: "Business Automation",
                          desc: "Automated workflows that replace repetitive manual tasks and connect your existing tools.",
                        },
                        {
                          icon: Globe,
                          color: "bg-purple-100 text-purple-600",
                          title: "Web Platforms",
                          desc: "Fast web apps and portals built with Next.js, optimized for performance and SEO.",
                        },
                        {
                          icon: Smartphone,
                          color: "bg-orange-100 text-orange-600",
                          title: "Mobile Applications",
                          desc: "Cross-platform mobile apps built with React Native, with offline support where needed.",
                        },
                      ].map((item) => (
                        <div key={item.title} className="flex items-start gap-4">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.color}`}
                          >
                            <item.icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground">
                              {item.title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* TECH STACK — Docuory-specific only */}
        <section className="py-20 md:py-28 bg-card border-y border-border">
          <div className="container-page max-w-6xl mx-auto">
            <Reveal>
              <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
                  <Code2 className="h-4 w-4" /> Docuory Tech Stack
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Everything Runs in Your Browser
                </h2>
                <p className="text-muted-foreground">
                  Docuory is built entirely on client-side technologies — no
                  document ever touches a server.
                </p>
              </div>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-6">
              <Reveal delay={100}>
                <div className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                      <Layers className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">Frontend</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["Next.js", "React", "TypeScript", "Tailwind CSS"].map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={200}>
                <div className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100 text-teal-600">
                      <Cpu className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      Client-Side Engine
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["WebAssembly", "pdf-lib", "Web Crypto API", "Canvas API"].map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={300}>
                <div className="rounded-2xl border border-border bg-background p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                      <Database className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      Infrastructure
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["Vercel", "Hostinger", "PostgreSQL (blog)", "PWA"].map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>

            <p className="mt-8 text-center text-xs text-muted-foreground max-w-2xl mx-auto">
              AI features (when you opt into them) call OpenAI&apos;s API. All
              other tools process data entirely on your device — see our{" "}
              <Link href="/privacy" className="text-primary hover:underline">
                Privacy Policy
              </Link>{" "}
              for details.
            </p>
          </div>
        </section>

        {/* PRINCIPLES */}
        <section className="py-16 bg-background border-y border-border">
          <div className="container-page max-w-6xl mx-auto">
            <Reveal>
              <div className="text-center max-w-2xl mx-auto mb-12">
                <h2 className="text-3xl font-bold text-foreground mb-4">
                  How We Work
                </h2>
                <p className="text-muted-foreground">
                  Built differently. Built for scale.
                </p>
              </div>
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Briefcase,
                  title: "Short, Frequent Milestones",
                  desc: "We ship in small increments with regular demos so you see progress and give feedback early.",
                  color: "text-blue-600 bg-blue-100",
                },
                {
                  icon: Code2,
                  title: "Clean, Documented Code",
                  desc: "Readable, maintainable code with clear handover — not a black box.",
                  color: "text-teal-600 bg-teal-100",
                },
                {
                  icon: Shield,
                  title: "Secure by Default",
                  desc: "Authentication, role-based access, and data isolation built in from day one.",
                  color: "text-purple-600 bg-purple-100",
                },
                {
                  icon: Users,
                  title: "Direct Engineering Access",
                  desc: "You talk to the engineers building your product — not through layers.",
                  color: "text-orange-600 bg-orange-100",
                },
                {
                  icon: Settings,
                  title: "Considered UX",
                  desc: "Interfaces that are clear, fast, and respectful of your users' time.",
                  color: "text-pink-600 bg-pink-100",
                },
                {
                  icon: Briefcase,
                  title: "Business-Focused Decisions",
                  desc: "Every choice is measured against your goals — not just code quality in isolation.",
                  color: "text-indigo-600 bg-indigo-100",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border bg-card p-6"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg mb-4 ${item.color}`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 text-center bg-background">
          <Reveal>
            <h2 className="text-3xl font-bold text-foreground mb-6">
              Experience the Docuory Difference
            </h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Join professionals who trust CodEarn Tech for their document
              security.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/tools"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-8 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:-translate-y-0.5"
              >
                Explore {TOOL_COUNTS.total} Tools <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="https://codearntech.com"
                target="_blank"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-8 text-base font-semibold text-foreground shadow-sm transition-all hover:bg-accent"
              >
                Visit CodEarn Tech <Globe className="h-5 w-5" />
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  );
}