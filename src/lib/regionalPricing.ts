import { PRODUCT_API_ORIGIN, SITE_URL } from "./site";

interface RegionalPrice {
  readonly currency: "usd";
  readonly unitAmount: number;
  readonly taxBehavior: "inclusive";
}

export type RegionalProduct = {
  readonly price: RegionalPrice;
  readonly salesAvailable: true;
  readonly salesUnavailableReason: null;
} | {
  readonly price: RegionalPrice | null;
  readonly salesAvailable: false;
  readonly salesUnavailableReason: "purchases_disabled" | "country_unavailable" | "price_unavailable";
};

export type PremiumPeriod = "annual" | "monthly";

type RegionalPremium = {
  readonly kind: "legacy";
  readonly monthly: RegionalProduct;
} | {
  readonly kind: "choice";
  readonly premiumAiMonthlyMessages: number;
  readonly annual: RegionalProduct | null;
  readonly monthly: RegionalProduct | null;
};

export type PublicRegionalOffer = {
  readonly state: "offer";
  readonly supportedCountryCodes: readonly string[];
  readonly selectedCountry: string;
  readonly countrySource: "explicit" | "ip";
  readonly offer: {
    readonly pricingBand: "full" | "discounted";
    // Missing styles means the API does not offer them. A null product can be retried.
    readonly premium: RegionalPremium | null;
    readonly styles?: RegionalProduct | null;
  };
} | {
  readonly state: "needs_country";
  readonly supportedCountryCodes: readonly string[];
  readonly selectedCountry: null;
  readonly countrySource: null;
  readonly reason: "unknown_country" | "detection_unavailable";
  readonly offer: null;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePrice(value: unknown, interval: "month" | "year" | undefined): RegionalPrice | null {
  if (!isObject(value) || value.interval !== interval) return null;
  const { currency, unitAmount, taxBehavior } = value;
  if (currency !== "usd" || taxBehavior !== "inclusive"
    || typeof unitAmount !== "number" || !Number.isSafeInteger(unitAmount) || unitAmount <= 0) return null;
  return { currency, unitAmount, taxBehavior };
}

function parseProduct(value: unknown, interval: "month" | "year" | undefined): RegionalProduct | null {
  if (!isObject(value)) return null;
  const rawPrice = interval === undefined ? value.price : value.basePrice;
  const price = parsePrice(rawPrice, interval);
  if (price === null && rawPrice !== null) return null;

  const { salesAvailable, salesUnavailableReason } = value;
  if (salesAvailable === true && salesUnavailableReason === null && price !== null) {
    return { price, salesAvailable, salesUnavailableReason };
  }
  if (salesAvailable === false && (salesUnavailableReason === "purchases_disabled"
    || salesUnavailableReason === "country_unavailable"
    || (salesUnavailableReason === "price_unavailable" && price === null))) {
    return { price, salesAvailable, salesUnavailableReason };
  }
  return null;
}

function hasEligibleTrial(value: unknown): boolean {
  return isObject(value) && value.trialDays === 7 && value.trialEligibility === "eligible_new_subscribers";
}

function parsePremium(offer: Record<string, unknown>): RegionalPremium | null {
  if (!("annual" in offer) && !("premiumAiMonthlyMessages" in offer)) {
    const monthly = hasEligibleTrial(offer) ? parseProduct(offer, "month") : null;
    return monthly === null ? null : { kind: "legacy", monthly };
  }
  if (!("annual" in offer) || offer.premiumAiMonthlyMessages !== 100) return null;
  const monthly = offer.trialDays === 0 && offer.trialEligibility === "none" ? parseProduct(offer, "month") : null;
  const annual = hasEligibleTrial(offer.annual) ? parseProduct(offer.annual, "year") : null;
  if (monthly === null && annual === null) return null;
  return { kind: "choice", premiumAiMonthlyMessages: offer.premiumAiMonthlyMessages, monthly, annual };
}

export function parseRegionalOffer(data: unknown): PublicRegionalOffer {
  if (!isObject(data)) throw new TypeError("Regional offer must contain a JSON object.");
  const codes = data.supportedCountryCodes;
  if (!Array.isArray(codes) || codes.length === 0 || !codes.every((code: unknown) => typeof code === "string" && /^[A-Z]{2}$/.test(code)) || new Set(codes).size !== codes.length) {
    throw new TypeError("Regional offer has an invalid supported country list.");
  }
  if (data.state === "needs_country" && data.selectedCountry === null && data.countrySource === null && data.offer === null && (data.reason === "unknown_country" || data.reason === "detection_unavailable")) {
    return { state: data.state, supportedCountryCodes: codes, selectedCountry: null, countrySource: null, offer: null, reason: data.reason };
  }
  const offer = data.offer;
  if (data.state !== "offer" || typeof data.selectedCountry !== "string" || !codes.includes(data.selectedCountry) || (data.countrySource !== "explicit" && data.countrySource !== "ip")
    || !isObject(offer) || (offer.pricingBand !== "full" && offer.pricingBand !== "discounted")) {
    throw new TypeError("Regional offer has invalid country or pricing band fields.");
  }
  const premium = parsePremium(offer);
  const styles = offer.styles === undefined ? undefined : parseProduct(offer.styles, undefined);
  const invalidMonthly = premium === null || premium.monthly === null;
  const invalidAnnual = "annual" in offer && (premium === null || (premium.kind === "choice" && premium.annual === null));
  if (invalidMonthly || invalidAnnual || styles === null) {
    console.error("Invalid regional price or sales terms", {
      selectedCountry: data.selectedCountry, invalidMonthly, invalidAnnual, invalidStyles: styles === null,
    });
  }
  return {
    state: data.state, supportedCountryCodes: codes, selectedCountry: data.selectedCountry, countrySource: data.countrySource,
    offer: { pricingBand: offer.pricingBand, premium, styles },
  };
}

export async function fetchRegionalOffer(country: string | null, signal: AbortSignal): Promise<PublicRegionalOffer> {
  const url = new URL("/v1/billing/regional-offer", PRODUCT_API_ORIGIN);
  if (country !== null) url.searchParams.set("country", country);
  url.searchParams.set("allowPartial", "true");
  const response = await fetch(url, { credentials: "omit", cache: "no-store", signal });
  if (!response.ok) {
    throw new Error(`Regional offer request failed: country=${country ?? "IP"}, status=${response.status}, requestId=${response.headers.get("x-request-id")}, body=${await response.text()}`);
  }
  const offer = parseRegionalOffer(await response.json());
  if (country !== null && (offer.state !== "offer" || offer.selectedCountry !== country || offer.countrySource !== "explicit")) {
    throw new TypeError("Regional offer does not match the requested country: " + country);
  }
  return offer;
}

const COUNTRY_COOKIE = "nibomo_pricing_country";

export function readPricingCountry(codes: readonly string[]): string | null {
  const query = new URL(window.location.href).searchParams.getAll("pricing_country");
  if (query.length === 1 && codes.includes(query[0])) return query[0];
  const cookie = document.cookie.split(";").map(part => part.trim()).find(part => part.startsWith(COUNTRY_COOKIE + "="))?.slice(COUNTRY_COOKIE.length + 1);
  return cookie !== undefined && codes.includes(cookie) ? cookie : null;
}

export function rememberPricingCountry(country: string, codes: readonly string[]): void {
  if (!codes.includes(country)) throw new TypeError("Cannot remember an unsupported pricing country: " + country);
  const root = new URL(SITE_URL).hostname;
  const host = window.location.hostname;
  const domain = host === root || host.endsWith("." + root) ? "; Domain=" + root : "";
  document.cookie = `${COUNTRY_COOKIE}=${country}; Path=/; Secure; SameSite=Lax; Max-Age=31536000${domain}`;
  if (!document.cookie.split(";").some(part => part.trim() === `${COUNTRY_COOKIE}=${country}`)) {
    throw new Error("Pricing country could not be saved in browser cookies.");
  }
}
