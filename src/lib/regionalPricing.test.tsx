import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test, { after, before } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { readPageContent } from "./content/readPageContent";
import type { PricingTiersSection } from "./content/types";
import { getIntlLocale, SUPPORTED_LOCALES, type AppLocale } from "./localeConfig";
import { getPricingCards } from "./pricingCards";
import { getPricingExperienceCopy } from "./pricingExperienceCopy";
import { parseRegionalOffer, type PremiumPeriod, type PublicRegionalOffer } from "./regionalPricing";
import { PRODUCT_APP_ORIGIN } from "./site";

const cssHook = registerHooks({
  load(url, context, nextLoad) {
    return url.endsWith(".module.css")
      ? { format: "module", shortCircuit: true, source: "export default {};" }
      : nextLoad(url, context);
  },
});
after(() => cssHook.deregister());

let PricingCards: typeof import("../components/PricingCards").PricingCards;
let RegionalPricingCards: typeof import("../components/RegionalPricingCards").RegionalPricingCards;
before(async () => {
  ({ PricingCards } = await import("../components/PricingCards"));
  ({ RegionalPricingCards } = await import("../components/RegionalPricingCards"));
});

const available = { salesAvailable: true, salesUnavailableReason: null };
const trial = { trialDays: 7, trialEligibility: "eligible_new_subscribers" };
const price = { currency: "usd", taxBehavior: "inclusive" };
const legacy = {
  pricingBand: "full", ...available, ...trial, basePrice: { ...price, interval: "month", unitAmount: 699 },
  styles: { ...available, price: { ...price, unitAmount: 999 } },
};
const current = {
  ...legacy, trialDays: 0, trialEligibility: "none", premiumAiMonthlyMessages: 100,
  annual: { ...available, ...trial, basePrice: { ...price, interval: "year", unitAmount: 3199 } },
};
const unavailable = { basePrice: null, salesAvailable: false, salesUnavailableReason: "price_unavailable" };
const paused = { salesAvailable: false, salesUnavailableReason: "purchases_disabled" };
const restricted = { salesAvailable: false, salesUnavailableReason: "country_unavailable" };
const countries = { supportedCountryCodes: ["US", "IN", "RU"] };

function parse(country: string, offer: object): PublicRegionalOffer {
  return parseRegionalOffer({ ...countries, state: "offer", selectedCountry: country, countrySource: "explicit", offer });
}

function pricingSection(locale: AppLocale): PricingTiersSection {
  const section = readPageContent("pricing", locale).sections.find(section => section.type === "pricing_tiers");
  assert.ok(section);
  return section;
}

function render(locale: AppLocale, result: PublicRegionalOffer, period: PremiumPeriod): string {
  const plans = getPricingCards(pricingSection(locale), locale);
  const copy = getPricingExperienceCopy(locale);
  return renderToStaticMarkup(
    <RegionalPricingCards
      locale={locale} regional={copy.regional} premiumPlan={plans.premium} stylesPlan={plans.styles}
      free={null} selfHosted={null} termsLabel={copy.compact.termsLabel} countryControls={null}
      status="ready" result={result} period={period} onPeriodChange={assert.fail} onRetry={assert.fail}
    >
      {plans.terms.map(term => <p key={term}>{term}</p>)}
    </RegionalPricingCards>,
  );
}

function assertSelection(html: string, period: PremiumPeriod, locale: AppLocale, country: string): void {
  const checked = html.match(/<input [^>]+checked=""[^>]*>/gu);
  assert.equal(checked?.length, 1);
  assert.ok(checked[0].includes(`value="${period}"`));
  assert.ok(html.includes(`href="${PRODUCT_APP_ORIGIN}/settings/subscription?premiumPeriod=${period}&amp;locale=${locale}&amp;pricing_country=${country}"`));
  assert.equal(html.match(/data-site-app-entry-placement="pricing_premium"/gu)?.length, 1);
}

test("all locales keep static HTML neutral and render localized offers and renewal terms for each selection", () => {
  const result = parse("US", current);
  for (const locale of SUPPORTED_LOCALES) {
    const section = pricingSection(locale);
    const { premium } = getPricingCards(section, locale);
    const { copy } = premium;
    assert.equal(copy.savings.split("{amount}").length, 2, locale);
    assert.equal(copy.messages.split("{count}").length, 2, locale);
    const initial = renderToStaticMarkup(<PricingCards section={section} locale={locale} breadcrumbStructuredData={null} />);
    assert.ok(initial.includes('data-regional-pricing-state="loading"'));
    assert.ok(initial.includes('data-site-app-entry-placement="pricing_free"'));
    assert.doesNotMatch(initial, /pricing_premium|pricing_styles|premiumPeriod=|pricing_country=/u);
    for (const text of [premium.legacyMessages, premium.trial, premium.monthlyRenewal, copy.annualRenewal, copy.monthlyPayment, copy.existing]) {
      assert.ok(text.trim() && !initial.includes(renderToStaticMarkup(text)), locale);
    }

    const annual = render(locale, result, "annual");
    const monthly = render(locale, result, "monthly");
    assertSelection(annual, "annual", locale, "US");
    assertSelection(monthly, "monthly", locale, "US");
    const intl = getIntlLocale(locale);
    const currency = new Intl.NumberFormat(intl, { style: "currency", currency: "usd" });
    const count = new Intl.NumberFormat(intl).format(100);
    for (const html of [annual, monthly]) {
      assert.doesNotMatch(html, /\{count\}|\{amount\}/u);
      assert.ok(!html.includes(renderToStaticMarkup(premium.legacyMessages)), locale);
      for (const text of [
        currency.format(31.99), currency.format(6.99), copy.annualPeriod, premium.monthlyPeriod,
        copy.savings.replace("{amount}", currency.format(51.89)), copy.messages.replace("{count}", count),
        premium.trial, copy.monthlyPayment, copy.existing,
      ]) assert.ok(html.includes(renderToStaticMarkup(text)), locale);
    }
    assert.ok(annual.includes(renderToStaticMarkup(copy.annualRenewal)) && !monthly.includes(renderToStaticMarkup(copy.annualRenewal)), locale);
    assert.ok(monthly.includes(renderToStaticMarkup(premium.monthlyRenewal)) && !annual.includes(renderToStaticMarkup(premium.monthlyRenewal)), locale);
  }
});

