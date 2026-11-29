import assert from "node:assert/strict";
import test from "node:test";
import {
  getPublicCatalogLanguageChoices,
  getPublicCatalogUrl,
  parsePublicCatalogQuery,
  PUBLIC_CATALOG_PAGE_SIZE,
  queryPublicCatalogPackages,
  serializePublicCatalogQuery,
  type PublicCatalogBrowseData,
  type PublicCatalogBrowsePackage,
  type PublicCatalogQueryState,
} from "./publicCatalogBrowse";
import {
  formatPublicCatalogLanguageLabel,
  getPublicCatalogLanguageName,
  getPublicCatalogLanguageNameInLocale,
  getPublicCatalogLanguageNames,
} from "./publicCatalogLanguageNames";
import { SUPPORTED_LOCALES } from "./localeConfig";
import { PUBLIC_CATALOG_AUDIENCE_TAGS } from "./publicCatalogAudience";
import {
  createPublicCatalogFilterAnalytics,
  createPublicCatalogInstallAnalytics,
  createPublicCatalogNavigationAnalytics,
  createPublicCatalogPaginationAnalytics,
  createPublicCatalogSearchAnalytics,
  createPublicCatalogSearchAnalyticsScheduler,
  createPublicCatalogSortAnalytics,
  subscribeToPublicCatalogUrlChanges,
  updatePendingPublicCatalogSearchAnalytics,
} from "./publicCatalogAnalytics";

function createPackage(
  slug: string,
  title: string,
  summary: string,
  authorSlug: string,
  authorName: string,
  languages: ReadonlyArray<string>,
  license: string,
  publishedAt: string,
  collections: ReadonlyArray<Readonly<{ value: string; label: string }>>,
): PublicCatalogBrowsePackage {
  return {
    packageView: {
      packageMetadata: {
        packageId: `id-${slug}`,
        slug,
        publishedAt,
      },
      author: {
        slug: authorSlug,
        displayName: authorName,
      },
      latestVersion: {
        title,
        summary,
        languageTags: languages,
        license,
        cardCount: 10,
      },
      coverMediaAsset: null,
    },
    languageNames: getPublicCatalogLanguageNames(languages),
    collections,
  };
}

const starterCollection = [{ value: "starter", label: "Starter Collection" }];
const advancedCollection = [{ value: "advanced", label: "Advanced Grammar" }];

function createLanguageChoices(
  languages: ReadonlyArray<string>,
): PublicCatalogBrowseData["languages"] {
  return languages.map((language) => ({
    value: language,
    label: formatPublicCatalogLanguageLabel(getPublicCatalogLanguageName(language)),
  }));
}

function createBrowseData(
  packages: ReadonlyArray<PublicCatalogBrowsePackage>,
): PublicCatalogBrowseData {
  return {
    packages,
    languages: createLanguageChoices(["en", "es", "fr"]),
    authors: [
      { value: "author-one", label: "Author One" },
      { value: "author-two", label: "Author Two" },
    ],
    collections: [
      { value: "advanced", label: "Advanced Grammar" },
      { value: "starter", label: "Starter Collection" },
    ],
  };
}

const packages = [
  createPackage(
    "grammar",
    "Grammar",
    "An exact title match",
    "author-one",
    "Author One",
    ["en"],
    "CC0-1.0",
    "2026-08-01T10:00:00.000Z",
    starterCollection,
  ),
  createPackage(
    "grammar-basics",
    "Grammar Basics",
    "A prefix title match",
    "author-one",
    "Author One",
    ["es"],
    "MIT",
    "2026-08-03T10:00:00.000Z",
    starterCollection,
  ),
  createPackage(
    "advanced-grammar",
    "Advanced Grammar",
    "A title contains match",
    "author-two",
    "Author Two",
    ["fr"],
    "CC0-1.0",
    "2026-08-02T10:00:00.000Z",
    advancedCollection,
  ),
];
const data = createBrowseData(packages);

