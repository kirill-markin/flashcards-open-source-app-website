import type { CSSProperties } from "react";
import { ChartTooltipLayer, type ChartTooltipTarget } from "@/components/ChartTooltipLayer";
import { formatActivityNumber } from "@/lib/activityFormatting";
import { dashboardStatusMarks, type DashboardChart } from "@/lib/dashboardsPage";
import type { AppLocale } from "@/lib/localeConfig";
import styles from "@/app/dashboards/page.module.css";

const plotHeight = 176;
const statusHeight = 16;
const slotWidth = 100;

function getChartScale(chart: DashboardChart) {
  const minimum = Math.min(0, ...chart.columns.flatMap(({ counts }) => counts.map(({ value }) => value ?? 0)));
  const maximum = Math.max(1, ...chart.columns.map(({ counts }) =>
    counts.reduce((total, { value }) => total + Math.max(0, value ?? 0), 0)));
  const targetStep = (maximum - minimum) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = Math.max(1, ([1, 2, 5, 10].find((factor) => factor * magnitude >= targetStep) ?? 10) * magnitude);
  const bottom = Math.floor(minimum / step) * step;
  const top = Math.ceil(maximum / step) * step;
  const ticks = Array.from({ length: Math.round((top - bottom) / step) + 1 }, (_, index) => top - index * step);
  const y = (value: number): number => 8 + (top - value) / (top - bottom) * (plotHeight - 16);
  return { ticks, y };
}

function DashboardChartCard({ chart, locale }: Readonly<{
  chart: DashboardChart;
  locale: AppLocale;
}>): React.JSX.Element {
  const isFunnel = chart.id === "firstLaunch";
  const { ticks, y } = getChartScale(chart);
  const scaleTicks = chart.emptyReasons.length === 0 ? ticks : [];
  const columns = chart.columns.length;
  const plotWidth = columns * slotWidth;
  const tooltipTargets: ReadonlyArray<ChartTooltipTarget> = chart.columns.map((column, index) => ({
    key: column.key,
    lines: [
      column.label,
      ...column.counts.map(({ label, text }) => isFunnel ? text : `${label}: ${text}`),
      ...column.shares.map(({ text }) => text),
    ],
    leftRatio: index / columns,
    widthRatio: 1 / columns,
    topPx: 0,
    heightPx: plotHeight + statusHeight,
  }));

  return (
    <section className={isFunnel ? `${styles.chartCard} ${styles.funnelCard}` : styles.chartCard} aria-labelledby={chart.id}>
      <h2 className={styles.chartTitle} id={chart.id}>{chart.title}</h2>
      <p className={styles.chartNote}>{chart.note}</p>
      {isFunnel ? <p className={styles.chartNote}>{chart.range}</p> : (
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
          {scaleTicks.map((tick) => (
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
                {scaleTicks.map((tick) => (
                  <line key={tick} className={tick === 0 ? styles.zeroLine : styles.gridLine} x1={0} x2={plotWidth} y1={y(tick)} y2={y(tick)} />
                ))}
                {chart.columns.map(({ key, counts }, index) => {
                  let stack = 0;
                  return (
                    <g key={key}>
                      {counts.map(({ label, value, status, color }) => {
                        if (value === null || value === 0) {
                          return null;
                        }
                        const bottom = value < 0 ? value : stack;
                        const top = value < 0 ? 0 : stack + value;
                        if (value > 0) {
                          stack = top;
                        }
                        return (
                          <rect
                            key={label}
                            x={index * slotWidth + 18}
                            width={64}
                            y={y(top)}
                            height={y(bottom) - y(top)}
                            rx={3}
                            fill={color}
                            opacity={status === "provisional" ? 0.45 : 1}
                          />
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
              <div className={styles.statusTicks} style={{ blockSize: statusHeight }} aria-hidden="true">
                {chart.columns.map(({ key, counts }) => (
                  <span key={key}>
                    {counts.some(({ status }) => status === "provisional") ? dashboardStatusMarks.provisional : null}
                    {counts.some(({ status }) => status === "withheld") ? dashboardStatusMarks.withheld : null}
                    {counts.some(({ status }) => status === "unavailable") ? dashboardStatusMarks.unavailable : null}
                  </span>
                ))}
              </div>
              <ChartTooltipLayer keyboardAccessible targets={tooltipTargets} />
            </div>
            <div className={isFunnel ? styles.funnelTicks : styles.weeklyTicks} aria-hidden="true">
              {chart.columns.map(({ key, tick, estimate, shares }, index) => isFunnel ? (
                <div key={key} className={styles.funnelTick} dir="auto">
                  <span>{tick}</span>
                  {estimate !== null ? <strong>{estimate}</strong> : null}
                  {shares.map(({ label, text }) => <span key={label}>{text}</span>)}
                </div>
              ) : index % 4 === 0 && (
                <span key={key} style={{ gridColumn: index + 1 }} dir="auto">{tick}</span>
              ))}
            </div>
          </div>
        </div>
        {chart.emptyReasons.length > 0 ? (
          <div className={styles.emptyReasons} dir="auto" style={{ insetBlockStart: plotHeight / 2 }}>
            {chart.emptyReasons.map((reason) => <p key={reason}>{reason}</p>)}
          </div>
        ) : null}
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
