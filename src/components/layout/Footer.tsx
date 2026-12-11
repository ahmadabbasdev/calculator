import Link from "next/link";
import {
  CALCULATOR_CATEGORIES,
  LIVE_CALCULATOR_COUNT,
  freeCalculatorsLabel,
  isCalculatorLive,
} from "@/lib/calculators";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { SiteLogo } from "@/components/layout/SiteLogo";
import { SITE_NAME } from "@/lib/site";
import { SITE_SOCIAL_PROFILES } from "@/lib/social";

/** Shared editorial footer — monochrome; links come from the catalog. */
export function Footer() {
  const year = new Date().getFullYear();
  const byCategory = CALCULATOR_CATEGORIES.filter((category) =>
    category.calculators.some(isCalculatorLive),
  ).map((category) => ({
    title: category.title,
    href: `/${category.id}`,
  }));

  return (
    <footer className="mt-auto border-t border-stone-200 bg-white text-sm text-zinc-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 space-y-4 sm:col-span-3 lg:col-span-2">
            <div className="flex items-center">
              <SiteLogo height={28} />
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-zinc-600">
              High-precision mathematical utilities. Designed for instant
              accessibility, transparent models, and clear formulas.
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
              <span className="size-2 rounded-full bg-emerald-600 ring-2 ring-emerald-100" />
              {freeCalculatorsLabel(LIVE_CALCULATOR_COUNT)} · calculations run
              in your browser
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-zinc-600">
              Holiday data:{" "}
              <a
                href="https://github.com/commenthol/date-holidays"
                className="font-medium text-zinc-900 underline underline-offset-2"
                rel="noopener noreferrer"
                target="_blank"
              >
                date-holidays
              </a>{" "}
              (CC BY-SA 3.0 / ISC). Community-maintained; confirm important
              deadlines.
            </p>
            <div>
              <h3 className="mb-2 text-xs font-bold tracking-wider text-zinc-900 uppercase">
                Follow
              </h3>
              <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                {SITE_SOCIAL_PROFILES.map((profile) => (
                  <li key={profile.href}>
                    <a
                      href={profile.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-zinc-900 transition-colors hover:text-zinc-950"
                    >
                      {profile.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-3 lg:col-span-2">
            <h3 className="mb-3.5 text-xs font-bold tracking-wider text-zinc-900 uppercase">
              Categories
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              {byCategory.map((group) => (
                <li key={group.title}>
                  <Link
                    href={group.href}
                    prefetch={false}
                    className="transition-colors hover:text-zinc-950"
                  >
                    {group.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-wider text-zinc-900 uppercase">
              Trust &amp; governance
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  href="/calculators"
                  prefetch={false}
                  className="transition-colors hover:text-zinc-950"
                >
                  All calculators
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  prefetch={false}
                  className="transition-colors hover:text-zinc-950"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  prefetch={false}
                  className="transition-colors hover:text-zinc-950"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  prefetch={false}
                  className="transition-colors hover:text-zinc-950"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  prefetch={false}
                  className="transition-colors hover:text-zinc-950"
                >
                  Terms
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  prefetch={false}
                  className="transition-colors hover:text-zinc-950"
                >
                  Disclaimer
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="transition-colors hover:text-zinc-950"
                >
                  Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-stone-100 pt-8 text-xs text-zinc-500 sm:flex-row">
          <p>
            © {year} {SITE_NAME}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link
              href="/privacy"
              prefetch={false}
              className="transition-colors hover:text-zinc-900"
            >
              Privacy
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/terms"
              prefetch={false}
              className="transition-colors hover:text-zinc-900"
            >
              Terms
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/disclaimer"
              prefetch={false}
              className="transition-colors hover:text-zinc-900"
            >
              Disclaimer
            </Link>
            <span aria-hidden="true">•</span>
            <CookieSettingsButton />
            <span aria-hidden="true">•</span>
            <a
              href="/sitemap.xml"
              className="transition-colors hover:text-zinc-900"
            >
              Sitemap
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