test("creates aggregate-only search analytics", () => {
  const analytics = createPublicCatalogSearchAnalytics(
    "en",
    "private search text",
    2,
  );

  assert.deepEqual(analytics, {
    has_query: true,
    locale: "en",
    query_length: 19,
    result_count: 2,
  });
  assert.equal("query" in analytics, false);
  assert.equal(JSON.stringify(analytics).includes("private search text"), false);
});

test("creates privacy-limited payloads for every catalog analytics event", () => {
  const payloads = {
    filter: createPublicCatalogFilterAnalytics("en", "language", "add", 4, 2),
    install: createPublicCatalogInstallAnalytics("opaque-package-id", "top"),
    navigation: createPublicCatalogNavigationAnalytics(
      "en",
      "opaque-package-id",
      "card_title",
    ),
    pagination: createPublicCatalogPaginationAnalytics("en", 2, 24, 3),
    search: createPublicCatalogSearchAnalytics("en", "private query", 4),
    sort: createPublicCatalogSortAnalytics("en", "newest", 4),
  };

  assert.deepEqual(payloads, {
    filter: {
      action: "add",
      category: "language",
      locale: "en",
      result_count: 4,
      selected_count: 2,
    },
    install: {
      package_id: "opaque-package-id",
      placement: "top",
    },
    navigation: {
      locale: "en",
      package_id: "opaque-package-id",
      placement: "card_title",
    },
    pagination: {
      locale: "en",
      page: 2,
      result_count: 24,
      total_pages: 3,
    },
    search: {
      has_query: true,
      locale: "en",
      query_length: 13,
      result_count: 4,
    },
    sort: {
      locale: "en",
      result_count: 4,
      sort: "newest",
    },
  });

  const serializedPayloads = JSON.stringify(payloads);

  assert.equal(serializedPayloads.includes("private query"), false);
  assert.equal(serializedPayloads.includes("package_slug"), false);
  assert.equal(serializedPayloads.includes("language-value"), false);
  assert.equal(serializedPayloads.includes("https://"), false);
});

test("debounces rapid searches and emits only the settled search", () => {
  const callbacks = new Map<number, () => void>();
  const clearedTimeoutIds: number[] = [];
  const emittedAnalytics: Array<ReturnType<typeof createPublicCatalogSearchAnalytics>> = [];
  let nextTimeoutId = 1;
  const scheduler = createPublicCatalogSearchAnalyticsScheduler(
    600,
    (callback, delayMilliseconds) => {
      assert.equal(delayMilliseconds, 600);
      const timeoutId = nextTimeoutId;

      nextTimeoutId += 1;
      callbacks.set(timeoutId, callback);
      return timeoutId;
    },
    (timeoutId) => {
      clearedTimeoutIds.push(timeoutId);
      callbacks.delete(timeoutId);
    },
    (analytics) => emittedAnalytics.push(analytics),
  );
  const firstAnalytics = createPublicCatalogSearchAnalytics("en", "a", 3);
  const secondAnalytics = createPublicCatalogSearchAnalytics("en", "ab", 1);

  scheduler.schedule(firstAnalytics);
  scheduler.schedule(secondAnalytics);
  assert.deepEqual(clearedTimeoutIds, [1]);
  assert.equal(callbacks.has(1), false);
  callbacks.get(2)?.();
  assert.deepEqual(emittedAnalytics, [secondAnalytics]);
});

test("emits a normally settled search after the debounce deadline", () => {
  const callbacks = new Map<number, () => void>();
  const emittedAnalytics: Array<ReturnType<typeof createPublicCatalogSearchAnalytics>> = [];
  const scheduler = createPublicCatalogSearchAnalyticsScheduler(
    600,
    (callback) => {
      callbacks.set(1, callback);
      return 1;
    },
    (timeoutId) => callbacks.delete(timeoutId),
    (analytics) => emittedAnalytics.push(analytics),
  );
  const analytics = createPublicCatalogSearchAnalytics("en", "settled", 2);

  scheduler.schedule(analytics);
  callbacks.get(1)?.();

  assert.deepEqual(emittedAnalytics, [analytics]);
});

