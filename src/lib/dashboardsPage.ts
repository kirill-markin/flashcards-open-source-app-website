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

export const dashboardStatusMarks = {
  rounded: "≈",
  provisional: "◐",
  withheld: "×",
  unavailable: "–",
} as const;

export interface DashboardDisplayCount {
  readonly label: string;
  readonly text: string;
  readonly value: number | null;
  readonly status: PublishedDashboardCount["status"];
  readonly color: string;
}

interface DashboardChartColumn {
  readonly key: string;
  readonly label: string;
  readonly tick: string;
  readonly counts: ReadonlyArray<DashboardDisplayCount>;
  readonly estimate: string | null;
  readonly shares: ReadonlyArray<Readonly<{ label: string; text: string }>>;
}

interface DashboardDisplay {
  readonly dateRange: string;
  readonly generatedAt: string;
  readonly statusLegend: ReadonlyArray<Readonly<{ mark: string; label: string }>>;
  readonly charts: ReadonlyArray<DashboardChart>;
}

export interface DashboardChart {
  readonly id: "firstLaunch" | WeeklyDashboardChartId;
  readonly title: string;
  readonly note: string;
  readonly range: string;
  readonly emptyReasons: ReadonlyArray<string>;
  readonly legend: ReadonlyArray<Readonly<{ label: string; color: string }>>;
  readonly columns: ReadonlyArray<DashboardChartColumn>;
}

const weeklySeriesColors: Readonly<Record<DashboardSeriesId, string>> = {
  trial: "#6193c7",
  first: "#77b56e",
  recurring: "#f4a44b",
  cancellations: "#ee7778",
  new: "#6193c7",
  returning: "#77b56e",
  "web-engaged": "#6193c7",
  "app-store": "#f4a44b",
  "google-play": "#77b56e",
};

const webEngagementRuleChangeDay = "2026-10-19";

function formatDisplayCount(
  locale: AppLocale,
  count: PublishedDashboardCount,
): string {
  const [rounded, provisional, withheld, unavailable] = getDashboardsPageCopy(locale).status;
  if (count.value === null) {
    return count.status === "withheld" ? withheld : unavailable;
  }
  const estimate = `${dashboardStatusMarks.rounded}${formatActivityNumber(locale, count.value)} · ${rounded}`;
  return count.status === "provisional" ? `${estimate} · ${provisional}` : estimate;
}

function formatFunnelShare(
  count: PublishedDashboardCount,
  base: PublishedDashboardCount,
  label: string,
  percent: Intl.NumberFormat,
  provisional: string,
): Readonly<{ label: string; text: string }> | null {
  if (count.value === null || base.value === null || base.value === 0 || count.value > base.value) {
    return null;
  }
  const estimate = `${dashboardStatusMarks.rounded}${percent.format(count.value / base.value)}`;
  const maturity = count.status === "provisional" || base.status === "provisional" ? ` · ${provisional}` : "";
  return { label, text: `${label}: ${estimate}${maturity}` };
}

