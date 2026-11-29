"use client";

import {
  useCallback,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Cable, RefreshCw } from "lucide-react";
import { CATEGORY_THEME, getCategoryTheme } from "@/lib/calculators";
import {
  AWG_GAUGES,
  DEFAULT_RHO_ALUMINIUM,
  DEFAULT_RHO_COPPER,
  awgAreaMm2,
  calculateVoltageDrop,
  parseAwgLabel,
  type AreaInputMode,
  type CircuitType,
  type ConductorMaterial,
  type LengthUnit,
  type VoltageDropTab,
} from "@/lib/utils/voltage-drop";

const homeTheme = CATEGORY_THEME[getCategoryTheme("home-energy")];

const TABS: { id: VoltageDropTab; label: string; shortLabel: string }[] = [
  {
    id: "drop",
    label: "Voltage drop",
    shortLabel: "Drop, load voltage and cable loss",
  },
  {
    id: "reverse",
    label: "Reverse",
    shortLabel: "Max length or min area for a % limit",
  },
];

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim().replace(/,/g, "");
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function formatDisplay(n: number, digits = 3): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

/**
 * Cable voltage-drop estimates.
 * Inputs stay in React state only (never URL, storage, cookies, or analytics).
 */
export function VoltageDropCalculator() {
  const [tab, setTab] = useState<VoltageDropTab>("drop");
  const [circuit, setCircuit] = useState<CircuitType>("single");
  const [voltageRaw, setVoltageRaw] = useState("");
  const [currentRaw, setCurrentRaw] = useState("");
  const [lengthRaw, setLengthRaw] = useState("");
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>("m");
  const [material, setMaterial] = useState<ConductorMaterial>("copper");
  const [areaMode, setAreaMode] = useState<AreaInputMode>("mm2");
  const [areaRaw, setAreaRaw] = useState("");
  const [awgRaw, setAwgRaw] = useState("10");
  const [limitRaw, setLimitRaw] = useState("");
  const [showMore, setShowMore] = useState(false);
  const [rhoCuRaw, setRhoCuRaw] = useState(String(DEFAULT_RHO_COPPER));
  const [rhoAlRaw, setRhoAlRaw] = useState(String(DEFAULT_RHO_ALUMINIUM));

  const tablistId = useId();
  const uid = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectTab = useCallback((next: VoltageDropTab) => {
    setTab(next);
  }, []);

  function handleReset() {
    setTab("drop");
    setCircuit("single");
    setVoltageRaw("");
    setCurrentRaw("");
    setLengthRaw("");
    setLengthUnit("m");
    setMaterial("copper");
    setAreaMode("mm2");
    setAreaRaw("");
    setAwgRaw("10");
    setLimitRaw("");
    setShowMore(false);
    setRhoCuRaw(String(DEFAULT_RHO_COPPER));
    setRhoAlRaw(String(DEFAULT_RHO_ALUMINIUM));
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const last = TABS.length - 1;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = index === last ? 0 : index + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = index === 0 ? last : index - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = last;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    selectTab(TABS[nextIndex]!.id);
    tabRefs.current[nextIndex]?.focus();
  }

  const awgN = parseAwgLabel(awgRaw);
  const awgAreaDisplay = awgN !== null ? awgAreaMm2(awgN) : null;

  const shared = {
    circuit,
    sourceVoltage: parseOptionalNumber(voltageRaw),
    current: parseOptionalNumber(currentRaw),
    oneWayLength: parseOptionalNumber(lengthRaw),
    lengthUnit,
    material,
    rhoCopper: parseOptionalNumber(rhoCuRaw),
    rhoAluminium: parseOptionalNumber(rhoAlRaw),
    areaMode,
    areaMm2: parseOptionalNumber(areaRaw),
    awg: awgRaw,
  };

  const result =
    tab === "drop"
      ? calculateVoltageDrop({
          tab: "drop",
          ...shared,
          dropLimitPercent: parseOptionalNumber(limitRaw),
        })
      : calculateVoltageDrop({
          tab: "reverse",
          ...shared,
          dropLimitPercent: parseOptionalNumber(limitRaw),
        });

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <section
        aria-labelledby="vd-input-heading"
        className="flex flex-col gap-4 lg:col-span-5"
      >
        <div className="flex flex-col gap-5 rounded-xl border border-border/80 bg-panel p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2
              id="vd-input-heading"
              className="flex items-center gap-2 text-[15px] font-semibold text-foreground"
            >
              <Cable className={`size-5 ${homeTheme.text}`} aria-hidden="true" />
              Circuit inputs
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="ui-label inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-xs transition hover:bg-zinc-800 focus:ring-2 focus:ring-zinc-900"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <p className="rounded-lg border border-zinc-200 bg-stone-50 px-3.5 py-3 text-[13px] leading-relaxed text-zinc-700">
            This is an estimate of voltage drop only. It does not determine
            whether a cable is safe: current-carrying capacity, insulation,
            installation method, temperature, grouping, protection devices and
            local rules all matter, and a qualified electrician must size and
            install circuits. Reactance is not modelled.
          </p>

          <div
            id={tablistId}
            role="tablist"
            aria-label="Voltage drop calculator modes"
            className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
          >
            {TABS.map((item, index) => {
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${tablistId}-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`${tablistId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(item.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold transition ${
                    selected
                      ? `${homeTheme.solid} text-white shadow-sm`
                      : "bg-background text-foreground hover:bg-cat-home-soft hover:text-cat-home"
                  }`}
                >
                  <span className="block">{item.label}</span>
                  <span
                    className={`mt-0.5 block text-[11px] font-medium ${
                      selected ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`${tablistId}-panel`}
            aria-labelledby={`${tablistId}-${tab}`}
            className="flex flex-col gap-3.5 rounded-xl border border-border/60 bg-background/70 p-4"
          >
            <UnitToggle
              label="Circuit type"
              value={circuit}
              options={[
                { id: "dc", label: "DC" },
                { id: "single", label: "AC 1φ" },
                { id: "three", label: "AC 3φ" },
              ]}
              onChange={setCircuit}
              columns={3}
            />
            <p className="text-[11px] leading-relaxed text-zinc-500">
              {circuit === "three"
                ? "Three-phase uses one-way length with √3."
                : "DC and single-phase use round-trip length (one-way × 2 in the formula)."}
            </p>

            <Field
              id={`${uid}-v`}
              label="Source voltage (V)"
              value={voltageRaw}
              onChange={setVoltageRaw}
            />
            <Field
              id={`${uid}-i`}
              label="Load current (A)"
              value={currentRaw}
              onChange={setCurrentRaw}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                id={`${uid}-l`}
                label="One-way cable length"
                value={lengthRaw}
                onChange={setLengthRaw}
                hint={
                  tab === "reverse"
                    ? "Needed to find minimum area."
                    : undefined
                }
              />
              <UnitToggle
                label="Length unit"
                value={lengthUnit}
                options={[
                  { id: "m", label: "Metres" },
                  { id: "ft", label: "Feet" },
                ]}
                onChange={setLengthUnit}
              />
            </div>

            <UnitToggle
              label="Conductor material"
              value={material}
              options={[
                { id: "copper", label: "Copper" },
                { id: "aluminium", label: "Aluminium" },
              ]}
              onChange={setMaterial}
            />

            <UnitToggle
              label="Conductor size"
              value={areaMode}
              options={[
                { id: "mm2", label: "mm²" },
                { id: "awg", label: "AWG" },
              ]}
              onChange={setAreaMode}
            />

            {areaMode === "mm2" ? (
              <Field
                id={`${uid}-a`}
                label="Conductor area (mm²)"
                value={areaRaw}
                onChange={setAreaRaw}
                hint={
                  tab === "reverse"
                    ? "Needed to find maximum one-way length."
                    : undefined
                }
              />
            ) : (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`${uid}-awg`}
                  className="text-[12px] font-semibold text-muted"
                >
                  AWG (0000–30)
                </label>
                <select
                  id={`${uid}-awg`}
                  value={awgRaw}
                  onChange={(event) => setAwgRaw(event.target.value)}
                  className="h-11 w-full rounded-lg border border-border/80 bg-background px-3 text-[15px] text-foreground outline-none transition hover:border-cat-home/40 focus:border-cat-home focus:ring-2 focus:ring-cat-home/20"
                >
                  {AWG_GAUGES.map((g) => (
                    <option key={g.label} value={g.label}>
                      AWG {g.label}
                    </option>
                  ))}
                </select>
                {awgAreaDisplay !== null ? (
                  <p className="text-[11px] leading-relaxed text-zinc-500">
                    Area ≈ {formatDisplay(awgAreaDisplay, 4)} mm²
                  </p>
                ) : null}
              </div>
            )}

            <Field
              id={`${uid}-lim`}
              label={
                tab === "reverse"
                  ? "Drop limit (%)"
                  : "Drop limit (%, optional)"
              }
              value={limitRaw}
              onChange={setLimitRaw}
              hint="Use the limit your rules or equipment require — this page does not set a default acceptable drop."
            />

            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="w-fit text-[12px] font-semibold text-zinc-700 underline underline-offset-2"
            >
              {showMore ? "Hide more options" : "More options"}
            </button>
            {showMore ? (
              <div className="grid grid-cols-1 gap-3">
                <Field
                  id={`${uid}-rhocu`}
                  label="Copper ρ at 20 °C (Ω·m)"
                  value={rhoCuRaw}
                  onChange={setRhoCuRaw}
                />
                <Field
                  id={`${uid}-rhoal`}
                  label="Aluminium ρ at 20 °C (Ω·m)"
                  value={rhoAlRaw}
                  onChange={setRhoAlRaw}
                />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="vd-outcome-heading"
        className="flex min-h-88 flex-col gap-4 lg:col-span-7"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="flex min-h-88 flex-col gap-5 rounded-xl border border-border/80 bg-panel p-5 shadow-card sm:p-6 lg:p-7">
          <span
            id="vd-outcome-heading"
            className="ui-label w-fit rounded-md bg-accent-strong px-2.5 py-1 text-[11px] text-white"
          >
            {tab === "drop" ? "Voltage drop" : "Reverse (drop limit)"}
          </span>

          {!result.ok ? (
            <p className="text-[15px] leading-relaxed text-muted">
              {result.message}
            </p>
          ) : result.tab === "drop" ? (
            <div className="animate-fade-in flex flex-col gap-5">
              <div>
                <p className="text-[13px] font-semibold text-muted">
                  Voltage drop
                </p>
                <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-tight text-foreground sm:text-5xl">
                  {formatDisplay(result.voltageDropV, 3)}{" "}
                  <span className="text-2xl font-bold sm:text-3xl">V</span>
                </p>
                <p className="mt-2 text-[15px] text-muted">
                  {formatDisplay(result.voltageDropPercent, 2)}% of source
                  {result.overLimit === true
                    ? ` — above your ${formatDisplay(result.dropLimitPercent!, 2)}% limit`
                    : result.overLimit === false
                      ? ` — within your ${formatDisplay(result.dropLimitPercent!, 2)}% limit`
                      : ""}
                </p>
              </div>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Stat
                  label="Voltage at load"
                  value={`${formatDisplay(result.voltageAtLoad, 3)} V`}
                />
                <Stat
                  label="R (one conductor)"
                  value={`${formatDisplay(result.resistanceOneConductor, 4)} Ω`}
                />
                <Stat
                  label="Cable power loss"
                  value={`${formatDisplay(result.cableLossW, 2)} W`}
                />
                <Stat
                  label="Conductor area"
                  value={`${formatDisplay(result.areaMm2, 4)} mm²${result.awgLabel ? ` (AWG ${result.awgLabel})` : ""}`}
                />
              </dl>
              {result.notes.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-[13px] text-muted">
                  {result.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              ) : null}
              <WorkingLine text={result.working} />
            </div>
          ) : (
            <div className="animate-fade-in flex flex-col gap-5">
              <div>
                <p className="text-[13px] font-semibold text-muted">
                  For voltage drop only
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums tracking-tight text-foreground sm:text-3xl">
                  {formatDisplay(result.dropLimitPercent, 2)}% limit →{" "}
                  {formatDisplay(result.maxDropV, 3)} V max drop
                </p>
              </div>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.maxOneWayLengthM !== null ? (
                  <Stat
                    label="Max one-way length"
                    value={`${formatDisplay(result.maxOneWayLengthM, 2)} m`}
                  />
                ) : null}
                {result.minAreaMm2 !== null ? (
                  <Stat
                    label="Min conductor area"
                    value={`${formatDisplay(result.minAreaMm2, 3)} mm²`}
                  />
                ) : null}
                {result.nearestAwgForMinArea !== null ? (
                  <Stat
                    label="Nearest AWG (reference)"
                    value={`AWG ${result.nearestAwgForMinArea}`}
                  />
                ) : null}
              </dl>
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13px] leading-relaxed text-zinc-800">
                This is the area needed for voltage drop only and is{" "}
                <strong>not</strong> a cable size recommendation. Ampacity and
                installation rules are not checked here.
              </p>
              {result.notes.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-[13px] text-muted">
                  {result.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              ) : null}
              <WorkingLine text={result.working} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function WorkingLine({ text }: { text: string }) {
  return (
    <p
      className={`rounded-lg border px-3.5 py-2.5 text-[14px] leading-relaxed tabular-nums ${homeTheme.borderSoft} ${homeTheme.soft} ${homeTheme.text}`}
    >
      <span className="font-semibold">Worked step: </span>
      {text}
    </p>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/80 px-3.5 py-3">
      <dt className="text-[12px] font-semibold text-muted">{label}</dt>
      <dd className="mt-1 text-[18px] font-bold tabular-nums text-foreground">
        {value}
      </dd>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[12px] font-semibold text-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-border/80 bg-background px-3 py-2.5 text-[15px] tabular-nums text-foreground outline-none transition hover:border-cat-home/40 focus:border-cat-home focus:bg-panel focus:ring-2 focus:ring-cat-home/20"
      />
      {hint ? (
        <p className="text-[11px] leading-relaxed text-zinc-500">{hint}</p>
      ) : null}
    </div>
  );
}

function UnitToggle<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 2,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
  columns?: 2 | 3;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[12px] font-semibold text-muted">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className={`grid gap-1.5 ${columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}
      >
        {options.map((option) => {
          const selected = value === option.id;
          return (
            <label
              key={option.id}
              className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-2 py-2 text-center text-[12px] font-semibold transition ${
                selected
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-border/80 bg-background text-zinc-400 hover:border-zinc-400 hover:text-zinc-700"
              }`}
            >
              <input
                type="radio"
                name={`${label}-${options.map((o) => o.id).join("-")}`}
                value={option.id}
                checked={selected}
                onChange={() => onChange(option.id)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </div>
  );
}
