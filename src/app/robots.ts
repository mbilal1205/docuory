import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/tools",           // Tool Directory
        "/convert-studio",  // Public Hub
        "/security-studio", // Public Hub
        "/blog",            // Blog
      ],
      disallow: [
        "/api/",       // Internal APIs
        "/admin/",     // Admin Panel
        "/studio",     // Private Editor
        "/workspace",  // Private Workspace
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}