/**
 * Illinois-only page copy. Illinois is flat (one rate for every filing
 * status) and has no standard deduction, so the generic state template
 * ("standard deduction of 0", three identical bracket tables) reads badly.
 *
 * Every figure is computed from data/state-tax/IL.json and the shared
 * calculator, so the copy cannot drift from what the calculator returns.
 * Do not use this module for any other state.
 */
import {
  FILING_STATUSES,
  personalExemptionForStatus,
  type FilingStatus,
  type StateTaxData,
} from "@/lib/state-tax/schema";
import { fromCents } from "@/lib/utils/money";
import { calculateStateIncomeTax } from "@/lib/utils/state-tax";

export const ILLINOIS_CODE = "IL";

export function isIllinois(state: Pick<StateTaxData, "code">): boolean {
  return state.code === ILLINOIS_CODE;
}

/** True when every filing status has a zero standard deduction. */
export function hasNoStandardDeduction(state: StateTaxData): boolean {
  return FILING_STATUSES.every(
    (status) => state.standardDeduction[status.id] === 0,
  );
}

function usd(amount: number, digits: 0 | 2 = 2): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function pct(rate: number): string {
  const rounded = Math.round(rate * 10_000) / 100;
  return `${rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}%`;
}

function flatRate(state: StateTaxData): number {
  return state.brackets.single[0]?.rate ?? 0;
}

function taxAt(
  state: StateTaxData,
  gross: number,
  filingStatus: FilingStatus,
): { tax: number; taxable: number; effective: number } {
  const result = calculateStateIncomeTax({
    grossIncome: gross,
    filingStatus,
    pretaxDeductions: 0,
    state,
  });
  if (!result.ok) {
    throw new Error(`Illinois example failed: ${result.message}`);
  }
  return {
    tax: fromCents(result.taxCents),
    taxable: fromCents(result.taxableIncomeCents),
    effective: result.effectiveRate,
  };
}

export type IllinoisExemptionRow = { label: string; amount: string };

export type IllinoisCopy = {
  metaDescription: string;
  intro: string;
  rateHeading: string;
  rateSummary: string[];
  exemptionHeading: string;
  exemptionIntro: string;
  exemptionRows: IllinoisExemptionRow[];
  comparisonHeading: string;
  comparisonIntro: string;
  comparisonFootnote: string;
  structureBlurb: string;
  scenarios: { title: string; body: string }[];
  mistakes: string[];
  notEnough: string[];
  faqs: { question: string; answer: string }[];
};

