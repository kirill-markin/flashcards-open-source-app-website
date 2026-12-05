import type { MetadataRoute } from "next";
import { DOC_SLUGS } from "@/data/docs";
import { listBlogPosts } from "@/lib/blog";
import { hasDocTranslation } from "@/lib/docs";
import {
  getAbsoluteUrl,
  getLocalizedPathname,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";
import { readGeneratedLevelOneDashboardSnapshot } from "@/lib/levelOneDashboardSnapshotBuild";
import { DASHBOARDS_ROUTE_PATHNAME } from "@/lib/dashboardsPage";
import { MCP_ROUTE_PATHNAME } from "@/lib/mcpPage";
import {
  getLanguageAlternates,
  hasRouteTranslation,
} from "@/lib/routeTranslations";
import {
  hasMarketingPageTranslation,
  MARKETING_PAGE_SLUGS,
} from "@/lib/content/readPageContent";
import { readPublicCatalog } from "@/lib/publicCatalogData";
import { createPublicCatalogSitemapEntries } from "@/lib/publicCatalogSitemap";

function getMarketingRoutePathname(
  slug: (typeof MARKETING_PAGE_SLUGS)[number]
): string {
  if (slug === "home") {
    return "/";
  }

  return `/${slug}/`;
}

function getMarketingPriority(
  slug: (typeof MARKETING_PAGE_SLUGS)[number]
): number {
  switch (slug) {
    case "home":
      return 1;
    case "pricing":
      return 0.8;
    case "privacy":
    case "support":
    case "terms":
      return 0.3;
    default:
      throw new Error(`Unsupported marketing page slug in sitemap: ${slug}`);
  }
}

function getMarketingChangeFrequency(
  slug: (typeof MARKETING_PAGE_SLUGS)[number]
): MetadataRoute.Sitemap[number]["changeFrequency"] {
  switch (slug) {
    case "home":
      return "weekly";
    case "pricing":
      return "monthly";
    case "privacy":
    case "support":
    case "terms":
      return "yearly";
    default:
      throw new Error(`Unsupported marketing page slug in sitemap: ${slug}`);
  }
}

function getMarketingEntries(): MetadataRoute.Sitemap {
  return MARKETING_PAGE_SLUGS.flatMap((slug) => {
    const routePathname = getMarketingRoutePathname(slug);

    return SUPPORTED_LOCALES.filter((locale) =>
      hasMarketingPageTranslation(slug, locale)
    ).map((locale) => ({
      url: getAbsoluteUrl(getLocalizedPathname(locale, routePathname)),
      changeFrequency: getMarketingChangeFrequency(slug),
      priority: getMarketingPriority(slug),
      alternates: {
        languages: getLanguageAlternates(routePathname),
      },
    }));
  });
}

function getDashboardsEntries(): MetadataRoute.Sitemap {
  const snapshot = readGeneratedLevelOneDashboardSnapshot(process.cwd());

  return getLocalizedContentEntries(
    DASHBOARDS_ROUTE_PATHNAME,
    0.7,
    "daily",
    snapshot.generatedAtUtc.slice(0, 10)
  );
}

function getLocalizedContentEntries(
  routePathname: string,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  lastModified?: string
): MetadataRoute.Sitemap {
  return SUPPORTED_LOCALES.filter((locale) =>
    hasRouteTranslation(routePathname, locale)
  ).map((locale) => ({
    url: getAbsoluteUrl(getLocalizedPathname(locale, routePathname)),
    ...(lastModified === undefined ? {} : { lastModified }),
    changeFrequency,
    priority,
    alternates: {
      languages: getLanguageAlternates(routePathname),
    },
  }));
}

function getDocsEntries(): MetadataRoute.Sitemap {
  const docsIndexEntries = getLocalizedContentEntries("/docs/", 0.7, "monthly");

  const docEntries = DOC_SLUGS.flatMap((slug) =>
    SUPPORTED_LOCALES.filter((locale) => hasDocTranslation(slug, locale)).map(
      (locale) => ({
        url: getAbsoluteUrl(getLocalizedPathname(locale, `/docs/${slug}/`)),
        changeFrequency: "monthly" as const,
        priority: 0.5,
        alternates: {
          languages: getLanguageAlternates(`/docs/${slug}/`),
        },
      })
    )
  );

  return [...docsIndexEntries, ...docEntries];
}

function getBlogEntries(): MetadataRoute.Sitemap {
  const blogIndexEntries = getLocalizedContentEntries("/blog/", 0.7, "weekly");
  const blogEntries = SUPPORTED_LOCALES.flatMap((locale) =>
    listBlogPosts(locale)
      .toSorted((left, right) => left.slug.localeCompare(right.slug))
      .map((post) => ({
        url: getAbsoluteUrl(getLocalizedPathname(locale, `/blog/${post.slug}/`)),
        lastModified: post.updated ?? post.date,
        changeFrequency: "monthly" as const,
        priority: 0.6,
        alternates: {
          languages: getLanguageAlternates(`/blog/${post.slug}/`),
        },
      }))
  );

  return [...blogIndexEntries, ...blogEntries];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const publicCatalog = readPublicCatalog();

  return [
    ...getMarketingEntries(),
    ...getDashboardsEntries(),
    ...getLocalizedContentEntries(MCP_ROUTE_PATHNAME, 0.6, "monthly"),
    ...getDocsEntries(),
    ...getBlogEntries(),
    ...(publicCatalog === null
      ? []
      : createPublicCatalogSitemapEntries(publicCatalog)),
  ];
}