test("reschedules pending search analytics through filter sort and pagination changes", () => {
  const callbacks = new Map<number, () => void>();
  const clearedTimeoutIds: number[] = [];
  const emittedAnalytics: Array<ReturnType<typeof createPublicCatalogSearchAnalytics>> = [];
  let nextTimeoutId = 1;
  const scheduler = createPublicCatalogSearchAnalyticsScheduler(
    600,
    (callback) => {
      const timeoutId = nextTimeoutId;

      nextTimeoutId += 1;
      callbacks.set(timeoutId, callback);
      return timeoutId;
    },
    (timeoutId) => {
      clearedTimeoutIds.push(timeoutId);
      callbacks.delete(timeoutId);
    },
    (analytics) => emittedAnalytics.push(analytics),
  );
  const afterPagination = createPublicCatalogSearchAnalytics("en", "active", 4);

  scheduler.schedule(createPublicCatalogSearchAnalytics("en", "active", 10));
  updatePendingPublicCatalogSearchAnalytics(scheduler, "en", "active", 8);
  updatePendingPublicCatalogSearchAnalytics(scheduler, "en", "active", 6);
  updatePendingPublicCatalogSearchAnalytics(scheduler, "en", "active", 4);

  assert.deepEqual(clearedTimeoutIds, [1, 2, 3]);
  assert.deepEqual([...callbacks.keys()], [4]);
  callbacks.get(4)?.();
  assert.deepEqual(emittedAnalytics, [afterPagination]);

  updatePendingPublicCatalogSearchAnalytics(scheduler, "en", "active", 7);
  assert.deepEqual([...callbacks.keys()], [4]);
  assert.deepEqual(emittedAnalytics, [afterPagination]);
});

test("cancels a pending search when its query is discarded", () => {
  const callbacks = new Map<number, () => void>();
  const clearedTimeoutIds: number[] = [];
  const emittedAnalytics: Array<ReturnType<typeof createPublicCatalogSearchAnalytics>> = [];
  const scheduler = createPublicCatalogSearchAnalyticsScheduler(
    600,
    (callback) => {
      callbacks.set(1, callback);
      return 1;
    },
    (timeoutId) => {
      clearedTimeoutIds.push(timeoutId);
      callbacks.delete(timeoutId);
    },
    (analytics) => emittedAnalytics.push(analytics),
  );

  scheduler.schedule(createPublicCatalogSearchAnalytics("en", "discarded", 2));
  updatePendingPublicCatalogSearchAnalytics(scheduler, "en", "", 3);

  assert.deepEqual(clearedTimeoutIds, [1]);
  assert.equal(callbacks.has(1), false);
  assert.deepEqual(emittedAnalytics, []);
});

test("cancels discarded search telemetry before applying a popstate snapshot", () => {
  const callbacks = new Map<number, () => void>();
  const clearedTimeoutIds: number[] = [];
  const emittedAnalytics: Array<ReturnType<typeof createPublicCatalogSearchAnalytics>> = [];
  const eventSource = new EventTarget();
  let nextTimeoutId = 1;
  let storeChangeCount = 0;
  const scheduler = createPublicCatalogSearchAnalyticsScheduler(
    600,
    (callback) => {
      const timeoutId = nextTimeoutId;

      nextTimeoutId += 1;
      callbacks.set(timeoutId, callback);
      return timeoutId;
    },
    (timeoutId) => {
      clearedTimeoutIds.push(timeoutId);
      callbacks.delete(timeoutId);
    },
    (analytics) => emittedAnalytics.push(analytics),
  );
  const unsubscribe = subscribeToPublicCatalogUrlChanges(
    eventSource,
    "public-catalog-url-change",
    () => {
      storeChangeCount += 1;
    },
    scheduler.cancel,
  );

  scheduler.schedule(createPublicCatalogSearchAnalytics("en", "discarded", 0));
  eventSource.dispatchEvent(new Event("popstate"));

  assert.deepEqual(clearedTimeoutIds, [1]);
  assert.equal(callbacks.has(1), false);
  assert.equal(storeChangeCount, 1);
  assert.deepEqual(emittedAnalytics, []);

  scheduler.schedule(createPublicCatalogSearchAnalytics("en", "kept", 1));
  eventSource.dispatchEvent(new Event("public-catalog-url-change"));
  callbacks.get(2)?.();

  assert.deepEqual(clearedTimeoutIds, [1]);
  assert.equal(storeChangeCount, 2);
  assert.equal(emittedAnalytics.length, 1);
  unsubscribe();
});

