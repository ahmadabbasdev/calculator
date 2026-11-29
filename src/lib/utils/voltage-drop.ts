/**
 * Cable voltage-drop estimates (resistive, 20 °C resistivity).
 * Pure math — no I/O. Inputs stay in the browser UI only.
 */

/** Fixed √3 for three-phase line-to-line calculations. */
export const SQRT3 = 1.7320508;

export const METERS_PER_FOOT = 0.3048;

/** Copper resistivity at 20 °C (Ω·m). */
export const DEFAULT_RHO_COPPER = 1.724e-8;
/** Aluminium resistivity at 20 °C (Ω·m). */
export const DEFAULT_RHO_ALUMINIUM = 2.82e-8;

export const DROP_NOTE_PERCENT = 20;

export type CircuitType = "dc" | "single" | "three";
export type ConductorMaterial = "copper" | "aluminium";
export type LengthUnit = "m" | "ft";
export type AreaInputMode = "mm2" | "awg";
export type VoltageDropTab = "drop" | "reverse";

export type VoltageDropErrorCode =
  | "empty"
  | "invalid"
  | "zero"
  | "negative"
  | "nonfinite"
  | "awg";

export type VoltageDropFailure = {
  ok: false;
  error: VoltageDropErrorCode;
  message: string;
};

export type DropSuccess = {
  ok: true;
  tab: "drop";
  circuit: CircuitType;
  sourceVoltage: number;
  current: number;
  oneWayLengthM: number;
  areaMm2: number;
  awgLabel: string | null;
  resistivity: number;
  resistanceOneConductor: number;
  voltageDropV: number;
  voltageDropPercent: number;
  voltageAtLoad: number;
  cableLossW: number;
  overLimit: boolean | null;
  dropLimitPercent: number | null;
  working: string;
  notes: string[];
};

export type ReverseSuccess = {
  ok: true;
  tab: "reverse";
  circuit: CircuitType;
  sourceVoltage: number;
  current: number;
  dropLimitPercent: number;
  maxDropV: number;
  oneWayLengthM: number | null;
  areaMm2Entered: number | null;
  maxOneWayLengthM: number | null;
  minAreaMm2: number | null;
  nearestAwgForMinArea: string | null;
  working: string;
  notes: string[];
};

export type VoltageDropResult = DropSuccess | ReverseSuccess | VoltageDropFailure;

export type DropInput = {
  tab: "drop";
  circuit: CircuitType;
  sourceVoltage: number | null;
  current: number | null;
  oneWayLength: number | null;
  lengthUnit: LengthUnit;
  material: ConductorMaterial;
  rhoCopper: number | null;
  rhoAluminium: number | null;
  areaMode: AreaInputMode;
  areaMm2: number | null;
  awg: string | null;
  dropLimitPercent: number | null;
};

export type ReverseInput = {
  tab: "reverse";
  circuit: CircuitType;
  sourceVoltage: number | null;
  current: number | null;
  dropLimitPercent: number | null;
  oneWayLength: number | null;
  lengthUnit: LengthUnit;
  material: ConductorMaterial;
  rhoCopper: number | null;
  rhoAluminium: number | null;
  areaMode: AreaInputMode;
  areaMm2: number | null;
  awg: string | null;
};

export type VoltageDropInput = DropInput | ReverseInput;

/** AWG gauge index: 0000 → -3 … 30 → 30 */
export const AWG_GAUGES: readonly { label: string; n: number }[] = [
  { label: "0000", n: -3 },
  { label: "000", n: -2 },
  { label: "00", n: -1 },
  { label: "0", n: 0 },
  ...Array.from({ length: 30 }, (_, i) => ({
    label: String(i + 1),
    n: i + 1,
  })),
];

function emptyResult(message: string): VoltageDropFailure {
  return { ok: false, error: "empty", message };
}

function invalidResult(
  message: string,
  error: VoltageDropErrorCode = "invalid",
): VoltageDropFailure {
  return { ok: false, error, message };
}

