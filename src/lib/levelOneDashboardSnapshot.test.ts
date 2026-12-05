import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getDashboardDisplay } from "./dashboardsPage";
import type { GlobalActivitySnapshot } from "./globalActivitySnapshot";
import { firstLaunchStepIds, parseLevelOneDashboardSnapshot } from "./levelOneDashboardSnapshot";
import { SUPPORTED_LOCALES } from "./localeConfig";
import { renderMarkdownDocument } from "./markdownServe";

const privateValue = "private-field-must-not-be-published";
const from = "2026-07-26";
const to = "2026-12-02";
const measured = { value: 20, status: "final", rawValue: privateValue };
const provisional = { value: 10, status: "provisional" };
const laterStage = { value: 5, status: "final" };
const withheld = { value: null, status: "withheld" };
const unavailable = { value: null, status: "unavailable" };
const earlierWeek = { from, to: from };
const currentWeek = { from: "2026-11-30", to };
const middleWeeks = Array.from({ length: 18 }, (_, index) => ({
  from: new Date(Date.UTC(2026, 6, 27 + index * 7)).toISOString().slice(0, 10),
  to: new Date(Date.UTC(2026, 6, 33 + index * 7)).toISOString().slice(0, 10),
}));

function weeklyBuckets<EarlyCounts, CurrentCounts>(early: EarlyCounts, current: CurrentCounts) {
  return [
    ...[earlierWeek, ...middleWeeks].map((week) => ({ ...week, counts: early })),
    { ...currentWeek, counts: current },
  ];
}

const studyCounts = { new: measured, returning: withheld, administrator: privateValue };
const studyBucket = {
  ...earlierWeek,
  counts: studyCounts,
  details: privateValue,
};
const payload = {
  schemaVersion: 1,
  period: "week",
  generatedAtUtc: "2026-12-02T12:15:00.000Z",
  from,
  to,
  people: privateValue,
  firstLaunch: {
    from, to,
    isProvisional: true,
    steps: firstLaunchStepIds.map((id, index) => ({
      id,
      count: [measured, provisional, laterStage, withheld][Math.min(3, index)],
      breakdown: privateValue,
    })),
    rawDenominator: privateValue,
  },
  whoPaidUs: weeklyBuckets(
    { trial: measured, first: withheld, recurring: unavailable, cancellations: provisional },
    { trial: provisional, first: withheld, recurring: unavailable, cancellations: withheld },
  ),
  whoStudied: [studyBucket, ...weeklyBuckets(studyCounts, { new: provisional, returning: withheld }).slice(1)],
  whoOpenedTheApp: weeklyBuckets({ new: measured, returning: unavailable }, { new: provisional, returning: unavailable }),
  whoSawUs: weeklyBuckets(
    { "web-engaged": measured, "app-store": unavailable, "google-play": provisional },
    { "web-engaged": provisional, "app-store": unavailable, "google-play": provisional },
  ),
};

test("Level 1 snapshots project nested allowlists and reject malformed values or versions", () => {
  const snapshot = parseLevelOneDashboardSnapshot(payload);
  assert.deepEqual(Object.keys(snapshot), [
    "schemaVersion", "generatedAtUtc", "from", "to", "period", "firstLaunch",
    "whoPaidUs", "whoStudied", "whoOpenedTheApp", "whoSawUs",
  ]);
  assert.deepEqual(snapshot.whoStudied[0], {
    ...earlierWeek,
    counts: { new: { value: 20, status: "final" }, returning: withheld },
  });
  assert.equal(JSON.stringify(snapshot).includes(privateValue), false);

  assert.throws(() => parseLevelOneDashboardSnapshot({ ...payload, schemaVersion: 2 }), /schemaVersion/);
  assert.throws(() => parseLevelOneDashboardSnapshot({ ...payload, to: "2026-11-31" }), /root.to/);
  assert.throws(() => parseLevelOneDashboardSnapshot({ ...payload, from: "2026-07-27" }), /130 inclusive/);
  assert.throws(() => parseLevelOneDashboardSnapshot({ ...payload, whoStudied: payload.whoStudied.slice(1) }), /one bucket for each/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...payload, whoStudied: [studyBucket, { ...payload.whoStudied[1], to: "2026-07-27" }, ...payload.whoStudied.slice(2)],
  }), /whoStudied\[1\].*UTC calendar week/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...payload, firstLaunch: { ...payload.firstLaunch, from: "2026-07-27" },
  }), /firstLaunch.*root date range/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...payload,
    whoStudied: [{ ...studyBucket, counts: { new: measured, returning: { ...withheld, value: 1 } } }, ...payload.whoStudied.slice(1)],
  }), /whoStudied\[0\]\.counts\.returning\.value/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...payload,
    whoSawUs: [{ ...earlierWeek, counts: { "web-engaged": measured, "app-store": withheld } }, ...payload.whoSawUs.slice(1)],
  }), /whoSawUs\[0\]\.counts\.google-play/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...payload, firstLaunch: { ...payload.firstLaunch, steps: payload.firstLaunch.steps.toReversed() },
  }), /firstLaunch\.steps\[0\]\.id/);
});