test("removes URL listeners and cancels pending telemetry during unmount cleanup", () => {
  const callbacks = new Map<number, () => void>();
  const clearedTimeoutIds: number[] = [];
  const eventSource = new EventTarget();
  let storeChangeCount = 0;
  const scheduler = createPublicCatalogSearchAnalyticsScheduler(
    600,
    (callback) => {
      callbacks.set(1, callback);
      return 1;
    },
    (timeoutId) => {
      clearedTimeoutIds.push(timeoutId);
      callbacks.delete(timeoutId);
    },
    () => {
      throw new Error("Unmounted search analytics must not emit.");
    },
  );
  const unsubscribe = subscribeToPublicCatalogUrlChanges(
    eventSource,
    "public-catalog-url-change",
    () => {
      storeChangeCount += 1;
    },
    scheduler.cancel,
  );

  scheduler.schedule(createPublicCatalogSearchAnalytics("en", "pending", 1));
  unsubscribe();
  scheduler.cancel();
  eventSource.dispatchEvent(new Event("popstate"));
  eventSource.dispatchEvent(new Event("public-catalog-url-change"));

  assert.deepEqual(clearedTimeoutIds, [1]);
  assert.equal(callbacks.has(1), false);
  assert.equal(storeChangeCount, 0);
});

function createEmptyState(): PublicCatalogQueryState {
  return {
    q: "",
    languages: [],
    author: null,
    collections: [],
    sort: null,
    page: 1,
  };
}

test("parses known query values and predictably ignores unknown values", () => {
  const state = parsePublicCatalogQuery(
    "?q=Alpha+Grammar&language=zz&language=es&language=en&language=es&language=fr"
      + "&author=missing&collection=starter&collection=missing&collection=advanced&collection=starter"
      + "&license=CC0-1.0&sort=unsupported&page=-2&unrelated=value",
    data,
    "en",
  );

  assert.deepEqual(state, {
    q: "Alpha Grammar",
    languages: ["en", "es", "fr"],
    audienceQuery: { locale: null, requestedLanguages: ["zz", "es", "en", "es", "fr"] },
    author: null,
    collections: ["advanced", "starter"],
    sort: null,
    page: 1,
  });
});

test("serializes query state deterministically with languages last", () => {
  assert.equal(serializePublicCatalogQuery(createEmptyState()), "?language=");
  assert.equal(
    serializePublicCatalogQuery({
      q: "Alpha Grammar",
      languages: ["es", "en"],
      author: "author-one",
      collections: ["starter", "advanced"],
      sort: "newest",
      page: 2,
    }),
    "?q=Alpha+Grammar&author=author-one&collection=advanced&collection=starter"
      + "&sort=newest&page=2&language=en&language=es",
  );
  assert.equal(
    serializePublicCatalogQuery({ ...createEmptyState(), q: "grammar", sort: "relevance" }),
    "?q=grammar&language=",
  );
});

test("applies OR within languages and collections and AND between different filters", () => {
  const state = {
    ...createEmptyState(),
    languages: ["en", "es", "fr"],
    collections: ["starter", "advanced"],
  };
  const result = queryPublicCatalogPackages(data, state);
  const narrowed = queryPublicCatalogPackages(data, {
    ...state,
    languages: ["en", "fr"],
    author: "author-one",
  });

  assert.deepEqual(
    result.packages.map((item) => item.packageView.packageMetadata.slug),
    ["grammar-basics", "advanced-grammar", "grammar"],
  );
  assert.deepEqual(
    narrowed.packages.map((item) => item.packageView.packageMetadata.slug),
    ["grammar"],
  );
});