function formatNum(n: number, digits = 4): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

export function feetToMeters(feet: number): number {
  return feet * METERS_PER_FOOT;
}

export function metersToFeet(meters: number): number {
  return meters / METERS_PER_FOOT;
}

/**
 * AWG diameter in mm: 0.127 × 92^((36 − n)/39)
 * 0000 → n = −3, 000 → −2, 00 → −1, 0 → 0.
 */
export function awgDiameterMm(n: number): number {
  return 0.127 * Math.pow(92, (36 - n) / 39);
}

/** Cross-section area in mm² from AWG gauge index n. */
export function awgAreaMm2(n: number): number {
  const d = awgDiameterMm(n);
  return (Math.PI / 4) * d * d;
}

export function parseAwgLabel(raw: string): number | null {
  const trimmed = raw.trim().toUpperCase().replace(/^AWG\s*/i, "");
  if (trimmed === "") return null;
  const special: Record<string, number> = {
    "0000": -3,
    "4/0": -3,
    "000": -2,
    "3/0": -2,
    "00": -1,
    "2/0": -1,
    "0": 0,
    "1/0": 0,
  };
  if (trimmed in special) return special[trimmed]!;
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < 1 || n > 30) return null;
  return n;
}

export function awgLabelFromN(n: number): string {
  if (n === -3) return "0000";
  if (n === -2) return "000";
  if (n === -1) return "00";
  return String(n);
}

/** Nearest AWG gauge by absolute area difference. */
export function nearestAwgForAreaMm2(areaMm2: number): {
  label: string;
  n: number;
  areaMm2: number;
} {
  let best = AWG_GAUGES[0]!;
  let bestDiff = Infinity;
  let bestArea = awgAreaMm2(best.n);
  for (const g of AWG_GAUGES) {
    const a = awgAreaMm2(g.n);
    const diff = Math.abs(a - areaMm2);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = g;
      bestArea = a;
    }
  }
  return { label: best.label, n: best.n, areaMm2: bestArea };
}

/** Resistance of one conductor (Ω) for length in metres and area in m². */
export function conductorResistance(
  resistivityOhmM: number,
  lengthM: number,
  areaM2: number,
): number {
  return (resistivityOhmM * lengthM) / areaM2;
}

export function ohmsPerKm(
  resistivityOhmM: number,
  areaMm2: number,
): number {
  const areaM2 = areaMm2 * 1e-6;
  return conductorResistance(resistivityOhmM, 1000, areaM2);
}

/**
 * Voltage drop (V) for the circuit type.
 * R is one-conductor resistance over the one-way length.
 */
export function voltageDropVolts(
  circuit: CircuitType,
  current: number,
  resistanceOneWay: number,
): number {
  if (circuit === "three") {
    return SQRT3 * current * resistanceOneWay;
  }
  return current * resistanceOneWay * 2;
}

export function cableLossWatts(
  circuit: CircuitType,
  current: number,
  resistanceOneWay: number,
): number {
  if (circuit === "three") {
    return 3 * current * current * resistanceOneWay;
  }
  return current * current * resistanceOneWay * 2;
}

function validatePositive(
  value: number | null,
  label: string,
): { ok: true; value: number } | { ok: false; failure: VoltageDropFailure } {
  if (value === null) {
    return { ok: false, failure: emptyResult(`Enter ${label}.`) };
  }
  if (!Number.isFinite(value)) {
    return {
      ok: false,
      failure: {
        ok: false,
        error: "nonfinite",
        message: `${label} must be a finite number.`,
      },
    };
  }
  if (value < 0) {
    return {
      ok: false,
      failure: {
        ok: false,
        error: "negative",
        message: `${label} cannot be negative.`,
      },
    };
  }
  if (value === 0) {
    return {
      ok: false,
      failure: {
        ok: false,
        error: "zero",
        message: `${label} must be greater than zero.`,
      },
    };
  }
  return { ok: true, value };
}

