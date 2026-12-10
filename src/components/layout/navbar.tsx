"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Wrench,
  PenTool,
  RefreshCw,
  MoreHorizontal,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "All Tools", href: "/tools" },
  { label: "Docuory Editor", href: "/studio" },
  { label: "Convert Studio", href: "/convert-studio" },
  { label: "Security Studio", href: "/security-studio" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const MOBILE_TABS = [
  { label: "Tools", href: "/tools", icon: Wrench },
  { label: "Editor", href: "/studio", icon: PenTool },
  { label: "Security", href: "/security-studio", icon: ShieldCheck },
  { label: "Convert", href: "/convert-studio", icon: RefreshCw },
];




export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = moreOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [moreOpen]);

  return (
    <>
      {/* Top Navbar (Desktop & Mobile Brand Header) */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled
            ? "border-b border-border/70 bg-background/85 backdrop-blur-xl shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            : "border-b border-transparent bg-background/60 backdrop-blur-md md:bg-transparent md:backdrop-blur-none"
        )}
      >
        <div className="container-page flex h-16 items-center justify-between">
          {/* Protected Larger Logo */}
          <Link
            href="/"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onClick={() => setMoreOpen(false)}
            className="group flex select-none items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="relative left-4 flex h-15 w-15 items-center justify-center  p-1.5">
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

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-secondary text-foreground font-semibold"
                      : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            <Link
              href="/studio"
              className="ml-2 inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 hover:shadow-sm active:scale-[0.98]"
            >
              Open Studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>

          {/* Mobile Quick Action Button */}
          <Link
            href="/studio"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 md:hidden"
          >
            Studio
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Mobile More Menu Sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-slate-950/40 backdrop-blur-xs md:hidden">
          <div className="rounded-t-2xl border-t border-border bg-background p-5 pb-24 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                More from Docuory
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <Link
                href="/security-studio"
                onClick={() => setMoreOpen(false)}
                className="flex h-11 items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground hover:bg-secondary"
              >
                <span>Security Studio</span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
              <Link
                href="/about"
                onClick={() => setMoreOpen(false)}
                className="flex h-11 items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground hover:bg-secondary"
              >
                <span>About</span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
              <Link
                href="/contact"
                onClick={() => setMoreOpen(false)}
                className="flex h-11 items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground hover:bg-secondary"
              >
                <span>Contact</span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
              <Link
                href="/pricing"
                onClick={() => setMoreOpen(false)}
                className="flex h-11 items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground hover:bg-secondary"
              >
                <span>Pricing</span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  New
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Native Bottom Tabs */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        <div className="grid grid-cols-5 items-center">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href && !moreOpen;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={() => setMoreOpen(false)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  isActive
                    ? "text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "stroke-[2.25]")} />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
              moreOpen
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}