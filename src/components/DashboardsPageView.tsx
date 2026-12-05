import { AppScreensBanner } from "@/components/AppScreensBanner";
import { LevelOneDashboardCharts } from "@/components/LevelOneDashboardCharts";
import { MarketingHeading, getMarketingHeadingBadge } from "@/components/MarketingHeading";
import { SiteFrame } from "@/components/SiteFrame";
import { TrackedOutboundLink } from "@/components/TrackedOutboundLink";
import {
  DASHBOARDS_ROUTE_PATHNAME,
  getDashboardDisplay,
  getDashboardsPageDescription,
  getDashboardsPageTitle,
} from "@/lib/dashboardsPage";
import {
  levelOneDashboardSnapshotUrl,
  readGeneratedLevelOneDashboardSnapshot,
} from "@/lib/levelOneDashboardSnapshotBuild";
import type { AppLocale } from "@/lib/i18n";
import { getUiCopy } from "@/lib/uiCopy";
import styles from "@/app/dashboards/page.module.css";

interface DashboardsPageViewProps {
  readonly locale: AppLocale;
}

export function DashboardsPageView({
  locale,
}: DashboardsPageViewProps): React.JSX.Element {
  const activityCopy = getUiCopy(locale).home.activity;
  const snapshot = readGeneratedLevelOneDashboardSnapshot(process.cwd());
  const dashboard = getDashboardDisplay(locale, snapshot);

  return (
    <SiteFrame locale={locale} routePathname={DASHBOARDS_ROUTE_PATHNAME}>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.intro}>
            <MarketingHeading badge={getMarketingHeadingBadge(locale, "activity")} title={getDashboardsPageTitle(locale)} />
            <p className={styles.chartNote}>{getDashboardsPageDescription(locale)}</p>
          </div>
          <TrackedOutboundLink
            className={styles.sourceLink}
            href={levelOneDashboardSnapshotUrl}
            label={activityCopy.sourceLabel}
            locale={locale}
            placement="dashboards"
            target="activity_snapshot"
          />
        </header>

        <div className={styles.snapshotInfo}>
          <p>
            <bdi>{dashboard.dateRange}</bdi>
            {" · "}
            {activityCopy.lastUpdatedLabel}{" "}
            <time dateTime={snapshot.generatedAtUtc}>{dashboard.generatedAt}</time>
          </p>
          <ul className={styles.chartLegend}>
            {dashboard.statusLegend.map(({ mark, label }) => (
              <li key={mark}><bdi>{mark}</bdi> {label}</li>
            ))}
          </ul>
        </div>

        <LevelOneDashboardCharts charts={dashboard.charts} locale={locale} />

        <div className={styles.cta}>
          <AppScreensBanner locale={locale} />
        </div>
      </div>
    </SiteFrame>
  );
}