function resolveResistivity(
  material: ConductorMaterial,
  rhoCopper: number | null,
  rhoAluminium: number | null,
): { ok: true; rho: number } | { ok: false; failure: VoltageDropFailure } {
  const raw =
    material === "copper"
      ? rhoCopper === null || !Number.isFinite(rhoCopper)
        ? DEFAULT_RHO_COPPER
        : rhoCopper
      : rhoAluminium === null || !Number.isFinite(rhoAluminium)
        ? DEFAULT_RHO_ALUMINIUM
        : rhoAluminium;
  if (raw <= 0) {
    return {
      ok: false,
      failure: invalidResult("Resistivity must be greater than zero."),
    };
  }
  return { ok: true, rho: raw };
}

function resolveAreaMm2(
  areaMode: AreaInputMode,
  areaMm2: number | null,
  awg: string | null,
):
  | { ok: true; areaMm2: number; awgLabel: string | null }
  | { ok: false; failure: VoltageDropFailure } {
  if (areaMode === "awg") {
    if (awg === null || awg.trim() === "") {
      return { ok: false, failure: emptyResult("Choose an AWG size.") };
    }
    const n = parseAwgLabel(awg);
    if (n === null) {
      return {
        ok: false,
        failure: {
          ok: false,
          error: "awg",
          message: "Enter an AWG from 0000 to 30.",
        },
      };
    }
    return { ok: true, areaMm2: awgAreaMm2(n), awgLabel: awgLabelFromN(n) };
  }
  const a = validatePositive(areaMm2, "conductor area in mm²");
  if (!a.ok) return a;
  return { ok: true, areaMm2: a.value, awgLabel: null };
}

function resolveLengthM(
  oneWayLength: number | null,
  lengthUnit: LengthUnit,
): { ok: true; lengthM: number } | { ok: false; failure: VoltageDropFailure } {
  const L = validatePositive(oneWayLength, "one-way cable length");
  if (!L.ok) return L;
  return {
    ok: true,
    lengthM: lengthUnit === "ft" ? feetToMeters(L.value) : L.value,
  };
}

function collectNotes(dropPercent: number): string[] {
  const notes: string[] = [];
  if (dropPercent > DROP_NOTE_PERCENT) {
    notes.push(
      "Calculated drop is above 20% — double-check inputs; this page does not say what drop is acceptable for your rules or equipment.",
    );
  }
  return notes;
}

