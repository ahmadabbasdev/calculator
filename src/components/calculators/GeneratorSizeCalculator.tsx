"use client";

import { useId, useState } from "react";
import { Gauge, Plus, RefreshCw, Trash2 } from "lucide-react";
import { CATEGORY_THEME, getCategoryTheme } from "@/lib/calculators";
import {
  DEFAULT_COMMON_SIZES_W,
  DEFAULT_MARGIN_PERCENT,
  DEFAULT_POWER_FACTOR,
  DEFAULT_ROW_LABELS,
  MAX_APPLIANCE_ROWS,
  calculateGenerator,
  type PowerInputMode,
} from "@/lib/utils/generator";

const homeTheme = CATEGORY_THEME[getCategoryTheme("home-energy")];

type RowState = {
  id: string;
  label: string;
  runningWatts: string;
  startingWatts: string;
  amps: string;
  volts: string;
  quantity: string;
};

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim().replace(/,/g, "");
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function formatW(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function formatKva(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatPct(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
}

function emptyRows(): RowState[] {
  return DEFAULT_ROW_LABELS.map((label, index) => ({
    id: `starter-${index}`,
    label,
    runningWatts: "",
    startingWatts: "",
    amps: "",
    volts: "",
    quantity: "",
  }));
}

/**
 * Generator load sizing from appliance running and starting watts.
 * Inputs stay in React state only (never URL, storage, cookies, or analytics).
 */
export function GeneratorSizeCalculator() {
  const [rows, setRows] = useState<RowState[]>(() => emptyRows());
  const [powerMode, setPowerMode] = useState<PowerInputMode>("watts");
  const [marginRaw, setMarginRaw] = useState(String(DEFAULT_MARGIN_PERCENT));
  const [pfRaw, setPfRaw] = useState(String(DEFAULT_POWER_FACTOR));
  const [sizesRaw, setSizesRaw] = useState(DEFAULT_COMMON_SIZES_W.join(", "));
  const uid = useId();

  function handleReset() {
    setRows(emptyRows());
    setPowerMode("watts");
    setMarginRaw(String(DEFAULT_MARGIN_PERCENT));
    setPfRaw(String(DEFAULT_POWER_FACTOR));
    setSizesRaw(DEFAULT_COMMON_SIZES_W.join(", "));
  }

  function updateRow(id: string, patch: Partial<RowState>) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  }

  function removeRow(id: string) {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)));
  }

  function addRow() {
    setRows((prev) => {
      if (prev.length >= MAX_APPLIANCE_ROWS) return prev;
      return [
        ...prev,
        {
          id: `row-${Date.now()}-${prev.length}`,
          label: "",
          runningWatts: "",
          startingWatts: "",
          amps: "",
          volts: "",
          quantity: "1",
        },
      ];
    });
  }

  const commonSizes = sizesRaw
    .split(/[\s,]+/)
    .map((part) => Number(part))
    .filter((n) => Number.isFinite(n) && n > 0);

  const result = calculateGenerator({
    appliances: rows.map((row) => ({
      label: row.label,
      runningWatts: parseOptionalNumber(row.runningWatts),
      startingWatts: parseOptionalNumber(row.startingWatts),
      amps: parseOptionalNumber(row.amps),
      volts: parseOptionalNumber(row.volts),
      quantity: parseOptionalNumber(row.quantity),
    })),
    powerMode,
    marginPercent: parseOptionalNumber(marginRaw),
    powerFactor: parseOptionalNumber(pfRaw),
    commonSizesW: commonSizes.length > 0 ? commonSizes : null,
  });

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <section
        aria-labelledby="generator-input-heading"
        className="flex flex-col gap-4 lg:col-span-5"
      >
        <div className="flex flex-col gap-5 rounded-xl border border-border/80 bg-panel p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2
              id="generator-input-heading"
              className="flex items-center gap-2 text-[15px] font-semibold text-foreground"
            >
              <Gauge className={`size-5 ${homeTheme.text}`} aria-hidden="true" />
              Appliance loads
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
            A planning estimate from the figures you enter, not a sizing
            guarantee. Appliance labels and manuals give the real figures.
            Generators must be used outdoors with proper ventilation because
            exhaust gas is dangerous, and connection to a building&apos;s wiring
            must be done by a qualified electrician with the correct transfer
            equipment.
          </p>

          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-muted">
              Power input
            </span>
            <div
              role="radiogroup"
              aria-label="Power input mode"
              className="grid h-11 grid-cols-2 gap-1.5"
            >
              {(
                [
                  { id: "watts", label: "Watts" },
                  { id: "amps-volts", label: "Amps × volts" },
                ] as const
              ).map((option) => {
                const selected = powerMode === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 text-center text-[12px] font-semibold transition ${
                      selected
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-border/80 bg-background text-zinc-400 hover:border-zinc-400 hover:text-zinc-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="generator-power-mode"
                      value={option.id}
                      checked={selected}
                      onChange={() => setPowerMode(option.id)}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-muted">
              Appliances (up to {MAX_APPLIANCE_ROWS})
            </span>
          </div>

          <ul className="flex flex-col gap-3">
            {rows.map((row, index) => (
              <li
                key={row.id}
                className="grid grid-cols-1 gap-2 rounded-lg border border-border/70 bg-panel/80 p-3"
              >
                <div className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <Field
                      id={`${uid}-label-${row.id}`}
                      label={`Label ${index + 1}`}
                      value={row.label}
                      onChange={(value) => updateRow(row.id, { label: value })}
                      inputMode="text"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={rows.length <= 1}
                    className="mb-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/80 text-zinc-600 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`Remove appliance row ${index + 1}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {powerMode === "watts" ? (
                    <>
                      <Field
                        id={`${uid}-run-${row.id}`}
                        label="Running W"
                        value={row.runningWatts}
                        onChange={(value) =>
                          updateRow(row.id, { runningWatts: value })
                        }
                      />
                      <Field
                        id={`${uid}-start-${row.id}`}
                        label="Starting W"
                        value={row.startingWatts}
                        onChange={(value) =>
                          updateRow(row.id, { startingWatts: value })
                        }
                        hint="Empty = running"
                      />
                    </>
                  ) : (
                    <>
                      <Field
                        id={`${uid}-amps-${row.id}`}
                        label="Amps"
                        value={row.amps}
                        onChange={(value) => updateRow(row.id, { amps: value })}
                      />
                      <Field
                        id={`${uid}-volts-${row.id}`}
                        label="Volts"
                        value={row.volts}
                        onChange={(value) =>
                          updateRow(row.id, { volts: value })
                        }
                      />
                      <Field
                        id={`${uid}-startav-${row.id}`}
                        label="Starting W"
                        value={row.startingWatts}
                        onChange={(value) =>
                          updateRow(row.id, { startingWatts: value })
                        }
                        hint="Optional; empty = amps × volts"
                      />
                    </>
                  )}
                  <Field
                    id={`${uid}-qty-${row.id}`}
                    label="Quantity"
                    value={row.quantity}
                    onChange={(value) =>
                      updateRow(row.id, { quantity: value })
                    }
                  />
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={addRow}
            disabled={rows.length >= MAX_APPLIANCE_ROWS}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 py-2 text-[12px] font-semibold text-foreground transition hover:border-cat-home/40 hover:bg-cat-home-soft disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Add appliance row"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Add appliance
          </button>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              id={`${uid}-margin`}
              label="Planning margin (%)"
              value={marginRaw}
              onChange={setMarginRaw}
              hint="Planning assumption only — default 20%."
            />
            <Field
              id={`${uid}-pf`}
              label="Power factor (for kVA)"
              value={pfRaw}
              onChange={setPfRaw}
              hint="Editable example 0.8 — check your equipment label."
            />
          </div>
          <Field
            id={`${uid}-sizes`}
            label="Typical sizes (watts, comma-separated)"
            value={sizesRaw}
            onChange={setSizesRaw}
            inputMode="text"
            hint="Typical sizes for “next common size up”. Check both running and starting ratings on whatever is sold locally."
          />
        </div>
      </section>

      <section
        aria-labelledby="generator-outcome-heading"
        className="flex min-h-88 flex-col gap-4 lg:col-span-7"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="flex min-h-88 flex-col gap-5 rounded-xl border border-border/80 bg-panel p-5 shadow-card sm:p-6 lg:p-7">
          <span
            id="generator-outcome-heading"
            className="ui-label w-fit rounded-md bg-accent-strong px-2.5 py-1 text-[11px] text-white"
          >
            Generator size estimate
          </span>

          {!result.ok ? (
            <p className="text-[15px] leading-relaxed text-muted">
              {result.message}
            </p>
          ) : (
            <div className="animate-fade-in flex flex-col gap-5">
              <div>
                <p className="text-[13px] font-semibold text-muted">
                  Required peak (with margin)
                </p>
                <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-tight text-foreground sm:text-5xl">
                  {formatW(result.requiredPeakW)}{" "}
                  <span className="text-2xl font-bold sm:text-3xl">W</span>
                </p>
                <p className="mt-2 text-[15px] text-muted">
                  {result.nextCommonSizeW !== null
                    ? `Next typical size up: ${formatW(result.nextCommonSizeW)} W`
                    : "Required peak is above every size in your typical list — extend the list or split loads."}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Stat
                  label="Running total"
                  value={`${formatW(result.runningTotalW)} W`}
                />
                <Stat
                  label="Peak (before margin)"
                  value={`${formatW(result.peakW)} W`}
                />
                <Stat
                  label="Required running"
                  value={`${formatW(result.requiredRunningW)} W`}
                />
                <Stat
                  label="Apparent power"
                  value={`${formatKva(result.kva)} kVA`}
                />
                <Stat
                  label="Largest start extra"
                  value={`${formatW(result.largestExtraStartingW)} W`}
                />
                <Stat
                  label="Margin used"
                  value={`${formatPct(result.marginPercent)}%`}
                />
              </dl>

              <p className="text-[12px] leading-relaxed text-zinc-600">
                Peak adds only the largest single-unit starting extra. Motors are
                assumed not to all start at the same instant.
              </p>

              {result.notes.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-[13px] text-muted">
                  {result.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              ) : null}

              {result.shares.length > 0 ? (
                <div>
                  <h3 className="text-[13px] font-semibold text-foreground">
                    Share of running total
                  </h3>
                  <p className="sr-only">
                    Bar chart of each appliance&apos;s share of total running
                    watts. Shares sum to{" "}
                    {formatPct(
                      result.shares.reduce((s, row) => s + row.sharePercent, 0),
                    )}
                    %.
                  </p>
                  <ul className="mt-3 flex flex-col gap-2.5">
                    {result.shares.map((row) => (
                      <li key={`${row.label}-${row.runningWatts}`}>
                        <div className="mb-1 flex items-baseline justify-between gap-2 text-[12px]">
                          <span className="font-medium text-foreground">
                            {row.label}
                          </span>
                          <span className="tabular-nums text-zinc-600">
                            {formatW(row.runningWatts)} W ·{" "}
                            {formatPct(row.sharePercent)}%
                          </span>
                        </div>
                        <div
                          className="h-2.5 overflow-hidden rounded-full bg-stone-200"
                          role="img"
                          aria-label={`${row.label}: ${formatPct(row.sharePercent)} percent of running load`}
                        >
                          <div
                            className={`h-full rounded-full ${homeTheme.solid}`}
                            style={{
                              width: `${Math.min(100, Math.max(0, row.sharePercent))}%`,
                            }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <p
                className={`rounded-lg border px-3.5 py-2.5 text-[14px] leading-relaxed tabular-nums ${homeTheme.borderSoft} ${homeTheme.soft} ${homeTheme.text}`}
              >
                <span className="font-semibold">Worked step: </span>
                {result.working}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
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
  inputMode = "decimal",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  inputMode?: "decimal" | "text";
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[12px] font-semibold text-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode={inputMode}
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
