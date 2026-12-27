import { getPricingCards } from "@/lib/pricingCards";
import { getPricingExperienceCopy } from "@/lib/pricingExperienceCopy";
import { formatHeadingText } from "@/lib/headingText";
import { getAppUrl } from "@/lib/auth";
import { getHumanPlatforms } from "@/lib/humanPlatforms";
import type { AppLocale } from "@/lib/i18n";
import { localizeInternalLinks } from "@/lib/localizeInternalLinks";
import {
  globalActivityPlatforms,
  globalActivitySnapshotUrl,
  serializeGlobalActivitySnapshot,
  type GlobalActivitySnapshot,
  type GlobalActivitySnapshotDay,
} from "@/lib/globalActivitySnapshot";
import {
  formatActivityDateRange,
  formatActivityNumber as formatNumber,
  formatActivityTimestamp,
} from "@/lib/activityFormatting";
import { getUiCopy } from "@/lib/uiCopy";
import { getHomeExperienceCopy } from "@/lib/homeExperienceCopy";
import { getAvailableLocalizedPathname } from "@/lib/routeTranslations";
import { CONNECTOR_DIRECTORIES, getConnectorDirectoryLabel } from "@/lib/connectorDirectories";
import type {
  AppWalkthroughSection,
  FeatureListSection,
  HeroSection,
  LegalPageSection,
  MarketingPageSlug,
  PageContent,
  PricingTiersSection,
  ReviewCtaSection,
} from "./types";
import { getMarketingPagePath } from "./readPageContent";

export interface MarkdownSiteContext {
  readonly siteUrl: string;
  readonly appUrl: string;
  readonly githubUrl: string;
}

export interface MarketingPageMarkdownContext {
  readonly globalActivitySnapshot: GlobalActivitySnapshot;
}

function getPageUrl(
  siteContext: MarkdownSiteContext,
  slug: MarketingPageSlug,
  locale: AppLocale
): string {
  const pagePath = getMarketingPagePath(slug, locale);

  if (pagePath === "") {
    return `${siteContext.siteUrl}/`;
  }

  return `${siteContext.siteUrl}/${pagePath}/`;
}

function getMaxDailyValue(
  days: ReadonlyArray<GlobalActivitySnapshotDay>,
  getValue: (day: GlobalActivitySnapshotDay) => number,
  label: string
): number {
  const [firstDay] = days;

  if (firstDay === undefined) {
    throw new Error(`Global activity snapshot days must not be empty when rendering Markdown ${label}.`);
  }

  return days.reduce<number>(
    (maxValue, day) => Math.max(maxValue, getValue(day)),
    getValue(firstDay)
  );
}

function renderHeroSection(
  section: HeroSection,
  locale: AppLocale,
  lines: string[]
): void {
  lines.push(`**${section.eyebrow}**`);
  lines.push("");
  lines.push(section.titleLines.join(" "));
  lines.push("");
  lines.push(section.subtitle);
  lines.push("");
  getHumanPlatforms(getAppUrl("/", locale), locale).forEach((platform) => {
    if (platform.kind !== "active") {
      return;
    }

    lines.push(`[${platform.label}](${platform.href})`);
  });
  lines.push("");
  const copy = getHomeExperienceCopy(locale);
  lines.push(`**${copy.controls[0]}:** ${copy.heroCard[1].replace(/\n/g," ")}`, "");
  lines.push(`**${copy.controls[1]}:** ${copy.heroCard[2]}`, "");
  lines.push(`## ${copy.agents[0]}`, "", copy.agents[1], "");
  CONNECTOR_DIRECTORIES.forEach((directory) => {
    lines.push(`[${getConnectorDirectoryLabel(locale, directory.name)}](${directory.href})`);
  });
  lines.push("");
  lines.push("```text");
  section.agentConnectors.forEach((connector, index) => {
    if (index > 0) {
      lines.push("");
    }
    lines.push(connector.caption);
    lines.push(connector.link.href);
  });
  lines.push("```");
  lines.push("");
  lines.push(`[${getUiCopy(locale).footer.documentationLabel}](${getAvailableLocalizedPathname(locale, "/docs/mcp-connector/")})`);
  lines.push("");
}

