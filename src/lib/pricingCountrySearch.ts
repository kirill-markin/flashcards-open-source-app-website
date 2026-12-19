import type { AppLocale } from "./localeConfig";

interface PricingCountry {
  readonly code: string;
  readonly name: string;
  readonly localSearch: string;
  readonly englishSearch: string;
}

function normalizeCountrySearch(value: string): string {
  // Combining marks can be vowels or change the letter itself in non-Latin scripts.
  return value.toUpperCase().normalize("NFD")
    .replace(/(\p{Script=Latin})\p{Mark}+/gu, "$1")
    .replace(/(\p{Script=Greek}\u0308?)\u0301/gu, "$1")
    .normalize("NFC")
    .replace(/[\s'’‑-]+/gu, "");
}

export function getPricingCountries(codes: readonly string[], locale: AppLocale): readonly PricingCountry[] {
  const local = new Intl.DisplayNames(locale, { type: "region" });
  const english = new Intl.DisplayNames("en", { type: "region" });
  const collator = new Intl.Collator(locale);
  return codes.map(code => {
    const name = local.of(code) ?? code;
    return {
      code,
      name,
      localSearch: normalizeCountrySearch(name),
      englishSearch: normalizeCountrySearch(english.of(code) ?? code),
    };
  }).sort((a, b) => collator.compare(a.name, b.name));
}

export function filterPricingCountries(countries: readonly PricingCountry[], query: string): readonly PricingCountry[] {
  const trimmed = query.trim();
  if (trimmed === "") return countries;
  const term = normalizeCountrySearch(trimmed);
  if (term === "") return [];
  const isoCode = /^[a-zA-Z]{2}$/.test(trimmed) ? trimmed.toUpperCase() : undefined;
  const exact = countries.find(country => country.code === isoCode)
    ?? countries.find(country => country.localSearch === term || country.englishSearch === term);
  const matches = countries.filter(country => country !== exact
    && (country.localSearch.includes(term) || country.englishSearch.includes(term)));
  return exact === undefined ? matches : [exact, ...matches];
}
