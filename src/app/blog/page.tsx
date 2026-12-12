import Link from "next/link";
import { sql } from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ArrowRight, Clock, Calendar, Heart, Filter, ChevronDown, BookOpen } from "lucide-react";
import { Reveal } from "@/components/common/reveal";
import type { Metadata } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export const metadata: Metadata = {
  title: "Insights — PDF Guides, Tips & Workflows",
  description: "Practical guides on PDF management, document security, conversion tips, and privacy-first workflows from the Docuory team.",
  alternates: { canonical: `${SITE}/blog` },
  openGraph: {
    title: "Docuory Insights — PDF Guides & Workflows",
    description: "Master your documents with practical tutorials and privacy-first tips.",
    url: `${SITE}/blog`,
    siteName: "Docuory",
    type: "website",
  },
};

export default async function BlogPage() {
  const posts = await sql`
    SELECT p.id, p.title, p.slug, p.excerpt, p.cover_image, p.created_at, p.likes, c.name as category_name 
    FROM posts p 
    LEFT JOIN categories c ON p.category_id = c.id 
    WHERE p.status = 'published' 
    ORDER BY p.created_at DESC
  `;

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Docuory Insights Blog",
    url: `${SITE}/blog`,
    description: "Practical guides on PDF management, document security, and privacy-first workflows.",
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <Navbar />

      <main className="flex-1 pt-32 pb-20">
        <div className="container-page max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="text-primary font-bold uppercase tracking-widest text-xs mb-4 block">
              Docuory Insights
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
              Master your documents.
              <br />
              Keep your privacy.
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Practical guides on PDF workflows, document security, conversion
              tips, and getting things done — without giving up your privacy.
            </p>
          </div>

          {/* Filter Bar */}
          <div className="mb-10 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" /> Filter by topic:
            </div>
            <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm hover:bg-muted transition-colors">
              All Categories <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Posts List */}
          {posts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <BookOpen className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-foreground">
                No articles published yet
              </h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
                We&apos;re working on practical guides for PDF workflows,
                document privacy, and productivity. Check back soon.
              </p>
              <Link
                href="/tools"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Explore Tools Instead
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {posts.map((post: any, i: number) => (
                <Reveal key={post.id} delay={i * 50}>
                  <Link href={`/blog/${post.slug}`} className="group block">
                    <div className="rounded-3xl border border-border bg-card p-6 md:p-8 transition-all hover:border-primary/50 hover:shadow-xl hover:-translate-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                        <span className="text-primary font-bold uppercase tracking-widest text-xs bg-primary/10 px-3 py-1 rounded-full">
                          {post.category_name || "Insight"}
                        </span>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" /> 5 min read
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Heart className="h-3.5 w-3.5 text-red-500" />{" "}
                            {post.likes || 0} Likes
                          </span>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-[1fr_auto] gap-8 items-center">
                        <div>
                          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                            {post.title}
                          </h2>
                          <p className="text-muted-foreground text-sm md:text-base line-clamp-3 mb-6">
                            {post.excerpt}
                          </p>

                          <div className="flex items-center gap-4">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 px-6 py-2.5 rounded-lg transition-colors">
                              Read the article <ArrowRight className="h-4 w-4" />
                            </span>
                            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                              <Calendar className="h-4 w-4" />{" "}
                              {new Date(post.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Thumbnail */}
                        {post.cover_image ? (
                          <div className="hidden md:block h-40 w-48 shrink-0 overflow-hidden rounded-2xl border border-border">
                            <img
                              src={post.cover_image}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        ) : (
                          <div className="hidden md:flex h-40 w-48 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted">
                            <BookOpen className="h-10 w-10 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}