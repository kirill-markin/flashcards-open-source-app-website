import { useId, type ReactNode } from "react";
import { AuthButton } from "./AuthButton";
import { getIntlLocale, type AppLocale } from "@/lib/localeConfig";
import { formatHeadingText } from "@/lib/headingText";
import type { PremiumPlan, StylesPlan } from "@/lib/pricingCards";
import type { PricingExperienceCopy } from "@/lib/pricingExperienceCopy";
import type { PremiumPeriod, PublicRegionalOffer, RegionalProduct } from "@/lib/regionalPricing";
import styles from "./PricingCards.module.css";

export interface RegionalPricingProps {
  readonly locale: AppLocale;
  readonly regional: PricingExperienceCopy["regional"];
  readonly premiumPlan: PremiumPlan;
  readonly stylesPlan: StylesPlan;
  readonly free: ReactNode;
  readonly selfHosted: ReactNode;
  readonly termsLabel: string;
  readonly children: ReactNode;
}

export function RegionalPricingCards({
  locale, regional, premiumPlan, stylesPlan, free, selfHosted, termsLabel, children,
  result, status, period, onPeriodChange, onRetry, countryControls,
}: RegionalPricingProps & {
  readonly result: PublicRegionalOffer | null;
  readonly status: "loading" | "ready" | "error";
  readonly period: PremiumPeriod;
  readonly onPeriodChange: (period: PremiumPeriod) => void;
  readonly onRetry: () => void;
  readonly countryControls: ReactNode;
}): React.JSX.Element {
  const premiumId = useId();
  const stylesId = useId();
  const [, , chooseCountry, loading, error, retry, , purchasesDisabled, countryUnavailable] = regional;
  const { copy, trial, monthlyPeriod, monthlyRenewal, features } = premiumPlan;
  const premium = result?.offer?.premium;
  const stylesOffer = result?.offer?.styles;
  const country = result?.selectedCountry;
  const intlLocale = getIntlLocale(locale);
  const currency = new Intl.NumberFormat(intlLocale, { style: "currency", currency: "usd" });
  const selected = premium?.kind === "choice" && premium.annual?.salesAvailable
    && (period === "annual" || !premium.monthly?.salesAvailable) ? "annual" : "monthly";
  const product = premium?.kind === "choice" ? premium[selected] : premium?.monthly;
  const offer = premium?.kind === "legacy" ? "legacy" : selected;
  const savings = premium?.kind === "choice" && premium.annual?.salesAvailable && premium.monthly?.salesAvailable
    ? 12 * premium.monthly.price.unitAmount - premium.annual.price.unitAmount : 0;
  const messages = premium?.kind === "choice"
    ? copy.messages.replace("{count}", new Intl.NumberFormat(intlLocale).format(premium.premiumAiMonthlyMessages))
    : premium?.kind === "legacy" ? `${premiumPlan.legacyMessages} (UTC)` : features[0];

  const renderPriceStatus = (item: RegionalProduct | null | undefined, retryId: string, describedBy: string): ReactNode => {
    if (!item || item.salesUnavailableReason === "price_unavailable") {
      if (status === "loading") return <p role="status">{loading}</p>;
      if (result?.state === "needs_country") return <p>{chooseCountry}</p>;
      return (
        <p role="alert">
          {error}{" "}
          <button type="button" className={styles.retry} onClick={onRetry} aria-describedby={describedBy} data-testid={retryId}>
            {retry}
          </button>
        </p>
      );
    }
    if (item.salesAvailable) return null;
    return <p>{item.salesUnavailableReason === "country_unavailable" ? countryUnavailable : purchasesDisabled}</p>;
  };

  const renderPrice = (item: RegionalProduct | null | undefined, label: string): ReactNode => (
    <span className={styles.price}>
      {item?.price && <strong><bdi>{currency.format(item.price.unitAmount / 100)}</bdi></strong>}
      <span>{label}</span>
    </span>
  );

  return <>
    <section className={styles.threeCards} aria-labelledby="pricing-heading">
      {free}
      <article className={styles.premiumCard} data-pricing-plan="premium" data-regional-pricing-state={status}>
        <h2 id={premiumId}>{formatHeadingText(premiumPlan.title)}</h2>
        <div className={styles.regionalPrice} aria-live="polite">
          {premium?.kind === "choice" ? (
            <fieldset className={styles.periods} aria-labelledby={premiumId}>
              {(["annual", "monthly"] as const).map(option => {
                const item = premium[option];
                const id = `${premiumId}-${option}`;
                return (
                  <div key={option} className={styles.period}>
                    <label>
                      <input
                        type="radio"
                        name={premiumId}
                        value={option}
                        checked={selected === option && item?.salesAvailable === true}
                        disabled={!item?.salesAvailable}
                        onChange={() => onPeriodChange(option)}
                      />
                      <span id={id} className={styles.periodDetails}>
                        {renderPrice(item, option === "annual" ? copy.annualPeriod : monthlyPeriod)}
                        {option === "annual" && savings > 0 && (
                          <span className={styles.savings}>{copy.savings.replace("{amount}", currency.format(savings / 100))}</span>
                        )}
                        {item?.salesAvailable && <span>{option === "annual" ? trial : copy.monthlyPayment}</span>}
                      </span>
                    </label>
                    {renderPriceStatus(item, `regional-${option}-retry`, id)}
                  </div>
                );
              })}
            </fieldset>
          ) : (
            <div id={`${premiumId}-monthly`}>
              {product?.price && renderPrice(product, monthlyPeriod)}
              {renderPriceStatus(product, "regional-price-retry", premiumId)}
              {product?.salesAvailable && <p className={styles.trial}>{trial}</p>}
            </div>
          )}
        </div>
        <ul className={styles.features} id={`${premiumId}-features`}>
          <li>{messages}</li>
          <li>{features[1]}</li>
        </ul>
        <div className={styles.action}>
          {product?.salesAvailable && country
            ? <AuthButton
                key={offer}
                locale={locale}
                placement="pricing_premium"
                offer={offer}
                label={premiumPlan.actionLabel}
                pricingCountry={country}
                describedBy={`${premiumId}-${selected} ${premiumId}-features`}
              />
            : <button type="button" disabled>{premiumPlan.actionLabel}</button>}
        </div>
        {(stylesOffer !== undefined || (result === null && status === "loading")) && (
          <section className={styles.stylesOffer} data-testid="regional-styles-offer">
            <div id={stylesId}>
              <h2 id={`${stylesId}-title`}>{formatHeadingText(stylesPlan.title)}</h2>
              <div className={styles.regionalPrice} aria-live="polite" aria-atomic="true">
                {stylesOffer?.price && renderPrice(stylesOffer, stylesPlan.period)}
                {renderPriceStatus(stylesOffer, "regional-styles-retry", `${stylesId}-title`)}
              </div>
              <ul className={styles.features}>
                {stylesPlan.features.map(feature => <li key={feature}>{feature}</li>)}
                <li className={styles.limitation}>{stylesPlan.limitation}</li>
              </ul>
            </div>
            <div className={styles.action}>
              {stylesOffer?.salesAvailable && country
                ? <AuthButton locale={locale} placement="pricing_styles" offer="styles" pricingCountry={country} label={stylesPlan.actionLabel} describedBy={stylesId} />
                : <button type="button" disabled aria-describedby={stylesId}>{stylesPlan.actionLabel}</button>}
            </div>
          </section>
        )}
      </article>
      {selfHosted}
    </section>
    <div className={styles.footer}>
      <details className={styles.terms}>
        <summary>{termsLabel}</summary>
        {product?.salesAvailable && <p>{selected === "annual" ? copy.annualRenewal : monthlyRenewal}</p>}
        {premium && <p>{copy.existing}</p>}
        {children}
      </details>
      {countryControls}
    </div>
  </>;
}