function renderAppWalkthroughSection(
  section: AppWalkthroughSection,
  lines: string[]
): void {
  lines.push(`## ${section.title}`, "");
  section.items.forEach((item) => {
    lines.push(`### ${item.titleLines.join(" ")}`, "");
    lines.push(item.description, "");
    lines.push(`![${item.imageAlt}](${item.imagePath})`, "");
  });
}

function renderReviewCtaSection(
  section: ReviewCtaSection,
  locale: AppLocale,
  lines: string[]
): void {
  lines.push(`## ${section.titleLines.join(" ")}`, "");
  lines.push(section.description, "");
  lines.push(`[${getUiCopy(locale).auth.tryNow}](${getAppUrl("/", locale)})`, "");
}

function renderPublicActivitySection(
  pageContent: PageContent,
  locale: AppLocale,
  context: MarketingPageMarkdownContext,
  lines: string[]
): void {
  const uiCopy = getUiCopy(locale);
  const snapshot = context.globalActivitySnapshot;
  const peakDailyReviewEvents = getMaxDailyValue(
    snapshot.days,
    (day) => day.reviewEvents.total,
    "peak daily review events"
  );
  const peakDailyUniqueUsers = getMaxDailyValue(
    snapshot.days,
    (day) => day.uniqueReviewingUsers,
    "peak daily unique users"
  );

  if (pageContent.slug !== "home") {
    throw new Error(`public_activity section is only supported on the home page. page=${pageContent.slug}`);
  }

  lines.push(`## ${uiCopy.home.activity.title}`);
  lines.push("");
  lines.push(uiCopy.home.activity.description);
  lines.push("");
  lines.push(`- [${uiCopy.home.activity.sourceLabel}](${globalActivitySnapshotUrl})`);
  lines.push(`- ${uiCopy.home.activity.totalReviewEventsLabel}: ${formatNumber(locale, snapshot.totals.reviewEvents.total)}`);
  lines.push(`- ${uiCopy.home.activity.usersWithReviewEventsLabel}: ${formatNumber(locale, snapshot.totals.uniqueReviewingUsers)}`);
  lines.push(`- ${uiCopy.home.activity.daysInRangeLabel}: ${formatNumber(locale, snapshot.days.length)}`);
  lines.push(`- ${uiCopy.home.activity.peakDailyVolumeLabel}: ${formatNumber(locale, peakDailyReviewEvents)}`);
  lines.push(`- ${uiCopy.home.activity.peakDailyUniqueUsersLabel}: ${formatNumber(locale, peakDailyUniqueUsers)}`);
  lines.push(`- ${uiCopy.home.activity.dateRangeLabel}: ${formatActivityDateRange(locale, snapshot.from, snapshot.to)}`);
  lines.push(`- ${uiCopy.home.activity.lastUpdatedLabel}: ${formatActivityTimestamp(locale, snapshot.generatedAtUtc)}`);
  lines.push("");
  lines.push(`### ${uiCopy.home.activity.dailyUniqueUsersChartTitle}`);
  lines.push("");
  lines.push(uiCopy.home.activity.dailyUniqueUsersChartDescription);
  lines.push("");
  lines.push(`### ${uiCopy.home.activity.platformActivityChartTitle}`);
  lines.push("");
  lines.push(uiCopy.home.activity.platformActivityChartDescription);
  lines.push("");
  for (const platform of globalActivityPlatforms) {
    lines.push(`- ${uiCopy.home.activity.platformLabels[platform]}: ${formatNumber(locale, snapshot.totals.reviewEvents.byPlatform[platform])}`);
  }
  lines.push("");
  lines.push(`${uiCopy.home.activity.rawSnapshotLabel}:`);
  lines.push("");
  lines.push("```json");
  lines.push(serializeGlobalActivitySnapshot(snapshot).trim());
  lines.push("```");
  lines.push("");
}

function renderFeatureListSection(
  section: FeatureListSection,
  pageContent: PageContent,
  lines: string[]
): void {
  if (section.title !== pageContent.title) {
    lines.push(`## ${section.title}`);
    lines.push("");
  }

  lines.push(section.intro);
  lines.push("");

  section.items.forEach((item) => {
    lines.push(`- **${item.title}** - ${item.description}`);
    if (item.link !== undefined) {
      lines.push(`  [${item.link.label}](${item.link.href})`);
    }
  });

  lines.push("");
}