test("ranks exact, prefix, and contains title matches deterministically", () => {
  const result = queryPublicCatalogPackages(data, {
    ...createEmptyState(),
    q: "Grämmar",
  });

  assert.equal(result.sort, "relevance");
  assert.deepEqual(
    result.packages.map((item) => item.packageView.packageMetadata.slug),
    ["grammar", "grammar-basics", "advanced-grammar"],
  );
});

test("searches author, language, license, and collection membership text", () => {
  assert.deepEqual(
    queryPublicCatalogPackages(data, { ...createEmptyState(), q: "author two" })
      .packages.map((item) => item.packageView.packageMetadata.slug),
    ["advanced-grammar"],
  );
  assert.deepEqual(
    queryPublicCatalogPackages(data, { ...createEmptyState(), q: "MIT es" })
      .packages.map((item) => item.packageView.packageMetadata.slug),
    ["grammar-basics"],
  );
  assert.deepEqual(
    queryPublicCatalogPackages(data, { ...createEmptyState(), q: "starter" })
      .packages.map((item) => item.packageView.packageMetadata.slug),
    ["grammar", "grammar-basics"],
  );
  assert.deepEqual(
    queryPublicCatalogPackages(data, { ...createEmptyState(), q: "Spanish" })
      .packages.map((item) => item.packageView.packageMetadata.slug),
    ["grammar-basics"],
  );
  assert.deepEqual(
    queryPublicCatalogPackages(data, { ...createEmptyState(), q: "francais" })
      .packages.map((item) => item.packageView.packageMetadata.slug),
    ["advanced-grammar"],
  );
});

test("names every supported language tag natively, in English, and in every page locale", () => {
  PUBLIC_CATALOG_AUDIENCE_TAGS.forEach((tag) => {
    assert.notEqual(formatPublicCatalogLanguageLabel(getPublicCatalogLanguageName(tag)), "");
    SUPPORTED_LOCALES.forEach((locale) => {
      assert.notEqual(getPublicCatalogLanguageNameInLocale(tag, locale), "");
    });
  });
});

test("supports explicit title and newest ordering with stable slug ties", () => {
  const sameDatePackages = packages.map((item) => ({
    ...item,
    packageView: {
      ...item.packageView,
      packageMetadata: {
        ...item.packageView.packageMetadata,
        publishedAt: "2026-08-02T10:00:00.000Z",
      },
    },
  }));

  assert.deepEqual(
    queryPublicCatalogPackages(data, { ...createEmptyState(), sort: "title" })
      .packages.map((item) => item.packageView.packageMetadata.slug),
    ["advanced-grammar", "grammar", "grammar-basics"],
  );
  assert.deepEqual(
    queryPublicCatalogPackages({ ...data, packages: sameDatePackages }, createEmptyState())
      .packages.map((item) => item.packageView.packageMetadata.slug),
    ["advanced-grammar", "grammar", "grammar-basics"],
  );
});

test("uses a fixed page size and clamps oversized pages to the final page", () => {
  const manyPackages = Array.from({ length: PUBLIC_CATALOG_PAGE_SIZE + 2 }, (_, index) =>
    createPackage(
      `package-${String(index).padStart(2, "0")}`,
      `Package ${index}`,
      "Summary",
      "author-one",
      "Author One",
      ["en"],
      "CC0-1.0",
      `2026-07-${String(index + 1).padStart(2, "0")}T10:00:00.000Z`,
      starterCollection,
    ),
  );
  const result = queryPublicCatalogPackages({ ...data, packages: manyPackages }, {
    ...createEmptyState(),
    page: 999,
  });

  assert.equal(result.totalCount, PUBLIC_CATALOG_PAGE_SIZE + 2);
  assert.equal(result.totalPages, 2);
  assert.equal(result.page, 2);
  assert.equal(result.packages.length, 2);
});

