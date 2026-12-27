import { getAppUrl } from "./auth";
import type { AppLocale } from "./localeConfig";
import type { PricingTier, PricingTiersSection } from "./content/types";
import { getPremiumOfferCopy, type PremiumOfferCopy } from "./premiumOfferCopy";
import { getPricingExperienceCopy } from "./pricingExperienceCopy";
import { getUiCopy } from "./uiCopy";

interface Plan {
  readonly title: string;
  readonly features: readonly string[];
  readonly actionLabel: string;
}

export interface SidePlan extends Plan {
  readonly kind: "free" | "selfHosted";
  readonly amount: string;
  readonly note: string;
  readonly href: string;
}

export interface PremiumPlan extends Plan {
  readonly features: readonly [messages: string, styles: string];
  readonly monthlyPeriod: string;
  readonly monthlyRenewal: string;
  readonly trial: string;
  readonly legacyMessages: string;
  readonly copy: PremiumOfferCopy;
}

export interface StylesPlan extends Plan {
  readonly period: string;
  readonly limitation: string;
}

interface PricingPlans {
  readonly free: SidePlan;
  readonly premium: PremiumPlan;
  readonly styles: StylesPlan;
  readonly selfHosted: SidePlan;
  readonly terms: readonly string[];
}

function requireBullet(tier: PricingTier, index: number, locale: AppLocale): string {
  const bullet = tier.bullets[index];
  if (bullet === undefined) {
    throw new Error(`Missing pricing bullet ${index} for ${tier.name}, locale ${locale}.`);
  }
  return bullet;
}

export function getPricingCards(section: PricingTiersSection, locale: AppLocale): PricingPlans {
  const [free, premium, selfHosted] = section.tiers;
  if (section.tiers.length !== 3 || free?.type !== "auth_tier" || premium?.type !== "auth_tier" || selfHosted?.type !== "link_tier") {
    throw new Error(`Pricing requires two hosted plans followed by a self-hosted plan for ${locale}.`);
  }
  const { compact, period, regional, stylesTerms } = getPricingExperienceCopy(locale);
  const [appearance, noExtraMessages] = compact.stylesFeatures;
  return {
    free: {
      kind: "free", title: compact.freeTitle, amount: "$0", note: compact.freeNote,
      features: compact.freeFeatures, actionLabel: getUiCopy(locale).auth.startStudyingFree, href: getAppUrl(free.cta.href, locale),
    },
    premium: {
      title: premium.name, actionLabel: compact.premiumAction,
      features: [requireBullet(premium, 1, locale), compact.premiumFeatures[1]],
      monthlyPeriod: period, monthlyRenewal: requireBullet(premium, 6, locale),
      trial: requireBullet(premium, 0, locale), legacyMessages: compact.premiumFeatures[0],
      copy: getPremiumOfferCopy(locale),
    },
    styles: {
      title: compact.stylesTitle, period: compact.lifetime, features: [appearance],
      limitation: noExtraMessages, actionLabel: compact.stylesAction,
    },
    selfHosted: {
      kind: "selfHosted", title: selfHosted.name, amount: selfHosted.price, note: compact.selfHostedNote,
      features: compact.selfHostedFeatures, actionLabel: compact.selfHostedAction, href: selfHosted.cta.href,
    },
    terms: [
      requireBullet(free, 0, locale),
      compact.ownKeyTerms,
      stylesTerms,
      [requireBullet(premium, 5, locale), regional[6]].join(" "),
    ],
  };
}