function renderPricingTiersSection(
  section: PricingTiersSection,
  locale: AppLocale,
  lines: string[]
): void {
  const copy = getPricingExperienceCopy(locale);
  lines.push(`## ${copy.heading.map(formatHeadingText).join(" ")}`, "");
  const { free, premium, styles, selfHosted, terms } = getPricingCards(section, locale);
  for (const plan of [free, premium, styles, selfHosted]) {
    const price = "amount" in plan ? ` — ${plan.amount}` : "period" in plan ? ` ${plan.period}` : "";
    lines.push(`### ${formatHeadingText(plan.title)}${price}`, "");
    if ("note" in plan) lines.push(plan.note, "");
    plan.features.forEach(feature => lines.push(`- ${feature}`));
    if ("limitation" in plan) lines.push(`- ${plan.limitation}`);
    lines.push("");
    if ("href" in plan) lines.push(`[${plan.actionLabel}](${plan.href})`, "");
  }
  lines.push(`### ${formatHeadingText(copy.compact.termsLabel)}`, "");
  terms.forEach(term => lines.push(term, ""));
}

function renderLegalPageSection(
  section: LegalPageSection,
  pageContent: PageContent,
  locale: AppLocale,
  lines: string[]
): void {
  const uiCopy = getUiCopy(locale);

  lines.push(`**${uiCopy.legal.lastUpdatedLabel}:** ${section.lastUpdated}`);
  lines.push("");
  lines.push(pageContent.body);
  lines.push("");
}

function renderPageSections(
  pageContent: PageContent,
  locale: AppLocale,
  context: MarketingPageMarkdownContext,
  lines: string[]
): void {
  pageContent.sections.forEach((section) => {
    switch (section.type) {
      case "hero":
        renderHeroSection(section, locale, lines);
        return;
      case "feature_list":
        renderFeatureListSection(section, pageContent, lines);
        if (pageContent.slug === "home") {
          const copy = getHomeExperienceCopy(locale);
          lines.push(`**${copy.controls[0]}:** ${copy.reviewCard[1]}`, "");
          lines.push(`**${copy.controls[1]}:** ${copy.reviewCard[2]}`, "");
          lines.push(copy.recall[0], "");
          copy.ratings.forEach((rating,index)=>lines.push(`- **${rating}:** ${copy.outcomes[index]}`));
          lines.push("");
        }
        return;
      case "public_activity":
        renderPublicActivitySection(pageContent, locale, context, lines);
        return;
      case "app_walkthrough":
        renderAppWalkthroughSection(section, lines);
        return;
      case "review_cta":
        renderReviewCtaSection(section, locale, lines);
        return;
      case "pricing_tiers":
        renderPricingTiersSection(section, locale, lines);
        return;
      case "legal_page":
        renderLegalPageSection(section, pageContent, locale, lines);
        return;
      case "simple_markdown_page":
        lines.push(pageContent.body);
        lines.push("");
        return;
    }
  });
}

function renderMarkdownFooter(
  pageContent: PageContent,
  locale: AppLocale,
  siteContext: MarkdownSiteContext
): string {
  const originalUrl = getPageUrl(siteContext, pageContent.slug, locale);

  return `\n\n---\n*[View the styled HTML version of this page](${originalUrl})*\n\n*Tip: Append \`.md\` to any URL on ${siteContext.siteUrl} to get a clean Markdown version of that page.*`;
}

export function renderMarketingPageMarkdown(
  pageContent: PageContent,
  locale: AppLocale,
  context: MarketingPageMarkdownContext
): string {
  const lines: string[] = [`# ${pageContent.title}`, ""];

  renderPageSections(pageContent, locale, context, lines);

  return localizeInternalLinks(lines.join("\n").trim(), locale);
}

export function renderMarketingPageDocument(
  pageContent: PageContent,
  locale: AppLocale,
  siteContext: MarkdownSiteContext,
  context: MarketingPageMarkdownContext
): string {
  return `${renderMarketingPageMarkdown(pageContent, locale, context)}${renderMarkdownFooter(
    pageContent,
    locale,
    siteContext
  )}`;
}
