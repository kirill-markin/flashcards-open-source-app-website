import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import {
  LLMS_ASSET_PATHNAME,
  getMarkdownPathnameFromPagePathname,
  getPagePathnameFromMarkdownPathname,
} from "./lib/markdownAssetPaths";
import { parseMarkdownAssetManifest } from "./lib/markdownAssetManifest";
import { SITE_URL } from "./lib/site";
import { getBlogTrailingSlashRedirect } from "./lib/blogRouting";
import { getLocalizedLegacyRedirectPathname } from "./lib/legacyRedirects";

const markdownManifest = parseMarkdownAssetManifest(
  process.env.MARKDOWN_ASSET_MANIFEST_JSON
    ?? (() => {
      throw new Error("MARKDOWN_ASSET_MANIFEST_JSON is required by the Markdown proxy.");
    })(),
);

const retiredPathnames = new Set(markdownManifest.retired);

const markdownCacheControl =
  "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";

const canonicalHost = new URL(SITE_URL).host;

// The former product domain and both `www` hosts are permanently redirected to the
// canonical marketing host. Every other host, including Vercel preview hosts, is served
// as-is.
const redirectedHosts: ReadonlySet<string> = new Set([
  `www.${canonicalHost}`,
  "flashcards-open-source-app.com",
  "www.flashcards-open-source-app.com",
]);

function createEmptyNotFoundResponse(): NextResponse {
  return new NextResponse(null, { status: 404 });
}

function setMarkdownHeaders(response: NextResponse): NextResponse {
  response.headers.set("Content-Type", "text/markdown; charset=utf-8");
  response.headers.set("Cache-Control", markdownCacheControl);
  response.headers.set("Vary", "Accept");
  return response;
}

// The canonical target is the same-locale HTML page, and a package page is itself
// canonicalized to the deck's audience-language route, so a package `.md` URL rendered
// under a non-audience locale ends a two-hop canonical chain. That is deliberate rather
// than overlooked: `.md` URLs are emitted by no sitemap, so they are reachable and
// advertised through the `rel="alternate"` header but never submitted for indexing, and a
// chain on an unsubmitted URL costs nothing. Pointing straight at the canonical route
// would mean carrying a per-package canonical map in the Markdown asset manifest, which
// the proxy parses on every cold start. Revisit only if `.md` URLs are ever submitted for
// indexing.
function setMarkdownSuccessHeaders(
  response: NextResponse,
  pagePathname: string,
): NextResponse {
  setMarkdownHeaders(response);
  response.headers.set(
    "Link",
    `<${new URL(pagePathname, SITE_URL).toString()}>; rel="canonical", <${pagePathname}>; rel="alternate"; type="text/html"`,
  );
  return response;
}

