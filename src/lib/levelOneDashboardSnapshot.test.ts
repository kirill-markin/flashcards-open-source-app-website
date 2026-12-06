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

const dashboardUrl = "https://api.nibomo.com/v1/global/level-1-dashboard?schemaVersion=3";
const homepageUrl = "https://api.nibomo.com/v1/global/snapshot?schemaVersion=3";
const privateValue = "private-field-must-not-be-published";
const fixture = dashboardSnapshotFixture;
const [firstWeek, secondWeek, zeroWeek, cancellationWeek] = fixture.whoPaidUs;

test("the v3 parser validates exact counts and the clipped Sunday window, and projects only public fields", () => {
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
      counts: { ...firstWeek.counts, accounts: privateValue },
    }, ...fixture.whoPaidUs.slice(1)],
  });

  assert.deepEqual(snapshot, fixture);
  for (const chart of [snapshot.whoPaidUs, snapshot.whoStudied, snapshot.whoOpenedTheApp, snapshot.whoSawUs]) {
    assert.equal(chart.length, 19);
    assert.deepEqual([chart[0].from, chart[0].to], ["2026-07-23", "2026-07-26"]);
    assert.deepEqual([chart[18].from, chart[18].to], ["2026-11-23", "2026-11-29"]);
  }

  assert.throws(() => parseLevelOneDashboardSnapshot({ ...fixture, schemaVersion: 2 }), /schemaVersion.*version 3/);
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
    ...fixture, whoPaidUs: [{ ...firstWeek, counts: { trial: 9, first: 5, recurring: 3 } }, ...fixture.whoPaidUs.slice(1)],
  }), /whoPaidUs\[0\]\.counts\.cancellations/);

  for (const count of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, "7", { status: "final", value: 7 }]) {
    assert.throws(() => parseLevelOneDashboardSnapshot({
      ...fixture, whoPaidUs: [{
        ...firstWeek, counts: { ...firstWeek.counts, cancellations: count },
      }, ...fixture.whoPaidUs.slice(1)],
    }), /whoPaidUs\[0\]\.counts\.cancellations.*nonnegative safe integer or null/);
  }
  assert.throws(() => parseLevelOneDashboardSnapshot({
    ...fixture, firstLaunch: {
      ...fixture.firstLaunch, steps: [{ ...firstStep, count: { status: "unavailable", value: null } }, ...otherSteps],
    },
  }), /firstLaunch\.steps\[0\]\.count.*nonnegative safe integer or null/);
});

test("build fetch uses the dashboard v3 URL and still accepts the homepage v3 snapshot", async (context) => {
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

test("dashboard charts render signed cancellation bars, blank cells, numeric zeros, and concise funnel shares", () => {
  const snapshot = parseLevelOneDashboardSnapshot(fixture);
  const { charts } = getDashboardDisplay("en", snapshot);
  assert.deepEqual(charts.map(({ id }) => id), ["firstLaunch", "whoPaidUs", "whoStudied", "whoOpenedTheApp", "whoSawUs"]);

  const html = renderToStaticMarkup(createElement(LevelOneDashboardCharts, { charts, locale: "en" }));
  const funnel = getChartHtml(html, "firstLaunch");
  assert.match(funnel, /<h2 id="firstLaunch">Main funnel<\/h2>/);
  assert.match(funnel, /<details><summary aria-label="Details · Main funnel">.*lower bounds because some older additions cannot be confirmed/);
  assert.match(funnel, /aria-label="Review screen · 318 · 68% of first"/);
  assert.match(funnel, /aria-label="Answer revealed · 223 · 48% of first · 70% of previous"/);
  assert.match(funnel, /aria-label="2\+ reviews"/);
  assert.match(funnel, /aria-label="20\+ reviews on 3\+ days · 0 · 0% of first · 0% of previous"/);
  assert.match(funnel, /<strong><bdi>0<\/bdi><\/strong>/);

  const payer = getChartHtml(html, "whoPaidUs");
  assert.match(payer, /aria-keyshortcuts="ArrowLeft ArrowRight Home End Escape"/);
  assert.match(payer, /aria-label="[^"]*Trial starts: 9 · First payments: 5 · Recurring payments: 3"/);
  assert.match(payer, /aria-label="[^"]*Trial starts: 16 · First payments: 8"/);
  assert.match(payer, /aria-label="[^"]*Cancellations: 0"/);
  assert.match(payer, /aria-label="[^"]*Cancellations: 10"/);
  assert.match(payer, /<span[^>]*>-\d+<\/span>/);
  const zeroTick = payer.match(/<span style="inset-block-start:([^"]+)px">0<\/span>/);
  assert.ok(zeroTick);
  const gridLines = [...payer.matchAll(/<line[^>]*y1="([^"]+)"[^>]*>/g)].map((match) => Number(match[1]));
  const cancellationBars = [...payer.matchAll(/<rect x="([^"]+)"[^>]*y="([^"]+)" height="([^"]+)"[^>]*fill="#d56f79"/g)];
  assert.deepEqual(cancellationBars.map((match) => Number(match[1])), Array.from({ length: 16 }, (_, index) => 318 + index * 100));
  const baseline = Number(zeroTick[1]);
  assert.ok(gridLines.includes(baseline));
  assert.ok(cancellationBars.every((match) => Number(match[2]) === baseline && Number(match[3]) > 0));
  const positiveBars = [...payer.matchAll(/<rect[^>]*y="([^"]+)" height="([^"]+)"[^>]*fill="#6193c7"/g)];
  assert.ok(positiveBars.every((match) => Math.abs(Number(match[1]) + Number(match[2]) - baseline) < 1e-8));

  const discovery = getChartHtml(html, "whoSawUs");
  assert.match(discovery, /<details>.*Oct 19, 2026.*automatic impressions.*<\/details>/);
  assert.match(discovery, /aria-label="[^"]*App Store: 0 · Google Play/);
  assert.match(discovery, /aria-label="[^"]*Engaged web visitors: 37 · Google Play: 19"/);
  assert.match(discovery, /aria-label="[^"]*App Store: 17 · Google Play/);
  assert.doesNotMatch(discovery, /<rect x="(?:18|118)"[^>]*fill="#f4a44b"/);
  assert.doesNotMatch(html, /≈|◐|Provisional|Data unavailable|opacity=/);
});

