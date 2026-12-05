import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test, { after, before } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { formatActivityDateRange, formatActivityNumber } from "./activityFormatting";
import { getDashboardDisplay, type DashboardChart } from "./dashboardsPage";
import { getDashboardsPageCopy } from "./dashboardsPageCopy";
import { fetchGlobalActivitySnapshot } from "./globalActivitySnapshot";
import { dashboardSnapshotFixture, homepageSnapshotFixture } from "./levelOneDashboardSnapshot.fixture";
import { parseLevelOneDashboardSnapshot } from "./levelOneDashboardSnapshot";
import { fetchLevelOneDashboardSnapshot } from "./levelOneDashboardSnapshotBuild";
import { SUPPORTED_LOCALES } from "./localeConfig";
import { renderLlmsText, renderMarkdownDocument } from "./markdownServe";

const dashboardUrl = "https://api.nibomo.com/v1/global/level-1-dashboard?schemaVersion=2";
const homepageUrl = "https://api.nibomo.com/v1/global/snapshot?schemaVersion=3";
const privateValue = "private-field-must-not-be-published";
const fixture = dashboardSnapshotFixture;
const [firstWeek, secondWeek] = fixture.whoPaidUs;

test("the v2 parser validates exact counts and the clipped Sunday window, and projects only public fields", () => {
  const [firstStep, ...otherSteps] = fixture.firstLaunch.steps;
  const snapshot = parseLevelOneDashboardSnapshot({
    ...fixture,
    people: privateValue,
    firstLaunch: {
      ...fixture.firstLaunch,
      details: privateValue,
      steps: [{ ...firstStep, breakdown: privateValue }, ...otherSteps],
    },
    whoPaidUs: [{
      ...firstWeek,
      details: privateValue,
      counts: { payers: { ...firstWeek.counts.payers, rawValue: privateValue }, accounts: privateValue },
    }, ...fixture.whoPaidUs.slice(1)],
  });

  assert.deepEqual(snapshot, fixture);
  for (const chart of [snapshot.whoPaidUs, snapshot.whoStudied, snapshot.whoOpenedTheApp, snapshot.whoSawUs]) {
    assert.equal(chart.length, 19);
    assert.deepEqual([chart[0].from, chart[0].to], ["2026-07-23", "2026-07-26"]);
    assert.deepEqual([chart[18].from, chart[18].to], ["2026-11-23", "2026-11-29"]);
  }

  assert.throws(() => parseLevelOneDashboardSnapshot({ ...fixture, schemaVersion: 1 }), /schemaVersion.*version 2/);
  assert.throws(() => parseLevelOneDashboardSnapshot({ ...fixture, to: "2026-11-31" }), /root.to/);
  assert.throws(() => parseLevelOneDashboardSnapshot({ ...fixture, from: "2026-07-24" }), /130 inclusive/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...fixture, generatedAtUtc: "2026-11-29T23:59:59.999Z",
  }), /root.to.*last completed UTC Sunday/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...fixture, whoPaidUs: [{ ...firstWeek, from: "2026-07-20" }, ...fixture.whoPaidUs.slice(1)],
  }), /whoPaidUs\[0\].*UTC calendar week/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...fixture, whoStudied: fixture.whoStudied.slice(1),
  }), /one bucket for each of the 19 UTC calendar weeks/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...fixture, firstLaunch: { ...fixture.firstLaunch, steps: fixture.firstLaunch.steps.toReversed() },
  }), /firstLaunch\.steps\[0\]\.id/);
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...fixture, whoPaidUs: [{ ...firstWeek, counts: { first: firstWeek.counts.payers } }, ...fixture.whoPaidUs.slice(1)],
  }), /whoPaidUs\[0\]\.counts\.payers/);

  for (const [count, field] of [
    [{ status: "withheld", value: null }, "status"],
    [{ status: "unavailable", value: 0 }, "value"],
    ...[-1, 1.5, Number.MAX_SAFE_INTEGER + 1, null, "7"].map((value) => [{ status: "final", value }, "value"]),
    [{ status: "provisional", value: null }, "value"],
  ]) {
    assert.throws(() => parseLevelOneDashboardSnapshot({
      ...fixture, whoPaidUs: [{ ...firstWeek, counts: { payers: count } }, ...fixture.whoPaidUs.slice(1)],
    }), new RegExp(`whoPaidUs\\[0\\]\\.counts\\.payers\\.${field}`));
  }
});

