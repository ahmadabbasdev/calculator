/**
 * Generator load sizing from appliance running and starting watts.
 * Pure math — no I/O. Inputs stay in the browser UI only.
 */

export const DEFAULT_MARGIN_PERCENT = 20;
export const DEFAULT_POWER_FACTOR = 0.8;
export const MAX_APPLIANCE_ROWS = 30;
export const HIGH_LOAD_WATTS = 50_000;

export const DEFAULT_COMMON_SIZES_W = [
  1000, 2000, 3000, 3500, 5000, 7500, 10_000, 15_000, 20_000,
] as const;

export const DEFAULT_ROW_LABELS = [
  "Fridge",
  "Fan",
  "Lights",
  "Pump",
  "Air conditioner",
] as const;

export type PowerInputMode = "watts" | "amps-volts";

export type GeneratorErrorCode =
  | "empty"
  | "invalid"
  | "zero"
  | "negative"
  | "nonfinite"
  | "power_factor";

export type GeneratorApplianceInput = {
  label: string;
  runningWatts: number | null;
  startingWatts: number | null;
  amps: number | null;
  volts: number | null;
  quantity: number | null;
};

export type GeneratorInput = {
  appliances: GeneratorApplianceInput[];
  powerMode: PowerInputMode;
  marginPercent: number | null;
  powerFactor: number | null;
  commonSizesW: number[] | null;
};

export type GeneratorShareRow = {
  label: string;
  runningWatts: number;
  sharePercent: number;
};

export type GeneratorApplianceDetail = {
  label: string;
  quantity: number;
  runningWattsEach: number;
  startingWattsEach: number;
  runningWattsTotal: number;
  extraStartingEach: number;
  startingCorrected: boolean;
};

export type GeneratorSuccess = {
  ok: true;
  runningTotalW: number;
  peakW: number;
  largestExtraStartingW: number;
  requiredRunningW: number;
  requiredPeakW: number;
  kva: number;
  marginPercent: number;
  powerFactor: number;
  nextCommonSizeW: number | null;
  shares: GeneratorShareRow[];
  details: GeneratorApplianceDetail[];
  working: string;
  notes: string[];
};

export type GeneratorFailure = {
  ok: false;
  error: GeneratorErrorCode;
  message: string;
};

export type GeneratorResult = GeneratorSuccess | GeneratorFailure;

function emptyResult(
  message = "Add at least one appliance with running watts (or amps and volts) and quantity.",
): GeneratorFailure {
  return { ok: false, error: "empty", message };
}

function invalidResult(
  message: string,
  error: GeneratorErrorCode = "invalid",
): GeneratorFailure {
  return { ok: false, error, message };
}

function formatNum(n: number, digits = 2): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

/** Watts from amps × volts. */
export function wattsFromAmpsVolts(amps: number, volts: number): number {
  return amps * volts;
}

/**
 * Next typical generator size at or above required peak watts.
 * Returns null if required peak exceeds every listed size.
 */
export function nextCommonSize(
  requiredPeakW: number,
  sizes: readonly number[],
): number | null {
  const sorted = [...sizes]
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);
  for (const size of sorted) {
    if (size + 1e-12 >= requiredPeakW) return size;
  }
  return null;
}

/**
 * Size a generator from appliance running/starting loads.
 * Peak assumes only the largest single-unit starting surge happens at once.
 */
