import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";
import { PWARegister } from "@/components/pwa-register";
import { SkipLink } from "@/components/common/skip-link";
import { GTMScript } from "@/components/common/gtm-script";
import { CookieConsent } from "@/components/common/cookie-consent";

const geistSans = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], display: "swap", variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com"),
  title: {
    default: "Docuory — Fast, Private PDF Tools & Document Workspace",
    template: "%s | Docuory",
  },
  description:
    "Merge, compress, convert, and secure your PDFs with Docuory. 100% browser-based processing. No uploads, no signup, total privacy.",
  keywords: ["PDF tools", "merge PDF", "compress PDF", "PDF to Word", "document workspace", "secure PDF"],
  authors: [{ name: "CodEarn Tech", url: "https://codearntech.com" }],
  creator: "CodEarn Tech",
  publisher: "CodEarn Tech",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Docuory",
    title: "Docuory — Fast, Private PDF Tools",
    description: "Merge, compress, convert, and secure your PDFs with 100% privacy.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Docuory Workspace" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Docuory — Fast, Private PDF Tools",
    description: "Merge, compress, convert, and secure your PDFs with 100% privacy.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#F6F8FC",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <SkipLink />
        <GTMScript />
        <PWARegister />
        <TooltipProvider>{children}</TooltipProvider>
        <CookieConsent />
      </body>
    </html>
  );
}