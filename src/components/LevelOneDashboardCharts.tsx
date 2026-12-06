import type { CSSProperties } from "react";
import { ChartTooltipLayer, type ChartTooltipTarget } from "@/components/ChartTooltipLayer";
import { formatActivityNumber } from "@/lib/activityFormatting";
import type { DashboardChart } from "@/lib/dashboardsPage";
import type { AppLocale } from "@/lib/localeConfig";
import styles from "@/app/dashboards/page.module.css";

const plotHeight = 176;
const slotWidth = 100;

interface PlotBar {
  readonly label: string;
  readonly color: string;
  readonly lower: number;
  readonly upper: number;
}

function stackBars(counts: DashboardChart["columns"][number]["counts"]): ReadonlyArray<PlotBar> {
  const bars: PlotBar[] = [];
  let positive = 0;
  let negative = 0;
  for (const { label, color, plotValue } of counts) {
    if (plotValue === null || plotValue === 0) {
      continue;
    }
    if (plotValue < 0) {
      const upper = negative;
      negative += plotValue;
      bars.push({ label, color, lower: negative, upper });
    } else {
      const lower = positive;
      positive += plotValue;
      bars.push({ label, color, lower, upper: positive });
    }
  }
  return bars;
}

function getChartScale(bars: ReadonlyArray<PlotBar>) {
  const minimum = Math.min(0, ...bars.map(({ lower }) => lower));
  const maximum = Math.max(0, ...bars.map(({ upper }) => upper));
  const targetStep = Math.max(1, maximum - minimum) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = Math.max(1, ([1, 2, 5].find((factor) => factor * magnitude >= targetStep) ?? 10) * magnitude);
  const topStep = Math.ceil(maximum / step);
  const bottomStep = Math.floor(minimum / step);
  const steps = Math.max(1, topStep - bottomStep);
  const top = (bottomStep + steps) * step;
  const ticks = Array.from({ length: steps + 1 }, (_, index) => top - index * step);
  const y = (value: number): number => 8 + (top - value) / (steps * step) * (plotHeight - 16);
  return { ticks, y };
}

function DashboardChartCard({ chart, locale }: Readonly<{
  chart: DashboardChart;
  locale: AppLocale;
}>): React.JSX.Element {
  const isFunnel = chart.id === "firstLaunch";
  const plottedColumns = chart.columns.map((column) => ({ key: column.key, bars: stackBars(column.counts) }));
  const { ticks, y } = getChartScale(plottedColumns.flatMap(({ bars }) => bars));
  const columns = chart.columns.length;
  const plotWidth = columns * slotWidth;
  const tooltipTargets: ReadonlyArray<ChartTooltipTarget> = chart.columns.map((column, index) => ({
    key: column.key,
    lines: [
      column.label,
      ...column.counts.filter(({ text }) => text !== "").map(({ label, text }) =>
        isFunnel ? text : `${label}: ${text}`),
      ...column.shares,
    ],
    leftRatio: index / columns,
    widthRatio: 1 / columns,
    topPx: 0,
    heightPx: plotHeight,
  }));

  return (
    <section className={isFunnel ? `${styles.chartCard} ${styles.funnelCard}` : styles.chartCard} aria-labelledby={chart.id}>
      <div className={styles.chartIntro}>
        <h2 className={styles.chartTitle} id={chart.id}>{chart.title}</h2>
        <p className={styles.chartNote}>{chart.note}</p>
        <details className={styles.chartDetails}>
          <summary className={styles.infoButton} aria-label={`${chart.detailsLabel} · ${chart.title}`}>
            <span aria-hidden="true">ⓘ</span>
          </summary>
          {chart.details.map((detail) => <p key={detail} className={styles.chartNote}>{detail}</p>)}
        </details>
      </div>
      {isFunnel ? <p className={styles.chartNote}><bdi>{chart.range}</bdi></p> : (
        <ul className={styles.chartLegend}>
          {chart.legend.map(({ label, color }) => (
            <li key={label}>
              <span className={styles.swatch} style={{ backgroundColor: color }} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      )}
      <div className={styles.chart} dir="ltr">
        <div className={styles.yAxis} aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ insetBlockStart: y(tick) }}>{formatActivityNumber(locale, tick)}</span>
          ))}
        </div>
        <div className={styles.chartScroller} role="region" aria-label={chart.title} tabIndex={0}>
          <div
            className={styles.chartCanvas}
            style={{
              "--columns": columns,
              "--minimum-column-width": isFunnel ? "88px" : "27px",
            } as CSSProperties}
          >
            <div className={styles.plot}>
              <svg
                className={styles.plotSvg}
                style={{ blockSize: plotHeight }}
                viewBox={`0 0 ${plotWidth} ${plotHeight}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {ticks.map((tick) => (
                  <line key={tick} className={tick === 0 ? styles.zeroLine : styles.gridLine} x1={0} x2={plotWidth} y1={y(tick)} y2={y(tick)} />
                ))}
                {plottedColumns.map(({ key, bars }, index) => (
                  <g key={key}>
                    {bars.map(({ label, color, lower, upper }) => (
                      <rect
                        key={label}
                        x={index * slotWidth + 18}
                        width={64}
                        y={y(upper)}
                        height={y(lower) - y(upper)}
                        rx={3}
                        fill={color}
                      />
                    ))}
                  </g>
                ))}
              </svg>
              <ChartTooltipLayer keyboardAccessible startAtLatest={!isFunnel} targets={tooltipTargets} />
            </div>
            <div className={isFunnel ? styles.funnelTicks : styles.weeklyTicks} aria-hidden="true">
              {chart.columns.map(({ key, tick, counts, shares }, index) => isFunnel ? (
                <div key={key} className={styles.funnelTick} dir="auto">
                  <span>{tick}</span>
                  {counts[0].text !== "" && <strong><bdi>{counts[0].text}</bdi></strong>}
                  {shares.map((share) => <span key={share}>{share}</span>)}
                </div>
              ) : index % 4 === 0 && (
                <span key={key} style={{ gridColumn: index + 1 }} dir="auto">{tick}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LevelOneDashboardCharts({ charts, locale }: Readonly<{
  charts: ReadonlyArray<DashboardChart>;
  locale: AppLocale;
}>): React.JSX.Element {
  return (
    <div className={styles.chartGrid}>
      {charts.map((chart) => <DashboardChartCard key={chart.id} chart={chart} locale={locale} />)}
    </div>
  );
}
