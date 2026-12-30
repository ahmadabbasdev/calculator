import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { StateTaxDirectoryLinks } from "@/components/calculators/StateTaxDirectoryLinks";
import {
  getPublicCategories,
  isCalculatorLive,
  LIVE_CALCULATOR_COUNT,
  freeCalculatorsLabel,
} from "@/lib/calculators";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_PATH = "/calculators";
const CANONICAL_URL = `${SITE_URL}${PAGE_PATH}`;
const PAGE_TITLE = "All Calculators — CalcDaily";
const PAGE_DESCRIPTION = `Browse all ${LIVE_CALCULATOR_COUNT} free CalcDaily calculators by category, covering finance, health, dates, maths, creators, home energy and everyday life, with instant results.`;

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    type: "website",
    url: CANONICAL_URL,
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Calculators",
      item: CANONICAL_URL,
    },
  ],
};

export default function CalculatorsDirectoryPage() {
  const categories = getPublicCategories();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Calculators" },
          ]}
        />
        <header className="mb-10 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            All calculators
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-600">
            {freeCalculatorsLabel(LIVE_CALCULATOR_COUNT)} on {SITE_NAME}, grouped
            by category. That count is the live calculator catalog — the same
            number as the homepage. Verified US state income tax pages sit under{" "}
            <Link
              href="/finance"
              className="font-medium text-zinc-900 underline underline-offset-2"
            >
              Finance
            </Link>{" "}
            and are location pages for one tax tool, not extra calculators in
            the headline count.
          </p>
          <div className="mt-6 space-y-3 text-[15px] leading-relaxed text-zinc-700">
            <p>
              Start with the job, not the category name. Date questions (age,
              days between dates, business days) belong in{" "}
              <Link
                href="/date-time"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Date &amp; Time
              </Link>
              . Money questions (loans, zakat, gold value, budgets) belong in{" "}
              <Link
                href="/finance"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Finance
              </Link>
              . Body and training estimates belong in{" "}
              <Link
                href="/health"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Health
              </Link>
              . Percentages, averages, GPA and unit conversion belong in{" "}
              <Link
                href="/math"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Math
              </Link>
              . Room size, solar, batteries and cable drop belong in{" "}
              <Link
                href="/home-energy"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Home &amp; Energy
              </Link>
              . Plot area and trip fuel belong in{" "}
              <Link
                href="/everyday-life"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Everyday Life
              </Link>
              . Watch-hour arithmetic belongs in{" "}
              <Link
                href="/creators"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Creators
              </Link>
              .
            </p>
            <p>
              Each calculator page states its formula, a worked example, and
              what it does not cover. If two tools sound alike, open the one
              whose inputs match the numbers you already have — for example{" "}
              <Link
                href="/math/unit-converter"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Unit Converter
              </Link>{" "}
              for cm, kg and °C, and{" "}
              <Link
                href="/math/percentage-calculator"
                className="font-medium text-zinc-950 underline underline-offset-2"
              >
                Percentage Calculator
              </Link>{" "}
              for “what percent is this of that”.
            </p>
          </div>
        </header>

        <div className="space-y-12">
          {categories.map((category) => {
            const live = category.calculators.filter(isCalculatorLive);
            if (live.length === 0) return null;
            return (
              <section
                key={category.id}
                aria-labelledby={`dir-${category.id}`}
              >
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-2">
                  <h2
                    id={`dir-${category.id}`}
                    className="text-xl font-semibold tracking-tight text-zinc-950"
                  >
                    {category.title}
                  </h2>
                  <Link
                    href={`/${category.id}`}
                    prefetch={false}
                    className="text-sm font-medium text-zinc-700 underline underline-offset-2"
                  >
                    Category page
                  </Link>
                </div>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {live.map((tool) => (
                    <li key={tool.id}>
                      <a
                        href={tool.href}
                        className="block rounded-xl border border-border/80 bg-panel px-4 py-3 shadow-card transition hover:border-zinc-400"
                      >
                        <span className="text-[15px] font-semibold text-foreground">
                          {tool.name}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">
                          {tool.description}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                {category.id === "finance" ? <StateTaxDirectoryLinks /> : null}
              </section>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
