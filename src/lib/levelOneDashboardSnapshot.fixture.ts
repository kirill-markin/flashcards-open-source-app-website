import type { GlobalActivitySnapshot } from "./globalActivitySnapshot";
import { firstLaunchStepIds, type LevelOneDashboardSnapshot } from "./levelOneDashboardSnapshot";

const from = "2026-07-23";
const to = "2026-11-29";
const generatedAtUtc = "2026-11-30T12:15:00.000Z";
const weeks = [
  { from, to: "2026-07-26" },
  ...Array.from({ length: 18 }, (_, index) => ({
    from: new Date(Date.UTC(2026, 6, 27 + index * 7)).toISOString().slice(0, 10),
    to: new Date(Date.UTC(2026, 6, 33 + index * 7)).toISOString().slice(0, 10),
  })),
];

const funnelCounts = [467, 318, 223, 144, 139, null, 79, 0];
const subscriptionWeeks = [
  { trial: 9, first: 5, recurring: 3, cancellations: null },
  { trial: 16, first: 8, recurring: null, cancellations: null },
  { trial: 23, first: 11, recurring: 7, cancellations: 0 },
  { trial: 15, first: 6, recurring: 12, cancellations: 10 },
];
const appStoreCounts = new Map([
  [from, 0],
  ["2026-07-27", null],
  ["2026-10-19", 17],
  ["2026-11-09", 13],
  ["2026-11-23", 29],
]);

export const dashboardSnapshotFixture: LevelOneDashboardSnapshot = {
  schemaVersion: 3,
  generatedAtUtc,
  from,
  to,
  period: "week",
  firstLaunch: {
    from,
    to,
    steps: firstLaunchStepIds.map((id, index) => ({
      id,
      count: funnelCounts[index],
    })),
  },
  whoPaidUs: weeks.map((week, index) => ({
    ...week,
    counts: subscriptionWeeks[index] ?? { trial: 12, first: 4, recurring: 9, cancellations: 5 },
  })),
  whoStudied: weeks.map((week) => ({ ...week, counts: { new: 27, returning: 9 } })),
  whoOpenedTheApp: weeks.map((week) => ({ ...week, counts: { new: 47, returning: 19 } })),
  whoSawUs: weeks.map((week) => {
    const appStoreCount = appStoreCounts.get(week.from);
    return {
      ...week,
      counts: {
        "web-engaged": 37,
        "app-store": appStoreCount === undefined ? 11 : appStoreCount,
        "google-play": 19,
      },
    };
  }),
};

const reviewEvents = { total: 17, byPlatform: { web: 11, android: 0, ios: 6, agent: 0, unattributed: 0 } };

export const homepageSnapshotFixture: GlobalActivitySnapshot = {
  schemaVersion: 3,
  generatedAtUtc,
  asOfUtc: "2026-11-30T00:00:00.000Z",
  from: to,
  to,
  totals: { uniqueReviewingUsers: 7, reviewEvents },
  days: [{ date: to, uniqueReviewingUsers: 7, newReviewingUsers: 7, returningReviewingUsers: 0, reviewEvents }],
};
