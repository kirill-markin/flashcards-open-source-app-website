"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AuthButton } from "./AuthButton";
import { PricingCountrySearch } from "./PricingCountrySearch";
import type { AppLocale } from "@/lib/i18n";
import { getIntlLocale } from "@/lib/localeConfig";
import { formatHeadingText } from "@/lib/headingText";
import type { PaidPlan } from "@/lib/pricingCards";
import type { PricingExperienceCopy } from "@/lib/pricingExperienceCopy";
import { fetchRegionalOffer, readPricingCountry, rememberPricingCountry, type PublicRegionalOffer, type RegionalProduct } from "@/lib/regionalPricing";
import styles from "./PricingCards.module.css";

export function RegionalPremiumOffer({
  locale, regional, countrySearch, premiumPlan, stylesPlan, free, selfHosted, closeLabel, children,
}: {
  readonly locale: AppLocale;
  readonly regional: PricingExperienceCopy["regional"];
  readonly countrySearch: PricingExperienceCopy["countrySearch"];
  readonly premiumPlan: PaidPlan;
  readonly stylesPlan: PaidPlan;
  readonly free: ReactNode;
  readonly selfHosted: ReactNode;
  readonly closeLabel: string;
  readonly children: ReactNode;
}): React.JSX.Element {
  const [pricesFor, changeCountry, chooseCountry, loading, error, retry, , purchasesDisabled, countryUnavailable, storageUnavailable] = regional;
  const [result, setResult] = useState<PublicRegionalOffer | null>(null);
  const [codes, setCodes] = useState<readonly string[]>([]);
  const [country, setCountry] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [storageError, setStorageError] = useState(false);
  const [countrySearchKey, setCountrySearchKey] = useState<number | null>(null);
  const request = useRef<AbortController | null>(null);
  const countryDialog = useRef<HTMLDialogElement>(null);
  const countryTrigger = useRef<HTMLButtonElement>(null);
  const countryDialogId = useId();
  const premiumDetailsId = useId();
  const stylesDetailsId = useId();

  const load = useCallback((selected: string | null): void => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    void fetchRegionalOffer(selected, controller.signal).then(async initial => {
      let next = initial;
      if (controller.signal.aborted) return;
      setCodes(next.supportedCountryCodes);
      if (selected === null) {
        let preferred: string | null = null;
        try {
          preferred = readPricingCountry(next.supportedCountryCodes);
        } catch (cause) {
          console.error("Regional pricing preference read failed", { cause });
          setStorageError(true);
        }
        if (preferred !== null) {
          setCountry(preferred);
          next = await fetchRegionalOffer(preferred, controller.signal);
        }
      }
      if (controller.signal.aborted) return;
      setCountry(next.selectedCountry);
      setResult(next);
      setStatus("ready");
    }).catch((cause: unknown) => {
      if (controller.signal.aborted) return;
      console.error("Regional pricing request failed", { selectedCountry: selected, cause });
      setResult(null);
      setStatus("error");
    });
  }, []);

  useEffect(() => {
    void load(null);
    return () => request.current?.abort();
  }, [load]);

  const startLoad = (selected: string | null): void => {
    setStatus("loading");
    if (selected !== country) setResult(null);
    void load(selected);
  };
  const selectCountry = (selected: string): void => {
    if (!codes.includes(selected)) return;
    setCountry(selected);
    try {
      rememberPricingCountry(selected, codes);
      setStorageError(false);
    } catch (cause) {
      console.error("Regional pricing preference write failed", { selectedCountry: selected, cause });
      setStorageError(true);
    }
    startLoad(selected);
  };
  const countryLabel = country === null ? null
    : pricesFor.replace("{country}", new Intl.DisplayNames(locale, { type: "region" }).of(country) ?? country);
  const countryAction = country === null ? chooseCountry : changeCountry;
  const premium = result?.offer?.premium;
  const stylesOffer = result?.offer?.styles;
  const formatPrice = ({ price }: RegionalProduct): string =>
    new Intl.NumberFormat(getIntlLocale(locale), { style: "currency", currency: price.currency }).format(price.unitAmount / 100);
  const renderPriceStatus = (product: RegionalProduct | null | undefined, retryId: string): ReactNode => {
    if (product === null || product === undefined) {
      if (status === "loading") return <p role="status">{loading}</p>;
      if (result?.state === "needs_country") return <p>{chooseCountry}</p>;
      return <p role="alert">{error} <button type="button" className={styles.retry} onClick={() => startLoad(country)} data-testid={retryId}>{retry}</button></p>;
    }
    if (product.salesAvailable) return null;
    return <p>{product.salesUnavailableReason === "country_unavailable" ? countryUnavailable : purchasesDisabled}</p>;
  };

  const renderDetails = (plan: PaidPlan, product: RegionalProduct | null | undefined, id: string, retryId: string): ReactNode => (
    <div id={id}>
      <h2>{formatHeadingText(plan.title)}</h2>
      <div className={styles.regionalPrice} aria-live="polite" aria-atomic="true">
        {product && <p className={styles.price}><strong><bdi>{formatPrice(product)}</bdi></strong><span>{plan.period}</span></p>}
        {renderPriceStatus(product, retryId)}
      </div>
      <ul className={styles.features}>
        {plan.features.map(feature => <li key={feature}>{feature}</li>)}
        {plan.limitation && <li className={styles.limitation}>{plan.limitation}</li>}
      </ul>
    </div>
  );

  return <>
    <section className={styles.threeCards} aria-labelledby="pricing-heading">
      {free}
      <article className={styles.premiumCard} data-pricing-plan="premium" data-regional-pricing-state={status}>
        {renderDetails(premiumPlan, premium, premiumDetailsId, "regional-price-retry")}
        <div className={styles.action}>
          {premium?.salesAvailable && country !== null
            ? <AuthButton locale={locale} placement="pricing_premium" label={premiumPlan.actionLabel} pricingCountry={country} describedBy={premiumDetailsId} />
            : <button type="button" disabled aria-describedby={premiumDetailsId}>{premiumPlan.actionLabel}</button>}
        </div>
        {(stylesOffer !== undefined || (result === null && status === "loading")) && (
          <section className={styles.stylesOffer} data-testid="regional-styles-offer">
            {renderDetails(stylesPlan, stylesOffer, stylesDetailsId, "regional-styles-retry")}
            <div className={styles.action}>
              {stylesOffer?.salesAvailable && country !== null
                ? <AuthButton locale={locale} placement="pricing_styles" offer="styles" pricingCountry={country} label={stylesPlan.actionLabel} describedBy={stylesDetailsId} />
                : <button type="button" disabled aria-describedby={stylesDetailsId}>{stylesPlan.actionLabel}</button>}
            </div>
          </section>
        )}
      </article>
      {selfHosted}
    </section>
    <div className={styles.footer}>
      {children}
      <p className={styles.countryCorrection}>
        {countryLabel !== null && <><span>{countryLabel}</span><span aria-hidden="true"> · </span></>}
        <button
          ref={countryTrigger}
          className={styles.countryChange}
          type="button"
          aria-haspopup="dialog"
          aria-controls={countryDialogId}
          disabled={codes.length === 0}
          onClick={() => {
            countryDialog.current?.showModal();
            setCountrySearchKey(previous => (previous ?? 0) + 1);
          }}
          data-testid="regional-price-change-country"
        >
          {countryAction}
        </button>
      </p>
      {storageError && <p role="status">{storageUnavailable}</p>}
      <dialog
        ref={countryDialog}
        id={countryDialogId}
        className={styles.countryDialog}
        aria-labelledby={`${countryDialogId}-title`}
        aria-describedby={countryLabel === null ? undefined : `${countryDialogId}-current`}
        onCancel={event => event.stopPropagation()}
        onKeyDown={event => {
          if (event.key === "Escape" && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.close();
          }
        }}
        onClose={event => {
          // A queued close event can arrive after the next showModal().
          if (event.currentTarget.open) return;
          setCountrySearchKey(null);
          countryTrigger.current?.focus({ preventScroll: true });
        }}
        data-testid="regional-price-country-dialog"
      >
        <div className={styles.countryDialogHeader}>
          <h2 id={`${countryDialogId}-title`}>{countryAction}</h2>
          <form method="dialog"><button type="submit" data-testid="regional-price-country-close">{closeLabel}</button></form>
        </div>
        {countryLabel !== null && (
          <p id={`${countryDialogId}-current`} className={styles.countryCurrent} data-testid="regional-price-country-current">{countryLabel}</p>
        )}
        {countrySearchKey !== null && (
          <PricingCountrySearch
            key={countrySearchKey}
            locale={locale}
            codes={codes}
            country={country}
            copy={countrySearch}
            listLabel={chooseCountry}
            onSelect={code => {
              if (code !== country) selectCountry(code);
              countryDialog.current?.close();
            }}
          />
        )}
      </dialog>
    </div>
  </>;
}