test("re-parses URL snapshots for back-forward state and preserves localized paths", () => {
  const arData = { ...data, languages: [...createLanguageChoices(["ar"]), ...data.languages] };
  const firstState = parsePublicCatalogQuery(
    "?collection=starter&collection=advanced&language=en&page=2",
    arData,
    "ar",
  );
  const secondState = parsePublicCatalogQuery("?q=grammar&sort=title", arData, "ar");

  assert.deepEqual(firstState.languages, ["en"]);
  assert.deepEqual(firstState.collections, ["starter"]);
  assert.equal(firstState.page, 2);
  assert.equal(secondState.q, "grammar");
  assert.equal(secondState.sort, "title");
  assert.equal(
    getPublicCatalogUrl("/ar/catalog/", secondState),
    "/ar/catalog/?q=grammar&sort=title&language=ar",
  );
});

test("round-trips locale defaults, explicit selections, and cleared languages", () => {
  const localizedData = {
    ...data,
    languages: [...createLanguageChoices(["de"]), ...data.languages],
  };
  const defaultState = parsePublicCatalogQuery("?collection=starter", localizedData, "de");
  const explicitState = parsePublicCatalogQuery(
    "?q=grammar&language=fr&language=en",
    localizedData,
    "de",
  );
  const clearedState = parsePublicCatalogQuery(
    "?collection=advanced&collection=starter&language=",
    localizedData,
    "de",
  );

  assert.deepEqual(defaultState.languages, ["de"]);
  assert.deepEqual(defaultState.collections, []);
  assert.equal(queryPublicCatalogPackages(data, defaultState).totalCount, 0);
  assert.equal(serializePublicCatalogQuery(defaultState), "?language=de");
  assert.deepEqual(explicitState.languages, ["en", "fr"]);
  assert.equal(
    serializePublicCatalogQuery(explicitState),
    "?q=grammar&language=en&language=fr",
  );
  assert.deepEqual(clearedState.languages, []);
  assert.deepEqual(clearedState.collections, ["advanced", "starter"]);
  assert.equal(
    serializePublicCatalogQuery(clearedState),
    "?collection=advanced&collection=starter&language=",
  );
  assert.equal(queryPublicCatalogPackages(data, clearedState).totalCount, 3);
});

test("resolves audience preferences after explicit filters and keeps empty exact selections removable", () => {
  const localizedData = {
    ...data,
    audienceByLocale: { es: "es-es", "zh-tw": "zh-hant", no: "nb" },
  } satisfies PublicCatalogBrowseData;
  const zeroResults = parsePublicCatalogQuery("?q=grammar&language=es-mx", localizedData, "es");
  const cleared = parsePublicCatalogQuery("?q=grammar&language=&audienceLocale=es-mx", localizedData, "es");

  assert.deepEqual(parsePublicCatalogQuery("?audienceLocale=ZH_TW", localizedData, "es").languages, ["zh-hant"]);
  assert.deepEqual(parsePublicCatalogQuery("?audienceLocale=NO", localizedData, "es").languages, ["nb"]);
  assert.deepEqual(parsePublicCatalogQuery("?audienceLocale=missing", localizedData, "es").languages, ["es-es"]);
  assert.deepEqual(parsePublicCatalogQuery("?language=bogus", localizedData, "es").languages, ["es-es"]);
  assert.deepEqual(
    parsePublicCatalogQuery("?language=bogus&audienceLocale=es-mx", localizedData, "es").languages,
    ["es-mx"],
  );
  assert.deepEqual(
    parsePublicCatalogQuery("?language=bogus&language=es&audienceLocale=es-mx", localizedData, "es").languages,
    ["es"],
  );
  assert.deepEqual(
    parsePublicCatalogQuery("?language=bogus&language=&audienceLocale=es-mx", localizedData, "es").languages,
    [],
  );
  assert.deepEqual(zeroResults.languages, ["es-mx"]);
  assert.equal(queryPublicCatalogPackages(localizedData, zeroResults).totalCount, 0);
  assert.ok(getPublicCatalogLanguageChoices(localizedData, zeroResults.languages, "es")
    .some((choice) => choice.value === "es-mx"));
  assert.equal(serializePublicCatalogQuery(zeroResults), "?q=grammar&language=es-mx");
  assert.deepEqual(cleared.languages, []);
  assert.equal(cleared.q, "grammar");
  assert.equal(queryPublicCatalogPackages(localizedData, cleared).totalCount, 3);
});

