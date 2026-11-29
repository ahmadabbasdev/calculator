import { describe, expect, it } from "vitest";
import {
  DEFAULT_RHO_ALUMINIUM,
  DEFAULT_RHO_COPPER,
  awgAreaMm2,
  awgDiameterMm,
  calculateVoltageDrop,
  feetToMeters,
  ohmsPerKm,
  parseAwgLabel,
  voltageDropReferenceRow,
} from "./voltage-drop";

describe("voltage drop hand-checks", () => {
  it("copper 10 mm², 50 m, 20 A, 230 V single-phase", () => {
    const result = calculateVoltageDrop({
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
    expect(result.ok).toBe(true);
    if (!result.ok || result.tab !== "drop") return;
    expect(Number(result.resistanceOneConductor.toFixed(4))).toBe(0.0862);
    expect(result.voltageDropV).toBeCloseTo(3.448, 10);
    expect(Number(result.voltageDropPercent.toFixed(2))).toBe(1.5);
    expect(result.voltageAtLoad).toBeCloseTo(226.552, 10);
    expect(result.cableLossW).toBeCloseTo(68.96, 10);
  });

  it("copper 25 mm², 100 m, 30 A, 400 V three-phase", () => {
    const result = calculateVoltageDrop({
      tab: "drop",
      circuit: "three",
      sourceVoltage: 400,
      current: 30,
      oneWayLength: 100,
      lengthUnit: "m",
      material: "copper",
      rhoCopper: null,
      rhoAluminium: null,
      areaMode: "mm2",
      areaMm2: 25,
      awg: null,
      dropLimitPercent: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok || result.tab !== "drop") return;
    expect(Number(result.resistanceOneConductor.toFixed(5))).toBe(0.06896);
    expect(Number(result.voltageDropV.toFixed(3))).toBe(3.583);
    expect(Number(result.voltageDropPercent.toFixed(2))).toBe(0.9);
  });

  it("aluminium 10 mm², 50 m, 20 A, 230 V single-phase", () => {
    const result = calculateVoltageDrop({
      tab: "drop",
      circuit: "single",
      sourceVoltage: 230,
      current: 20,
      oneWayLength: 50,
      lengthUnit: "m",
      material: "aluminium",
      rhoCopper: null,
      rhoAluminium: null,
      areaMode: "mm2",
      areaMm2: 10,
      awg: null,
      dropLimitPercent: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok || result.tab !== "drop") return;
    expect(result.resistanceOneConductor).toBeCloseTo(0.141, 10);
    expect(result.voltageDropV).toBeCloseTo(5.64, 10);
    expect(Number(result.voltageDropPercent.toFixed(2))).toBe(2.45);
    expect(result.resistivity).toBe(DEFAULT_RHO_ALUMINIUM);
  });
});

describe("reverse and AWG helpers", () => {
  it("3% limit on first case: max length 100.06 m; min area 4.997 mm²", () => {
    const result = calculateVoltageDrop({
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
    expect(result.ok).toBe(true);
    if (!result.ok || result.tab !== "reverse") return;
    expect(Number(result.maxOneWayLengthM!.toFixed(2))).toBe(100.06);
    expect(Number(result.minAreaMm2!.toFixed(3))).toBe(4.997);
    expect(Number(result.minAreaMm2!.toFixed(2))).toBe(5);
  });

  it("AWG 10 area 5.2612 mm²; copper Ω/km; AWG 0000 diameter; 100 ft", () => {
    expect(parseAwgLabel("10")).toBe(10);
    expect(parseAwgLabel("0000")).toBe(-3);
    expect(Number(awgAreaMm2(10).toFixed(4))).toBe(5.2612);
    expect(Number(ohmsPerKm(DEFAULT_RHO_COPPER, awgAreaMm2(10)).toFixed(3))).toBe(
      3.277,
    );
    expect(Number(awgDiameterMm(-3).toFixed(3))).toBe(11.684);
    expect(feetToMeters(100)).toBeCloseTo(30.48, 10);
  });
});

describe("edge cases / TZ", () => {
  it("invalid inputs return errors; drop > 20% note; TZ stable", () => {
    const empty = calculateVoltageDrop({
      tab: "drop",
      circuit: "dc",
      sourceVoltage: null,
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
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.error).toBe("empty");

    const neg = calculateVoltageDrop({
      tab: "drop",
      circuit: "dc",
      sourceVoltage: 230,
      current: -1,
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
    expect(neg.ok).toBe(false);
    if (!neg.ok) expect(neg.error).toBe("negative");

    const high = calculateVoltageDrop({
      tab: "drop",
      circuit: "single",
      sourceVoltage: 12,
      current: 100,
      oneWayLength: 100,
      lengthUnit: "m",
      material: "copper",
      rhoCopper: null,
      rhoAluminium: null,
      areaMode: "mm2",
      areaMm2: 1,
      awg: null,
      dropLimitPercent: null,
    });
    expect(high.ok).toBe(true);
    if (!high.ok || high.tab !== "drop") return;
    expect(high.voltageDropPercent).toBeGreaterThan(20);
    expect(high.notes.some((n) => n.includes("20%"))).toBe(true);

    const input = {
      tab: "drop" as const,
      circuit: "single" as const,
      sourceVoltage: 230,
      current: 20,
      oneWayLength: 50,
      lengthUnit: "m" as const,
      material: "copper" as const,
      rhoCopper: null,
      rhoAluminium: null,
      areaMode: "mm2" as const,
      areaMm2: 10,
      awg: null,
      dropLimitPercent: null,
    };
    const a = calculateVoltageDrop(input);
    const prev = process.env.TZ;
    process.env.TZ = "America/New_York";
    const b = calculateVoltageDrop(input);
    process.env.TZ = "Asia/Tokyo";
    const c = calculateVoltageDrop(input);
    process.env.TZ = prev;
    expect(a).toEqual(b);
    expect(b).toEqual(c);

    const row = voltageDropReferenceRow({
      sourceVoltage: 230,
      current: 20,
      oneWayLengthM: 50,
      areaMm2: 10,
    });
    expect(row.voltageDropV).toBeCloseTo(3.448, 10);
  });
});
