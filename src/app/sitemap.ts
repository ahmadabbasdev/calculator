import type { MetadataRoute } from "next";
import {
  CALCULATOR_CATEGORIES,
  LIVE_CALCULATORS,
  isCalculatorLive,
} from "@/lib/calculators";
import { getVerifiedStateSitemapEntries } from "@/lib/state-tax/load";
import { PRIVACY_UPDATED } from "@/lib/legal-dates";
import { SITE_URL } from "@/lib/site";

/**
 * Normalize sitemap URLs: HTTPS origin, no trailing slash on subpaths,
 * trailing slash only on the site root (matches homepage canonical).
 */
function sitemapUrl(path: string): string {
  const origin = SITE_URL.replace(/\/$/, "");
  if (!path || path === "/") {
    return `${origin}/`;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${normalized.replace(/\/+$/, "")}`;
}

/** Parse a catalog YYYY-MM-DD date; undefined when missing or invalid. */
function parseDay(day: string | undefined): Date | undefined {
  if (!day) return undefined;
  const ms = Date.parse(`${day}T00:00:00.000Z`);
  return Number.isFinite(ms) ? new Date(ms) : undefined;
}

/** Latest of the given dates, or undefined when none are set. */
function latest(dates: (Date | undefined)[]): Date | undefined {
  const valid = dates.filter((d): d is Date => d !== undefined);
  if (valid.length === 0) return undefined;
  return new Date(Math.max(...valid.map((d) => d.getTime())));
}

/**
 * A tool's sitemap date is its static `updatedAt`.
 * Never the build time and never `reviewedAt` — a lastmod that changes on
 * every deploy teaches Google to ignore it.
 */
function calculatorLastModified(calculator: {
  updatedAt?: string;
}): Date | undefined {
  return parseDay(calculator.updatedAt);
}

/**
 * Sitemap for CalcDaily — home, live category hubs, live calculators,
 * verified state income tax pages, the calculator directory, trust pages,
 * and indexable legal pages.
 * /privacy, /terms and /disclaimer are indexable (self-canonical, no
 * noindex) and listed here. Do not add noindex URLs.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const siteLastModified = latest(LIVE_CALCULATORS.map(calculatorLastModified));

  const categoryRoutes = CALCULATOR_CATEGORIES.filter((category) =>
    category.calculators.some(isCalculatorLive),
  ).map((category) => ({
    url: sitemapUrl(`/${category.id}`),
    lastModified: latest(
      category.calculators.filter(isCalculatorLive).map(calculatorLastModified),
    ),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const calculatorRoutes = LIVE_CALCULATORS.map((calculator) => ({
    url: sitemapUrl(calculator.href),
    lastModified: calculatorLastModified(calculator),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // Verified state pages already use origin + path with no trailing slash.
  const stateTaxRoutes = getVerifiedStateSitemapEntries(SITE_URL);

  const staticRoutes = [
    "/calculators",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
  ].map((path) => ({
    url: sitemapUrl(path),
    // Directory tracks the newest tool. Legal pages change rarely: only a
    // fixed, hand-set date (legal-dates.ts) is used, never the build date.
    lastModified:
      path === "/calculators"
        ? siteLastModified
        : path === "/privacy"
          ? parseDay(PRIVACY_UPDATED.iso)
          : undefined,
    changeFrequency: "monthly" as const,
    priority: path === "/calculators" ? 0.85 : path === "/about" || path === "/contact" ? 0.4 : 0.2,
  }));

  return [
    {
      url: sitemapUrl("/"),
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...categoryRoutes,
    ...calculatorRoutes,
    ...stateTaxRoutes,
    ...staticRoutes,
  ];
}
