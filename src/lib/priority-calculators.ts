/**
 * Six GSC priority pages — homepage Popular section and category ordering.
 * Link labels must match these strings exactly on the homepage.
 */

export type PriorityCalculatorLink = {
  /** Stable id for React keys */
  id: string;
  /** Exact homepage / popular link text */
  label: string;
  /** One-line plain-text description under the name */
  description: string;
  href: string;
  /** Category hub id used to pin this tool first on that category page */
  categoryId: string;
};

export const PRIORITY_CALCULATORS: readonly PriorityCalculatorLink[] = [
  {
    id: "unit-converter",
    label: "Unit Converter",
    description: "Length, weight, volume and temperature",
    href: "/math/unit-converter",
    categoryId: "math",
  },
  {
    id: "loan-calculator",
    label: "Loan Calculator",
    description: "Monthly payment and amortisation schedule",
    href: "/finance/loan-calculator",
    categoryId: "finance",
  },
  {
    id: "age-calculator",
    label: "Age Calculator",
    description: "Exact age from date of birth",
    href: "/date-time/age-calculator",
    categoryId: "date-time",
  },
  {
    id: "bmi-calculator",
    label: "BMI Calculator",
    description: "Body mass index and healthy weight range",
    href: "/health/bmi-calculator",
    categoryId: "health",
  },
  {
    id: "illinois-state-income-tax",
    label: "Illinois State Income Tax Calculator",
    description: "2026 flat 4.95% state tax estimate",
    href: "/finance/state-income-tax-calculator/illinois",
    categoryId: "finance",
  },
  {
    id: "youtube-watch-time",
    label: "YouTube Watch Time Calculator",
    description: "Views needed for a watch-hours target",
    href: "/creators/youtube-watch-time-calculator",
    categoryId: "creators",
  },
] as const;

/** Content change date for the priority-page SEO pass (page + sitemap). */
export const PRIORITY_CONTENT_DATE = "2026-12-11";

/**
 * Sort live catalog tools so priority hrefs for this category appear first
 * (stable order matching PRIORITY_CALCULATORS). Illinois is a location page,
 * not a catalog tool — finance still pins Loan first via href match.
 */
export function sortCalculatorsPriorityFirst<
  T extends { href?: string; id?: string },
>(calculators: T[], categoryId: string): T[] {
  const priorityHrefs = PRIORITY_CALCULATORS.filter(
    (item) => item.categoryId === categoryId,
  ).map((item) => item.href);

  if (priorityHrefs.length === 0) return calculators;

  const rank = new Map(priorityHrefs.map((href, index) => [href, index]));
  return [...calculators].sort((a, b) => {
    const aHref = a.href ?? "";
    const bHref = b.href ?? "";
    const aRank = rank.has(aHref) ? rank.get(aHref)! : Number.POSITIVE_INFINITY;
    const bRank = rank.has(bHref) ? rank.get(bHref)! : Number.POSITIVE_INFINITY;
    if (aRank !== bRank) return aRank - bRank;
    return 0;
  });
}
