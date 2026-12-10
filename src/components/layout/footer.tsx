"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Mail,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const FOOTER_LINKS = {
  product: [
    { label: "Convert Studio", href: "/convert-studio" },
    { label: "Docuory Editor", href: "/studio" },
    { label: "Security Studio", href: "/security-studio" },
    { label: "All 66+ Tools", href: "/tools", badge: "66+" },
  ],
  popularTools: [
    { label: "Merge PDF", href: "/tools/merge-pdf" },
    { label: "Compress PDF", href: "/tools/compress-pdf" },
    { label: "PDF to Word", href: "/tools/pdf-to-word" },
    { label: "Image to PDF", href: "/tools/image-to-pdf" },
    { label: "Protect PDF", href: "/tools/protect-pdf" },
  ],
  company: [
    { label: "About Us", href: "/about" },
    { label: "Contact Support", href: "/contact" },
    { label: "Blog & Changelog", href: "/blog" },
    { label: "Pricing", href: "/pricing", badge: "New" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Security", href: "/data-protection" },
  ],
};

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="relative border-t border-slate-200/80 bg-gradient-to-b from-slate-50/70 to-white text-slate-600">
      <div className="container-page pb-10 pt-16 lg:pt-20">
        {/* Top 12-Column SaaS Grid */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand, Value Prop & Newsletter (4 Columns on Desktop) */}
          <div className="space-y-6 lg:col-span-4 lg:pr-6">
            {/* Professional Brand Lockup (Larger Logo + Selection/Drag Protected) */}
            <Link
            href="/"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            
            className="group flex select-none items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="relative left-4 flex h-15 w-15  items-center justify-center  p-1.5  ">
              <Image
                src="/logo.webp"
                alt="Docuory logo"
                width={45}
                height={45}
                draggable={false}
                priority
                className="pointer-events-none h-full w-full select-none object-contain"
              />
            </div>
            <span className="font-heading text-xl font-extrabold tracking-tight text-foreground">
              Docuory
            </span>
          </Link>

            <p className="max-w-sm text-sm leading-relaxed text-slate-500">
              The all-in-one browser-based document workspace. Merge, compress,
              convert, and secure your files locally with zero server uploads.
            </p>

            {/* SaaS Newsletter Box */}
            <div className="pt-1">
              <label
                htmlFor="footer-newsletter"
                className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-900"
              >
                Product updates & tips
              </label>

              {subscribed ? (
                <div className="flex max-w-sm items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>You&apos;re subscribed! Thanks for joining Docuory.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex max-w-sm items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
                >
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="footer-newsletter"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      required
                      className="w-full bg-transparent py-2 pl-9 pr-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98]"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
              <p className="mt-2 text-[11px] text-slate-400">
                No spam. Unsubscribe anytime in one click.
              </p>
            </div>
          </div>

          {/* Navigation Columns (8 Columns on Desktop) */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {/* Product */}
            <div>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Product
              </h4>
              <ul className="space-y-3 text-sm">
                {FOOTER_LINKS.product.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 text-slate-500 transition-colors hover:text-slate-900"
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Tools */}
            <div>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Popular Tools
              </h4>
              <ul className="space-y-3 text-sm">
                {FOOTER_LINKS.popularTools.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-slate-500 transition-colors hover:text-slate-900"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Company
              </h4>
              <ul className="space-y-3 text-sm">
                {FOOTER_LINKS.company.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 text-slate-500 transition-colors hover:text-slate-900"
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Legal & Trust
              </h4>
              <ul className="space-y-3 text-sm">
                {FOOTER_LINKS.legal.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-slate-500 transition-colors hover:text-slate-900"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 border-t border-slate-200/80 pt-8">
          <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
            {/* Copyright & Live System Status */}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500 lg:justify-start">
              <p>© {currentYear} CodEarn (Docuory). All rights reserved.</p>

              <span className="hidden h-3.5 w-px bg-slate-200 sm:inline-block" />

              {/* SaaS Live Operational Status Pill */}
              <Link
                href="/security"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-2xs transition-colors hover:border-slate-300"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>All systems operational</span>
              </Link>
            </div>

            {/* Security Badges & Custom SVG Social Icons */}
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {/* Trust Badges */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200/70 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  100% Client-Side
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200/70 bg-blue-50/70 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                  <Zap className="h-3.5 w-3.5" />
                  Zero Upload Delay
                </span>
              </div>

              <span className="hidden h-4 w-px bg-slate-200 sm:inline-block" />

              {/* Original SVG Social Links */}
              <div className="flex items-center gap-2">
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Docuory on X"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <svg
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>

                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Docuory on GitHub"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <svg
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    />
                  </svg>
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Docuory on LinkedIn"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <svg
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}