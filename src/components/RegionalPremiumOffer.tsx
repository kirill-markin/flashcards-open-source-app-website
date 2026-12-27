"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { RegionalPricingCards, type RegionalPricingProps } from "./RegionalPricingCards";
import { PricingCountrySearch } from "./PricingCountrySearch";
import type { PricingExperienceCopy } from "@/lib/pricingExperienceCopy";
import { fetchRegionalOffer, readPricingCountry, rememberPricingCountry, type PublicRegionalOffer, type PremiumPeriod } from "@/lib/regionalPricing";
import styles from "./PricingCards.module.css";

export function RegionalPremiumOffer({
  countrySearch, closeLabel, ...plans
}: RegionalPricingProps & {
  readonly countrySearch: PricingExperienceCopy["countrySearch"];
  readonly closeLabel: string;
}): React.JSX.Element {
  const { locale, regional } = plans;
  const [pricesFor, changeCountry, chooseCountry] = regional;
  const storageUnavailable = regional[9];
  const [period, setPeriod] = useState<PremiumPeriod>("annual");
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
    setPeriod("annual");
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

  const countryControls = (
    <>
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
    </>
  );

  return (
    <RegionalPricingCards
      {...plans}
      result={result}
      status={status}
      period={period}
      onPeriodChange={setPeriod}
      onRetry={() => startLoad(country)}
      countryControls={countryControls}
    />
  );
}
