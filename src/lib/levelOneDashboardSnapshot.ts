export const firstLaunchStepIds = [
  "first-launch",
  "review-screen",
  "revealed",
  "one-review",
  "review-and-card-added",
  "two-reviews",
  "two-review-days",
  "engaged-returning",
] as const;

export const weeklyDashboardSeries = {
  whoPaidUs: ["payers"],
  whoStudied: ["new", "returning"],
  whoOpenedTheApp: ["new", "returning"],
  whoSawUs: ["web-engaged", "app-store", "google-play"],
} as const;

export type FirstLaunchStepId = (typeof firstLaunchStepIds)[number];
export type WeeklyDashboardChartId = keyof typeof weeklyDashboardSeries;
export type DashboardSeriesId = (typeof weeklyDashboardSeries)[WeeklyDashboardChartId][number];

export type PublishedDashboardCount =
  | Readonly<{ status: "final" | "provisional"; value: number }>
  | Readonly<{ status: "unavailable"; value: null }>;

interface DashboardDateRange {
  readonly from: string;
  readonly to: string;
}

export interface WeeklyDashboardBucket<SeriesId extends DashboardSeriesId> extends DashboardDateRange {
  readonly counts: Readonly<Record<SeriesId, PublishedDashboardCount>>;
}

export interface LevelOneDashboardSnapshot extends DashboardDateRange {
  readonly schemaVersion: 2;
  readonly generatedAtUtc: string;
  readonly period: "week";
  readonly firstLaunch: DashboardDateRange & Readonly<{
    isProvisional: boolean;
    steps: ReadonlyArray<Readonly<{ id: FirstLaunchStepId; count: PublishedDashboardCount }>>;
  }>;
  readonly whoPaidUs: ReadonlyArray<WeeklyDashboardBucket<(typeof weeklyDashboardSeries.whoPaidUs)[number]>>;
  readonly whoStudied: ReadonlyArray<WeeklyDashboardBucket<(typeof weeklyDashboardSeries.whoStudied)[number]>>;
  readonly whoOpenedTheApp: ReadonlyArray<WeeklyDashboardBucket<(typeof weeklyDashboardSeries.whoOpenedTheApp)[number]>>;
  readonly whoSawUs: ReadonlyArray<WeeklyDashboardBucket<(typeof weeklyDashboardSeries.whoSawUs)[number]>>;
}

function invalid(field: string, expected: string): never {
  throw new Error(`Invalid Level 1 dashboard snapshot at ${field}: expected ${expected}.`);
}

function readObject(value: unknown, field: string): Readonly<Record<string, unknown>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    invalid(field, "an object");
  }
  return value as Readonly<Record<string, unknown>>;
}

function readDate(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    invalid(field, "a UTC calendar date (YYYY-MM-DD)");
  }
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) {
    invalid(field, "a valid UTC calendar date");
  }
  return value;
}

function readDateRange(record: Readonly<Record<string, unknown>>, field: string): DashboardDateRange {
  const from = readDate(record.from, `${field}.from`);
  const to = readDate(record.to, `${field}.to`);
  if (from > to) {
    invalid(field, "inclusive bounds in chronological order");
  }
  return { from, to };
}

const millisecondsPerDay = 86_400_000;
const windowDays = 130;

function getWeeklyRanges(range: DashboardDateRange, generatedDay: string): ReadonlyArray<DashboardDateRange> {
  const firstDay = Date.parse(range.from);
  const lastDay = Date.parse(range.to);
  if (lastDay - firstDay !== (windowDays - 1) * millisecondsPerDay) {
    invalid("root", `${windowDays} inclusive UTC calendar dates`);
  }
  const generated = new Date(generatedDay);
  const daysSinceSunday = generated.getUTCDay() || 7;
  if (lastDay !== generated.getTime() - daysSinceSunday * millisecondsPerDay) {
    invalid("root.to", "the last completed UTC Sunday as of generatedAtUtc");
  }

  const weeks: Array<DashboardDateRange> = [];
  for (let start = firstDay; start <= lastDay;) {
    const weekday = (new Date(start).getUTCDay() + 6) % 7;
    const end = start + (6 - weekday) * millisecondsPerDay;
    weeks.push({
      from: new Date(start).toISOString().slice(0, 10),
      to: new Date(end).toISOString().slice(0, 10),
    });
    start = end + millisecondsPerDay;
  }
  return weeks;
}