test("legacy and activated prices use the selected country's band and keep Styles separate", () => {
  for (const [country, pricingBand, month, year, styles, saved] of [
    ["US", "full", 699, 3199, 999, "$51.89"],
    ["IN", "discounted", 349, 1599, 499, "$25.89"],
  ] as const) {
    const local = {
      ...legacy, pricingBand, basePrice: { ...legacy.basePrice, unitAmount: month },
      styles: { ...available, price: { ...price, unitAmount: styles } },
    };
    const previous = render("en", parse(country, local), "annual");
    const active = render("en", parse(country, {
      ...current, pricingBand, basePrice: local.basePrice, styles: local.styles,
      annual: { ...current.annual, basePrice: { ...current.annual.basePrice, unitAmount: year } },
    }), "annual");
    assert.doesNotMatch(previous, /type="radio"|premiumPeriod=|immediately/u);
    assert.ok(previous.includes(`href="${PRODUCT_APP_ORIGIN}/?locale=en&amp;pricing_country=${country}"`));
    const { premium } = getPricingCards(pricingSection("en"), "en");
    for (const text of [premium.legacyMessages + " (UTC)", premium.trial, premium.monthlyRenewal]) assert.ok(previous.includes(text));
    assertSelection(active, "annual", "en", country);
    assert.ok(active.includes(saved) && active.includes(`$${year / 100}`));
    for (const html of [previous, active]) {
      assert.ok(html.includes(`$${month / 100}`) && html.includes(`$${styles / 100}`));
      assert.ok(html.includes(`href="${PRODUCT_APP_ORIGIN}/settings/subscription?offer=styles&amp;locale=en&amp;pricing_country=${country}"`));
      assert.ok(html.includes('data-site-app-entry-placement="pricing_styles"'));
    }
  }
});

test("savings use the actual prices and disappear when annual costs as much as twelve months", () => {
  const withYearlyPrice = (unitAmount: number): string => render("en", parse("US", {
    ...current, annual: { ...current.annual, basePrice: { ...current.annual.basePrice, unitAmount } },
  }), "annual");
  const { premium } = getPricingCards(pricingSection("en"), "en");
  assert.ok(withYearlyPrice(3200).includes(premium.copy.savings.replace("{amount}", "$51.88")));
  assert.ok(!withYearlyPrice(8388).includes(premium.copy.savings.replace("{amount}", "$0.00")));
});

test("a missing or paused price leaves only the available period selectable, without savings", () => {
  const monthly = render("en", parse("US", { ...current, annual: { ...current.annual, ...unavailable } }), "annual");
  assertSelection(monthly, "monthly", "en", "US");
  assert.match(monthly, /regional-annual-retry/u);
  const annual = render("en", parse("US", { ...current, ...unavailable, styles: { ...paused, price: null } }), "monthly");
  assertSelection(annual, "annual", "en", "US");
  assert.match(annual, /regional-monthly-retry/u);
  assert.doesNotMatch(annual, /pricing_styles|regional-styles-retry/u);
  const blocked = render("en", parse("RU", { ...current, ...restricted, annual: { ...current.annual, ...paused } }), "annual");
  assert.doesNotMatch(blocked, /pricing_premium|checked=""|retry/u);
  assert.match(blocked, /pricing_styles/u);
  const { regional } = getPricingExperienceCopy("en");
  assert.ok(blocked.includes(regional[7]) && blocked.includes(regional[8]));
  const { premium } = getPricingCards(pricingSection("en"), "en");
  for (const html of [monthly, annual, blocked]) assert.ok(!html.includes("$51.89"));
  assert.ok(!monthly.includes(premium.trial) && !annual.includes(premium.copy.monthlyPayment));
});

test("invalid or unknown terms never produce a legacy checkout or disable unrelated products", () => {
  for (const offer of [
    { ...legacy, annual: current.annual }, { ...legacy, premiumAiMonthlyMessages: 100 },
    { ...current, premiumAiMonthlyMessages: 999 }, { ...legacy, trialDays: 0 },
    { ...legacy, salesAvailable: false }, { ...legacy, basePrice: { ...legacy.basePrice, currency: "eur" } },
  ]) {
    const html = render("en", parse("US", offer), "annual");
    assert.doesNotMatch(html, /pricing_premium|1,000|premiumPeriod=/u);
    assert.match(html, /regional-price-retry/u);
    assert.match(html, /pricing_styles/u);
  }
  const invalidAnnual = { ...current.annual, basePrice: legacy.basePrice };
  assertSelection(render("en", parse("US", { ...current, annual: invalidAnnual }), "annual"), "monthly", "en", "US");
  assertSelection(render("en", parse("US", { ...current, trialEligibility: "unknown" }), "monthly"), "annual", "en", "US");
  assert.throws(() => parse("US", { ...current, pricingBand: "unknown" }), /pricing band/u);
  assert.throws(() => parse("XX", current), /country/u);
  const unresolved = parseRegionalOffer({
    ...countries, state: "needs_country", selectedCountry: null, countrySource: null, offer: null, reason: "unknown_country",
  });
  assert.doesNotMatch(render("en", unresolved, "annual"), /pricing_premium|pricing_styles|1,000|type="radio"/u);
});
