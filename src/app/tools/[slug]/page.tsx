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
  // 🔥 Mobile-friendly title (under ~60 chars = full display on phones)
  const title = `${tool.title} Online — Free & No Signup | Docuory`;
  // 🔥 Description capped to 160 chars (SERP safe)
  const description =
    `${tool.description} 100% free, no signup, no uploads — works entirely in your browser.`.slice(0, 160);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Docuory",
      type: "website",
      images: [
        { url: `${SITE}/og-image.jpg`, width: 1200, height: 630, alt: tool.title },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE}/og-image.jpg`],
    },
  };
}

/* 🔥 Responsive "Coming Soon" fallback (replaces plain-text div) */
function ComingSoon({ toolTitle }: { toolTitle: string }) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-24">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 ring-8 ring-amber-100/50 sm:h-20 sm:w-20">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-8 w-8 text-amber-600 sm:h-10 sm:w-10"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </div>
      <h2 className="mb-2 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
        {toolTitle} is Coming Soon
      </h2>
      <p className="text-sm leading-relaxed text-gray-600 sm:text-base">
        We&apos;re building this tool with the same care as the rest. Check back soon — or try our other free PDF tools in the meantime.
      </p>
    </div>
  );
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
    <ComingSoon toolTitle={tool.title} />
  );

  const url = `${SITE}/tools/${tool.slug}`;

  /* JSON-LD: SoftwareApplication */
  const softwareLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.title,
    description: tool.description,
    url,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: {
      "@type": "Organization",
      name: "Docuory",
      url: SITE,
    },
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

  /* JSON-LD: WebPage */
  const webPageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: tool.title,
    url,
    description: tool.description,
    isPartOf: {
      "@type": "WebSite",
      name: "Docuory",
      url: SITE,
    },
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }}
      />
      <ToolLayout tool={tool}>{workspace}</ToolLayout>
    </>
  );
}