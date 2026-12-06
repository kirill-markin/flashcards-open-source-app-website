import { formatActivityDateRange, formatActivityNumber, formatActivityTimestamp } from "./activityFormatting";
import { getDashboardsPageCopy } from "./dashboardsPageCopy";
import {
  weeklyDashboardSeries,
  type DashboardSeriesId,
  type LevelOneDashboardSnapshot,
  type PublishedDashboardCount,
  type WeeklyDashboardChartId,
} from "./levelOneDashboardSnapshot";
import { getIntlLocale, type AppLocale } from "./localeConfig";
import { getUiCopy } from "./uiCopy";

export const DASHBOARDS_ROUTE_PATHNAME = "/dashboards/";

export function getDashboardsPageTitle(locale: AppLocale): string {
  return getDashboardsPageCopy(locale).title;
}

export function getDashboardsPageDescription(locale: AppLocale): string {
  return getDashboardsPageCopy(locale).description;
}

interface DashboardDisplayCount {
  readonly label: string;
  readonly text: string;
  readonly plotValue: number | null;
  readonly color: string;
}

interface DashboardChartColumn {
  readonly key: string;
  readonly label: string;
  readonly tick: string;
  readonly counts: ReadonlyArray<DashboardDisplayCount>;
  readonly shares: ReadonlyArray<string>;
}

interface DashboardDisplay {
  readonly dateRange: string;
  readonly generatedAt: string;
  readonly charts: ReadonlyArray<DashboardChart>;
}

export interface DashboardChart {
  readonly id: "firstLaunch" | WeeklyDashboardChartId;
  readonly title: string;
  readonly note: string;
  readonly range: string;
  readonly detailsLabel: string;
  readonly details: ReadonlyArray<string>;
  readonly legend: ReadonlyArray<Readonly<{ label: string; color: string }>>;
  readonly columns: ReadonlyArray<DashboardChartColumn>;
}

const weeklySeriesColors: Readonly<Record<DashboardSeriesId, string>> = {
  trial: "#6193c7",
  first: "#77b56e",
  recurring: "#f4a44b",
  cancellations: "#d56f79",
  new: "#6193c7",
  returning: "#77b56e",
  "web-engaged": "#6193c7",
  "app-store": "#f4a44b",
  "google-play": "#77b56e",
};

const webEngagementRuleChangeDay = "2026-10-19";

function formatFunnelShare(
  count: PublishedDashboardCount,
  base: PublishedDashboardCount,
  template: string,
  percent: Intl.NumberFormat,
): string | null {
  if (count === null || base === null || base === 0 || count > base) {
    return null;
  }
  return template.replace("{percent}", percent.format(count / base));
}

export function getDashboardDisplay(locale: AppLocale, snapshot: LevelOneDashboardSnapshot): DashboardDisplay {
  const copy = getDashboardsPageCopy(locale);
  const [funnelTitle, funnelNote, shareOfFirst, ...stepLabels] = copy.firstLaunch;
  const [paymentTitle, paymentNote, trial, first, recurring, cancellations] = copy.whoPaidUs;
  const [studyTitle, studyNote] = copy.whoStudied;
  const [openTitle, openNote] = copy.whoOpenedTheApp;
  const [visitTitle, visitNote, webEngaged] = copy.whoSawUs;
  const activityCopy = getUiCopy(locale).home.activity;
  const { new: newUser, returning } = activityCopy.reviewUserCohortLabels;
  const labels: Readonly<Record<DashboardSeriesId, string>> = {
    trial,
    first,
    recurring,
    cancellations,
    new: newUser,
    returning,
    "web-engaged": webEngaged,
    "app-store": "App Store",
    "google-play": "Google Play",
  };
  const dateRange = formatActivityDateRange(locale, snapshot.from, snapshot.to);
  const funnelRange = formatActivityDateRange(locale, snapshot.firstLaunch.from, snapshot.firstLaunch.to);
  const includesEngagementRuleChange = snapshot.from <= webEngagementRuleChangeDay && snapshot.to >= webEngagementRuleChangeDay;
  const visitDetails = [copy.details.whoSawUs];
  if (includesEngagementRuleChange) {
    visitDetails.push(copy.webEngagementChangeNote.replace(
      "{date}",
      formatActivityDateRange(locale, webEngagementRuleChangeDay, webEngagementRuleChangeDay),
    ));
  }
  const dateTick = new Intl.DateTimeFormat(getIntlLocale(locale), { timeZone: "UTC", month: "short", day: "numeric" });
  const percent = new Intl.NumberFormat(getIntlLocale(locale), { style: "percent", maximumFractionDigits: 0 });
  const firstLaunchCount = snapshot.firstLaunch.steps[0].count;

  function formatCount(count: PublishedDashboardCount): string {
    return count === null ? "" : formatActivityNumber(locale, count);
  }

  const funnel: DashboardChart = {
    id: "firstLaunch",
    title: funnelTitle,
    note: funnelNote,
    range: funnelRange,
    detailsLabel: copy.detailsLabel,
    details: [copy.details.firstLaunch],
    legend: [],
    columns: snapshot.firstLaunch.steps.map(({ id, count }, index) => {
      const label = stepLabels[index];
      const previousStep = snapshot.firstLaunch.steps[index - 1];
      const shares = [
        index > 0 ? formatFunnelShare(count, firstLaunchCount, shareOfFirst, percent) : null,
        index > 1 ? formatFunnelShare(count, previousStep.count, copy.firstLaunchPreviousShare, percent) : null,
      ].filter((share) => share !== null);
      return {
        key: id, label, tick: label, shares,
        counts: [{ label, text: formatCount(count), plotValue: count, color: "var(--accent)" }],
      };
    }),
  };

  function weekly(
    id: WeeklyDashboardChartId,
    title: string,
    note: string,
    details: ReadonlyArray<string>,
  ): DashboardChart {
    const series: ReadonlyArray<DashboardSeriesId> = weeklyDashboardSeries[id];
    const buckets: ReadonlyArray<Readonly<{
      from: string;
      to: string;
      counts: Readonly<Partial<Record<DashboardSeriesId, PublishedDashboardCount>>>;
    }>> = snapshot[id];
    const columns = buckets.map((bucket): DashboardChartColumn => ({
      key: bucket.from,
      label: formatActivityDateRange(locale, bucket.from, bucket.to),
      tick: dateTick.format(new Date(`${bucket.from}T00:00:00Z`)),
      shares: [],
      counts: series.map((key) => {
        const count = bucket.counts[key];
        if (count === undefined) {
          throw new Error(`Level 1 dashboard chart ${id} is missing series ${key} for ${bucket.from}.`);
        }
        return {
          label: labels[key],
          text: formatCount(count),
          plotValue: key === "cancellations" && count !== null ? -count : count,
          color: weeklySeriesColors[key],
        };
      }),
    }));
    return {
      id, title, note, range: dateRange,
      detailsLabel: copy.detailsLabel,
      details,
      legend: series.map((key) => ({ label: labels[key], color: weeklySeriesColors[key] })),
      columns,
    };
  }

  return {
    dateRange,
    generatedAt: formatActivityTimestamp(locale, snapshot.generatedAtUtc),
    charts: [
      funnel,
      weekly("whoPaidUs", paymentTitle, paymentNote, [copy.details.whoPaidUs]),
      weekly("whoStudied", studyTitle, studyNote, [copy.details.whoStudied]),
      weekly("whoOpenedTheApp", openTitle, openNote, [copy.details.whoOpenedTheApp]),
      weekly("whoSawUs", visitTitle, visitNote, visitDetails),
    ],
  };
}