test("round-trips app preferences through legacy and additive snapshots", () => {
  const localizedData = {
    ...data,
    audienceByLocale: { es: "es-es", "es-mx": "es-mx" },
  } satisfies PublicCatalogBrowseData;
  const legacyState = parsePublicCatalogQuery("?audienceLocale=ES_MX", data, "es");

  assert.deepEqual(legacyState.languages, ["es"]);
  assert.equal(serializePublicCatalogQuery(legacyState), "?audienceLocale=ES_MX");
  assert.equal(
    serializePublicCatalogQuery(parsePublicCatalogQuery("", localizedData, "es")),
    "?language=es-es",
  );

  const search = serializePublicCatalogQuery({ ...legacyState, q: "grammar", sort: "title", page: 2 });
  const upgradedState = parsePublicCatalogQuery(search, localizedData, "es");

  assert.deepEqual(parsePublicCatalogQuery(search, data, "es").languages, ["es"]);
  assert.deepEqual(upgradedState.languages, ["es-mx"]);
  assert.equal(upgradedState.q, "grammar");
  assert.equal(upgradedState.sort, "title");
  assert.equal(upgradedState.page, 2);
  assert.equal(serializePublicCatalogQuery(upgradedState), search);

  const legacyInvalid = parsePublicCatalogQuery("?language=bogus&audienceLocale=es-mx", data, "es");
  const legacyRegional = parsePublicCatalogQuery("?language=es-es&audienceLocale=es-mx", data, "es");

  assert.deepEqual(legacyInvalid.languages, []);
  assert.deepEqual(
    parsePublicCatalogQuery(serializePublicCatalogQuery(legacyInvalid), localizedData, "es").languages,
    ["es-mx"],
  );
  assert.deepEqual(legacyRegional.languages, []);
  assert.deepEqual(
    parsePublicCatalogQuery(serializePublicCatalogQuery(legacyRegional), localizedData, "es").languages,
    ["es-es"],
  );
  assert.equal(
    serializePublicCatalogQuery({ ...upgradedState, languages: ["es-es"], audienceQuery: undefined }),
    "?q=grammar&sort=title&page=2&language=es-es",
  );
  assert.equal(
    serializePublicCatalogQuery({ ...upgradedState, languages: [], audienceQuery: undefined }),
    "?q=grammar&sort=title&page=2&language=",
  );
});

test("retains an explicit regional filter across search edits on a legacy snapshot", () => {
  const localizedData = {
    ...data,
    audienceByLocale: { es: "es-es", "es-mx": "es-mx", "zh-tw": "zh-hant" },
  } satisfies PublicCatalogBrowseData;

  for (const [requested, resolved] of [["es-mx", "es-mx"], ["ZH_TW", "zh-hant"]]) {
    const legacyState = parsePublicCatalogQuery(`?language=${requested}`, data, "es");
    const search = serializePublicCatalogQuery({ ...legacyState, q: "grammar" });
    const cleared = serializePublicCatalogQuery({ ...legacyState, q: "grammar", audienceQuery: undefined });

    assert.deepEqual(legacyState.languages, []);
    assert.equal(search, `?q=grammar&language=${requested}`);
    assert.deepEqual(parsePublicCatalogQuery(search, localizedData, "es").languages, [resolved]);
    assert.equal(cleared, "?q=grammar&language=");
    assert.deepEqual(parsePublicCatalogQuery(cleared, localizedData, "es").languages, []);
  }
});