function createMarkdownResponse(
  request: NextRequest,
  pagePathname: string,
): NextResponse {
  const assetPathname = markdownManifest.markdown[pagePathname];

  if (assetPathname === undefined) {
    return setMarkdownHeaders(
      new NextResponse(`# 404\n\nPage not found: ${pagePathname}\n`, {
        status: 404,
      }),
    );
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = assetPathname;
  return setMarkdownSuccessHeaders(
    NextResponse.rewrite(rewriteUrl),
    pagePathname,
  );
}

function createRetiredResponse(
  request: NextRequest,
  pathname: string,
): NextResponse | null {
  const withoutSlash = pathname.replace(/\/+$/, "");
  const directMarkdownPathname = getPagePathnameFromMarkdownPathname(withoutSlash);
  const pagePathname = directMarkdownPathname ?? `${withoutSlash}/`;
  if (!retiredPathnames.has(pagePathname)) {
    return null;
  }
  const isMarkdown = directMarkdownPathname !== null
    || (request.headers.get("accept") ?? "").includes("text/markdown");
  const response = new NextResponse(
    isMarkdown ? "# 410\n\nThis article has been retired.\n" : null,
    { status: 410 },
  );
  response.headers.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
  response.headers.set("Vary", "Accept");
  if (isMarkdown) {
    response.headers.set("Content-Type", "text/markdown; charset=utf-8");
  }
  return response;
}

function isPrivatePathname(pathname: string): boolean {
  return pathname === "/__markdown"
    || pathname.startsWith("/__markdown/")
    || pathname === "/catalog-facet-static"
    || pathname.startsWith("/catalog-facet-static/")
    || pathname === "/api/page-markdown"
    || pathname.startsWith("/api/page-markdown/");
}

function negotiateMarketingResponse(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") ?? "";

  if (redirectedHosts.has(host)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.host = canonicalHost;
    return NextResponse.redirect(redirectUrl, 308);
  }

  if (isPrivatePathname(pathname)) {
    return createEmptyNotFoundResponse();
  }

  const localizedLegacyRedirect = getLocalizedLegacyRedirectPathname(pathname);
  if (localizedLegacyRedirect !== null) {
    const redirectUrl = new URL(request.url);
    redirectUrl.pathname = localizedLegacyRedirect;
    return NextResponse.redirect(redirectUrl, 308);
  }

  const retiredResponse = createRetiredResponse(request, pathname);
  if (retiredResponse !== null) {
    return retiredResponse;
  }

  const blogSlashRedirect = getBlogTrailingSlashRedirect(pathname);
  if (blogSlashRedirect !== null) {
    const redirectUrl = new URL(request.url);
    redirectUrl.pathname = blogSlashRedirect;
    return NextResponse.redirect(redirectUrl, 308);
  }

  if (pathname === "/llms.txt") {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = LLMS_ASSET_PATHNAME;
    const response = NextResponse.rewrite(rewriteUrl);
    response.headers.set("Content-Type", "text/plain; charset=utf-8");
    response.headers.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
    response.headers.set("Vary", "Accept");
    return response;
  }

  const directMarkdownPagePathname = getPagePathnameFromMarkdownPathname(pathname);

  if (directMarkdownPagePathname !== null) {
    return createMarkdownResponse(request, directMarkdownPagePathname);
  }

  const accept = request.headers.get("accept") ?? "";

  if (
    accept.includes("text/markdown")
    && pathname.startsWith("/api/") === false
    && pathname.startsWith("/_next/") === false
  ) {
    if (pathname !== "/" && pathname.endsWith("/") === false) {
      return createEmptyNotFoundResponse();
    }

    return createMarkdownResponse(request, pathname);
  }

  const internalFacetPathname = markdownManifest.facets[pathname];
  const response = internalFacetPathname === undefined
    ? NextResponse.next()
    : NextResponse.rewrite(new URL(internalFacetPathname, request.url));
  response.headers.set("Vary", "Accept");
  const pagePathname = pathname === "/" || pathname.endsWith("/")
    ? pathname
    : `${pathname}/`;

  if (markdownManifest.markdown[pagePathname] !== undefined) {
    response.headers.set(
      "Link",
      `<${getMarkdownPathnameFromPagePathname(pagePathname)}>; rel="alternate"; type="text/markdown"`,
    );
  }

  return response;
}

export function proxy(request: NextRequest, event: NextFetchEvent): NextResponse {
  try {
    return negotiateMarketingResponse(request);
  } catch (error) {
    const environment = process.env.NIBOMO_SENTRY_ENVIRONMENT;
    const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
    if (environment && dsn) {
      try {
        event.waitUntil(
          import("./sentry.server.config")
            .then(({ captureServerError }) => captureServerError(error, "auto.function.nextjs.proxy", environment, dsn))
            .catch(() => console.error("Nibomo Sentry could not report a Proxy error.")),
        );
      } catch {
        console.error("Nibomo Sentry could not schedule Proxy error reporting.");
      }
    }
    throw error;
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)|robots\\.txt).*)",
  ],
};
