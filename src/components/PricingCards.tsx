import { AuthButton } from "./AuthButton";
import { RegionalPremiumOffer } from "./RegionalPremiumOffer";
import { MarketingHeading, getMarketingHeadingBadge } from "./MarketingHeading";
import { TrackedSelfHostCtaLink } from "./TrackedSelfHostCtaLink";
import type { AppLocale } from "@/lib/i18n";
import type { PricingTiersSection } from "@/lib/content/types";
import { formatHeadingText } from "@/lib/headingText";
import { getPricingCards, type SidePlan } from "@/lib/pricingCards";
import { getPricingExperienceCopy } from "@/lib/pricingExperienceCopy";
import { getUiCopy } from "@/lib/uiCopy";
import styles from "./PricingCards.module.css";

function SideCard({ plan, locale }: { readonly plan: SidePlan; readonly locale: AppLocale }): React.JSX.Element {
  return (
    <article className={styles.planCard} data-pricing-plan={plan.kind}>
      <h2>{formatHeadingText(plan.title)}</h2>
      <p className={styles.price}><strong><bdi>{plan.amount}</bdi></strong></p>
      <p className={styles.note}>{plan.note}</p>
      <ul className={styles.features}>
        {plan.features.map(feature => <li key={feature}>{feature}</li>)}
      </ul>
      {plan.kind === "free" ? (
        <div className={styles.action}>
          <AuthButton locale={locale} placement="pricing_free" label={plan.actionLabel} />
        </div>
      ) : (
        <TrackedSelfHostCtaLink locale={locale} className={styles.repositoryButton} href={plan.href} label={plan.actionLabel} />
      )}
    </article>
  );
}

export function PricingCards({ section, locale, breadcrumbStructuredData }: {
  readonly section: PricingTiersSection;
  readonly locale: AppLocale;
  readonly breadcrumbStructuredData: React.ReactNode;
}): React.JSX.Element {
  const copy = getPricingExperienceCopy(locale);
  const plans = getPricingCards(section, locale);
  return (
    <div className={styles.page}>
      {breadcrumbStructuredData}
      <header className={styles.cardsIntro}>
        <MarketingHeading badge={getMarketingHeadingBadge(locale, "pricing")} id="pricing-heading" title={copy.heading} />
      </header>
      <RegionalPremiumOffer
        locale={locale}
        regional={copy.regional}
        countrySearch={copy.countrySearch}
        closeLabel={getUiCopy(locale).analyticsConsentWithdrawal.close}
        premiumPlan={plans.premium}
        stylesPlan={plans.styles}
        free={<SideCard plan={plans.free} locale={locale} />}
        selfHosted={<SideCard plan={plans.selfHosted} locale={locale} />}
      >
        <details className={styles.terms}>
          <summary>{copy.compact.termsLabel}</summary>
          {plans.terms.map(term => <p key={term}>{term}</p>)}
        </details>
      </RegionalPremiumOffer>
    </div>
  );
}
