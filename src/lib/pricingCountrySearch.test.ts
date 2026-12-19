import assert from "node:assert/strict";
import test from "node:test";
import { SUPPORTED_LOCALES } from "./localeConfig";
import { filterPricingCountries, getPricingCountries } from "./pricingCountrySearch";

test("each locale lists only the supplied countries in local order and matches local names, English names and ISO codes", () => {
  const codes = ["US", "JP", "BR", "AU", "DE", "IN", "GB"];
  const english = new Intl.DisplayNames("en", { type: "region" });
  for (const locale of SUPPORTED_LOCALES) {
    const local = new Intl.DisplayNames(locale, { type: "region" });
    const countries = getPricingCountries(codes, locale);
    const all = filterPricingCountries(countries, "   ");
    const names = codes.map(code => local.of(code) ?? code).sort((a, b) => a.localeCompare(b, locale));
    assert.deepEqual(all.map(item => item.name), names, locale);
    assert.deepEqual(filterPricingCountries(countries, "Canada"), [], locale);
    for (const { code, name } of all) {
      for (const query of [name, english.of(code) ?? code]) {
        assert.ok(filterPricingCountries(countries, query).some(item => item.code === code), `${locale}: ${query}`);
      }
      assert.equal(filterPricingCountries(countries, code.toLowerCase())[0]?.code, code, locale);
    }
  }
});

test("exact codes and names come first without duplicating or hiding other matches", () => {
  const countries = getPricingCountries(["AT", "US", "AU", "IN", "FI", "SD", "SS"], "en");
  assert.deepEqual(filterPricingCountries(countries, " uS ").map(item => item.code), ["US", "AU", "AT"]);
  assert.deepEqual(filterPricingCountries(countries, "in").map(item => item.code), ["IN", "FI"]);
  assert.deepEqual(filterPricingCountries(countries, " United   STATES ").map(item => item.code), ["US"]);
  assert.deepEqual(filterPricingCountries(countries, "Sudan").map(item => item.code), ["SD", "SS"]);
});

test("a country name that folds to another country's code still selects the named country", () => {
  const countries = getPricingCountries(["AO", "AT"], "vi");
  assert.equal(filterPricingCountries(countries, "Áo")[0]?.code, "AT");
  assert.equal(filterPricingCountries(countries, "AO")[0]?.code, "AO");
});

test("search folds Latin accents, Greek tonos and punctuation but keeps meaningful marks in other scripts", () => {
  assert.equal(filterPricingCountries(getPricingCountries(["CI"], "fr"), "cote d'ivoire")[0]?.code, "CI");
  assert.equal(filterPricingCountries(getPricingCountries(["ST"], "en"), "sao tome")[0]?.code, "ST");
  assert.equal(filterPricingCountries(getPricingCountries(["GR"], "el"), "ΕΛΛΑΔΑ")[0]?.code, "GR");
  assert.deepEqual(filterPricingCountries(getPricingCountries(["IN"], "hi"), "भरत"), []);
  assert.deepEqual(filterPricingCountries(getPricingCountries(["DE"], "ja"), "トイツ"), []);
});
