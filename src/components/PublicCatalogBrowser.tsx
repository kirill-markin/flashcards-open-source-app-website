"use client";

import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { PublicCatalogAiDeckCard } from "@/components/PublicCatalogAiDeckCard";
import { PublicCatalogPackageCard } from "@/components/PublicCatalogPackageCard";
import {
  PublicCatalogCompactSinglePicker,
  PublicCatalogSearchableMultiPicker,
  type PublicCatalogPickerOption,
} from "@/components/PublicCatalogPicker";
import { getIntlLocale, type AppLocale } from "@/lib/i18n";
import type { PublicCatalogUiCopy } from "@/lib/publicCatalogCopy";
import { formatPublicCatalogNumber } from "@/lib/publicCatalogFormatting";
import {
  getPublicCatalogCollectionChoices,
  getPublicCatalogLanguageChoices,
  getPublicCatalogUrl,
  parsePublicCatalogQuery,
  queryPublicCatalogPackages,
  type PublicCatalogBrowseData,
  type PublicCatalogQueryState,
  type PublicCatalogSort,
} from "@/lib/publicCatalogBrowse";
import {
  createPublicCatalogFilterAnalytics,
  createPublicCatalogPaginationAnalytics,
  createPublicCatalogSearchAnalytics,
  createPublicCatalogSearchAnalyticsScheduler,
  createPublicCatalogSortAnalytics,
  PUBLIC_CATALOG_SEARCH_SETTLE_DELAY_MS,
  subscribeToPublicCatalogUrlChanges,
  updatePendingPublicCatalogSearchAnalytics,
  type PublicCatalogFilterAction,
  type PublicCatalogFilterCategory,
  type PublicCatalogSearchAnalyticsScheduler,
} from "@/lib/publicCatalogAnalytics";
import {
  reportPublicCatalogFilter,
  reportPublicCatalogPagination,
  reportPublicCatalogSearch,
  reportPublicCatalogSort,
} from "@/lib/publicCatalogSiteEvents";
import { trackPublicCatalogEvent } from "@/lib/publicCatalogTracking";
import pageStyles from "@/app/catalog/page.module.css";
import styles from "./PublicCatalogBrowser.module.css";

const publicCatalogUrlChangeEvent = "public-catalog-url-change";
const publicCatalogFiltersPanelId = "catalog-filters";

interface PublicCatalogBrowserProps {
  readonly copy: PublicCatalogUiCopy;
  readonly data: PublicCatalogBrowseData;
  readonly heading: React.ReactNode;
  readonly locale: AppLocale;
}

function getBrowserSearch(): string {
  return window.location.search;
}

function getServerSearch(): string {
  return "";
}

function CatalogNavigationListener({ onChange }: { readonly onChange: () => void }): null {
  const searchParams = useSearchParams();

  useEffect(() => {
    onChange();
  }, [onChange, searchParams]);

  return null;
}

function notifyCatalogUrlChange(): void {
  window.dispatchEvent(new Event(publicCatalogUrlChangeEvent));
}

function pushCatalogState(state: PublicCatalogQueryState): void {
  window.history.pushState(null, "", getPublicCatalogUrl(window.location.pathname, state));
  notifyCatalogUrlChange();
}

function replaceCatalogState(state: PublicCatalogQueryState): void {
  window.history.replaceState(null, "", getPublicCatalogUrl(window.location.pathname, state));
  notifyCatalogUrlChange();
}

function updateRepeatedValue(
  values: ReadonlyArray<string>,
  value: string,
  isSelected: boolean,
): ReadonlyArray<string> {
  if (isSelected) {
    return values.includes(value) ? values : [...values, value];
  }

  return values.filter((currentValue) => currentValue !== value);
}

interface PublicCatalogSelectionChange {
  readonly isSelected: boolean;
  readonly value: string;
}

function getSelectionChange(
  currentValues: ReadonlyArray<string>,
  nextValues: ReadonlyArray<string>,
): PublicCatalogSelectionChange {
  const addedValues = nextValues.filter((value) => currentValues.includes(value) === false);
  const removedValues = currentValues.filter((value) => nextValues.includes(value) === false);

  if (addedValues.length === 1 && removedValues.length === 0) {
    return { isSelected: true, value: addedValues[0] };
  }

  if (addedValues.length === 0 && removedValues.length === 1) {
    return { isSelected: false, value: removedValues[0] };
  }

  throw new Error(
    "Public catalog picker must toggle exactly one value. "
      + `current=${JSON.stringify(currentValues)} next=${JSON.stringify(nextValues)}`,
  );
}

