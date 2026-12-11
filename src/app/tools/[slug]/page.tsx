import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOOLS, getToolBySlug } from "@/lib/tools-config";
import { ToolLayout } from "@/components/tools/tool-layout";
import { ConvertRunner } from "@/components/tools/convert-runner";
import { SecurityToolRunner } from "@/components/tools/security-tool-runner";

import { MergeTool } from "@/components/tools/merge-tool";
import { CompressTool } from "@/components/tools/compress-tool";
import { SplitTool } from "@/components/tools/split-tool";
import { ImageToPdfTool } from "@/components/tools/image-to-pdf-tool";
import { PdfToImageTool } from "@/components/tools/pdf-to-image-tool";
import { RotateTool } from "@/components/tools/rotate-tool";
import { RemovePagesTool } from "@/components/tools/remove-pages-tool";
import { WatermarkTool } from "@/components/tools/watermark-tool";
import { AddPageNumbersTool } from "@/components/tools/add-page-numbers-tool";
import { ExtractPagesTool } from "@/components/tools/extract-pages-tool";
import { CropPdfTool } from "@/components/tools/crop-pdf-tool";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com";

const DEDICATED_COMPONENTS: Record<string, React.ComponentType> = {
  "merge-pdf": MergeTool,
  "compress-pdf": CompressTool,
  "split-pdf": SplitTool,
  "image-to-pdf": ImageToPdfTool,
  "pdf-to-image": PdfToImageTool,
  "rotate-pdf": RotateTool,
  "remove-pages": RemovePagesTool,
  "watermark": WatermarkTool,
  "add-page-numbers": AddPageNumbersTool,
  "extract-pages": ExtractPagesTool,
  "crop-pdf": CropPdfTool,
};

export function generateStaticParams() {
  return TOOLS.filter((t) => t.status === "active").map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return { title: "Tool not found" };

  const url = `${SITE}/tools/${tool.slug}`;
  // 🔥 CTO Tip: Title Formula: Primary Keyword + Benefit | Brand
  const title = `${tool.title} Online Free — ${tool.description.split('.')[0]} | Docuory`;
  const description = `${tool.description} 100% free, no signup, no server uploads — works entirely in your browser.`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Docuory",
      type: "website",
      images: [{ url: `${SITE}/og-image.jpg`, width: 1200, height: 630, alt: tool.title }], // Ensure og-image.jpg exists
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE}/og-image.jpg`],
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool || tool.status !== "active") notFound();

  const Dedicated = DEDICATED_COMPONENTS[slug];

  /* ✅ ROUTING: dedicated → security → generic converter → fallback */
  const workspace = Dedicated ? (
    <Dedicated />
  ) : tool.converterId && tool.converterId.startsWith("security-") ? (
    <SecurityToolRunner toolId={tool.converterId} />
  ) : tool.converterId ? (
    <ConvertRunner toolId={tool.converterId} />
  ) : (
    <div className="py-20 text-center text-muted-foreground">
      This tool is currently being developed.
    </div>
  );

  const url = `${SITE}/tools/${tool.slug}`;

  /* JSON-LD: SoftwareApplication (Removed Fake Ratings) */
  const softwareLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.title,
    description: tool.description,
    url,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    // 🔥 Fake aggregateRating removed to avoid Google Penalty
  };

  /* JSON-LD: FAQPage */
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  /* JSON-LD: BreadcrumbList */
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE}/tools` },
      { "@type": "ListItem", position: 3, name: tool.title, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ToolLayout tool={tool}>{workspace}</ToolLayout>
    </>
  );
}