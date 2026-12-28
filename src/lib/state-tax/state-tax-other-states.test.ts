import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/state-tax/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/state-tax/config")>();
  return { ...actual, SHOW_STATE_TAX_PILOT: true };
});

/**
 * Guards against Illinois-only copy leaking into other state pages.
 * The snapshot was recorded before the Illinois rewrite; any change to
 * North Carolina or Virginia page content fails here.
 */
describe("non-Illinois state page content is unchanged", () => {
  for (const slug of ["north-carolina", "virginia"] as const) {
    it(`${slug} keeps its title, meta, sections, FAQs and editorial`, async () => {
      const load = await import("@/lib/state-tax/load");
      const content = await import("@/lib/state-tax/content");
      const state = load.getPublishedStateBySlug(slug)!;
      expect(state).not.toBeNull();
      expect({
        title: load.buildStatePageTitle(state),
        meta: load.buildStateMetaDescription(state),
        sections: content.buildStatePageSections(state),
        faqs: content.buildStateFaqs(state),
        editorial: content.buildStateEditorial(state),
        examples: content.formatExampleSummary(state),
        updatedAt: state.updatedAt ?? state.lastVerified,
      }).toMatchSnapshot();
    });
  }
});