function calculateDrop(input: DropInput): VoltageDropResult {
  const V = validatePositive(input.sourceVoltage, "source voltage");
  if (!V.ok) return V.failure;
  const I = validatePositive(input.current, "load current");
  if (!I.ok) return I.failure;
  const length = resolveLengthM(input.oneWayLength, input.lengthUnit);
  if (!length.ok) return length.failure;
  const rho = resolveResistivity(
    input.material,
    input.rhoCopper,
    input.rhoAluminium,
  );
  if (!rho.ok) return rho.failure;
  const area = resolveAreaMm2(input.areaMode, input.areaMm2, input.awg);
  if (!area.ok) return area.failure;

  let dropLimitPercent: number | null = null;
  if (input.dropLimitPercent !== null) {
    if (!Number.isFinite(input.dropLimitPercent)) {
      return {
        ok: false,
        error: "nonfinite",
        message: "Drop limit must be a finite number.",
      };
    }
    if (input.dropLimitPercent < 0) {
      return {
        ok: false,
        error: "negative",
        message: "Drop limit cannot be negative.",
      };
    }
    if (input.dropLimitPercent === 0) {
      return {
        ok: false,
        error: "zero",
        message: "Drop limit must be greater than zero when entered.",
      };
    }
    dropLimitPercent = input.dropLimitPercent;
  }

  const areaM2 = area.areaMm2 * 1e-6;
  const R = conductorResistance(rho.rho, length.lengthM, areaM2);
  const dropV = voltageDropVolts(input.circuit, I.value, R);
  const dropPercent = (dropV / V.value) * 100;
  const voltageAtLoad = V.value - dropV;
  const cableLossW = cableLossWatts(input.circuit, I.value, R);

  if (
    !Number.isFinite(R) ||
    !Number.isFinite(dropV) ||
    !Number.isFinite(voltageAtLoad) ||
    !Number.isFinite(cableLossW)
  ) {
    return invalidResult("Result was not a finite number. Check the inputs.");
  }

  const circuitLabel =
    input.circuit === "dc"
      ? "DC"
      : input.circuit === "single"
        ? "single-phase"
        : "three-phase";
  const formula =
    input.circuit === "three"
      ? `drop = √3 × I × R = ${formatNum(SQRT3, 7)} × ${formatNum(I.value, 2)} × ${formatNum(R, 4)}`
      : `drop = I × R × 2 = ${formatNum(I.value, 2)} × ${formatNum(R, 4)} × 2`;

  const working = `R (one conductor, ${formatNum(length.lengthM, 2)} m) = ρ × L ÷ A = ${formatNum(R, 4)} Ω. ${formula} = ${formatNum(dropV, 3)} V (${formatNum(dropPercent, 2)}% of ${formatNum(V.value, 2)} V ${circuitLabel}). Load voltage ${formatNum(voltageAtLoad, 3)} V; cable loss ${formatNum(cableLossW, 2)} W.`;

  const overLimit =
    dropLimitPercent !== null ? dropPercent > dropLimitPercent : null;

  return {
    ok: true,
    tab: "drop",
    circuit: input.circuit,
    sourceVoltage: V.value,
    current: I.value,
    oneWayLengthM: length.lengthM,
    areaMm2: area.areaMm2,
    awgLabel: area.awgLabel,
    resistivity: rho.rho,
    resistanceOneConductor: R,
    voltageDropV: dropV,
    voltageDropPercent: dropPercent,
    voltageAtLoad,
    cableLossW,
    overLimit,
    dropLimitPercent,
    working,
    notes: collectNotes(dropPercent),
  };
}

