import type { GlobalActivitySnapshot } from "./globalActivitySnapshot";
import {
  firstLaunchStepIds,
  type LevelOneDashboardSnapshot,
  type PublishedDashboardCount,
} from "./levelOneDashboardSnapshot";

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

const unavailable: PublishedDashboardCount = { status: "unavailable", value: null };
const final = (value: number): PublishedDashboardCount => ({ status: "final", value });
const provisional = (value: number): PublishedDashboardCount => ({ status: "provisional", value });
const funnelCounts = [final(43), ...[23, 11, 7, 5, 3, 1, 0].map(provisional)];
const payerCounts: Readonly<Partial<Record<string, PublishedDashboardCount>>> = {
  [from]: final(0),
  "2026-07-27": unavailable,
  "2026-11-23": provisional(3),
};
const appStoreCounts: Readonly<Partial<Record<string, PublishedDashboardCount>>> = {
  [from]: final(0),
  "2026-07-27": unavailable,
  "2026-10-19": final(17),
  "2026-11-09": provisional(13),
  "2026-11-23": provisional(29),
};

export const dashboardSnapshotFixture: LevelOneDashboardSnapshot = {
  schemaVersion: 2,
  generatedAtUtc,
  from,
  to,
  period: "week",
  firstLaunch: {
    from,
    to,
    isProvisional: true,
    steps: firstLaunchStepIds.map((id, index) => ({
      id,
      count: funnelCounts[index],
    })),
  },
  whoPaidUs: weeks.map((week) => ({ ...week, counts: { payers: payerCounts[week.from] ?? final(7) } })),
  whoStudied: weeks.map((week) => ({ ...week, counts: { new: final(27), returning: final(9) } })),
  whoOpenedTheApp: weeks.map((week) => ({ ...week, counts: { new: final(47), returning: final(19) } })),
  whoSawUs: weeks.map((week) => ({
    ...week,
    counts: { "web-engaged": final(37), "app-store": appStoreCounts[week.from] ?? final(11), "google-play": final(19) },
  })),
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
