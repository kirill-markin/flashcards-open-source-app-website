import { getLocaleSearchAliases, isSupportedLocale, type AppLocale } from "./localeConfig";
import {
  getDefaultPublicCatalogLanguage,
  isPublicCatalogExactAudienceTag,
  isPublicCatalogSplitLanguageTag,
  matchesPublicCatalogAudienceLanguage,
  normalizePublicCatalogAudienceLocale,
  resolvePublicCatalogAudienceLocale,
  type PublicCatalogAudienceByLocale,
  type PublicCatalogExactAudienceTag,
} from "./publicCatalogAudience";
import {
  createPublicCatalogAudienceNamer,
  formatPublicCatalogLanguageLabel,
  getPublicCatalogAudienceNativeName,
  getPublicCatalogLanguageName,
  getPublicCatalogLanguageNames,
  type PublicCatalogLanguageName,
} from "./publicCatalogLanguageNames";
import type {
  PublicCatalogPackageCardView,
  PublicCatalogReadModel,
} from "./publicCatalogReadModel";

export const PUBLIC_CATALOG_PAGE_SIZE = 24;

export const PUBLIC_CATALOG_SORT_VALUES = [
  "relevance",
  "title",
  "newest",
] as const;

export type PublicCatalogSort = (typeof PUBLIC_CATALOG_SORT_VALUES)[number];

export type PublicCatalogBrowseChoice = Readonly<{
  value: string;
  label: string;
}>;

export type PublicCatalogBrowsePackage = Readonly<{
  packageView: PublicCatalogPackageCardView;
  originalTitle?: string;
  audienceLanguageTags?: ReadonlyArray<PublicCatalogExactAudienceTag>;
  audienceNames?: ReadonlyArray<string>;
  languageNames: ReadonlyArray<PublicCatalogLanguageName>;
  collections: ReadonlyArray<PublicCatalogBrowseChoice>;
}>;

export type PublicCatalogBrowseData = Readonly<{
  packages: ReadonlyArray<PublicCatalogBrowsePackage>;
  audienceByLocale?: PublicCatalogAudienceByLocale;
  languages: ReadonlyArray<PublicCatalogBrowseChoice>;
  authors: ReadonlyArray<PublicCatalogBrowseChoice>;
  collections: ReadonlyArray<PublicCatalogBrowseChoice>;
}>;

export type PublicCatalogQueryState = Readonly<{
  q: string;
  languages: ReadonlyArray<string>;
  audienceQuery?: Readonly<{
    locale: string | null;
    requestedLanguages: ReadonlyArray<string>;
  }>;
  author: string | null;
  collections: ReadonlyArray<string>;
  sort: PublicCatalogSort | null;
  page: number;
}>;

export type PublicCatalogQueryResult = Readonly<{
  packages: ReadonlyArray<PublicCatalogBrowsePackage>;
  totalCount: number;
  totalPages: number;
  page: number;
  sort: PublicCatalogSort;
}>;

function compareStrings(firstValue: string, secondValue: string): number {
  if (firstValue < secondValue) {
    return -1;
  }

  if (firstValue > secondValue) {
    return 1;
  }

  return 0;
}

function compareChoices(
  firstChoice: PublicCatalogBrowseChoice,
  secondChoice: PublicCatalogBrowseChoice,
): number {
  return compareStrings(
    normalizePublicCatalogSearchText(firstChoice.label),
    normalizePublicCatalogSearchText(secondChoice.label),
  ) || compareStrings(firstChoice.value, secondChoice.value);
}

function getUniqueSortedValues(values: ReadonlyArray<string>): ReadonlyArray<string> {
  return [...new Set(values)].sort(compareStrings);
}

function getUniqueSortedChoices(
  choices: ReadonlyArray<PublicCatalogBrowseChoice>,
): ReadonlyArray<PublicCatalogBrowseChoice> {
  const choiceByValue = new Map<string, PublicCatalogBrowseChoice>();

  choices.forEach((choice) => {
    if (choiceByValue.has(choice.value) === false) {
      choiceByValue.set(choice.value, choice);
    }
  });

  return [...choiceByValue.values()].sort(compareChoices);
}

