import { describe, expect, it } from "vitest";
import {
  calculateGenerator,
  generatorSizeReferenceRow,
  nextCommonSize,
  wattsFromAmpsVolts,
} from "./generator";

const sampleAppliances = [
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
];

describe("generator sizing hand-checks", () => {
  it("sample load → 1,275 running, 2,775 peak; 20% margin → 1,530 / 3,330; kVA 4.16; next 3,500", () => {
    const result = calculateGenerator({
      appliances: sampleAppliances,
      powerMode: "watts",
      marginPercent: 20,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.runningTotalW).toBeCloseTo(1275, 10);
    expect(result.largestExtraStartingW).toBeCloseTo(1500, 10);
    expect(result.peakW).toBeCloseTo(2775, 10);
    expect(result.requiredRunningW).toBeCloseTo(1530, 10);
    expect(result.requiredPeakW).toBeCloseTo(3330, 10);
    expect(result.kva).toBeCloseTo(4.1625, 10);
    expect(Number(result.kva.toFixed(2))).toBe(4.16);
    expect(result.nextCommonSizeW).toBe(3500);
  });

  it("margin 0 → 1,275 and 2,775; next size 3,000", () => {
    const result = calculateGenerator({
      appliances: sampleAppliances,
      powerMode: "watts",
      marginPercent: 0,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.requiredRunningW).toBeCloseTo(1275, 10);
    expect(result.requiredPeakW).toBeCloseTo(2775, 10);
    expect(result.nextCommonSizeW).toBe(3000);
  });

  it("shares of the running total sum to 100%", () => {
    const result = calculateGenerator({
      appliances: sampleAppliances,
      powerMode: "watts",
      marginPercent: 20,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const sum = result.shares.reduce((s, row) => s + row.sharePercent, 0);
    expect(sum).toBeCloseTo(100, 10);
  });

  it("amps × volts: 5 A at 230 V = 1,150 W; starting empty equals running", () => {
    expect(wattsFromAmpsVolts(5, 230)).toBeCloseTo(1150, 10);
    const result = calculateGenerator({
      appliances: [
        {
          label: "Heater",
          runningWatts: null,
          startingWatts: null,
          amps: 5,
          volts: 230,
          quantity: 1,
        },
      ],
      powerMode: "amps-volts",
      marginPercent: 0,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.runningTotalW).toBeCloseTo(1150, 10);
    expect(result.peakW).toBeCloseTo(1150, 10);
    expect(result.details[0]!.startingWattsEach).toBeCloseTo(1150, 10);
  });
});

describe("edge cases / TZ", () => {
  it("empty rows → empty state; starting below running corrected; negatives blocked; high load note", () => {
    const empty = calculateGenerator({
      appliances: [
        {
          label: "Fridge",
          runningWatts: null,
          startingWatts: null,
          amps: null,
          volts: null,
          quantity: null,
        },
      ],
      powerMode: "watts",
      marginPercent: 20,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.error).toBe("empty");

    const corrected = calculateGenerator({
      appliances: [
        {
          label: "Motor",
          runningWatts: 500,
          startingWatts: 200,
          amps: null,
          volts: null,
          quantity: 1,
        },
      ],
      powerMode: "watts",
      marginPercent: 0,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(corrected.ok).toBe(true);
    if (!corrected.ok) return;
    expect(corrected.details[0]!.startingCorrected).toBe(true);
    expect(corrected.details[0]!.startingWattsEach).toBe(500);
    expect(corrected.notes.some((n) => n.toLowerCase().includes("below"))).toBe(
      true,
    );

    const neg = calculateGenerator({
      appliances: [
        {
          label: "Bad",
          runningWatts: -10,
          startingWatts: null,
          amps: null,
          volts: null,
          quantity: 1,
        },
      ],
      powerMode: "watts",
      marginPercent: 20,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(neg.ok).toBe(false);
    if (!neg.ok) expect(neg.error).toBe("negative");

    const high = calculateGenerator({
      appliances: [
        {
          label: "Plant",
          runningWatts: 60_000,
          startingWatts: null,
          amps: null,
          volts: null,
          quantity: 1,
        },
      ],
      powerMode: "watts",
      marginPercent: 0,
      powerFactor: 0.8,
      commonSizesW: null,
    });
    expect(high.ok).toBe(true);
    if (!high.ok) return;
    expect(high.notes.some((n) => n.includes("50,000"))).toBe(true);

    expect(Number.isFinite(corrected.requiredPeakW)).toBe(true);
    expect(Number.isNaN(corrected.kva)).toBe(false);

    const input = {
      appliances: sampleAppliances,
      powerMode: "watts" as const,
      marginPercent: 20,
      powerFactor: 0.8,
      commonSizesW: null,
    };
    const a = calculateGenerator(input);
    const prev = process.env.TZ;
    process.env.TZ = "America/New_York";
    const b = calculateGenerator(input);
    process.env.TZ = "Asia/Tokyo";
    const c = calculateGenerator(input);
    process.env.TZ = prev;
    expect(a).toEqual(b);
    expect(b).toEqual(c);

    expect(nextCommonSize(3330, [1000, 3500, 5000])).toBe(3500);
    expect(generatorSizeReferenceRow(2775).nextCommonSizeW).toBe(3000);
  });
});
