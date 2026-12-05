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
  provisional: "◐",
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
  payers: "#6193c7",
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
  label: string,
  percent: Intl.NumberFormat,
): Readonly<{ label: string; text: string }> | null {
  if (count.value === null || base.value === null || base.value === 0 || count.value > base.value) {
    return null;
  }
  return { label, text: `${label}: ${percent.format(count.value / base.value)}` };
}

export function getDashboardDisplay(locale: AppLocale, snapshot: LevelOneDashboardSnapshot): DashboardDisplay {
  const copy = getDashboardsPageCopy(locale);
  const [provisional, unavailable] = copy.status;
  const [funnelTitle, funnelNote, shareOfFirst, ...stepLabels] = copy.firstLaunch;
  const [paymentTitle, paymentNote, payers] = copy.whoPaidUs;
  const [studyTitle, studyNote] = copy.whoStudied;
  const [openTitle, openNote] = copy.whoOpenedTheApp;
  const [visitTitle, visitNote, webEngaged] = copy.whoSawUs;
  const activityCopy = getUiCopy(locale).home.activity;
  const { new: newUser, returning } = activityCopy.reviewUserCohortLabels;
  const labels: Readonly<Record<DashboardSeriesId, string>> = {
    payers,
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

  function formatCount(count: PublishedDashboardCount): string {
    return count.value === null ? unavailable : formatActivityNumber(locale, count.value);
  }

  const funnel: DashboardChart = {
    id: "firstLaunch",
    title: funnelTitle,
    note: snapshot.firstLaunch.isProvisional ? `${funnelNote} ${copy.firstLaunchMaturityNote}` : funnelNote,
    range: funnelRange,
    emptyReasons: [],
    legend: [],
    columns: snapshot.firstLaunch.steps.map(({ id, count }, index) => {
      const label = stepLabels[index];
      const previousStep = snapshot.firstLaunch.steps[index - 1];
      const shares = [
        index > 0 ? formatFunnelShare(count, firstLaunchCount, shareOfFirst, percent) : null,
        index > 1 && previousStep !== undefined
          ? formatFunnelShare(count, previousStep.count, copy.firstLaunchPreviousShare, percent)
          : null,
      ].filter((share) => share !== null);
      return {
        key: id, label, tick: label, shares,
        counts: [{ label, text: formatCount(count), value: count.value, status: count.status, color: "var(--accent)" }],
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
      shares: [],
      counts: series.map((key) => {
        const count = bucket.counts[key];
        if (count === undefined) {
          throw new Error(`Level 1 dashboard chart ${id} is missing series ${key} for ${bucket.from}.`);
        }
        const text = formatCount(count);
        return {
          label: labels[key],
          value: count.value,
          text: count.status === "provisional" ? `${text} · ${provisional}` : text,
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
      { mark: dashboardStatusMarks.provisional, label: provisional },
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