function formatPickerSelection(
  selectedOptions: ReadonlyArray<PublicCatalogPickerOption<string>>,
): string {
  return selectedOptions.map((option) => option.label).join(", ");
}

function formatResultCount(
  count: number,
  locale: AppLocale,
  copy: PublicCatalogUiCopy,
): string {
  const category = new Intl.PluralRules(getIntlLocale(locale)).select(count);

  return copy.browse.resultCountTemplates[category].replace(
    "{count}",
    formatPublicCatalogNumber(locale, count),
  );
}

function formatPageStatus(
  page: number,
  totalPages: number,
  locale: AppLocale,
  copy: PublicCatalogUiCopy,
): string {
  return copy.browse.pageStatusTemplate
    .replace("{page}", formatPublicCatalogNumber(locale, page))
    .replace("{total}", formatPublicCatalogNumber(locale, totalPages));
}

function FiltersIcon(): React.JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20">
      <path d="M3.5 6h13M6 10h8M8.5 14h3" />
    </svg>
  );
}

function SortIcon(): React.JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20">
      <path d="M6.5 15.5v-11M3.5 7.5l3-3 3 3M13.5 4.5v11M10.5 12.5l3 3 3-3" />
    </svg>
  );
}

export function PublicCatalogBrowser({
  copy,
  data,
  heading,
  locale,
}: PublicCatalogBrowserProps): React.JSX.Element {
  const searchAnalyticsSchedulerRef = useRef<PublicCatalogSearchAnalyticsScheduler | null>(null);
  // The text of the search the scheduler is holding. The vendor payload deliberately carries no
  // query text, and only the product collector may receive the normalized one, so it is kept beside
  // the scheduler rather than inside it. The two cannot drift: the reschedule path only ever gives
  // a pending search a new result count, or cancels it outright once the query is empty, so the
  // query stays the one `updateSearch` scheduled until that same function schedules the next.
  // A box cleared through the input itself is `updateSearch("")`, which schedules like any other
  // edit rather than cancelling, so it reports a search with `query_length: 0`, no text and the
  // count under whichever language, author and collection facets remain - the row the vendor event
  // carries as `has_query: false`. Clear filters is not that path: it empties the box through
  // `updateFilter`, whose empty query takes the cancel above, so it reports the filter alone.
  const settledSearchQueryRef = useRef<string | null>(null);

  if (searchAnalyticsSchedulerRef.current === null) {
    searchAnalyticsSchedulerRef.current = createPublicCatalogSearchAnalyticsScheduler(
      PUBLIC_CATALOG_SEARCH_SETTLE_DELAY_MS,
      (callback, delayMilliseconds) => window.setTimeout(callback, delayMilliseconds),
      (timeoutId) => window.clearTimeout(timeoutId),
      (analytics) => {
        trackPublicCatalogEvent("public_catalog_search", analytics);

        const settledSearchQuery = settledSearchQueryRef.current;

        if (settledSearchQuery === null) {
          throw new Error("Cannot report public catalog search: settled query is missing.");
        }

        reportPublicCatalogSearch(
          analytics.locale,
          settledSearchQuery,
          analytics.result_count,
        );
      },
    );
  }

  const subscribeToCatalogUrl = useCallback((onStoreChange: () => void): (() => void) =>
    subscribeToPublicCatalogUrlChanges(
      window,
      publicCatalogUrlChangeEvent,
      onStoreChange,
      () => {
        const searchAnalyticsScheduler = searchAnalyticsSchedulerRef.current;

        if (searchAnalyticsScheduler === null) {
          throw new Error(
            "Cannot cancel public catalog search analytics for external URL change: scheduler is missing.",
          );
        }

        searchAnalyticsScheduler.cancel();
      },
    ), []);
  const search = useSyncExternalStore(
    subscribeToCatalogUrl,
    getBrowserSearch,
    getServerSearch,
  );
  const handleRouterSearchChange = useCallback(() => {
    if (getBrowserSearch() !== search) {
      searchAnalyticsSchedulerRef.current?.cancel();
      notifyCatalogUrlChange();
    }
  }, [search]);
  const state = parsePublicCatalogQuery(search, data, locale);
  const languageOptions = getPublicCatalogLanguageChoices(data, state.languages, locale);
  const collectionOptions = getPublicCatalogCollectionChoices(data, state.languages);
  const result = queryPublicCatalogPackages(data, state);
  const hasNarrowingFacets = state.languages.length > 0
    || state.author !== null
    || state.collections.length > 0;
  const allDecksState: PublicCatalogQueryState = {
    ...state,
    languages: [],
    audienceQuery: undefined,
    author: null,
    collections: [],
    page: 1,
  };
  const allDecksCount = hasNarrowingFacets
    ? queryPublicCatalogPackages(data, allDecksState).totalCount
    : null;
  const sortOptions = useMemo<ReadonlyArray<PublicCatalogPickerOption<PublicCatalogSort>>>(
    () => [
      { label: copy.browse.sortRelevanceLabel, value: "relevance" },
      { label: copy.browse.sortTitleLabel, value: "title" },
      { label: copy.browse.sortNewestLabel, value: "newest" },
    ],
    [
      copy.browse.sortNewestLabel,
      copy.browse.sortRelevanceLabel,
      copy.browse.sortTitleLabel,
    ],
  );
  const resultsRef = useRef<HTMLElement>(null);
  const resultsFocusPageRef = useRef<number | null>(null);
  const [areFiltersOpen, setAreFiltersOpen] = useState<boolean>(false);

  useEffect(() => {
    const searchAnalyticsScheduler = searchAnalyticsSchedulerRef.current;

    if (searchAnalyticsScheduler === null) {
      throw new Error("Cannot clean up public catalog search analytics: scheduler is missing.");
    }

    return searchAnalyticsScheduler.cancel;
  }, []);

  useEffect(() => {
    if (search !== getBrowserSearch()) {
      return;
    }

    if (state.audienceQuery === undefined && !new URLSearchParams(search).has("language")) {
      replaceCatalogState(state);
    }
  }, [search, state]);

  useEffect(() => {
    if (resultsFocusPageRef.current !== result.page) {
      return;
    }

    resultsFocusPageRef.current = null;
    const results = resultsRef.current;

    if (results === null) {
      throw new Error("Cannot focus public catalog results: results section is missing.");
    }

    results.focus({ preventScroll: true });
    results.scrollIntoView({ block: "start" });
  }, [hasNarrowingFacets, result.page]);

  const updatePendingSearchAnalytics = (
    nextState: PublicCatalogQueryState,
    resultCount: number,
  ): void => {
    const searchAnalyticsScheduler = searchAnalyticsSchedulerRef.current;

    if (searchAnalyticsScheduler === null) {
      throw new Error("Cannot update public catalog search analytics: scheduler is missing.");
    }

    updatePendingPublicCatalogSearchAnalytics(
      searchAnalyticsScheduler,
      locale,
      nextState.q,
      resultCount,
    );
  };
  const updateSearch = (q: string): void => {
    const nextState = { ...state, q, page: 1 };
    const nextResult = queryPublicCatalogPackages(data, nextState);
    const searchAnalyticsScheduler = searchAnalyticsSchedulerRef.current;

    replaceCatalogState(nextState);

    if (searchAnalyticsScheduler === null) {
      throw new Error("Cannot track public catalog search: scheduler is missing.");
    }

    settledSearchQueryRef.current = q;
    searchAnalyticsScheduler.schedule(
      createPublicCatalogSearchAnalytics(locale, q, nextResult.totalCount),
    );
  };
  const updateFilter = (
    nextState: PublicCatalogQueryState,
    category: PublicCatalogFilterCategory,
    action: PublicCatalogFilterAction,
    selectedCount: number,
  ): void => {
    const nextResult = queryPublicCatalogPackages(data, nextState);

    pushCatalogState(nextState);
    updatePendingSearchAnalytics(nextState, nextResult.totalCount);
    trackPublicCatalogEvent(
      "public_catalog_filter",
      createPublicCatalogFilterAnalytics(
        locale,
        category,
        action,
        nextResult.totalCount,
        selectedCount,
      ),
    );
    reportPublicCatalogFilter(
      locale,
      category,
      action,
      nextResult.totalCount,
      selectedCount,
    );
  };
  const updateCollections = (collections: ReadonlyArray<string>): void => {
    const { isSelected } = getSelectionChange(state.collections, collections);

    updateFilter({
      ...state,
      collections,
      page: 1,
    }, "collection", isSelected ? "add" : "remove", collections.length);
  };
  const updateLanguage = (language: string, isSelected: boolean): void => {
    const languages = updateRepeatedValue(state.languages, language, isSelected);
    const nextCollectionOptions = getPublicCatalogCollectionChoices(data, languages);
    const collections = state.collections.filter((collection) =>
      nextCollectionOptions.some((option) => option.value === collection),
    );

    updateFilter({
      ...state,
      languages,
      audienceQuery: undefined,
      collections,
      page: 1,
    }, "language", isSelected ? "add" : "remove", languages.length);
  };
  const clearFilters = (): void => {
    updateFilter({
      q: "",
      languages: [],
      author: null,
      collections: [],
      sort: null,
      page: 1,
    }, "all", "clear", 0);
  };
  const updatePage = (page: number): void => {
    const nextState = { ...state, page };

    resultsFocusPageRef.current = page;
    pushCatalogState(nextState);
    updatePendingSearchAnalytics(nextState, result.totalCount);
    trackPublicCatalogEvent(
      "public_catalog_pagination",
      createPublicCatalogPaginationAnalytics(
        locale,
        page,
        result.totalCount,
        result.totalPages,
      ),
    );
    reportPublicCatalogPagination(
      locale,
      page,
      result.totalCount,
      result.totalPages,
    );
  };
  const updateSort = (sort: PublicCatalogSort): void => {
    const nextState = { ...state, sort, page: 1 };
    const nextResult = queryPublicCatalogPackages(data, nextState);

    pushCatalogState(nextState);
    updatePendingSearchAnalytics(nextState, nextResult.totalCount);
    trackPublicCatalogEvent(
      "public_catalog_sort",
      createPublicCatalogSortAnalytics(locale, sort, nextResult.totalCount),
    );
    reportPublicCatalogSort(locale, sort, nextResult.totalCount);
  };
  const showAllDecks = (): void => {
    resultsFocusPageRef.current = allDecksState.page;
    updateFilter(allDecksState, "all", "clear", 0);
  };
  const topic = state.q.trim();
  const hasNoResults = result.totalCount === 0;
  const showAiDeckCard = topic !== "" && (hasNoResults || result.page === result.totalPages);
  const hasActiveControls = topic !== ""
    || hasNarrowingFacets
    || state.audienceQuery?.requestedLanguages.some((language) => language !== "") === true
    || state.sort !== null
    || state.page > 1;
  const activeFilterCount = state.languages.length
    + state.collections.length
    + (state.author !== null ? 1 : 0);
  const formattedActiveFilterCount = formatPublicCatalogNumber(locale, activeFilterCount);

  return (
    <>
      <Suspense fallback={null}>
        <CatalogNavigationListener onChange={handleRouterSearchChange} />
      </Suspense>
      <header className={styles.toolbar}>
        {heading}
      </header>
      <div className={styles.browser} data-testid="catalog-browser">
        <div className={styles.searchRow}>
          <input
            aria-label={copy.browse.searchLabel}
            className={styles.textInput}
            data-testid="catalog-search"
            id="catalog-search"
            onChange={(event) => updateSearch(event.currentTarget.value)}
            placeholder={copy.browse.searchPlaceholder}
            type="search"
            value={state.q}
          />
          <button
            aria-controls={publicCatalogFiltersPanelId}
            aria-expanded={areFiltersOpen}
            aria-label={`${copy.browse.filtersLabel}: ${formattedActiveFilterCount}`}
            className={styles.filtersToggle}
            data-active={activeFilterCount > 0 ? "true" : undefined}
            data-testid="catalog-filters-toggle"
            onClick={() => setAreFiltersOpen((isOpen) => !isOpen)}
            type="button"
          >
            <FiltersIcon />
            {activeFilterCount > 0 ? (
              <span aria-hidden="true">{formattedActiveFilterCount}</span>
            ) : null}
          </button>
          <div className={styles.sortPicker} data-testid="catalog-sort">
            <PublicCatalogCompactSinglePicker
              ariaLabel={copy.browse.sortLabel}
              closeLabel={copy.browse.pickerCloseLabel}
              onValueChange={(sort) => {
                if (sort !== result.sort) {
                  updateSort(sort);
                }
              }}
              options={sortOptions}
              triggerIcon={<SortIcon />}
              value={result.sort}
            />
          </div>
        </div>
        <aside
          aria-label={copy.browse.filtersLabel}
          className={styles.filtersPanel}
          data-open={areFiltersOpen ? "true" : undefined}
          id={publicCatalogFiltersPanelId}
        >
          <div className={styles.filtersHeading}>
            <h2>{copy.browse.filtersLabel}</h2>
            <button
              className={styles.clearButton}
              disabled={hasActiveControls === false}
              onClick={clearFilters}
              type="button"
            >
              {copy.browse.clearFiltersLabel}
            </button>
          </div>
          <div className={styles.filterControl}>
            <span className={styles.controlLabel}>{copy.browse.languageLabel}</span>
            <div className={styles.filterPicker}>
              <PublicCatalogSearchableMultiPicker
                ariaLabel={copy.browse.languageLabel}
                doneLabel={copy.browse.pickerDoneLabel}
                emptySearchResultsLabel={copy.browse.noLanguagesFoundLabel}
                emptySelectionLabel={copy.browse.allLanguagesLabel}
                formatSelection={formatPickerSelection}
                onValuesChange={(languages) => {
                  const change = getSelectionChange(state.languages, languages);

                  updateLanguage(change.value, change.isSelected);
                }}
                options={languageOptions}
                searchLabel={copy.browse.languageSearchLabel}
                searchPlaceholder={copy.browse.languageSearchPlaceholder}
                values={state.languages}
              />
            </div>
          </div>
          <div className={styles.filterControl}>
            <span className={styles.controlLabel}>{copy.browse.collectionLabel}</span>
            <div className={styles.filterPicker} data-testid="catalog-collection">
              <PublicCatalogSearchableMultiPicker
                ariaLabel={copy.browse.collectionLabel}
                doneLabel={copy.browse.pickerDoneLabel}
                emptySearchResultsLabel={copy.browse.noCollectionsFoundLabel}
                emptySelectionLabel={copy.browse.allCollectionsLabel}
                formatSelection={formatPickerSelection}
                onValuesChange={updateCollections}
                options={collectionOptions}
                searchLabel={copy.browse.collectionSearchLabel}
                searchPlaceholder={copy.browse.collectionSearchPlaceholder}
                values={state.collections}
              />
            </div>
          </div>
          <p
            aria-atomic="true"
            aria-live="polite"
            className={styles.resultsCount}
            data-testid="catalog-result-count"
          >
            {formatResultCount(result.totalCount, locale, copy)}
          </p>
        </aside>
        <section
          aria-label={copy.title}
          className={styles.results}
          ref={resultsRef}
          tabIndex={-1}
        >
          <p
            className={hasNoResults && !showAiDeckCard ? pageStyles.empty : "sr-only"}
            role="status"
          >
            {hasNoResults ? copy.browse.noResultsLabel : null}
          </p>
          {!hasNoResults || showAiDeckCard ? (
            <div className={pageStyles.grid} data-testid="catalog-results">
              {result.packages.map((item) => (
                <PublicCatalogPackageCard
                  copy={copy}
                  coverSizes="(max-width: 640px) calc(100vw - 56px), (max-width: 980px) calc(50vw - 38px), 390px"
                  key={item.packageView.packageMetadata.packageId}
                  languageNames={item.languageNames}
                  locale={locale}
                  packageView={item.packageView}
                />
              ))}
              {showAiDeckCard ? (
                <PublicCatalogAiDeckCard
                  copy={copy.browse}
                  locale={locale}
                  resultCount={result.totalCount}
                  topic={topic}
                />
              ) : null}
            </div>
          ) : null}
          {result.totalPages > 1 ? (
            <nav className={styles.pagination} aria-label={copy.browse.paginationLabel}>
              <button
                data-testid="catalog-previous-page"
                disabled={result.page === 1}
                onClick={() => updatePage(result.page - 1)}
                type="button"
              >
                {copy.browse.previousPageLabel}
              </button>
              <p aria-live="polite">
                {formatPageStatus(result.page, result.totalPages, locale, copy)}
              </p>
              <button
                data-testid="catalog-next-page"
                disabled={result.page === result.totalPages}
                onClick={() => updatePage(result.page + 1)}
                type="button"
              >
                {copy.browse.nextPageLabel}
              </button>
            </nav>
          ) : null}
          {allDecksCount !== null ? (
            <button
              className={styles.showAllDecksButton}
              data-testid="catalog-show-all-decks"
              onClick={showAllDecks}
              type="button"
            >
              {copy.browse.showAllDecksTemplate.replace(
                "{count}",
                formatPublicCatalogNumber(locale, allDecksCount),
              )}
            </button>
          ) : null}
        </section>
      </div>
    </>
  );
}
