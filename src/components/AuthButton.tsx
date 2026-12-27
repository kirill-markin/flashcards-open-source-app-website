"use client";

import { getAppUrl } from "@/lib/auth";
import { getSiteAppEntryImpressionAttributes } from "@/lib/appEntryImpressionAttributes";
import {
  trackAppEntryClick,
  type AppEntryPlacement,
} from "@/lib/appEntryTracking";
import type { AppLocale } from "@/lib/i18n";
import type { PremiumPeriod } from "@/lib/regionalPricing";
import styles from "./AuthButton.module.css";

type AuthButtonProps = {
  readonly locale: AppLocale;
  readonly label: string;
  readonly describedBy?: string;
} & (
  | { readonly placement: "pricing_styles"; readonly offer: "styles"; readonly pricingCountry: string }
  | { readonly placement: "pricing_premium"; readonly offer: PremiumPeriod | "legacy"; readonly pricingCountry: string }
  | { readonly placement: Exclude<AppEntryPlacement, "pricing_styles" | "pricing_premium">; readonly offer?: never; readonly pricingCountry?: never }
);

export const AuthButton: React.FC<AuthButtonProps> = ({
  locale,
  placement,
  label,
  describedBy,
  offer,
  pricingCountry,
}) => {
  const destination = offer === "styles" ? "/settings/subscription?offer=styles"
    : offer === "annual" || offer === "monthly" ? `/settings/subscription?premiumPeriod=${offer}` : "/";
  const href = getAppUrl(destination, locale, pricingCountry);
  const handleOpenAppClick = (): void => {
    trackAppEntryClick("open_app", locale, placement, href);
  };

  return (
    <a
      href={href}
      aria-describedby={describedBy}
      className={styles.appButton}
      {...getSiteAppEntryImpressionAttributes("web_app", placement)}
      onClick={handleOpenAppClick}
    >
      {label}
    </a>
  );
};
