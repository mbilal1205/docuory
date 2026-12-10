import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip"
import { AdSenseScript } from "@/components/ads/adsense-script";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Docuory — Fast, private PDF tools",
    template: "%s | Docuory",
  },
  description:
    "Merge PDF files in seconds. Fast, private, and simple — processed entirely in your browser.",
  metadataBase: new URL("https://docuory.com"),
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F6F8FC",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <TooltipProvider>{children}</TooltipProvider>
        <AdSenseScript />
      </body>
    </html>
  );
}