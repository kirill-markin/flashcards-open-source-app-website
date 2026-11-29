import { isSupportedLocale, SUPPORTED_LOCALES, type AppLocale } from "./localeConfig";

const BASE_AUDIENCE_BY_REGIONAL_LOCALE = {
  "en-au": "en",
  "en-ca": "en",
  "en-gb": "en",
  "fr-ca": "fr",
  "pt-pt": "pt",
} as const satisfies Readonly<Record<string, AppLocale>>;

type RegionalCatalogLocale = keyof typeof BASE_AUDIENCE_BY_REGIONAL_LOCALE;
export type PublicCatalogAudienceTag = Exclude<AppLocale, RegionalCatalogLocale>;

function isRegionalCatalogLocale(locale: string): locale is RegionalCatalogLocale {
  return Object.hasOwn(BASE_AUDIENCE_BY_REGIONAL_LOCALE, locale);
}

export function getPublicCatalogAudienceTag(locale: AppLocale): PublicCatalogAudienceTag {
  return isRegionalCatalogLocale(locale) ? BASE_AUDIENCE_BY_REGIONAL_LOCALE[locale] : locale;
}

export function isPublicCatalogAudienceTag(tag: string): tag is PublicCatalogAudienceTag {
  return isSupportedLocale(tag) && !isRegionalCatalogLocale(tag);
}

export const PUBLIC_CATALOG_AUDIENCE_TAGS: ReadonlyArray<PublicCatalogAudienceTag> =
  SUPPORTED_LOCALES.filter(isPublicCatalogAudienceTag);

const SPLIT_CATALOG_LANGUAGE_TAGS = ["en", "fr", "es", "pt"] as const;
const REGIONAL_CATALOG_AUDIENCE_TAGS = [
  "en-us", "en-gb", "en-ca", "en-au", "fr-fr", "fr-ca", "es-es", "es-mx", "pt-br", "pt-pt",
] as const;

export type PublicCatalogExactAudienceTag =
  | Exclude<PublicCatalogAudienceTag, (typeof SPLIT_CATALOG_LANGUAGE_TAGS)[number]>
  | (typeof REGIONAL_CATALOG_AUDIENCE_TAGS)[number];

export type PublicCatalogAudienceByLocale = Readonly<
  Partial<Record<string, PublicCatalogExactAudienceTag>>
>;

export function isPublicCatalogSplitLanguageTag(tag: string): boolean {
  return SPLIT_CATALOG_LANGUAGE_TAGS.some((languageTag) => languageTag === tag);
}

export function isPublicCatalogExactAudienceTag(tag: string): tag is PublicCatalogExactAudienceTag {
  return REGIONAL_CATALOG_AUDIENCE_TAGS.some((regionalTag) => regionalTag === tag)
    || (isPublicCatalogAudienceTag(tag) && !isPublicCatalogSplitLanguageTag(tag));
}

export function getDefaultPublicCatalogLanguage(
  locale: AppLocale,
  audienceByLocale: PublicCatalogAudienceByLocale | undefined,
): string {
  return audienceByLocale?.[locale] ?? getPublicCatalogAudienceTag(locale);
}

export function matchesPublicCatalogAudienceLanguage(
  language: string,
  writtenLanguageTags: ReadonlyArray<string>,
  audienceLanguageTags: ReadonlyArray<PublicCatalogExactAudienceTag> | undefined,
): boolean {
  const matchingTags = isPublicCatalogSplitLanguageTag(language)
    ? writtenLanguageTags
    : (audienceLanguageTags ?? writtenLanguageTags);

  return matchingTags.includes(language);
}

export function normalizePublicCatalogAudienceLocale(locale: string): string {
  return locale.toLowerCase().replaceAll("_", "-");
}

export function resolvePublicCatalogAudienceLocale(
  locale: string,
  audienceByLocale: PublicCatalogAudienceByLocale | undefined,
): PublicCatalogExactAudienceTag | undefined {
  const normalizedLocale = normalizePublicCatalogAudienceLocale(locale);

  if (audienceByLocale !== undefined && Object.hasOwn(audienceByLocale, normalizedLocale)) {
    return audienceByLocale[normalizedLocale];
  }

  return isPublicCatalogExactAudienceTag(normalizedLocale) ? normalizedLocale : undefined;
}