function readPublishedCount(value: unknown, field: string): PublishedDashboardCount {
  const record = readObject(value, field);
  const { status, value: count } = record;

  if (status === "final" || status === "provisional") {
    if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 0) {
      invalid(`${field}.value`, "a nonnegative safe integer for a published count");
    }
    return { status, value: count };
  }
  if (status === "unavailable") {
    if (count !== null) {
      invalid(`${field}.value`, "null for an unavailable count");
    }
    return { status, value: null };
  }
  return invalid(`${field}.status`, "final, provisional, or unavailable");
}

function readWeeklyChart<SeriesId extends DashboardSeriesId>(
  value: unknown,
  field: WeeklyDashboardChartId,
  series: ReadonlyArray<SeriesId>,
  weeks: ReadonlyArray<DashboardDateRange>,
): ReadonlyArray<WeeklyDashboardBucket<SeriesId>> {
  if (!Array.isArray(value) || value.length !== weeks.length) {
    invalid(field, `one bucket for each of the ${weeks.length} UTC calendar weeks`);
  }

  return weeks.map((range, index): WeeklyDashboardBucket<SeriesId> => {
    const path = `${field}[${index}]`;
    const bucket = readObject(value[index], path);
    if (bucket.from !== range.from || bucket.to !== range.to) {
      invalid(path, `UTC calendar week ${range.from} through ${range.to}`);
    }

    const counts = readObject(bucket.counts, `${path}.counts`);
    return {
      ...range,
      counts: Object.fromEntries(series.map((id) => [
        id,
        readPublishedCount(counts[id], `${path}.counts.${id}`),
      ])) as Record<SeriesId, PublishedDashboardCount>,
    };
  });
}

// Project each nested object before it can reach generated files or any renderer.
export function parseLevelOneDashboardSnapshot(value: unknown): LevelOneDashboardSnapshot {
  const record = readObject(value, "root");
  if (record.schemaVersion !== 2) {
    invalid("schemaVersion", "version 2");
  }
  if (record.period !== "week") {
    invalid("period", '"week"');
  }
  const { generatedAtUtc } = record;
  if (
    typeof generatedAtUtc !== "string"
    || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d{1,3})?Z$/.test(generatedAtUtc)
    || !Number.isFinite(Date.parse(generatedAtUtc))
  ) {
    invalid("generatedAtUtc", "an ISO 8601 UTC timestamp");
  }
  const generatedDay = readDate(generatedAtUtc.slice(0, 10), "generatedAtUtc");
  const range = readDateRange(record, "root");
  const weeks = getWeeklyRanges(range, generatedDay);
  const firstLaunch = readObject(record.firstLaunch, "firstLaunch");
  if (firstLaunch.from !== range.from || firstLaunch.to !== range.to) {
    invalid("firstLaunch", "the published root date range");
  }
  const { isProvisional, steps } = firstLaunch;
  if (typeof isProvisional !== "boolean") {
    invalid("firstLaunch.isProvisional", "a boolean");
  }
  if (!Array.isArray(steps) || steps.length !== firstLaunchStepIds.length) {
    invalid("firstLaunch.steps", "the eight ordered first-launch steps");
  }

  return {
    schemaVersion: 2,
    generatedAtUtc,
    ...range,
    period: "week",
    firstLaunch: {
      ...range,
      isProvisional,
      steps: firstLaunchStepIds.map((id, index) => {
        const path = `firstLaunch.steps[${index}]`;
        const step = readObject(steps[index], path);
        if (step.id !== id) {
          invalid(`${path}.id`, id);
        }
        return { id, count: readPublishedCount(step.count, `${path}.count`) };
      }),
    },
    whoPaidUs: readWeeklyChart(record.whoPaidUs, "whoPaidUs", weeklyDashboardSeries.whoPaidUs, weeks),
    whoStudied: readWeeklyChart(record.whoStudied, "whoStudied", weeklyDashboardSeries.whoStudied, weeks),
    whoOpenedTheApp: readWeeklyChart(record.whoOpenedTheApp, "whoOpenedTheApp", weeklyDashboardSeries.whoOpenedTheApp, weeks),
    whoSawUs: readWeeklyChart(record.whoSawUs, "whoSawUs", weeklyDashboardSeries.whoSawUs, weeks),
  };
}
