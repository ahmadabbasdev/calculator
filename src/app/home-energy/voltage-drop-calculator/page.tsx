import type { Metadata } from "next";
import Link from "next/link";
import { Cable, ChevronDown } from "lucide-react";
import { VoltageDropCalculator } from "@/components/calculators/VoltageDropCalculator";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LastReviewed } from "@/components/layout/LastReviewed";
import { findCalculatorByHref, pageUpdatedAt } from "@/lib/calculators";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import {
  DEFAULT_RHO_ALUMINIUM,
  DEFAULT_RHO_COPPER,
  SQRT3,
  calculateVoltageDrop,
  voltageDropReferenceRow,
} from "@/lib/utils/voltage-drop";

const PAGE_PATH = "/home-energy/voltage-drop-calculator";
const CANONICAL_URL = `${SITE_URL}${PAGE_PATH}`;

const PAGE_TITLE = "Voltage Drop Calculator — Cable & Wire";
const PAGE_DESCRIPTION =
  "Free voltage drop calculator for DC and AC: estimate cable drop, load voltage and loss from length, current and area, or reverse for a % limit.";

const SAMPLE = calculateVoltageDrop({
  tab: "drop",
  circuit: "single",
  sourceVoltage: 230,
  current: 20,
  oneWayLength: 50,
  lengthUnit: "m",
  material: "copper",
  rhoCopper: null,
  rhoAluminium: null,
  areaMode: "mm2",
  areaMm2: 10,
  awg: null,
  dropLimitPercent: null,
});

const SAMPLE_REVERSE = calculateVoltageDrop({
  tab: "reverse",
  circuit: "single",
  sourceVoltage: 230,
  current: 20,
  dropLimitPercent: 3,
  oneWayLength: 50,
  lengthUnit: "m",
  material: "copper",
  rhoCopper: null,
  rhoAluminium: null,
  areaMode: "mm2",
  areaMm2: 10,
  awg: null,
});

const REF_AREAS_MM2 = [4, 6, 10, 16] as const;
const REF_LENGTHS_M = [25, 50, 75, 100] as const;
const REFERENCE_ROWS = REF_AREAS_MM2.flatMap((areaMm2) =>
  REF_LENGTHS_M.map((oneWayLengthM) =>
    voltageDropReferenceRow({
      sourceVoltage: 230,
      current: 20,
      oneWayLengthM,
      areaMm2,
    }),
  ),
);

export const FAQ_ITEMS = [
  {
    question: "How do I calculate voltage drop?",
    answer: `Resistance of one conductor is R = ρ × length(m) ÷ area(m²). For DC and single-phase AC, drop = I × R × 2 (round trip). For three-phase, drop = √3 × I × R with √3 = ${SQRT3}. Drop % = drop ÷ source voltage × 100. Example: copper 10 mm², 50 m one-way, 20 A, 230 V single-phase gives about ${SAMPLE.ok && SAMPLE.tab === "drop" ? SAMPLE.voltageDropV.toFixed(3) : "3.448"} V (${SAMPLE.ok && SAMPLE.tab === "drop" ? SAMPLE.voltageDropPercent.toFixed(2) : "1.50"}%).`,
  },
  {
    question: "What is an acceptable voltage drop?",
    answer:
      "It depends on the rule, equipment and application. Check yours. This page does not set a default acceptable drop — enter a limit only if you have one from your rules or equipment documentation.",
  },
  {
    question: "Why does single-phase use twice the one-way length?",
    answer:
      "Current travels out on one conductor and returns on another. For DC and single-phase, both lengths contribute resistance, so the formula uses R × 2. Three-phase uses √3 × I × R with the one-way length.",
  },
  {
    question: "Can I enter AWG instead of mm²?",
    answer:
      "Yes. AWG 0000–30 convert to diameter with 0.127 × 92^((36 − n)/39), then area = π/4 × d². The area in mm² is shown beside the AWG entry. Reverse results may also show a nearest AWG for reference only — that is not a cable size recommendation.",
  },
  {
    question: "Copper or aluminium — which resistivity is used?",
    answer: `Defaults at 20 °C are copper ρ = ${DEFAULT_RHO_COPPER} Ω·m and aluminium ρ = ${DEFAULT_RHO_ALUMINIUM} Ω·m. Both are editable under More options. Resistance rises with temperature; this tool uses the 20 °C values you enter.`,
  },
  {
    question: "Does this choose a safe cable size?",
    answer:
      "No. Voltage drop is only one check. Ampacity, insulation type, installation method, ambient temperature, grouping, protection devices and local rules all matter. A qualified electrician must size and install circuits. This page includes no cable-size or ampacity tables.",
  },
  {
    question: "Is AC reactance included?",
    answer:
      "No. Long runs or large conductors can involve reactance as well as resistance. This calculator models resistive drop only at the resistivities shown.",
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
  name: "Voltage Drop Calculator",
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
      name: "Voltage Drop Calculator",
      item: CANONICAL_URL,
    },
  ],
};

