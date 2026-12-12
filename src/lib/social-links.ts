/**
 * ═══════════════════════════════════════════════════════════════
 * SOCIAL LINKS — Single Source of Truth (P0-4)
 * ═══════════════════════════════════════════════════════════════
 * Verified Docuory profiles only. No generic platform homepages.
 * Only add networks where an active profile exists.
 * ═══════════════════════════════════════════════════════════════
 */

export type SocialNetwork = "youtube" | "instagram" | "facebook" | "tiktok";

export interface SocialLink {
  network: SocialNetwork;
  name: string;
  href: string;
  ariaLabel: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    network: "youtube",
    name: "YouTube",
    href: "https://www.youtube.com/@Docuory",
    ariaLabel: "Docuory on YouTube",
  },
  {
    network: "instagram",
    name: "Instagram",
    href: "https://www.instagram.com/docuory/",
    ariaLabel: "Docuory on Instagram",
  },
  {
    network: "facebook",
    name: "Facebook",
    href: "https://www.facebook.com/docuory/",
    ariaLabel: "Docuory on Facebook",
  },
  {
    network: "tiktok",
    name: "TikTok",
    href: "https://tiktok.com/@docuory",
    ariaLabel: "Docuory on TikTok",
  },
];