export function getDashboardDisplay(locale: AppLocale, snapshot: LevelOneDashboardSnapshot): DashboardDisplay {
  const copy = getDashboardsPageCopy(locale);
  const [roundedLabel, provisional, withheld, unavailable] = copy.status;
  const [funnelTitle, funnelNote, shareOfFirst, ...stepLabels] = copy.firstLaunch;
  const [paymentTitle, paymentNote, trial, first, recurring, cancellations] = copy.whoPaidUs;
  const [studyTitle, studyNote] = copy.whoStudied;
  const [openTitle, openNote] = copy.whoOpenedTheApp;
  const [visitTitle, visitNote, webEngaged] = copy.whoSawUs;
  const activityCopy = getUiCopy(locale).home.activity;
  const { new: newUser, returning } = activityCopy.reviewUserCohortLabels;
  const labels: Readonly<Record<DashboardSeriesId, string>> = {
    trial, first, recurring, cancellations,
    new: newUser,
    returning,
    "web-engaged": webEngaged,
    "app-store": "App Store",
    "google-play": "Google Play",
  };
  const dateRange = formatActivityDateRange(locale, snapshot.from, snapshot.to);
  const funnelRange = formatActivityDateRange(locale, snapshot.firstLaunch.from, snapshot.firstLaunch.to);
  const includesEngagementRuleChange = snapshot.from <= webEngagementRuleChangeDay && snapshot.to >= webEngagementRuleChangeDay;
  const webNote = includesEngagementRuleChange
    ? `${visitNote} ${copy.webEngagementChangeNote.replace(
      "{date}",
      formatActivityDateRange(locale, webEngagementRuleChangeDay, webEngagementRuleChangeDay),
    )}`
    : visitNote;
  const dateTick = new Intl.DateTimeFormat(getIntlLocale(locale), { timeZone: "UTC", month: "short", day: "numeric" });
  const percent = new Intl.NumberFormat(getIntlLocale(locale), { style: "percent", maximumFractionDigits: 0 });
  const firstLaunchCount = snapshot.firstLaunch.steps[0].count;

  const funnel: DashboardChart = {
    id: "firstLaunch",
    title: funnelTitle,
    note: snapshot.firstLaunch.isProvisional ? `${funnelNote} ${copy.firstLaunchMaturityNote}` : funnelNote,
    range: snapshot.firstLaunch.isProvisional ? `${funnelRange} · ${provisional}` : funnelRange,
    emptyReasons: [],
    legend: [],
    columns: snapshot.firstLaunch.steps.map(({ id, count }, index) => {
      const label = stepLabels[index];
      const text = formatDisplayCount(locale, count);
      const previousStep = snapshot.firstLaunch.steps[index - 1];
      const shares = [
        index > 0 ? formatFunnelShare(count, firstLaunchCount, shareOfFirst, percent, provisional) : null,
        index > 1 && previousStep !== undefined
          ? formatFunnelShare(count, previousStep.count, copy.firstLaunchPreviousShare, percent, provisional)
          : null,
      ].filter((share) => share !== null);
      return {
        key: id, label, tick: label, shares,
        estimate: count.value === null ? null : `${dashboardStatusMarks.rounded}${formatActivityNumber(locale, count.value)}`,
        counts: [{ label: roundedLabel, text, value: count.value, status: count.status, color: "var(--accent)" }],
      };
    }),
  };

  function weekly<Id extends WeeklyDashboardChartId>(
    id: Id,
    title: string,
    note: string,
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
      estimate: null,
      shares: [],
      counts: series.map((key) => {
        const count = bucket.counts[key];
        if (count === undefined) {
          throw new Error(`Level 1 dashboard chart ${id} is missing series ${key} for ${bucket.from}.`);
        }
        const value = key === "cancellations" && count.value !== null && count.value > 0
          ? -count.value
          : count.value;
        return {
          label: labels[key], value,
          text: formatDisplayCount(locale, count),
          status: count.status,
          color: weeklySeriesColors[key],
        };
      }),
    }));
    const counts = columns.flatMap((column) => column.counts);
    const emptyReasons = counts.some(({ value }) => value !== null)
      ? []
      : [...new Set(counts.map(({ text }) => text))];
    return {
      id, title, note, range: dateRange,
      emptyReasons,
      legend: series.map((key) => ({ label: labels[key], color: weeklySeriesColors[key] })),
      columns,
    };
  }

  return {
    dateRange,
    generatedAt: formatActivityTimestamp(locale, snapshot.generatedAtUtc),
    statusLegend: [
      { mark: dashboardStatusMarks.rounded, label: roundedLabel },
      { mark: dashboardStatusMarks.provisional, label: provisional },
      { mark: dashboardStatusMarks.withheld, label: withheld },
      { mark: dashboardStatusMarks.unavailable, label: unavailable },
    ],
    charts: [
      funnel,
      weekly("whoPaidUs", paymentTitle, paymentNote),
      weekly("whoStudied", studyTitle, studyNote),
      weekly("whoOpenedTheApp", openTitle, openNote),
      weekly("whoSawUs", visitTitle, webNote),
    ],
  };
}
