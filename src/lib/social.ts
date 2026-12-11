/**
 * Official CalcDaily social profile URLs (footer + WebSite sameAs).
 * Do not invent follower counts or add platforms that are not live yet.
 */

export const SITE_SOCIAL_PROFILES = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597358255108",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/calcdaily.app/",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@usecalcdaily",
  },
] as const;

/** Absolute URLs for schema.org sameAs. */
export const SITE_SAME_AS = SITE_SOCIAL_PROFILES.map((profile) => profile.href);