test("public chart markup and negotiated Markdown use only projected counts and render all locales", async (context) => {
  const cssHook = registerHooks({
    load(url, hookContext, nextLoad) {
      return url.endsWith(".module.css")
        ? { format: "module", shortCircuit: true, source: "export default {};" }
        : nextLoad(url, hookContext);
    },
  });
  context.after(() => cssHook.deregister());
  const { LevelOneDashboardCharts } = await import("../components/LevelOneDashboardCharts");
  const dashboardSnapshot = parseLevelOneDashboardSnapshot(payload);
  const { charts } = getDashboardDisplay("en", dashboardSnapshot);
  assert.deepEqual(charts.map(({ id }) => id), ["firstLaunch", "whoPaidUs", "whoStudied", "whoOpenedTheApp", "whoSawUs"]);
  assert.deepEqual(charts[0].columns[1].shares.map(({ text }) => text), ["Share of first launches: ≈50% · Provisional"]);
  assert.deepEqual(charts[0].columns[2].shares.map(({ text }) => text), [
    "Share of first launches: ≈25%",
    "Share of the previous step: ≈50% · Provisional",
  ]);
  assert.deepEqual(charts[0].columns[3].shares, []);
  const payment = charts[1].columns[0].counts;
  assert.deepEqual(charts[1].emptyReasons, []);
  assert.deepEqual(payment.map(({ value }) => value), [20, null, null, -10]);
  assert.match(charts[4].note, /Oct 19, 2026.*automatic impressions/);

  const html = renderToStaticMarkup(createElement(LevelOneDashboardCharts, { charts, locale: "en" }));
  assert.match(html, /aria-keyshortcuts="ArrowLeft ArrowRight Home End Escape"/);
  assert.match(html, /aria-label="[^"]*Cancellations: ≈10 · Rounded · Provisional/);
  assert.match(html, /aria-label="[^"]*First payments: Withheld for privacy · Recurring payments: Data unavailable/);
  assert.match(html, /<span>Share of the previous step: ≈50% · Provisional<\/span>/);
  assert.match(html, /People who launched recently still have time to reach later steps/);
  assert.match(html, /Oct 19, 2026.*automatic impressions/);
  assert.match(html, /fill="#ee7778" opacity="0.45"/);
  assert.equal(html.includes(privateValue), false);

  const reviewEvents = { total: 0, byPlatform: { web: 0, android: 0, ios: 0, agent: 0, unattributed: 0 } };
  const globalActivitySnapshot: GlobalActivitySnapshot = {
    schemaVersion: 3,
    generatedAtUtc: "2026-12-03T02:00:00.000Z",
    asOfUtc: "2026-12-03T00:00:00.000Z",
    from: to,
    to,
    totals: { uniqueReviewingUsers: 0, reviewEvents },
    days: [{ date: to, uniqueReviewingUsers: 0, newReviewingUsers: 0, returningReviewingUsers: 0, reviewEvents }],
  };

  const noNumericPaymentsSnapshot = parseLevelOneDashboardSnapshot({
    ...payload,
    whoPaidUs: payload.whoPaidUs.map((week, index) => ({
      ...week,
      counts: {
        trial: withheld, first: withheld, recurring: withheld,
        cancellations: index < 10 ? unavailable : withheld,
      },
    })),
  });
  const noNumericPayments = getDashboardDisplay("en", noNumericPaymentsSnapshot).charts[1];
  assert.deepEqual(noNumericPayments.emptyReasons, ["Withheld for privacy", "Data unavailable"]);
  const noNumericPaymentsHtml = renderToStaticMarkup(createElement(LevelOneDashboardCharts, {
    charts: [noNumericPayments], locale: "en",
  }));
  assert.match(noNumericPaymentsHtml, /Withheld for privacy<\/p><p>Data unavailable<\/p>/);
  assert.match(noNumericPaymentsHtml, /aria-label="[^"]*Recurring payments: Withheld for privacy · Cancellations: Data unavailable/);
  assert.doesNotMatch(noNumericPaymentsHtml, /<rect\b|<line\b|≈0/);
  const { markdown: noNumericPaymentsMarkdown } = renderMarkdownDocument("dashboards", {
    dashboardSnapshot: noNumericPaymentsSnapshot, globalActivitySnapshot, publicCatalog: null,
  });
  assert.match(noNumericPaymentsMarkdown, /\nWithheld for privacy\n\nData unavailable\n\n\| UTC \| Trial starts \|/);

  for (const locale of SUPPORTED_LOCALES) {
    const path = locale === "en" ? "dashboards" : `${locale}/dashboards`;
    const { status, markdown } = renderMarkdownDocument(path, {
      dashboardSnapshot, globalActivitySnapshot, publicCatalog: null,
    });
    const display = getDashboardDisplay(locale, dashboardSnapshot);
    assert.equal(status, 200);
    assert.deepEqual([...markdown.matchAll(/^## (.+)$/gm)].slice(0, 5).map((match) => match[1]),
      display.charts.map(({ title }) => title));
    assert.ok(markdown.includes(display.charts[2].columns[0].counts[0].text));
    assert.match(markdown, /https:\/\/api\.nibomo\.com\/v1\/global\/level-1-dashboard\)/);
    assert.doesNotMatch(markdown, /global\/snapshot|schemaVersion|private-field/);
  }
});
