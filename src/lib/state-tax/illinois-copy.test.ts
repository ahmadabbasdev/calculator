import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/state-tax/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/state-tax/config")>();
  return { ...actual, SHOW_STATE_TAX_PILOT: true };
});

async function loadIllinois() {
  const load = await import("@/lib/state-tax/load");
  const state = load.getPublishedStateBySlug("illinois");
  expect(state).not.toBeNull();
  return state!;
}

function allCopyText(copy: import("./illinois-copy").IllinoisCopy): string {
  return [
    copy.metaDescription,
    copy.intro,
    copy.rateHeading,
    ...copy.rateSummary,
    copy.exemptionHeading,
    copy.exemptionIntro,
    ...copy.exemptionRows.flatMap((r) => [r.label, r.amount]),
    copy.comparisonHeading,
    copy.comparisonIntro,
    copy.comparisonFootnote,
    copy.structureBlurb,
    ...copy.scenarios.flatMap((s) => [s.title, s.body]),
    ...copy.mistakes,
    ...copy.notEnough,
    ...copy.faqs.flatMap((f) => [f.question, f.answer]),
  ].join("\n");
}

describe("Illinois page copy", () => {
  it("keeps the verified 2026 figures", async () => {
    const state = await loadIllinois();
    expect(state.taxYear).toBe(2026);
    expect(state.lastVerified).toBe("2026-11-04");
    for (const status of ["single", "married_joint", "head_of_household"] as const) {
      expect(state.brackets[status]).toEqual([{ from: 0, to: null, rate: 0.0495 }]);
      expect(state.standardDeduction[status]).toBe(0);
    }
    expect(state.personalExemption).toEqual({
      single: 2925,
      married_joint: 5850,
      head_of_household: 2925,
    });
  });

  it("calculator returns $3,815.21 single and $3,670.43 joint at $80,000", async () => {
    const state = await loadIllinois();
    const { calculateStateIncomeTax } = await import("@/lib/utils/state-tax");
    const single = calculateStateIncomeTax({
      grossIncome: 80_000,
      filingStatus: "single",
      pretaxDeductions: 0,
      state,
    });
    const joint = calculateStateIncomeTax({
      grossIncome: 80_000,
      filingStatus: "married_joint",
      pretaxDeductions: 0,
      state,
    });
    expect(single.ok && single.taxCents).toBe(381_521);
    expect(joint.ok && joint.taxCents).toBe(367_043);
  });

  it("uses the $80,000 single and joint worked examples", async () => {
    const state = await loadIllinois();
    const { buildStateEditorial } = await import("@/lib/state-tax/content");
    const { scenarios } = buildStateEditorial(state);
    expect(scenarios).toHaveLength(2);
    expect(scenarios[0].body).toContain("($80,000 − $2,925) × 4.95% = $3,815.21");
    expect(scenarios[1].body).toContain("($80,000 − $5,850) × 4.95% = $3,670.43");
    expect(scenarios[1].body).toContain("$144.79");
    expect(scenarios.map((s) => s.body).join(" ")).not.toContain("150,000");
  });

  it("drops templated standard-deduction wording and em dashes", async () => {
    const state = await loadIllinois();
    const { buildIllinoisCopy } = await import("@/lib/state-tax/illinois-copy");
    const { buildStateFaqs, buildStateEditorial, buildStatePageSections } =
      await import("@/lib/state-tax/content");
    const { buildStateMetaDescription } = await import("@/lib/state-tax/load");
    const text = [
      allCopyText(buildIllinoisCopy(state)),
      buildStateMetaDescription(state),
      JSON.stringify(buildStateFaqs(state)),
      JSON.stringify(buildStateEditorial(state)),
    ].join("\n");
    expect(text).not.toMatch(/standard deduction (of )?0\b/i);
    expect(text).not.toMatch(/\b0 \/ 0\b/);
    expect(text).not.toContain("—");
    expect(text.match(/Illinois has no standard deduction/g)).toHaveLength(1);
    expect(buildStatePageSections(state)).not.toContain("examples");
    expect(buildStateMetaDescription(state).length).toBeLessThanOrEqual(160);
  });

  it("is only used for Illinois", async () => {
    const load = await import("@/lib/state-tax/load");
    const { buildIllinoisCopy, hasNoStandardDeduction } = await import(
      "@/lib/state-tax/illinois-copy"
    );
    for (const slug of ["north-carolina", "virginia"]) {
      const other = load.getPublishedStateBySlug(slug)!;
      expect(hasNoStandardDeduction(other)).toBe(false);
      expect(() => buildIllinoisCopy(other)).toThrow();
    }
  });
});