function calculateReverse(input: ReverseInput): VoltageDropResult {
  const V = validatePositive(input.sourceVoltage, "source voltage");
  if (!V.ok) return V.failure;
  const I = validatePositive(input.current, "load current");
  if (!I.ok) return I.failure;
  const limit = validatePositive(input.dropLimitPercent, "drop limit in %");
  if (!limit.ok) return limit.failure;
  const rho = resolveResistivity(
    input.material,
    input.rhoCopper,
    input.rhoAluminium,
  );
  if (!rho.ok) return rho.failure;

  const maxDropV = (V.value * limit.value) / 100;
  const notes: string[] = [
    "Calculated area is for voltage drop only and is NOT a cable size recommendation. Ampacity, insulation, installation method and local rules are not checked here.",
  ];

  let maxOneWayLengthM: number | null = null;
  let minAreaMm2: number | null = null;
  let nearestAwgForMinArea: string | null = null;
  let oneWayLengthM: number | null = null;
  let areaMm2Entered: number | null = null;

  // (a) max length for entered area
  const hasArea =
    input.areaMode === "awg"
      ? input.awg !== null && input.awg.trim() !== ""
      : input.areaMm2 !== null;
  if (hasArea) {
    const area = resolveAreaMm2(input.areaMode, input.areaMm2, input.awg);
    if (!area.ok) return area.failure;
    areaMm2Entered = area.areaMm2;
    const areaM2 = area.areaMm2 * 1e-6;
    if (input.circuit === "three") {
      // maxDrop = √3 × I × (ρ L / A)  →  L = maxDrop × A / (√3 × I × ρ)
      maxOneWayLengthM =
        (maxDropV * areaM2) / (SQRT3 * I.value * rho.rho);
    } else {
      // maxDrop = I × (ρ L / A) × 2  →  L = maxDrop × A / (I × ρ × 2)
      maxOneWayLengthM =
        (maxDropV * areaM2) / (I.value * rho.rho * 2);
    }
  }

  // (b) min area for entered length
  if (input.oneWayLength !== null && input.oneWayLength !== 0) {
    const length = resolveLengthM(input.oneWayLength, input.lengthUnit);
    if (!length.ok) return length.failure;
    oneWayLengthM = length.lengthM;
    let areaM2: number;
    if (input.circuit === "three") {
      // maxDrop = √3 × I × ρ × L / A  →  A = √3 × I × ρ × L / maxDrop
      areaM2 = (SQRT3 * I.value * rho.rho * length.lengthM) / maxDropV;
    } else {
      // maxDrop = I × ρ × L × 2 / A  →  A = I × ρ × L × 2 / maxDrop
      areaM2 = (I.value * rho.rho * length.lengthM * 2) / maxDropV;
    }
    minAreaMm2 = areaM2 * 1e6;
    nearestAwgForMinArea = nearestAwgForAreaMm2(minAreaMm2).label;
  }

  if (maxOneWayLengthM === null && minAreaMm2 === null) {
    return emptyResult(
      "Enter a conductor area to find maximum length, and/or a one-way length to find minimum area.",
    );
  }

  if (
    (maxOneWayLengthM !== null && !Number.isFinite(maxOneWayLengthM)) ||
    (minAreaMm2 !== null && !Number.isFinite(minAreaMm2))
  ) {
    return invalidResult("Result was not a finite number. Check the inputs.");
  }

  const parts: string[] = [];
  if (maxOneWayLengthM !== null) {
    parts.push(
      `Max one-way length at ${formatNum(areaMm2Entered!, 4)} mm² and ${formatNum(limit.value, 2)}% limit: ${formatNum(maxOneWayLengthM, 2)} m.`,
    );
  }
  if (minAreaMm2 !== null) {
    parts.push(
      `Min area for ${formatNum(oneWayLengthM!, 2)} m one-way at ${formatNum(limit.value, 2)}% limit: ${formatNum(minAreaMm2, 3)} mm² (nearest AWG ${nearestAwgForMinArea} for reference only).`,
    );
  }

  return {
    ok: true,
    tab: "reverse",
    circuit: input.circuit,
    sourceVoltage: V.value,
    current: I.value,
    dropLimitPercent: limit.value,
    maxDropV,
    oneWayLengthM,
    areaMm2Entered,
    maxOneWayLengthM,
    minAreaMm2,
    nearestAwgForMinArea,
    working: parts.join(" "),
    notes,
  };
}

/**
 * Voltage drop or reverse sizing for voltage-drop limits only.
 */
export function calculateVoltageDrop(
  input: VoltageDropInput,
): VoltageDropResult {
  if (input.tab === "drop") {
    return calculateDrop(input);
  }
  return calculateReverse(input);
}

/** Reference row for content tables (same drop math). */
export function voltageDropReferenceRow(options: {
  circuit?: CircuitType;
  sourceVoltage: number;
  current: number;
  oneWayLengthM: number;
  areaMm2: number;
  resistivity?: number;
}): {
  areaMm2: number;
  oneWayLengthM: number;
  voltageDropV: number;
  voltageDropPercent: number;
} {
  const circuit = options.circuit ?? "single";
  const rho = options.resistivity ?? DEFAULT_RHO_COPPER;
  const R = conductorResistance(
    rho,
    options.oneWayLengthM,
    options.areaMm2 * 1e-6,
  );
  const dropV = voltageDropVolts(circuit, options.current, R);
  return {
    areaMm2: options.areaMm2,
    oneWayLengthM: options.oneWayLengthM,
    voltageDropV: dropV,
    voltageDropPercent: (dropV / options.sourceVoltage) * 100,
  };
}