test("build fetch uses the dashboard v2 URL and still accepts the homepage v3 snapshot", async (context) => {
  const requests = context.mock.method(globalThis, "fetch", (url: string): Promise<Response> => {
    if (url === dashboardUrl) {
      return Promise.resolve(Response.json(fixture));
    }
    assert.equal(url, homepageUrl);
    return Promise.resolve(Response.json(homepageSnapshotFixture));
  });
  const [dashboardSnapshot, globalActivitySnapshot] = await Promise.all([
    fetchLevelOneDashboardSnapshot(), fetchGlobalActivitySnapshot(),
  ]);

  assert.deepEqual(requests.mock.calls.map(({ arguments: [url] }) => url), [dashboardUrl, homepageUrl]);
  assert.deepEqual(dashboardSnapshot, fixture);
  assert.deepEqual(globalActivitySnapshot, homepageSnapshotFixture);
  const llmsText = renderLlmsText(globalActivitySnapshot, null);
  assert.ok(llmsText.includes(`(${homepageUrl})`));
  assert.match(llmsText, /Total reviews: 17/);
  assert.equal(llmsText.includes(dashboardUrl), false);
});

const cssHook = registerHooks({
  load(url, hookContext, nextLoad) {
    return url.endsWith(".module.css")
      ? { format: "module", shortCircuit: true, source: "export default {};" }
      : nextLoad(url, hookContext);
  },
});
after(() => cssHook.deregister());

let LevelOneDashboardCharts: typeof import("../components/LevelOneDashboardCharts").LevelOneDashboardCharts;
before(async () => {
  ({ LevelOneDashboardCharts } = await import("../components/LevelOneDashboardCharts"));
});

function getChartHtml(html: string, id: DashboardChart["id"]): string {
  const start = html.indexOf(`aria-labelledby="${id}"`);
  assert.ok(start !== -1, `missing HTML for ${id}`);
  const end = html.indexOf("</section>", start);
  assert.ok(end !== -1, `missing closing section for ${id}`);
  return html.slice(start, end);
}