test("every locale generates the same exact counts and measurement disclosures in HTML and Markdown", () => {
  const dashboardSnapshot = parseLevelOneDashboardSnapshot(fixture);
  for (const locale of SUPPORTED_LOCALES) {
    const display = getDashboardDisplay(locale, dashboardSnapshot);
    const copy = getDashboardsPageCopy(locale);
    const [paymentTitle, paymentNote, ...paymentLabels] = copy.whoPaidUs;
    const path = locale === "en" ? "dashboards" : `${locale}/dashboards`;
    const { status, markdown } = renderMarkdownDocument(path, {
      dashboardSnapshot, globalActivitySnapshot: homepageSnapshotFixture, publicCatalog: null,
    });

    assert.equal(status, 200, locale);
    assert.deepEqual([...markdown.matchAll(/^## (.+)$/gm)].slice(0, 5).map((match) => match[1]),
      display.charts.map(({ title }) => title), locale);
    assert.ok(markdown.includes(`(${dashboardUrl})`), locale);
    assert.ok(markdown.includes(`## ${paymentTitle}\n\n${paymentNote}`), locale);
    assert.ok(markdown.includes(`| UTC | ${paymentLabels.join(" | ")} |`), locale);

    const localizedHtml = renderToStaticMarkup(createElement(LevelOneDashboardCharts, { charts: display.charts, locale }));
    const localizedPayer = getChartHtml(localizedHtml, "whoPaidUs");
    for (const label of [paymentTitle, paymentNote, ...paymentLabels]) {
      assert.ok(localizedPayer.includes(renderToStaticMarkup(label)), locale);
    }
    for (const week of [firstWeek, secondWeek, zeroWeek, cancellationWeek]) {
      const range = formatActivityDateRange(locale, week.from, week.to);
      const values = Object.values(week.counts).map((value) => value === null ? "" : formatActivityNumber(locale, value));
      const tooltip = [range, ...values.flatMap((value, index) => value === "" ? [] : [`${paymentLabels[index]}: ${value}`])].join(" · ");
      assert.ok(markdown.includes(`| ${range} | ${values.join(" | ")} |`), locale);
      assert.ok(localizedPayer.includes(`aria-label="${renderToStaticMarkup(tooltip)}"`), locale);
    }

    for (const chart of display.charts) {
      const localizedChart = getChartHtml(localizedHtml, chart.id);
      const detailsName = renderToStaticMarkup(`${chart.detailsLabel} · ${chart.title}`);
      assert.ok(localizedChart.includes(`<details><summary aria-label="${detailsName}">`), locale);
      assert.ok(markdown.includes(`<details>\n<summary>${chart.detailsLabel}</summary>\n\n${chart.details.join("\n\n")}\n\n</details>`), locale);
      assert.equal((localizedChart.match(/aria-keyshortcuts=/g) ?? []).length, chart.columns.length, locale);
    }
    assert.doesNotMatch(markdown, /≈|◐|global\/snapshot|\{percent\}/);
  }

  const { markdown } = renderMarkdownDocument("dashboards", {
    dashboardSnapshot, globalActivitySnapshot: homepageSnapshotFixture, publicCatalog: null,
  });
  assert.match(markdown, /\| Jul 23.* \| 37 \| 0 \| 19 \|/);
  assert.match(markdown, /\| Jul 27.* \| 37 \|  \| 19 \|/);
  assert.match(markdown, /\| Oct 19.* \| 37 \| 17 \| 19 \|/);
  assert.match(markdown, /\| Nov 9.* \| 37 \| 13 \| 19 \|/);
  assert.match(markdown, /Review screen\*\* — 318 · 68% of first\n/);
  assert.match(markdown, /Answer revealed\*\* — 223 · 48% of first · 70% of previous\n/);
  assert.match(markdown, /^- \*\*2\+ reviews\*\*$/m);
});

test("a weekly chart with every count null leaves all cells blank", () => {
  const dashboardSnapshot = parseLevelOneDashboardSnapshot({
    ...fixture,
    whoPaidUs: fixture.whoPaidUs.map((week) => ({
      ...week,
      counts: { trial: null, first: null, recurring: null, cancellations: null },
    })),
  });
  const chart = getDashboardDisplay("en", dashboardSnapshot).charts[1];

  const html = renderToStaticMarkup(createElement(LevelOneDashboardCharts, { charts: [chart], locale: "en" }));
  assert.match(html, /aria-label="Jul 23[^"]*2026"/);
  assert.doesNotMatch(html, /<rect\b|Cancellations:|Data unavailable/);

  const { markdown } = renderMarkdownDocument("dashboards", {
    dashboardSnapshot, globalActivitySnapshot: homepageSnapshotFixture, publicCatalog: null,
  });
  assert.match(markdown, /\| Jul 23.* \|  \|  \|  \|  \|/);
});
