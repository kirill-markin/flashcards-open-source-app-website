"use client";

import { getAppUrl } from "@/lib/auth";
import { getSiteAppEntryImpressionAttributes } from "@/lib/appEntryImpressionAttributes";
import {
  trackAppEntryClick,
  type AppEntryPlacement,
} from "@/lib/appEntryTracking";
import type { AppLocale } from "@/lib/i18n";
import styles from "./AuthButton.module.css";

type AuthButtonProps = {
  readonly locale: AppLocale;
  readonly label: string;
  readonly describedBy?: string;
} & (
  | { readonly placement: "pricing_styles"; readonly offer: "styles"; readonly pricingCountry: string }
  | { readonly placement: Exclude<AppEntryPlacement, "pricing_styles">; readonly offer?: never; readonly pricingCountry?: string }
);

export const AuthButton: React.FC<AuthButtonProps> = ({
  locale,
  placement,
  label,
  describedBy,
  offer,
  pricingCountry,
}) => {
  const href = getAppUrl(offer === "styles" ? "/settings/subscription?offer=styles" : "/", locale, pricingCountry);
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
