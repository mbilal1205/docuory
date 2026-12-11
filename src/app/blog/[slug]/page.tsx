import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Calendar, Clock, Globe, Share2, ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { LikeButton } from "@/components/blog/like-button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Link from "next/link";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

// Custom SVG Icons
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
);
const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
);

// 🔥 1. DYNAMIC METADATA (SEO)
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await sql`
    SELECT title, seo_title, seo_description, cover_image, created_at, updated_at 
    FROM posts WHERE slug = ${slug} AND status = 'published' LIMIT 1
  `;
  const post = result[0];
  
  if (!post) return { title: "Post Not Found" };

  const url = `${SITE}/blog/${slug}`;
  const title = post.seo_title || post.title;
  const description = post.seo_description || "Read this article on Docuory.";
  const image = post.cover_image || `${SITE}/og-image.jpg`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "Docuory",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function SingleBlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  // Fetch Post, Author, & Category
  const result = await sql`
    SELECT p.*, c.name as category_name, a.name as author_name, a.avatar as author_avatar, a.bio as author_bio, a.designation as author_designation, a.linkedin, a.twitter
    FROM posts p 
    LEFT JOIN categories c ON p.category_id = c.id 
    LEFT JOIN authors a ON p.author_id = a.id
    WHERE p.slug = ${slug} AND p.status = 'published' 
    LIMIT 1
  `;
  const post = result[0];
  if (!post) notFound();

  const url = `${SITE}/blog/${slug}`;
  const postDate = new Date(post.created_at).toISOString();
  const updateDate = post.updated_at ? new Date(post.updated_at).toISOString() : postDate;

  // Extract Headings for TOC
  const h2Regex = /<h2[^>]*>(.*?)<\/h2>/g;
  const headings = [];
  let match;
  while ((match = h2Regex.exec(post.content)) !== null) {
    const text = match[1].replace(/<[^>]+>/g, '');
    headings.push({ text, id: text.toLowerCase().replace(/[^a-z0-9]+/g, '-') });
  }

  // 🔥 Table wrap + Heading IDs
  const contentWithIds = (post.content ?? "")
  .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_match: string, p1: string) => {
    const id = p1
      .replace(/<[^>]+>/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `<h2 id="${id}" class="scroll-mt-32">${p1}</h2>`;
  })
  .replace(
    /<table[\s\S]*?<\/table>/gi,
    (match: string) => `<div class="table-scroll-wrapper">${match}</div>`
  );

  const shortAnswer = post.custom_fields?.short_answer;
  const faqs = post.custom_fields?.faqs || [];
  const sources = post.custom_fields?.sources || [];

  // 🔥 2. JSON-LD SCHEMA (Google Rich Snippets)
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image: post.cover_image || `${SITE}/og-image.jpg`,
    datePublished: postDate,
    dateModified: updateDate,
    author: {
      "@type": "Person",
      name: post.author_name || "CodEarn Tech",
      url: `${SITE}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: "Docuory",
      logo: {
        "@type": "ImageObject",
        url: `${SITE}/logo.webp`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-gray-900 selection:bg-[#2E5C4E]/20">
      {/* JSON-LD Scripts */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* 🔥 Professional Responsive Table Styles */}
      <style>{`
        .table-scroll-wrapper {
          position: relative;
          margin: 2rem 0;
          width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          -webkit-overflow-scrolling: touch;
          border-radius: 0.75rem;
          border: 1px solid #e5e7eb;
          background: #ffffff;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 #f1f5f9;
        }
        .table-scroll-wrapper::-webkit-scrollbar {
          height: 8px;
        }
        .table-scroll-wrapper::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        .table-scroll-wrapper::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        .table-scroll-wrapper::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        .table-scroll-wrapper table {
          width: 100%;
          min-width: 640px;
          border-collapse: collapse;
          font-size: 0.875rem;
          line-height: 1.5;
        }
        .table-scroll-wrapper thead {
          background-color: #F4EFE6;
        }
        .table-scroll-wrapper th {
          padding: 0.875rem 1.25rem;
          text-align: left;
          font-weight: 700;
          font-size: 0.8125rem;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: #1f2937;
          border-bottom: 2px solid #d6d3d1;
          white-space: nowrap;
        }
        .table-scroll-wrapper td {
          padding: 0.875rem 1.25rem;
          color: #374151;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: top;
        }
        .table-scroll-wrapper tbody tr {
          transition: background-color 0.15s ease;
        }
        .table-scroll-wrapper tbody tr:nth-child(even) {
          background-color: #fafaf9;
        }
        .table-scroll-wrapper tbody tr:hover {
          background-color: #f0f7f3;
        }
        .table-scroll-wrapper tbody tr:last-child td {
          border-bottom: none;
        }
        @media (max-width: 640px) {
          .table-scroll-wrapper table {
            min-width: 520px;
            font-size: 0.8125rem;
          }
          .table-scroll-wrapper th,
          .table-scroll-wrapper td {
            padding: 0.75rem 1rem;
          }
        }
      `}</style>

      <Navbar />
      
      <main className="flex-1 pt-32 pb-24">
        
        {/* Article Header */}
        <article>
          <header className="container-page max-w-3xl mx-auto text-center mb-12">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center justify-center gap-2 text-sm font-medium text-gray-500">
                <li><Link href="/blog" className="hover:text-[#2E5C4E] transition-colors flex items-center gap-1"><ArrowLeft className="h-4 w-4" /> Back to Blog</Link></li>
              </ol>
            </nav>

            {post.category_name && (
              <span className="text-[#2E5C4E] font-bold uppercase tracking-widest text-xs mb-3 block">
                {post.category_name}
              </span>
            )}
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-[1.1] mb-6 text-gray-900">
              {post.title}
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-6 max-w-2xl mx-auto">
              {post.excerpt}
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-500 font-medium">
              <time dateTime={postDate} className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" aria-hidden="true" /> 
                {new Date(post.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </time>
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" /> 5 min read</span>
            </div>
          </header>

          {/* Cover Image */}
          {post.cover_image && (
            <div className="container-page max-w-4xl mx-auto mb-16">
              <img src={post.cover_image} alt={post.title} className="w-full rounded-2xl shadow-xl object-cover max-h-[450px]" />
            </div>
          )}

          {/* Main Layout Grid */}
          <div className="container-page max-w-5xl mx-auto grid lg:grid-cols-[1fr_240px] gap-12 items-start">
            
            {/* Left Column: Content */}
            <div className="max-w-3xl mx-auto lg:mx-0 w-full min-w-0">
              
              {/* Short Answer Box */}
              {shortAnswer && (
                <div id="short-answer" className="mb-12 rounded-lg border-l-4 border-[#2E5C4E] bg-white p-6 md:p-8 shadow-sm">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#2E5C4E] mb-3">The Short Answer</h3>
                  <div className="text-base font-medium leading-relaxed text-gray-800" dangerouslySetInnerHTML={{ __html: shortAnswer }} />
                </div>
              )}

              {/* Content — tables are now wrapped individually in .table-scroll-wrapper */}
              <div className="prose prose-base md:prose-lg max-w-none 
                              prose-headings:font-bold prose-headings:text-gray-900 
                              prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
                              prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-6
                              prose-a:text-[#2E5C4E] hover:prose-a:text-[#1F3F35]
                              prose-img:rounded-xl prose-img:shadow-md prose-img:my-10">
                <div dangerouslySetInnerHTML={{ __html: contentWithIds }} />
              </div>

              {/* FAQs */}
              {faqs.length > 0 && (
                <div id="faq" className="mt-16 pt-12 border-t border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
                  <Accordion className="w-full space-y-4">
                    {faqs.map((faq: any, i: number) => (
                      <AccordionItem key={i} value={`faq-${i}`} className="border border-gray-200 rounded-xl bg-white px-6 shadow-sm">
                        <AccordionTrigger className="text-left font-semibold text-lg text-gray-900 hover:text-[#2E5C4E] hover:no-underline py-5">
                          {faq.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-gray-600 text-base leading-relaxed pb-6">
                          {faq.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              )}

              {/* Sources */}
              {sources.length > 0 && (
                <div className="mt-16 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-4">Official Documentation & Sources</h3>
                  <ul className="space-y-3">
                    {sources.map((src: any, i: number) => (
                      <li key={i}>
                        <a href={src.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-[#2E5C4E] hover:underline flex items-center gap-2">
                          <Globe className="h-4 w-4" aria-hidden="true" /> {src.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Like Section */}
              <div className="mt-16 pt-12 border-t border-gray-200 flex flex-col items-center justify-center">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Did you find this article helpful?</h3>
                <LikeButton slug={post.slug} initialLikes={post.likes || 0} />
              </div>

              {/* Author Box */}
              {post.author_name && (
                <div className="mt-16 flex flex-col sm:flex-row items-center sm:items-start gap-6 rounded-2xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
                  {post.author_avatar ? (
                    <img src={post.author_avatar} alt={post.author_name} className="h-20 w-20 rounded-full object-cover shadow-md border-4 border-[#F9F7F2]" />
                  ) : (
                    <div className="h-20 w-20 rounded-full bg-[#2E5C4E] text-white flex items-center justify-center text-2xl font-bold shadow-md">
                      {post.author_name.charAt(0)}
                    </div>
                  )}
                  <div className="text-center sm:text-left">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Written By</p>
                    <h4 className="text-xl font-bold text-gray-900">{post.author_name}</h4>
                    <p className="text-sm text-[#2E5C4E] font-medium mb-3">{post.author_designation || "Author & Consultant"}</p>
                    <p className="text-sm text-gray-600 leading-relaxed mb-4">{post.author_bio || "Sharing insights and playbooks for modern businesses."}</p>
                    <div className="flex items-center justify-center sm:justify-start gap-3">
                      {post.linkedin && (
                        <a href={post.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 text-gray-600 hover:bg-blue-100 hover:text-blue-700 transition-colors">
                          <LinkedInIcon />
                        </a>
                      )}
                      {post.twitter && (
                        <a href={post.twitter} target="_blank" rel="noreferrer" aria-label="X (Twitter)" className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 text-gray-600 hover:bg-black hover:text-white transition-colors">
                          <XIcon />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Right Column: Sticky Sidebar */}
            <aside className="hidden lg:block sticky top-32">
              {headings.length > 0 && (
                <div className="mb-10 border-l-2 border-gray-200 pl-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">On this page</p>
                  {headings.map((h, i) => (
                    <a key={i} href={`#${h.id}`} className="block text-sm text-gray-500 hover:text-[#2E5C4E] line-clamp-2 transition-colors">
                      {h.text}
                    </a>
                  ))}
                </div>
              )}
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">Share this article</h4>
                <div className="flex gap-2">
                  <button aria-label="Share on X" className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-600 hover:bg-black hover:text-white transition-colors"><XIcon /></button>
                  <button aria-label="Share on LinkedIn" className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-600 hover:bg-blue-700 hover:text-white transition-colors"><LinkedInIcon /></button>
                  <button aria-label="Share this page" className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-600 hover:bg-gray-200 transition-colors"><Share2 className="h-4 w-4" /></button>
                </div>
              </div>
            </aside>

          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}