export function calculateGenerator(input: GeneratorInput): GeneratorResult {
  if (!input.appliances || input.appliances.length === 0) {
    return emptyResult();
  }
  if (input.appliances.length > MAX_APPLIANCE_ROWS) {
    return invalidResult(
      `You can list up to ${MAX_APPLIANCE_ROWS} appliances.`,
    );
  }

  const marginPercent =
    input.marginPercent === null || !Number.isFinite(input.marginPercent)
      ? DEFAULT_MARGIN_PERCENT
      : input.marginPercent;
  if (marginPercent < 0) {
    return {
      ok: false,
      error: "negative",
      message: "Planning margin cannot be negative.",
    };
  }

  const powerFactor =
    input.powerFactor === null || !Number.isFinite(input.powerFactor)
      ? DEFAULT_POWER_FACTOR
      : input.powerFactor;
  if (powerFactor <= 0 || powerFactor > 1) {
    return {
      ok: false,
      error: "power_factor",
      message: "Power factor must be above 0 and at most 1.",
    };
  }

  const sizes =
    input.commonSizesW && input.commonSizesW.length > 0
      ? input.commonSizesW
      : [...DEFAULT_COMMON_SIZES_W];

  const details: GeneratorApplianceDetail[] = [];
  const notes: string[] = [];
  let runningTotalW = 0;
  let largestExtraStartingW = 0;

  for (const row of input.appliances) {
    const label = row.label.trim() || "Appliance";
    const hasQty = row.quantity !== null;
    const hasRunningW =
      input.powerMode === "watts" && row.runningWatts !== null;
    const hasAmpsVolts =
      input.powerMode === "amps-volts" &&
      row.amps !== null &&
      row.volts !== null;
    const hasAnyPower = hasRunningW || hasAmpsVolts;
    const blank =
      !hasQty &&
      !hasAnyPower &&
      row.startingWatts === null &&
      (input.powerMode === "watts"
        ? row.runningWatts === null
        : row.amps === null && row.volts === null);

    if (blank) continue;

    if (row.quantity === null) {
      return emptyResult(
        "Each filled appliance row needs a quantity greater than zero.",
      );
    }
    if (!Number.isFinite(row.quantity)) {
      return {
        ok: false,
        error: "nonfinite",
        message: "Quantity must be a finite number.",
      };
    }
    if (row.quantity < 0) {
      return {
        ok: false,
        error: "negative",
        message: "Quantity cannot be negative.",
      };
    }
    if (row.quantity === 0) continue;

    let runningEach: number;
    if (input.powerMode === "amps-volts") {
      if (row.amps === null || row.volts === null) {
        return emptyResult(
          "Each appliance needs amps and volts, or switch to watts.",
        );
      }
      if (!Number.isFinite(row.amps) || !Number.isFinite(row.volts)) {
        return {
          ok: false,
          error: "nonfinite",
          message: "Amps and volts must be finite numbers.",
        };
      }
      if (row.amps < 0 || row.volts < 0) {
        return {
          ok: false,
          error: "negative",
          message: "Amps and volts cannot be negative.",
        };
      }
      if (row.amps === 0 || row.volts === 0) {
        return {
          ok: false,
          error: "zero",
          message: "Amps and volts must be greater than zero.",
        };
      }
      runningEach = wattsFromAmpsVolts(row.amps, row.volts);
    } else {
      if (row.runningWatts === null) {
        return emptyResult(
          "Each appliance needs running watts, or switch to amps × volts.",
        );
      }
      if (!Number.isFinite(row.runningWatts)) {
        return {
          ok: false,
          error: "nonfinite",
          message: "Running watts must be a finite number.",
        };
      }
      if (row.runningWatts < 0) {
        return {
          ok: false,
          error: "negative",
          message: "Running watts cannot be negative.",
        };
      }
      if (row.runningWatts === 0) {
        return {
          ok: false,
          error: "zero",
          message: "Running watts must be greater than zero.",
        };
      }
      runningEach = row.runningWatts;
    }

    let startingEach: number;
    let startingCorrected = false;
    if (row.startingWatts === null || !Number.isFinite(row.startingWatts)) {
      startingEach = runningEach;
    } else {
      if (row.startingWatts < 0) {
        return {
          ok: false,
          error: "negative",
          message: "Starting watts cannot be negative.",
        };
      }
      if (row.startingWatts < runningEach) {
        startingEach = runningEach;
        startingCorrected = true;
        notes.push(
          `Starting watts for “${label}” were below running watts, so starting was treated as equal to running.`,
        );
      } else {
        startingEach = row.startingWatts;
      }
    }

    const quantity = Math.floor(row.quantity);
    if (quantity <= 0) continue;

    const runningTotal = runningEach * quantity;
    const extraStartingEach = Math.max(0, startingEach - runningEach);
    runningTotalW += runningTotal;
    if (extraStartingEach > largestExtraStartingW) {
      largestExtraStartingW = extraStartingEach;
    }

    details.push({
      label,
      quantity,
      runningWattsEach: runningEach,
      startingWattsEach: startingEach,
      runningWattsTotal: runningTotal,
      extraStartingEach,
      startingCorrected,
    });
  }

  if (details.length === 0 || runningTotalW <= 0) {
    return emptyResult();
  }

  if (!Number.isFinite(runningTotalW)) {
    return invalidResult("Running total must be a finite number.");
  }

  const peakW = runningTotalW + largestExtraStartingW;
  const requiredRunningW = runningTotalW * (1 + marginPercent / 100);
  const requiredPeakW = peakW * (1 + marginPercent / 100);
  const kva = requiredPeakW / powerFactor / 1000;
  const nextCommonSizeW = nextCommonSize(requiredPeakW, sizes);

  if (runningTotalW > HIGH_LOAD_WATTS || peakW > HIGH_LOAD_WATTS) {
    notes.push(
      "Total load is above 50,000 W — treat this as a large commercial-scale estimate and verify figures carefully.",
    );
  }

  const shares: GeneratorShareRow[] = details.map((d) => ({
    label: d.quantity > 1 ? `${d.label} (×${d.quantity})` : d.label,
    runningWatts: d.runningWattsTotal,
    sharePercent: (d.runningWattsTotal / runningTotalW) * 100,
  }));

  const working = `Running ${formatNum(runningTotalW, 0)} W + largest single start extra ${formatNum(largestExtraStartingW, 0)} W = peak ${formatNum(peakW, 0)} W. With ${formatNum(marginPercent, 1)}% margin → required running ${formatNum(requiredRunningW, 0)} W, required peak ${formatNum(requiredPeakW, 0)} W (${formatNum(kva, 2)} kVA at PF ${formatNum(powerFactor, 2)}). Motors are assumed not to all start at the same instant.`;

  return {
    ok: true,
    runningTotalW,
    peakW,
    largestExtraStartingW,
    requiredRunningW,
    requiredPeakW,
    kva,
    marginPercent,
    powerFactor,
    nextCommonSizeW,
    shares,
    details,
    working,
    notes: [...new Set(notes)],
  };
}

/** Reference row: next common size for a given required peak (after margin already applied or raw). */
export function generatorSizeReferenceRow(
  requiredPeakW: number,
  sizes: readonly number[] = DEFAULT_COMMON_SIZES_W,
): {
  requiredPeakW: number;
  nextCommonSizeW: number | null;
} {
  return {
    requiredPeakW,
    nextCommonSizeW: nextCommonSize(requiredPeakW, sizes),
  };
}
