import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import Script from "next/script";
import "./globals.css";
import { PWARegister } from "@/components/pwa-register";

const geistSans = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], display: "swap", variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://docuory.com"),
  title: {
    default: "Docuory — Fast, Private PDF Tools & Document Workspace",
    template: "%s | Docuory",
  },
  description: "Merge, compress, convert, and secure your PDFs with Docuory. 100% browser-based processing. No uploads, no signup, total privacy.",
  keywords: ["PDF tools", "merge PDF", "compress PDF", "PDF to Word", "document workspace", "secure PDF"],
  authors: [{ name: "CodEarn Tech", url: "https://codearntech.com" }],
  creator: "CodEarn Tech",
  publisher: "CodEarn Tech",
  icons: {
    icon: "/favicon.ico",
  },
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
        {/*
          ⚠️ GTM / Analytics disclosure:
          Google Tag Manager (GTM-NHZPSDKB) is loaded below and covered in our
          Privacy Policy (Section 6 — Third-Party Services).

          P1 TASK (Phase 2 — after launch): Wrap GTM behind an explicit cookie
          consent banner so it only loads after user opt-in (GDPR/CCPA best practice).
          Until then, GTM loads on page view and Privacy Policy discloses it.
        */}

        {/* GTM NoScript fallback */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NHZPSDKB"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        {/* GTM Main Script */}
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-NHZPSDKB');
            `,
          }}
        />

        <Script id="gtm-inline" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>

        <PWARegister />
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}