export default function VoltageDropCalculatorPage() {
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
            { label: "Voltage Drop Calculator" },
          ]}
        />

        <header className="mb-8 max-w-3xl">
          <p className="ui-label mb-2 inline-flex items-center gap-1.5 text-[13px] text-zinc-700">
            <Cable className="size-4.5" aria-hidden="true" />
            Resistive cable voltage drop estimate
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Voltage Drop Calculator
          </h1>
          <p className="mt-2 text-base leading-relaxed text-muted sm:text-lg">
            Estimate voltage drop, load voltage and cable loss from current,
            one-way length and conductor area — or reverse with a drop limit you
            supply. For watts ↔ amps see the{" "}
            <Link
              href="/home-energy/watts-to-amps-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Watts to Amps Calculator
            </Link>
            ; for energy cost the{" "}
            <Link
              href="/home-energy/electricity-cost-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Electricity Cost Calculator
            </Link>
            ; for solar sizing the{" "}
            <Link
              href="/home-energy/solar-panel-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Solar Panel Calculator
            </Link>
            ; for battery runtime the{" "}
            <Link
              href="/home-energy/battery-backup-calculator"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Battery Backup Time Calculator
            </Link>
            .
          </p>
        </header>

        <LastReviewed reviewedAt={findCalculatorByHref(PAGE_PATH)?.reviewedAt} />

        <VoltageDropCalculator />

        <article className="mt-20 space-y-20">
          <section aria-labelledby="what-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="what-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                What Voltage Drop Is
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Why conductors lose voltage along their length.
              </p>
            </div>
            <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-muted">
              <p>
                Voltage drop is the reduction in voltage between the source and
                the load caused by current flowing through the resistance of the
                cable. Too much drop can leave equipment with less voltage than
                it needs — lights may dim, motors may struggle, and electronic
                supplies may fall out of their rated range. This page estimates
                that resistive drop from the numbers you enter. Limits vary by
                rule, equipment and application — enter a percentage only if you
                have one; this tool does not claim what drop is acceptable.
              </p>
              <p>
                Longer runs, higher current and smaller conductor area all
                increase drop. Copper has lower resistivity than aluminium at the
                same temperature, so for equal area and length a copper conductor
                usually shows less drop. Defaults here are 20 °C values (copper ρ
                = {DEFAULT_RHO_COPPER} Ω·m, aluminium ρ = {DEFAULT_RHO_ALUMINIUM}{" "}
                Ω·m), editable under More options. Real cables warm up in use;
                resistance rises with temperature, so field results can differ
                from a 20 °C calculation.
              </p>
              <p>
                You can enter conductor size as mm² or as AWG (0000 to 30). AWG
                diameter in mm uses 0.127 × 92^((36 − n)/39), with 0000 as n =
                −3; area is π/4 × d². The converted area appears beside the AWG
                control so you can see what the formula is using.
              </p>
            </div>
          </section>

          <section aria-labelledby="formula-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="formula-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Formulas and Worked Example
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Resistance, drop, load voltage and cable loss.
              </p>
            </div>
            <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-muted">
              <p>
                R (one conductor) = ρ × length(m) ÷ area(m²). DC and single-phase:
                drop = I × R × 2. Three-phase: drop = √3 × I × R (√3 = {SQRT3}).
                Drop % = drop ÷ source voltage × 100. Voltage at the load =
                source − drop. Cable loss for single-phase/DC = I² × R × 2; for
                three-phase = 3 × I² × R.
              </p>
              <p>
                Worked example (copper, 10 mm², 50 m one-way, 20 A, 230 V
                single-phase): R ={" "}
                {SAMPLE.ok && SAMPLE.tab === "drop"
                  ? SAMPLE.resistanceOneConductor.toFixed(4)
                  : "0.0862"}{" "}
                Ω; drop = 20 × R × 2 ={" "}
                {SAMPLE.ok && SAMPLE.tab === "drop"
                  ? SAMPLE.voltageDropV.toFixed(3)
                  : "3.448"}{" "}
                V (
                {SAMPLE.ok && SAMPLE.tab === "drop"
                  ? SAMPLE.voltageDropPercent.toFixed(2)
                  : "1.50"}
                %); voltage at load{" "}
                {SAMPLE.ok && SAMPLE.tab === "drop"
                  ? SAMPLE.voltageAtLoad.toFixed(3)
                  : "226.552"}{" "}
                V; cable loss{" "}
                {SAMPLE.ok && SAMPLE.tab === "drop"
                  ? SAMPLE.cableLossW.toFixed(2)
                  : "68.96"}{" "}
                W. With a 3% reverse limit on the same case, maximum one-way
                length is about{" "}
                {SAMPLE_REVERSE.ok && SAMPLE_REVERSE.tab === "reverse"
                  ? SAMPLE_REVERSE.maxOneWayLengthM!.toFixed(2)
                  : "100.06"}{" "}
                m, and minimum area for 50 m is about{" "}
                {SAMPLE_REVERSE.ok && SAMPLE_REVERSE.tab === "reverse"
                  ? SAMPLE_REVERSE.minAreaMm2!.toFixed(3)
                  : "4.997"}{" "}
                mm² — for voltage drop only, not a size recommendation.
              </p>
              <p>
                DC and single-phase count the round trip because current goes out
                and returns on a second conductor of similar length. Three-phase
                uses the one-way length with √3. For comparison: copper 25 mm²,
                100 m, 30 A at 400 V three-phase gives about 3.583 V drop
                (0.90%); aluminium 10 mm² on the first single-phase example gives
                about 5.64 V (2.45%). Feet convert at 1 ft = 0.3048 m (100 ft =
                30.48 m).
              </p>
              <p>
                The Reverse tab applies the same formulas the other way: given a
                drop limit in percent, it finds the maximum one-way length for an
                entered area and/or the minimum area for an entered length.
                Results may show a nearest AWG for reference only. That area is
                for voltage drop only — it is not a cable size recommendation
                and does not check ampacity or installation method.
              </p>
            </div>
          </section>

          <section aria-labelledby="table-heading">
            <div className="mb-6 max-w-3xl">
              <h2
                id="table-heading"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Drop Against Length for a Few Areas
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Copper, 20 A, 230 V single-phase — from the same functions.
                Areas are examples, not size advice.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full max-w-3xl min-w-[36rem] border-collapse text-left text-[14px]">
                <caption className="mb-2 text-left text-[13px] text-muted">
                  Voltage drop in volts and percent of 230 V
                </caption>
                <thead>
                  <tr className="border-b border-border text-[12px] font-semibold tracking-wide text-muted">
                    <th scope="col" className="py-2 pr-3">
                      Area (mm²)
                    </th>
                    <th scope="col" className="py-2 pr-3 tabular-nums">
                      One-way (m)
                    </th>
                    <th scope="col" className="py-2 pr-3 tabular-nums">
                      Drop (V)
                    </th>
                    <th scope="col" className="py-2 tabular-nums">
                      Drop (%)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {REFERENCE_ROWS.map((row) => (
                    <tr
                      key={`${row.areaMm2}-${row.oneWayLengthM}`}
                      className="border-b border-border/60 text-foreground tabular-nums"
                    >
                      <th
                        scope="row"
                        className="py-2 pr-3 text-left font-medium"
                      >
                        {row.areaMm2}
                      </th>
                      <td className="py-2 pr-3">{row.oneWayLengthM}</td>
                      <td className="py-2 pr-3">
                        {row.voltageDropV.toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-2">
                        {row.voltageDropPercent.toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })}
                        %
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
                What This Calculator Does Not Cover
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Voltage-drop arithmetic only — not safety sizing.
              </p>
            </div>
            <ul className="max-w-3xl list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>Ampacity, insulation type, installation method and grouping</li>
              <li>Ambient temperature derating beyond the 20 °C ρ you enter</li>
              <li>AC reactance on long or large conductors</li>
              <li>No wire-size charts, breaker advice, brands or wiring steps</li>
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
                href="/home-energy/solar-panel-calculator"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Solar Panel
              </Link>
              , and{" "}
              <Link
                href="/home-energy/battery-backup-calculator"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Battery Backup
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
              This is an estimate of voltage drop only. It does not determine
              whether a cable is safe. Current-carrying capacity, insulation
              type, installation method, ambient temperature, grouping,
              protection devices and local rules all matter, and a qualified
              electrician must size and install circuits. Resistance changes with
              temperature; this uses the 20 °C values shown. AC reactance is not
              modelled. No wiring instructions, no cable-size tables, and no
              claim about what drop is acceptable. Your inputs stay in the
              browser and are not stored by CalcDaily.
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
                Watts to amps, electricity cost, solar sizing, and battery
                runtime.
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
            </div>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