export function buildIllinoisCopy(state: StateTaxData): IllinoisCopy {
  if (!isIllinois(state)) {
    throw new Error(`buildIllinoisCopy called for ${state.code}`);
  }
  const rate = pct(flatRate(state));
  const year = state.taxYear;
  const perPerson = personalExemptionForStatus(state, "single");
  const joint = personalExemptionForStatus(state, "married_joint");
  const hoh = personalExemptionForStatus(state, "head_of_household");

  const gross = 80_000;
  const single = taxAt(state, gross, "single");
  const married = taxAt(state, gross, "married_joint");
  const secondAllowanceValue = (joint - perPerson) * flatRate(state);
  const roundedGap = Math.round((single.tax - married.tax) * 100) / 100;
  const noAllowanceTax = gross * flatRate(state);

  const gapSentence =
    usd(roundedGap) === usd(secondAllowanceValue)
      ? `That gap, ${usd(secondAllowanceValue)}, is the second ${usd(perPerson, 0)} allowance taxed at ${rate}.`
      : `That gap is the second ${usd(perPerson, 0)} allowance taxed at ${rate}: ${usd(perPerson, 0)} × ${rate} = ${usd(secondAllowanceValue)}, which shows as ${usd(roundedGap)} here because each estimate is rounded to the cent.`;

  return {
    metaDescription: `Estimate ${year} Illinois income tax: one flat ${rate} rate for every filing status, no standard deduction, and a ${usd(perPerson, 0)} exemption allowance per person.`,
    intro: `Illinois taxes income at one flat ${rate} rate for tax year ${year}. Enter your wages and filing status to estimate what you owe Illinois. Federal income tax, FICA, credits and withholding are separate and are not included.`,
    rateHeading: `Illinois tax rate (${year})`,
    rateSummary: [
      `Illinois has one income tax rate: ${rate}. It is the same for single, married filing jointly and head of household filers, and it does not rise as income rises.`,
      `Filing status changes the exemption allowance you subtract before applying ${rate}. It does not change the rate.`,
    ],
    exemptionHeading: "Exemption allowance",
    exemptionIntro: `Illinois has no standard deduction. The only reduction in this estimate is the exemption allowance of ${usd(perPerson, 0)} per person on the return.`,
    exemptionRows: [
      { label: "Single", amount: usd(perPerson, 0) },
      { label: "Married filing jointly", amount: usd(joint, 0) },
      { label: "Head of household", amount: usd(hoh, 0) },
    ],
    comparisonHeading: "Illinois income tax by filing status",
    comparisonIntro: `Estimated Illinois income tax for single and married filing jointly returns at three income levels, with no pre-tax deductions. The joint figure is lower only because it subtracts ${usd(joint, 0)} instead of ${usd(perPerson, 0)}.`,
    comparisonFootnote: `Illinois state income tax only, tax year ${year}. General information, not tax advice. Federal tax, FICA, credits and withholding are not included. Check official figures with the Illinois Department of Revenue or a tax professional.`,
    structureBlurb: `The calculator starts with your gross wages, subtracts any pre-tax deductions you enter, then subtracts the Illinois exemption allowance for your filing status. What is left is multiplied by ${rate}. There are no brackets to work through, so a raise never moves you into a higher Illinois rate.`,
    scenarios: [
      {
        title: `Single filer earning ${usd(gross, 0)}`,
        body: `${usd(gross, 0)} minus the ${usd(perPerson, 0)} exemption allowance leaves ${usd(single.taxable, 0)} of Illinois taxable income. (${usd(gross, 0)} − ${usd(perPerson, 0)}) × ${rate} = ${usd(single.tax)}, about ${pct(single.effective)} of gross pay.`,
      },
      {
        title: `Married filing jointly on the same ${usd(gross, 0)}`,
        body: `A joint return subtracts two allowances, ${usd(joint, 0)} in total, leaving ${usd(married.taxable, 0)}. (${usd(gross, 0)} − ${usd(joint, 0)}) × ${rate} = ${usd(married.tax)}, which is ${usd(roundedGap)} less than the single filer. ${gapSentence} The extra allowance is the only reason the joint return owes less; the rate is still ${rate}.`,
      },
    ],
    mistakes: [
      `Looking for an Illinois standard deduction to subtract. There is none; the ${usd(perPerson, 0)} per-person exemption allowance is the only reduction applied here.`,
      `Multiplying ${rate} by gross pay. On ${usd(gross, 0)} as a single filer that gives ${usd(noAllowanceTax)}, which overstates the ${usd(single.tax)} estimate because it skips the exemption allowance.`,
      `Expecting a joint return to get a lower Illinois rate. The rate stays ${rate}; only the allowance doubles to ${usd(joint, 0)}.`,
      `Treating ${usd(single.tax)} as take-home pay. Federal income tax and FICA come out of your paycheck separately.`,
    ],
    notEnough: [
      "You lived in Illinois for only part of the year, or earned income in another state. Part-year and nonresident returns are not modeled here.",
      "You expect Illinois credits, such as the property tax credit or the credit for tax paid to another state. Credits are not subtracted in this estimate.",
      `You have dependents. This estimate counts only you and, on a joint return, your spouse, so it does not add a ${usd(perPerson, 0)} allowance for each dependent.`,
      "You need per-paycheck withholding. Use the IL-700-T withholding tables from the Illinois Department of Revenue instead.",
    ],
    faqs: [
      {
        question: `What is the Illinois income tax rate for ${year}?`,
        answer: `${rate} of taxable income, whether you file single, married filing jointly or head of household. Illinois does not use brackets, so someone earning ${usd(40_000, 0)} and someone earning ${usd(150_000, 0)} pay the same ${rate} on each taxable dollar.`,
      },
      {
        question: "Does Illinois have a standard deduction?",
        answer: `No. Illinois subtracts an exemption allowance instead: ${usd(perPerson, 0)} per person, so ${usd(perPerson, 0)} on a single or head of household return in this estimate and ${usd(joint, 0)} on a joint return for two spouses.`,
      },
      {
        question: "Why is the Illinois estimate lower when I file jointly?",
        answer: `A joint return claims two exemption allowances. At ${usd(gross, 0)} of income, the second ${usd(perPerson, 0)} allowance lowers the estimate from ${usd(single.tax)} to ${usd(married.tax)}. The ${rate} rate is the same either way.`,
      },
      {
        question: "Do Chicago or other Illinois cities tax my wages?",
        answer: `No. Illinois local governments do not levy an income tax on wages, so the ${rate} state tax is the only Illinois income tax this page estimates.`,
      },
      {
        question: "What does this Illinois estimate leave out?",
        answer: `Part-year residency, Illinois credits, dependent allowances and paycheck withholding are outside this estimate, as are federal income tax and FICA. The ${rate} rate and ${usd(perPerson, 0)} allowance were last verified on ${state.lastVerified} against the Illinois Department of Revenue IL-700-T guide.`,
      },
    ],
  };
}