function createLegacyLanguageChoice(language: string): PublicCatalogBrowseChoice {
  return {
    value: language,
    label: formatPublicCatalogLanguageLabel(getPublicCatalogLanguageName(language)),
  };
}

function getCatalogAudienceTags(item: PublicCatalogBrowsePackage): ReadonlyArray<string> {
  return item.audienceLanguageTags ?? item.packageView.latestVersion.languageTags;
}

export function createPublicCatalogBrowseData(
  catalog: PublicCatalogReadModel,
  locale: AppLocale,
): PublicCatalogBrowseData {
  const nameAudience = createPublicCatalogAudienceNamer(locale);
  const nameAudienceInEnglish = createPublicCatalogAudienceNamer("en");
  const searchNamesByAudience = new Map<PublicCatalogExactAudienceTag, ReadonlyArray<string>>();
  const getAudienceSearchNames = (tag: PublicCatalogExactAudienceTag): ReadonlyArray<string> => {
    const existingNames = searchNamesByAudience.get(tag);

    if (existingNames !== undefined) {
      return existingNames;
    }

    const names = [
      nameAudience(tag),
      nameAudienceInEnglish(tag),
      getPublicCatalogAudienceNativeName(tag),
      ...(isSupportedLocale(tag) ? getLocaleSearchAliases(tag) : []),
    ];
    searchNamesByAudience.set(tag, names);

    return names;
  };
  const packages = catalog.packages.map((packageView): PublicCatalogBrowsePackage => {
    const { audienceLanguageTags } = packageView.latestVersion;
    const collections = (catalog.collectionsByPackageId.get(
      packageView.packageMetadata.packageId,
    ) ?? []).map((collection): PublicCatalogBrowseChoice => ({
      value: collection.slug,
      label: collection.title,
    }));

    return {
      packageView: {
        packageMetadata: {
          packageId: packageView.packageMetadata.packageId,
          slug: packageView.packageMetadata.slug,
          publishedAt: packageView.packageMetadata.publishedAt,
        },
        author: {
          slug: packageView.author.slug,
          displayName: packageView.author.displayName,
        },
        latestVersion: {
          title: packageView.latestVersion.title,
          summary: packageView.latestVersion.summary,
          languageTags: packageView.latestVersion.languageTags,
          license: packageView.latestVersion.license,
          cardCount: packageView.latestVersion.cardCount,
        },
        coverMediaAsset: packageView.coverMediaAsset === null
          ? null
          : {
              altText: packageView.coverMediaAsset.altText,
              downloadUrl: packageView.coverMediaAsset.downloadUrl,
              mimeType: packageView.coverMediaAsset.mimeType,
            },
      },
      originalTitle: packageView.originalTitle,
      audienceLanguageTags,
      audienceNames: audienceLanguageTags?.flatMap(getAudienceSearchNames),
      languageNames: getPublicCatalogLanguageNames(packageView.latestVersion.languageTags),
      collections: [...collections].sort(compareChoices),
    };
  });
  const authors = getUniqueSortedChoices(
    packages.map(({ packageView }) => ({
      value: packageView.author.slug,
      label: packageView.author.displayName,
    })),
  );
  const collections = getUniqueSortedChoices(
    packages.flatMap((catalogPackage) => catalogPackage.collections),
  );
  const hasExactAudiences = catalog.audienceByLocale !== undefined
    || packages.some((item) => item.audienceLanguageTags !== undefined);

  return {
    packages,
    audienceByLocale: catalog.audienceByLocale,
    languages: getUniqueSortedValues(
      [
        getDefaultPublicCatalogLanguage(locale, catalog.audienceByLocale),
        ...packages.flatMap(getCatalogAudienceTags),
      ],
    ).map((language) => hasExactAudiences && isPublicCatalogExactAudienceTag(language)
      ? { value: language, label: nameAudience(language) }
      : createLegacyLanguageChoice(language)),
    authors,
    collections,
  };
}

