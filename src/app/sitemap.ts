import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tools-config";
import { sql } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

  // 1. Main Static Pages
  const staticPages = [
    "",
    "/tools",
    "/studios",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/security",   // ✅ Trust Center
    "/status",     // ✅ System Status
    "/blog",
    "/verify",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  // 2. Studio Routes
  const studioPages = [
    "/convert-studio",
    "/security-studio",
    "/extract-studio",
    "/studio",
    "/tools/bank-statement-to-excel",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // 3. Active Tools (from config)
  const activeTools = TOOLS.filter((tool) => tool.status === "active").map((tool) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // 4. Blog Posts
  let blogPosts: MetadataRoute.Sitemap = [];
  try {
    const posts = await sql`
      SELECT slug, updated_at FROM posts WHERE status = 'published' ORDER BY updated_at DESC
    `;
    blogPosts = posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updated_at).toISOString(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error("Sitemap DB error:", error);
  }

  return [...staticPages, ...studioPages, ...activeTools, ...blogPosts];
}