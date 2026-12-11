import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, Gauge } from "lucide-react";
import { GeneratorSizeCalculator } from "@/components/calculators/GeneratorSizeCalculator";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LastReviewed } from "@/components/layout/LastReviewed";
import { findCalculatorByHref, pageUpdatedAt } from "@/lib/calculators";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import {
  DEFAULT_COMMON_SIZES_W,
  DEFAULT_MARGIN_PERCENT,
  DEFAULT_POWER_FACTOR,
  calculateGenerator,
  generatorSizeReferenceRow,
} from "@/lib/utils/generator";

const PAGE_PATH = "/home-energy/generator-size-calculator";
const CANONICAL_URL = `${SITE_URL}${PAGE_PATH}`;

const PAGE_TITLE = "Generator Size Calculator — Watts & Load";
const PAGE_DESCRIPTION =
  "Free generator size calculator: add appliance running and starting watts, apply a planning margin, see peak load, kVA and the next typical size up.";

const SAMPLE_APPLIANCES = [
  {
    label: "Fridge",
    runningWatts: 200,
    startingWatts: 600,
    amps: null,
    volts: null,
    quantity: 1,
  },
  {
    label: "Fan",
    runningWatts: 75,
    startingWatts: null,
    amps: null,
    volts: null,
    quantity: 3,
  },
  {
    label: "Lights",
    runningWatts: 10,
    startingWatts: null,
    amps: null,
    volts: null,
    quantity: 10,
  },
  {
    label: "Pump",
    runningWatts: 750,
    startingWatts: 2250,
    amps: null,
    volts: null,
    quantity: 1,
  },
] as const;

const SAMPLE = calculateGenerator({
  appliances: [...SAMPLE_APPLIANCES],
  powerMode: "watts",
  marginPercent: DEFAULT_MARGIN_PERCENT,
  powerFactor: DEFAULT_POWER_FACTOR,
  commonSizesW: null,
});

const REF_PEAKS_W = [1000, 2000, 2775, 3330, 5000, 8000, 12_000] as const;
const REFERENCE_ROWS = REF_PEAKS_W.map((peak) =>
  generatorSizeReferenceRow(peak),
);

export const FAQ_ITEMS = [
  {
    question: "What size generator do I need?",
    answer: `Add the running watts of everything you plan to power at once, then add the largest single starting-watt extra (not every motor at once). Apply your planning margin. With the worked example on this page (fridge, fans, lights and a pump), required peak with a ${DEFAULT_MARGIN_PERCENT}% margin is about ${SAMPLE.ok ? Math.round(SAMPLE.requiredPeakW).toLocaleString("en-US") : "3,330"} W, and the next typical size up is ${SAMPLE.ok && SAMPLE.nextCommonSizeW !== null ? SAMPLE.nextCommonSizeW.toLocaleString("en-US") : "3,500"} W. Your own list will differ.`,
  },
  {
    question: "What is the difference between starting watts and running watts?",
    answer:
      "Running watts are the continuous power a device draws once it is going. Starting (surge) watts are the short higher demand many motors need at startup. This calculator uses running watts for the base total and adds only the largest single-unit starting extra to form peak load, assuming motors do not all start at the same instant.",
  },
  {
    question: "How do I find wattage on a label?",
    answer:
      "Many nameplates list watts, or amps and volts. Watts equal amps × volts for the simple conversion used here. You can enter amps and volts with the toggle instead of watts. Prefer the appliance label or manual over guesses.",
  },
  {
    question: "Why is there a planning margin?",
    answer: `The margin multiplies both the running total and the peak. The default ${DEFAULT_MARGIN_PERCENT}% is an editable planning assumption so small unknowns or extra loads have headroom — it is not a guarantee or a code requirement.`,
  },
  {
    question: "What do watts, VA and kVA mean here?",
    answer: `Watts are real power. Volt-amperes (VA) and kilovolt-amperes (kVA) describe apparent power. This page reports kVA as required peak watts ÷ power factor ÷ 1,000. The default power factor ${DEFAULT_POWER_FACTOR} is an editable example only.`,
  },
  {
    question: "Does this include fuel type or runtime?",
    answer:
      "No. The tool does not model fuel type, runtime, altitude, temperature, long cable runs, harmonics or simultaneous motor starts. It also does not recommend brands or products.",
  },
  {
    question: "Is this safe to use for connecting a generator to my house?",
    answer:
      "No. Generators must be used outdoors with proper ventilation because exhaust gas is dangerous. Connection to a building’s wiring must be done by a qualified electrician with the correct transfer equipment. This page does not give installation instructions.",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  return {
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
      card: "summary_large_image",
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
    },
  };
}

const webApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Generator Size Calculator",
  url: CANONICAL_URL,
  description: PAGE_DESCRIPTION,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const faqPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Home & Energy",
      item: `${SITE_URL}/home-energy`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Generator Size Calculator",
      item: CANONICAL_URL,
    },
  ],
};

export default function GeneratorSizeCalculatorPage() {
  const lastUpdated = pageUpdatedAt(PAGE_PATH);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webApplicationJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />

      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          theme="home"
          items={[
            { label: "Home", href: "/" },
            { label: "Home & Energy", href: "/home-energy" },
            { label: "Generator Size Calculator" },
          ]}
        />

        <header className="mb-8 max-w-3xl">
          <p className="ui-label mb-2 inline-flex items-center gap-1.5 text-[13px] text-zinc-700">
            <Gauge className="size-4.5" aria-hidden="true" />
            Running load, starting surge and typical size
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Generator Size Calculator
          </h1>
          <p className="mt-2 text-base leading-relaxed text-muted sm:text-lg">
            Add the appliances you want to run, include starting watts for
            motors, and see a planning peak with margin and a next typical size.
            For watts ↔ amps math see the{" "}
            <Link
              href="/home-energy/watts-to-amps-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Watts to Amps Calculator
            </Link>
            ; for appliance energy cost the{" "}
            <Link
              href="/home-energy/electricity-cost-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Electricity Cost Calculator
            </Link>
            ; for battery runtime the{" "}
            <Link
              href="/home-energy/battery-backup-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Battery Backup Time Calculator
            </Link>
            ; for array sizing the{" "}
            <Link
              href="/home-energy/solar-panel-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Solar Panel Calculator
            </Link>
            .
          </p>
        </header>

        <LastReviewed reviewedAt={findCalculatorByHref(PAGE_PATH)?.reviewedAt} />

        <GeneratorSizeCalculator />

        <article className="mt-20 space-y-20">
          <section aria-labelledby="running-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="running-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Running Versus Starting Watts
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Why motors need more power at startup, and how this tool uses
                that.
              </p>
            </div>
            <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-muted">
              <p>
                Running watts are the continuous draw once a device is operating.
                Starting watts (sometimes called surge watts) are a short higher
                demand many compressors, pumps and other motors need to get
                moving. Resistive loads such as many lights and heaters often
                have little or no extra start. If you leave starting watts empty,
                this calculator treats them as equal to running watts.
              </p>
              <p>
                The running total is the sum of each appliance&apos;s running
                watts × quantity. For each appliance, the extra starting demand
                per unit is starting − running. Peak load equals the running
                total plus the largest single extra — motors are assumed not to
                all start at the same instant. That is a planning simplification,
                not a guarantee of how your switch-on sequence will behave.
              </p>
              <p>
                Find wattage on the nameplate or in the manual. If the label
                shows amps and volts instead, watts ≈ amps × volts for the
                conversion used here (toggle to amps × volts on the form). Prefer
                labelled figures over guesses. Quantity multiplies running watts
                for identical devices; the starting extra used for peak is still
                taken from one unit of the hungriest motor, not every motor at
                once.
              </p>
            </div>
          </section>

          <section aria-labelledby="example-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="example-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Worked Appliance Example
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Same numbers as the unit tests — examples only, not typical
                household advice.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full max-w-3xl min-w-[36rem] border-collapse text-left text-[14px]">
                <caption className="mb-2 text-left text-[13px] text-muted">
                  Fridge, fans, lights and pump — running total{" "}
                  {SAMPLE.ok
                    ? Math.round(SAMPLE.runningTotalW).toLocaleString("en-US")
                    : "1,275"}{" "}
                  W
                </caption>
                <thead>
                  <tr className="border-b border-border text-[12px] font-semibold tracking-wide text-muted">
                    <th scope="col" className="py-2 pr-3">
                      Appliance
                    </th>
                    <th scope="col" className="py-2 pr-3 tabular-nums">
                      Running W
                    </th>
                    <th scope="col" className="py-2 pr-3 tabular-nums">
                      Starting W
                    </th>
                    <th scope="col" className="py-2 pr-3 tabular-nums">
                      Qty
                    </th>
                    <th scope="col" className="py-2 tabular-nums">
                      Running total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/60 text-foreground tabular-nums">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      Fridge
                    </th>
                    <td className="py-2 pr-3">200</td>
                    <td className="py-2 pr-3">600</td>
                    <td className="py-2 pr-3">1</td>
                    <td className="py-2">200</td>
                  </tr>
                  <tr className="border-b border-border/60 text-foreground tabular-nums">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      Fan
                    </th>
                    <td className="py-2 pr-3">75</td>
                    <td className="py-2 pr-3">—</td>
                    <td className="py-2 pr-3">3</td>
                    <td className="py-2">225</td>
                  </tr>
                  <tr className="border-b border-border/60 text-foreground tabular-nums">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      Lights
                    </th>
                    <td className="py-2 pr-3">10</td>
                    <td className="py-2 pr-3">—</td>
                    <td className="py-2 pr-3">10</td>
                    <td className="py-2">100</td>
                  </tr>
                  <tr className="border-b border-border/60 text-foreground tabular-nums">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      Pump
                    </th>
                    <td className="py-2 pr-3">750</td>
                    <td className="py-2 pr-3">2,250</td>
                    <td className="py-2 pr-3">1</td>
                    <td className="py-2">750</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-4 max-w-3xl space-y-4 text-[15px] leading-relaxed text-muted">
              <p>
                Running total = 200 + 225 + 100 + 750 ={" "}
                {SAMPLE.ok
                  ? Math.round(SAMPLE.runningTotalW).toLocaleString("en-US")
                  : "1,275"}{" "}
                W. Extra starting: fridge 400 W, pump 1,500 W; largest 1,500 W.
                Peak ={" "}
                {SAMPLE.ok
                  ? Math.round(SAMPLE.peakW).toLocaleString("en-US")
                  : "2,775"}{" "}
                W. With a {DEFAULT_MARGIN_PERCENT}% margin, required running is{" "}
                {SAMPLE.ok
                  ? Math.round(SAMPLE.requiredRunningW).toLocaleString("en-US")
                  : "1,530"}{" "}
                W and required peak is{" "}
                {SAMPLE.ok
                  ? Math.round(SAMPLE.requiredPeakW).toLocaleString("en-US")
                  : "3,330"}{" "}
                W. At power factor {DEFAULT_POWER_FACTOR}, that peak is about{" "}
                {SAMPLE.ok ? SAMPLE.kva.toFixed(2) : "4.16"} kVA. The next
                typical size in the default list is{" "}
                {SAMPLE.ok && SAMPLE.nextCommonSizeW !== null
                  ? SAMPLE.nextCommonSizeW.toLocaleString("en-US")
                  : "3,500"}{" "}
                W. Check both the running and the starting rating on whatever is
                sold locally — the list is labelled as typical sizes only.
              </p>
            </div>
          </section>

          <section aria-labelledby="margin-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="margin-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Margin, kVA and Typical Sizes
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Planning headroom and how apparent power is shown.
              </p>
            </div>
            <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-muted">
              <p>
                Required running = running total × (1 + margin). Required peak =
                peak × (1 + margin). The default {DEFAULT_MARGIN_PERCENT}% is a
                planning assumption you can edit — it does not replace label data
                or local electrical rules. With margin set to zero on the worked
                example, required running and peak stay at 1,275 W and 2,775 W,
                and the next typical size becomes 3,000 W instead of 3,500 W.
              </p>
              <p>
                kVA = required peak ÷ power factor ÷ 1,000. Watts are real power;
                VA and kVA are apparent power. Power factor on this page is
                user-entered; {DEFAULT_POWER_FACTOR} is only an editable example.
                “Next common size up” is the smallest value in your editable
                typical list (
                {DEFAULT_COMMON_SIZES_W.map((n) => n.toLocaleString("en-US")).join(
                  ", ",
                )}{" "}
                W by default) that is at least the required peak. Always compare
                both continuous and surge ratings on the unit itself — lists on
                this page are typical sizes, not a shopping recommendation.
              </p>
            </div>
          </section>

          <section aria-labelledby="size-table-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="size-table-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Peak Load Against Next Typical Size
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Generated from the same next-size function as the calculator.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full max-w-3xl min-w-[28rem] border-collapse text-left text-[14px]">
                <caption className="mb-2 text-left text-[13px] text-muted">
                  Required peak watts → next size in the default list
                </caption>
                <thead>
                  <tr className="border-b border-border text-[12px] font-semibold tracking-wide text-muted">
                    <th scope="col" className="py-2 pr-3">
                      Required peak (W)
                    </th>
                    <th scope="col" className="py-2 tabular-nums">
                      Next typical size (W)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {REFERENCE_ROWS.map((row) => (
                    <tr
                      key={row.requiredPeakW}
                      className="border-b border-border/60 text-foreground tabular-nums"
                    >
                      <th
                        scope="row"
                        className="py-2 pr-3 text-left font-medium"
                      >
                        {row.requiredPeakW.toLocaleString("en-US")}
                      </th>
                      <td className="py-2">
                        {row.nextCommonSizeW !== null
                          ? row.nextCommonSizeW.toLocaleString("en-US")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="limits-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="limits-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                What This Calculator Does Not Model
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Planning arithmetic only — no product or fuel advice.
              </p>
            </div>
            <ul className="max-w-3xl list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>Altitude, temperature and altitude/temperature derating</li>
              <li>Fuel type, runtime and fuel use</li>
              <li>Long cable runs, harmonics and simultaneous motor starts</li>
              <li>No brands, retailers or installation wiring instructions</li>
            </ul>
            <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-muted">
              Related tools:{" "}
              <Link
                href="/home-energy/watts-to-amps-calculator"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Watts to Amps
              </Link>
              ,{" "}
              <Link
                href="/home-energy/electricity-cost-calculator"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Electricity Cost
              </Link>
              ,{" "}
              <Link
                href="/home-energy/battery-backup-calculator"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Battery Backup
              </Link>
              , and{" "}
              <Link
                href="/home-energy/solar-panel-calculator"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Solar Panel
              </Link>
              .
            </p>
          </section>

          <section aria-labelledby="faq-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="faq-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Frequently Asked Questions
              </h2>
            </div>
            <div className="max-w-3xl divide-y divide-border border-y border-border">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-left text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2 pr-6 text-[15px] leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <section aria-labelledby="disclaimer-heading" className="max-w-3xl">
            <h2
              id="disclaimer-heading"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Disclaimer
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-zinc-600">
              A planning estimate from the figures you enter, not a sizing
              guarantee. Appliance labels and manuals give the real figures.
              Generators must be used outdoors with proper ventilation because
              exhaust gas is dangerous, and connection to a building&apos;s
              wiring must be done by a qualified electrician with the correct
              transfer equipment. This page does not recommend brands, fuel
              types or products, and it does not claim runtime or fuel use. Your
              inputs stay in the browser and are not stored by CalcDaily.
            </p>
            <p className="mt-2 text-[12px] text-zinc-500">
              Last updated: <time dateTime={lastUpdated}>{lastUpdated}</time>
            </p>
          </section>

          <section aria-labelledby="related-heading">
            <div className="mb-4 max-w-3xl">
              <h2
                id="related-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Related Calculators
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Watts to amps, electricity cost, battery runtime, and solar
                sizing.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <a
                href="/home-energy/watts-to-amps-calculator"
                className="inline-flex flex-col gap-1 rounded-xl border border-border/80 bg-panel px-5 py-4 shadow-card transition hover:border-cat-home/45 hover:bg-cat-home-soft"
              >
                <span className="text-[15px] font-semibold text-foreground">
                  Watts to Amps Calculator
                </span>
                <span className="text-sm text-muted">
                  Watts ↔ amps, kVA ↔ kW, and Ohm’s law
                </span>
              </a>
              <a
                href="/home-energy/electricity-cost-calculator"
                className="inline-flex flex-col gap-1 rounded-xl border border-border/80 bg-panel px-5 py-4 shadow-card transition hover:border-cat-home/45 hover:bg-cat-home-soft"
              >
                <span className="text-[15px] font-semibold text-foreground">
                  Electricity Cost Calculator
                </span>
                <span className="text-sm text-muted">
                  Watts to kWh and appliance or bill cost estimates
                </span>
              </a>
              <a
                href="/home-energy/battery-backup-calculator"
                className="inline-flex flex-col gap-1 rounded-xl border border-border/80 bg-panel px-5 py-4 shadow-card transition hover:border-cat-home/45 hover:bg-cat-home-soft"
              >
                <span className="text-[15px] font-semibold text-foreground">
                  Battery Backup Time Calculator
                </span>
                <span className="text-sm text-muted">
                  UPS and inverter runtime from volts, Ah and load
                </span>
              </a>
              <a
                href="/home-energy/solar-panel-calculator"
                className="inline-flex flex-col gap-1 rounded-xl border border-border/80 bg-panel px-5 py-4 shadow-card transition hover:border-cat-home/45 hover:bg-cat-home-soft"
              >
                <span className="text-[15px] font-semibold text-foreground">
                  Solar Panel Calculator
                </span>
                <span className="text-sm text-muted">
                  System size, panel count, production and simple payback
                </span>
              </a>
            </div>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