function matchesAudienceLanguages(
  item: PublicCatalogBrowsePackage,
  languages: ReadonlyArray<string>,
): boolean {
  return languages.length === 0 || languages.some((language) =>
    matchesPublicCatalogAudienceLanguage(
      language,
      item.packageView.latestVersion.languageTags,
      item.audienceLanguageTags,
    ),
  );
}

export function getPublicCatalogLanguageChoices(
  data: PublicCatalogBrowseData,
  selection: ReadonlyArray<string>,
  locale: AppLocale,
): ReadonlyArray<PublicCatalogBrowseChoice> {
  const missingChoices = selection.filter((language) =>
    !data.languages.some((choice) => choice.value === language),
  );

  if (missingChoices.length === 0) {
    return data.languages;
  }

  const nameAudience = createPublicCatalogAudienceNamer(locale);

  return [...data.languages, ...missingChoices.map((language) =>
    isPublicCatalogExactAudienceTag(language)
      ? { value: language, label: nameAudience(language) }
      : createLegacyLanguageChoice(language),
  )].sort((left, right) => compareStrings(left.value, right.value));
}

export function getPublicCatalogCollectionChoices(
  data: PublicCatalogBrowseData,
  languages: ReadonlyArray<string>,
): ReadonlyArray<PublicCatalogBrowseChoice> {
  if (languages.length === 0) {
    return data.collections;
  }

  const availableSlugs = new Set(
    data.packages
      .filter((item) => matchesAudienceLanguages(item, languages))
      .flatMap((item) => item.collections.map((collection) => collection.value)),
  );

  return data.collections.filter((collection) => availableSlugs.has(collection.value));
}

export function normalizePublicCatalogSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/gu, " ");
}

function getDefaultPublicCatalogSort(query: string): PublicCatalogSort {
  return normalizePublicCatalogSearchText(query) === "" ? "newest" : "relevance";
}

export function resolvePublicCatalogSort(
  state: PublicCatalogQueryState,
): PublicCatalogSort {
  return state.sort ?? getDefaultPublicCatalogSort(state.q);
}

function parseRepeatedChoice(
  values: ReadonlyArray<string>,
  choices: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const requestedValues = new Set(values);

  return choices.filter((choice) => requestedValues.has(choice));
}

function parseAuthor(
  searchParams: URLSearchParams,
  choices: ReadonlyArray<string>,
): string | null {
  const requestedValue = searchParams.get("author");

  return requestedValue !== null && choices.includes(requestedValue)
    ? requestedValue
    : null;
}

function parsePage(searchParams: URLSearchParams): number {
  const value = searchParams.get("page");

  if (value === null || /^[1-9]\d*$/.test(value) === false) {
    return 1;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) ? page : 1;
}

function parseCatalogLanguages(
  requestedLanguages: ReadonlyArray<string>,
  audienceLocale: string | null,
  data: PublicCatalogBrowseData,
  locale: AppLocale,
): ReadonlyArray<string> {
  const defaultLanguage = getDefaultPublicCatalogLanguage(locale, data.audienceByLocale);
  const hasExactAudiences = data.audienceByLocale !== undefined
    || data.packages.some((item) => item.audienceLanguageTags !== undefined);

  if (!hasExactAudiences) {
    return requestedLanguages.length === 0
      ? [defaultLanguage]
      : parseRepeatedChoice(requestedLanguages, data.languages.map((choice) => choice.value));
  }

  const explicitLanguages = getUniqueSortedValues(requestedLanguages.flatMap((value) => {
    const language = normalizePublicCatalogAudienceLocale(value);

    if (isPublicCatalogSplitLanguageTag(language) || isPublicCatalogExactAudienceTag(language)) {
      return [language];
    }

    const audience = resolvePublicCatalogAudienceLocale(language, data.audienceByLocale);

    return audience === undefined ? [] : [audience];
  }));

  if (explicitLanguages.length > 0 || requestedLanguages.includes("")) {
    return explicitLanguages;
  }

  const preferredAudience = audienceLocale === null
    ? undefined
    : resolvePublicCatalogAudienceLocale(audienceLocale, data.audienceByLocale);

  return [preferredAudience ?? defaultLanguage];
}

