import Link from "next/link";
import { Home, Search, FileText, LayoutGrid, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="mx-auto max-w-lg text-center">
          <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
            <span className="text-4xl font-black text-primary">404</span>
          </div>

          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Page not found
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            The page you are looking for doesn&apos;t exist or has been moved.
            Let&apos;s get you back on track.
          </p>

          {/* Recovery links */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              href="/"
              className="group flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-accent"
            >
              <Home className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              Home
            </Link>
            <Link
              href="/tools"
              className="group flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-accent"
            >
              <FileText className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              All Tools
            </Link>
            <Link
              href="/studios"
              className="group flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-accent"
            >
              <LayoutGrid className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              Studios
            </Link>
          </div>

          {/* Search hint */}
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-muted/30 p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-background text-primary">
              <Search className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">
              Looking for something specific?
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Browse our full directory of tools and studios.
            </p>
            <Link
              href="/tools"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open the tools directory
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}