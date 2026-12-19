"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AuthButton } from "./AuthButton";
import { PricingCountrySearch } from "./PricingCountrySearch";
import type { AppLocale } from "@/lib/i18n";
import { getIntlLocale } from "@/lib/localeConfig";
import type { PricingExperienceCopy } from "@/lib/pricingExperienceCopy";
import { fetchRegionalOffer, readPricingCountry, rememberPricingCountry, type PublicRegionalOffer, type RegionalProduct } from "@/lib/regionalPricing";
import styles from "./PricingCards.module.css";

export function RegionalPremiumOffer({ locale, copy, actionLabel, closeLabel, children }: {
  readonly locale: AppLocale;
  readonly copy: PricingExperienceCopy;
  readonly actionLabel: string;
  readonly closeLabel: string;
  readonly children: ReactNode;
}): React.JSX.Element {
  const [pricesFor, changeCountry, chooseCountry, loading, error, retry, checkoutNote, purchasesDisabled, countryUnavailable, storageUnavailable] = copy.regional;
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
  const stylesCopy = copy.styles;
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

  return <>
    <div className={styles.regionalPrice} data-regional-pricing-state={status}>
      <div id={premiumDetailsId} aria-live="polite" aria-atomic="true">
        {premium && <p className={styles.price}><strong><bdi>{formatPrice(premium)}</bdi></strong><span>{copy.period}</span></p>}
        {renderPriceStatus(premium, "regional-price-retry")}
        {premium?.salesAvailable && <p>{checkoutNote}</p>}
      </div>
      {storageError && <p role="status">{storageUnavailable}</p>}
    </div>
    {children}
    <div className={styles.action}>
      {premium?.salesAvailable && country !== null
        ? <AuthButton locale={locale} placement="pricing_premium" label={actionLabel} pricingCountry={country} describedBy={premiumDetailsId} />
        : <button type="button" className={styles.disabledAction} disabled>{actionLabel}</button>}
      {stylesOffer !== undefined && stylesCopy?.actionLabel?.trim() && stylesCopy.description?.trim() && (
        <div className={styles.stylesOffer} aria-live="polite" aria-atomic="true" data-testid="regional-styles-offer">
          {stylesOffer?.salesAvailable && country !== null
            ? <AuthButton locale={locale} placement="pricing_styles" offer="styles" pricingCountry={country} label={stylesCopy.actionLabel} describedBy={stylesDetailsId} />
            : <strong>{stylesCopy.actionLabel}</strong>}
          <p id={stylesDetailsId}>
            {stylesOffer && <><bdi>{formatPrice(stylesOffer)}</bdi>{" · "}</>}
            {stylesCopy.description}
          </p>
          {renderPriceStatus(stylesOffer, "regional-styles-retry")}
        </div>
      )}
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
            copy={copy.countrySearch}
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