export function parsePublicCatalogQuery(
  search: string,
  data: PublicCatalogBrowseData,
  locale: AppLocale,
): PublicCatalogQueryState {
  const searchParams = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const q = searchParams.get("q") ?? "";
  const requestedSort = searchParams.get("sort");
  const supportedSort = PUBLIC_CATALOG_SORT_VALUES.find(
    (sortValue) => sortValue === requestedSort,
  ) ?? null;
  const audienceLocale = searchParams.get("audienceLocale");
  const requestedLanguages = searchParams.getAll("language");
  const languages = parseCatalogLanguages(requestedLanguages, audienceLocale, data, locale);
  // A newer snapshot may recognize language tokens missing from the current choices.
  const retainAudienceQuery = audienceLocale !== null
    || requestedLanguages.some((language) => language !== "" && !languages.includes(language));

  return {
    q,
    languages,
    ...(retainAudienceQuery ? {
      audienceQuery: { locale: audienceLocale, requestedLanguages },
    } : {}),
    author: parseAuthor(searchParams, data.authors.map((choice) => choice.value)),
    collections: parseRepeatedChoice(
      searchParams.getAll("collection"),
      getPublicCatalogCollectionChoices(data, languages).map((choice) => choice.value),
    ),
    sort: supportedSort === getDefaultPublicCatalogSort(q) ? null : supportedSort,
    page: parsePage(searchParams),
  };
}

export function serializePublicCatalogQuery(state: PublicCatalogQueryState): string {
  const searchParams = new URLSearchParams();

  if (normalizePublicCatalogSearchText(state.q) !== "") {
    searchParams.set("q", state.q);
  }

  if (state.author !== null) {
    searchParams.set("author", state.author);
  }

  getUniqueSortedValues(state.collections).forEach((collection) => {
    searchParams.append("collection", collection);
  });

  if (state.sort !== null && state.sort !== getDefaultPublicCatalogSort(state.q)) {
    searchParams.set("sort", state.sort);
  }

  if (state.page > 1) {
    searchParams.set("page", String(state.page));
  }

  if (state.audienceQuery !== undefined) {
    const { locale, requestedLanguages } = state.audienceQuery;

    if (locale !== null) {
      searchParams.set("audienceLocale", locale);
    }

    requestedLanguages.forEach((language) => searchParams.append("language", language));
  } else if (state.languages.length === 0) {
    searchParams.append("language", "");
  } else {
    [...state.languages].sort(compareStrings).forEach((language) => {
      searchParams.append("language", language);
    });
  }

  return `?${searchParams}`;
}

export function getPublicCatalogUrl(
  pathname: string,
  state: PublicCatalogQueryState,
): string {
  return `${pathname}${serializePublicCatalogQuery(state)}`;
}

function matchesFilters(
  item: PublicCatalogBrowsePackage,
  state: PublicCatalogQueryState,
): boolean {
  return matchesAudienceLanguages(item, state.languages)
    && (state.author === null || item.packageView.author.slug === state.author)
    && (state.collections.length === 0
      || item.collections.some((collection) => state.collections.includes(collection.value)));
}

function scoreSearchField(value: string, term: string, weight: number): number {
  if (value === term) {
    return weight * 4;
  }

  if (value.startsWith(term)) {
    return weight * 3;
  }

  if (value.includes(term)) {
    return weight * 2;
  }

  return 0;
}

