import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tools-config";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE, priority: 1.0, changeFrequency: "weekly", lastModified: now },
    { url: `${SITE}/tools`, priority: 0.9, changeFrequency: "weekly", lastModified: now },
    { url: `${SITE}/studio`, priority: 0.7, changeFrequency: "monthly", lastModified: now },
    { url: `${SITE}/convert-studio`, priority: 0.8, changeFrequency: "monthly", lastModified: now },
  ];

  const toolRoutes: MetadataRoute.Sitemap = TOOLS.filter((t) => t.status === "active").map((t) => ({
    url: `${SITE}/tools/${t.slug}`,
    priority: 0.85,
    changeFrequency: "monthly",
    lastModified: now,
  }));

  return [...staticRoutes, ...toolRoutes];
}