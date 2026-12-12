import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },

  /**
   * Redirect safety net (P0-1, P0-2)
   * Legacy /studios/* paths (broken links in old directory) redirect to real routes.
   * If any external site or old bookmark uses /studios/convert-studio, they land correctly.
   */
  async redirects() {
    return [
      {
        source: "/studios/convert-studio",
        destination: "/convert-studio",
        permanent: true,
      },
      {
        source: "/studios/extract-studio",
        destination: "/extract-studio",
        permanent: true,
      },
      {
        source: "/studios/security-studio",
        destination: "/security-studio",
        permanent: true,
      },
      {
        source: "/studios/studio",
        destination: "/studio",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