test("exact dashboard fixture renders numeric zero, unavailable counts, and weekly freshness in every locale", () => {
  const dashboardSnapshot = parseLevelOneDashboardSnapshot(fixture);
  const { charts } = getDashboardDisplay("en", dashboardSnapshot);
  assert.deepEqual(charts.map(({ id }) => id), ["firstLaunch", "whoPaidUs", "whoStudied", "whoOpenedTheApp", "whoSawUs"]);

  const html = renderToStaticMarkup(createElement(LevelOneDashboardCharts, { charts, locale: "en" }));
  const funnel = getChartHtml(html, "firstLaunch");
  assert.doesNotMatch(funnel, /≈|◐|Provisional|opacity="0.45"/);
  assert.equal((funnel.match(/People who launched recently still have time to reach later steps/g) ?? []).length, 1);
  assert.match(funnel, /lower bounds because some older additions cannot be confirmed/);
  assert.match(funnel, /aria-label="Review screen · 23 · Share of first launches: 53%"/);
  assert.match(funnel, /<span>Share of the previous step: 48%<\/span>/);
  assert.match(funnel, /<strong>0<\/strong>/);

  const payer = getChartHtml(html, "whoPaidUs");
  assert.match(payer, /aria-keyshortcuts="ArrowLeft ArrowRight Home End Escape"/);
  assert.match(payer, /aria-label="[^"]*Paying accounts: 0"/);
  assert.match(payer, /aria-label="[^"]*Paying accounts: Data unavailable"/);
  assert.match(payer, /aria-label="[^"]*Paying accounts: 3 · Provisional"/);
  assert.match(payer, /fill="#6193c7" opacity="0.45"/);
  assert.doesNotMatch(payer, /<rect x="(?:18|118)"/);
  assert.match(payer, /<span>–<\/span>/);

  const discovery = getChartHtml(html, "whoSawUs");
  assert.match(discovery, /Oct 19, 2026.*automatic impressions/);
  assert.match(discovery, /aria-label="[^"]*App Store: 0 · Google Play/);
  assert.match(discovery, /aria-label="[^"]*App Store: Data unavailable · Google Play/);
  assert.match(discovery, /aria-label="[^"]*App Store: 17 · Google Play/);
  assert.match(discovery, /aria-label="[^"]*App Store: 13 · Provisional/);
  assert.match(discovery, /fill="#f4a44b" opacity="1"/);
  assert.match(discovery, /fill="#f4a44b" opacity="0.45"/);
  assert.doesNotMatch(discovery, /<rect x="(?:18|118)"[^>]*fill="#f4a44b"/);

  for (const locale of SUPPORTED_LOCALES) {
    const display = getDashboardDisplay(locale, dashboardSnapshot);
    const copy = getDashboardsPageCopy(locale);
    const [paymentTitle, paymentNote, payerLabel] = copy.whoPaidUs;
    const [provisional, unavailable] = copy.status;
    const path = locale === "en" ? "dashboards" : `${locale}/dashboards`;
    const { status, markdown } = renderMarkdownDocument(path, {
      dashboardSnapshot, globalActivitySnapshot: homepageSnapshotFixture, publicCatalog: null,
    });

    assert.equal(status, 200, locale);
    assert.deepEqual([...markdown.matchAll(/^## (.+)$/gm)].slice(0, 5).map((match) => match[1]),
      display.charts.map(({ title }) => title), locale);
    assert.ok(markdown.includes(`(${dashboardUrl})`), locale);
    assert.ok(markdown.includes(`## ${paymentTitle}\n\n${paymentNote}`), locale);
    assert.ok(markdown.includes(`| UTC | ${payerLabel} |`), locale);

    const localizedHtml = renderToStaticMarkup(createElement(LevelOneDashboardCharts, { charts: display.charts, locale }));
    const localizedPayer = getChartHtml(localizedHtml, "whoPaidUs");
    for (const label of [paymentTitle, paymentNote, payerLabel]) {
      assert.ok(localizedPayer.includes(renderToStaticMarkup(label)), locale);
    }
    for (const [week, value] of [
      [firstWeek, formatActivityNumber(locale, 0)],
      [secondWeek, unavailable],
      [fixture.whoPaidUs[18], `${formatActivityNumber(locale, 3)} · ${provisional}`],
    ] as const) {
      const range = formatActivityDateRange(locale, week.from, week.to);
      assert.ok(markdown.includes(`| ${range} | ${value} |`), locale);
      assert.ok(localizedPayer.includes(`aria-label="${renderToStaticMarkup(`${range} · ${payerLabel}: ${value}`)}"`), locale);
    }
    for (const chart of display.charts.filter(({ id }) => id !== "firstLaunch")) {
      assert.equal((getChartHtml(localizedHtml, chart.id).match(/aria-keyshortcuts=/g) ?? []).length, 19, locale);
    }
    assert.doesNotMatch(markdown, /≈|global\/snapshot/);
  }

  const { markdown } = renderMarkdownDocument("dashboards", {
    dashboardSnapshot, globalActivitySnapshot: homepageSnapshotFixture, publicCatalog: null,
  });
  assert.match(markdown, /\| Oct 19.* \| 37 \| 17 \| 19 \|/);
  assert.match(markdown, /\| Nov 9.* \| 37 \| 13 · Provisional \| 19 \|/);
  const funnelMarkdown = markdown.slice(markdown.indexOf("## First launch"), markdown.indexOf("## Who paid us"));
  assert.match(funnelMarkdown, /Review screen\*\* — 23 · Share of first launches: 53%/);
  assert.equal((funnelMarkdown.match(/People who launched recently still have time to reach later steps/g) ?? []).length, 1);
  assert.doesNotMatch(funnelMarkdown, /≈|◐|Provisional/);
});

test("a dashboard fixture with no numeric payer counts renders an unavailable chart", () => {
  const dashboardSnapshot = parseLevelOneDashboardSnapshot({
    ...fixture,
    whoPaidUs: fixture.whoPaidUs.map((week) => ({ ...week, counts: { payers: { status: "unavailable", value: null } } })),
  });
  const chart = getDashboardDisplay("en", dashboardSnapshot).charts[1];
  assert.deepEqual(chart.emptyReasons, ["Data unavailable"]);

  const html = renderToStaticMarkup(createElement(LevelOneDashboardCharts, { charts: [chart], locale: "en" }));
  assert.match(html, /<p>Data unavailable<\/p>/);
  assert.match(html, /aria-label="[^"]*Paying accounts: Data unavailable/);
  assert.doesNotMatch(html, /<rect\b|<line\b/);

  const { markdown } = renderMarkdownDocument("dashboards", {
    dashboardSnapshot, globalActivitySnapshot: homepageSnapshotFixture, publicCatalog: null,
  });
  assert.match(markdown, /\nData unavailable\n\n\| UTC \| Paying accounts \|/);
});
