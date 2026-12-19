import assert from "node:assert/strict";
import test from "node:test";
import { readPageContent } from "./content/readPageContent";
import { renderMarketingPageMarkdown } from "./content/renderMarkdown";
import { formatHeadingText } from "./headingText";
import { homepageSnapshotFixture } from "./levelOneDashboardSnapshot.fixture";
import { SUPPORTED_LOCALES } from "./localeConfig";
import { getPricingCards } from "./pricingCards";
import { getPricingExperienceCopy } from "./pricingExperienceCopy";

for (const locale of SUPPORTED_LOCALES) {
  test(`${locale} pricing separates subscription benefits from the one-time styles purchase`, () => {
    const page = readPageContent("pricing", locale);
    const section = page.sections.find(section => section.type === "pricing_tiers");
    assert.ok(section);
    const { free, premium, styles, selfHosted, terms } = getPricingCards(section, locale);
    const copy = getPricingExperienceCopy(locale);
    assert.deepEqual(free.features, copy.compact.freeFeatures);
    assert.deepEqual(selfHosted.features, copy.compact.selfHostedFeatures);
    assert.deepEqual(premium.features, copy.compact.premiumFeatures);
    assert.deepEqual(styles.features, [copy.compact.stylesFeatures[0]]);
    assert.equal(styles.limitation, copy.compact.stylesFeatures[1]);
    assert.equal(styles.period, copy.compact.lifetime);
    assert.equal(premium.period, copy.period);

    const markdown = renderMarketingPageMarkdown(page, locale, { globalActivitySnapshot: homepageSnapshotFixture });
    const sections = markdown.split("\n### ").slice(1);
    for (const [index, plan] of [free, premium, styles, selfHosted].entries()) {
      const summary = sections[index];
      assert.ok(summary.startsWith(formatHeadingText(plan.title)));
      assert.ok(summary.includes("period" in plan ? plan.period : plan.note));
      assert.ok(plan.actionLabel.trim());
      for (const feature of plan.features) assert.ok(feature.trim() && summary.includes(`- ${feature}`));
      if ("href" in plan) assert.ok(summary.includes(`[${plan.actionLabel}](${plan.href})`));
    }
    assert.ok(sections[2].includes(`- ${styles.limitation}`));
    assert.ok(!sections[1].includes(styles.limitation));
    assert.ok(!markdown.includes("pricing_country="));
    for (const detail of [
      section.tiers[0].bullets[0], copy.compact.ownKeyTerms, section.tiers[1].bullets[0],
      section.tiers[1].bullets[6], copy.stylesTerms, section.tiers[1].bullets[5], copy.regional[6],
    ]) {
      assert.ok(detail.trim() && terms.some(term => term.includes(detail)));
      assert.ok(sections[4].includes(detail));
    }
  });
}

test("pricing rejects an incomplete plan list with an actionable error", () => {
  const section = readPageContent("pricing", "en").sections.find(section => section.type === "pricing_tiers");
  assert.ok(section);
  assert.throws(() => getPricingCards({ ...section, tiers: section.tiers.slice(0, 2) }, "en"), /two hosted plans.*en/u);
});
