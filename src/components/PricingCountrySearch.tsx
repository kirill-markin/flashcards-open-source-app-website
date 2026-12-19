import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { AppLocale } from "@/lib/i18n";
import { filterPricingCountries, getPricingCountries } from "@/lib/pricingCountrySearch";
import type { PricingExperienceCopy } from "@/lib/pricingExperienceCopy";
import styles from "./PricingCards.module.css";

export function PricingCountrySearch({ locale, codes, country, copy, listLabel, onSelect }: {
  readonly locale: AppLocale;
  readonly codes: readonly string[];
  readonly country: string | null;
  readonly copy: PricingExperienceCopy["countrySearch"];
  readonly listLabel: string;
  readonly onSelect: (code: string) => void;
}): React.JSX.Element {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();
  const results = useRef<HTMLDivElement>(null);
  const countries = useMemo(() => getPricingCountries(codes, locale), [codes, locale]);
  const matches = filterPricingCountries(countries, query);
  const active = matches[activeIndex];
  const activeId = active === undefined ? undefined : `${listId}-${active.code}`;

  useLayoutEffect(() => {
    if (activeId !== undefined) {
      document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
    } else if (results.current !== null) {
      results.current.scrollTop = 0;
    }
  }, [activeId, query]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (event.key === "Enter" && active !== undefined) {
      event.preventDefault();
      onSelect(active.code);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (matches.length === 0) return;
      setActiveIndex(event.key === "ArrowDown"
        ? (activeIndex + 1) % matches.length
        : activeIndex <= 0 ? matches.length - 1 : activeIndex - 1);
    }
  };

  return <>
    <label className={styles.countrySelector}>
      {copy.label}
      <input
        autoFocus
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={matches.length > 0}
        aria-activedescendant={activeId}
        autoComplete="off"
        spellCheck={false}
        dir="auto"
        value={query}
        onChange={event => {
          const value = event.currentTarget.value;
          setQuery(value);
          setActiveIndex(value.trim() === "" ? -1 : 0);
        }}
        onKeyDown={handleKeyDown}
        data-testid="regional-price-country-search"
      />
    </label>
    <div className={styles.countryResults} ref={results} tabIndex={-1}>
      <div id={listId} role="listbox" aria-label={listLabel} hidden={matches.length === 0} data-testid="regional-price-country">
        {matches.map(({ code, name }) => (
          <div
            key={code}
            id={`${listId}-${code}`}
            role="option"
            aria-selected={code === country}
            data-active={code === active?.code}
            className={styles.countryOption}
            onClick={() => onSelect(code)}
            data-testid={`regional-price-country-option-${code}`}
          >
            <bdi>{name}</bdi>
            {code === country && <span aria-hidden="true">✓</span>}
            <bdi>{code}</bdi>
          </div>
        ))}
      </div>
      <p role="status" data-testid="regional-price-country-empty">
        {matches.length === 0 ? copy.empty : ""}
      </p>
    </div>
  </>;
}