function getSearchScore(
  item: PublicCatalogBrowsePackage,
  query: string,
  audienceByLocale: PublicCatalogAudienceByLocale | undefined,
): number | null {
  const normalizedQuery = normalizePublicCatalogSearchText(query);

  if (normalizedQuery === "") {
    return 0;
  }

  const { latestVersion } = item.packageView;
  const titles = (item.originalTitle === undefined
    ? [latestVersion.title]
    : [latestVersion.title, item.originalTitle]).map(normalizePublicCatalogSearchText);
  const languageSearchText = item.audienceNames ?? [
    ...latestVersion.languageTags,
    ...item.languageNames.flatMap((languageName) => [
      languageName.nativeName,
      languageName.englishName,
      ...getLocaleSearchAliases(languageName.tag),
    ]),
  ];
  const languageFields = languageSearchText.map(normalizePublicCatalogSearchText);
  const languageWeight = 25;
  const fields = [
    ...titles.map((value) => ({ value, weight: 100 })),
    { value: normalizePublicCatalogSearchText(latestVersion.summary), weight: 35 },
    { value: normalizePublicCatalogSearchText(item.packageView.author.displayName), weight: 45 },
    { value: normalizePublicCatalogSearchText(latestVersion.license), weight: 20 },
    ...item.collections.flatMap((collection) => [
      { value: normalizePublicCatalogSearchText(collection.label), weight: 30 },
      { value: normalizePublicCatalogSearchText(collection.value), weight: 20 },
    ]),
  ];
  const tokenScores = normalizedQuery.split(" ").map((term) => {
    const audience = item.audienceLanguageTags === undefined
      ? undefined
      : resolvePublicCatalogAudienceLocale(term, audienceByLocale);
    const languageScore = audience === undefined
      ? Math.max(0, ...languageFields.map((field) => scoreSearchField(field, term, languageWeight)))
      : (item.audienceLanguageTags?.includes(audience) ? languageWeight * 4 : 0);

    return Math.max(
      languageScore,
      ...fields.map((field) => scoreSearchField(field.value, term, field.weight)),
    );
  });

  if (tokenScores.some((score) => score === 0)) {
    return null;
  }

  return tokenScores.reduce((total, score) => total + score, 0)
    + Math.max(...titles.map((title) => scoreSearchField(title, normalizedQuery, 150)));
}

function compareByTitle(
  firstItem: PublicCatalogBrowsePackage,
  secondItem: PublicCatalogBrowsePackage,
): number {
  return compareStrings(
    normalizePublicCatalogSearchText(firstItem.packageView.latestVersion.title),
    normalizePublicCatalogSearchText(secondItem.packageView.latestVersion.title),
  ) || compareStrings(
    firstItem.packageView.packageMetadata.slug,
    secondItem.packageView.packageMetadata.slug,
  );
}

function compareByNewest(
  firstItem: PublicCatalogBrowsePackage,
  secondItem: PublicCatalogBrowsePackage,
): number {
  return compareStrings(
    secondItem.packageView.packageMetadata.publishedAt,
    firstItem.packageView.packageMetadata.publishedAt,
  ) || compareStrings(
    firstItem.packageView.packageMetadata.slug,
    secondItem.packageView.packageMetadata.slug,
  );
}

export function queryPublicCatalogPackages(
  data: PublicCatalogBrowseData,
  state: PublicCatalogQueryState,
): PublicCatalogQueryResult {
  const rankedPackages = data.packages
    .filter((item) => matchesFilters(item, state))
    .map((item) => ({ item, score: getSearchScore(item, state.q, data.audienceByLocale) }))
    .filter((rankedItem): rankedItem is Readonly<{
      item: PublicCatalogBrowsePackage;
      score: number;
    }> => rankedItem.score !== null);
  const sort = resolvePublicCatalogSort(state);
  const sortedPackages = [...rankedPackages].sort((firstItem, secondItem) => {
    if (sort === "relevance") {
      return secondItem.score - firstItem.score
        || compareByTitle(firstItem.item, secondItem.item);
    }

    if (sort === "title") {
      return compareByTitle(firstItem.item, secondItem.item);
    }

    return compareByNewest(firstItem.item, secondItem.item);
  });
  const totalCount = sortedPackages.length;
  const totalPages = Math.ceil(totalCount / PUBLIC_CATALOG_PAGE_SIZE);
  const page = Math.min(state.page, Math.max(totalPages, 1));
  const pageStart = (page - 1) * PUBLIC_CATALOG_PAGE_SIZE;

  return {
    packages: sortedPackages
      .slice(pageStart, pageStart + PUBLIC_CATALOG_PAGE_SIZE)
      .map((rankedItem) => rankedItem.item),
    totalCount,
    totalPages,
    page,
    sort,
  };
}
