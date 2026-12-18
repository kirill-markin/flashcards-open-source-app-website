import { PRODUCT_API_ORIGIN, SITE_URL } from "./site";

interface RegionalPrice {
  readonly currency: "usd";
  readonly unitAmount: number;
  readonly taxBehavior: "inclusive";
}

export interface RegionalProduct {
  readonly price: RegionalPrice;
  readonly salesAvailable: boolean;
  readonly salesUnavailableReason: "purchases_disabled" | "country_unavailable" | null;
}

export type PublicRegionalOffer = {
  readonly state: "offer";
  readonly supportedCountryCodes: readonly string[];
  readonly selectedCountry: string;
  readonly countrySource: "explicit" | "ip";
  readonly offer: {
    readonly pricingBand: "full" | "discounted";
    // Missing styles means the API does not offer them. A null product can be retried.
    readonly premium: RegionalProduct | null;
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

function parseProduct(offer: Record<string, unknown>, price: Record<string, unknown>): RegionalProduct | null {
  const { currency, unitAmount, taxBehavior } = price;
  const { salesAvailable, salesUnavailableReason } = offer;
  if (currency !== "usd"
    || typeof unitAmount !== "number" || !Number.isSafeInteger(unitAmount) || unitAmount <= 0 || taxBehavior !== "inclusive"
    || (salesUnavailableReason !== null && salesUnavailableReason !== "purchases_disabled" && salesUnavailableReason !== "country_unavailable")
    || salesAvailable !== (salesUnavailableReason === null)) {
    return null;
  }
  return { price: { currency, unitAmount, taxBehavior }, salesAvailable, salesUnavailableReason };
}

function parseStyles(value: unknown): RegionalProduct | null {
  if (!isObject(value) || !isObject(value.price) || value.price.interval !== undefined) return null;
  return parseProduct(value, value.price);
}

function parseRegionalOffer(data: unknown): PublicRegionalOffer {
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
  const hasValidTrial = offer.trialDays === 7 && offer.trialEligibility === "eligible_new_subscribers";
  const premium = hasValidTrial && isObject(offer.basePrice) && offer.basePrice.interval === "month"
    ? parseProduct(offer, offer.basePrice) : null;
  const styles = offer.styles === undefined ? undefined : parseStyles(offer.styles);
  const premiumPriceUnavailable = hasValidTrial && offer.basePrice === null && offer.salesAvailable === false
    && offer.salesUnavailableReason === "price_unavailable";
  const stylesPriceUnavailable = isObject(offer.styles) && offer.styles.price === null && offer.styles.salesAvailable === false
    && (offer.styles.salesUnavailableReason === "price_unavailable" || offer.styles.salesUnavailableReason === "purchases_disabled");
  const invalidPremium = premium === null && !premiumPriceUnavailable;
  const invalidStyles = styles === null && !stylesPriceUnavailable;
  if (invalidPremium || invalidStyles) {
    console.error("Invalid regional price or sales terms", { selectedCountry: data.selectedCountry, invalidPremium, invalidStyles });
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
