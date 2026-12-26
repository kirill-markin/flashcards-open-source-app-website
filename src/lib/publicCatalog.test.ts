import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ImageConfigContext } from "next/dist/shared/lib/image-config-context.shared-runtime";
import { imageConfigDefault } from "next/dist/shared/lib/image-config";
import { remark } from "remark";
import gfm from "remark-gfm";
import type { GlobalActivitySnapshot } from "./globalActivitySnapshot";
import { SUPPORTED_LOCALES } from "./localeConfig";
import { resolveBlogDeckResource } from "./blogDeckResource";
import { PUBLIC_CATALOG_AUDIENCE_TAGS } from "./publicCatalogAudience";
import { parsePublicCatalogBuildConfiguration, serializePublicCatalogDump } from "./publicCatalogBuild";
import {
  createPublicCatalogBrowseData,
  parsePublicCatalogQuery,
  queryPublicCatalogPackages,
} from "./publicCatalogBrowse";
import {
  formatPublicCatalogLanguageLabel,
  getPublicCatalogLanguageName,
} from "./publicCatalogLanguageNames";
import {
  getCanonicalPagePathname,
  getMarkdownAssetPathname,
  getPagePathnameFromMarkdownPathname,
} from "./markdownAssetPaths";
import {
  parseMarkdownAssetManifest,
  serializeMarkdownAssetManifest,
} from "./markdownAssetManifest";
import { renderMarkdownDocument } from "./markdownServe";
import { renderMarkdownLink } from "./markdownLinks";
import { renderMarkdownToHtml } from "./content/renderMarkdownToHtml";
import { getPublicCatalogAuthorBioExcerpt } from "./publicCatalogAuthor";
import {
  getPublicCatalogUiCopy,
  interpolatePublicCatalogCardHeading,
} from "./publicCatalogCopy";
import { getPublicCatalogDestinationCopy } from "./publicCatalogDestinationCopy";
import {
  listPublicCatalogMarkdownPagePaths,
  renderPublicCatalogLlmsSection,
  renderPublicCatalogMarkdownDocument,
} from "./publicCatalogMarkdown";
import {
  getPublicCatalogCoverImage,
  getPublicCatalogCoverInitial,
  getPublicCatalogCoverPlaceholderAccessibleLabel,
  getPublicCatalogCoverRenderData,
} from "./publicCatalogCover";
import {
  formatPublicCatalogCardCount,
  formatPublicCatalogDate,
  formatPublicCatalogNumber,
  formatPublicCatalogPackageCount,
  getPublicCatalogPackageAlignmentFacts,
  getPublicCatalogPackageContentWarning,
} from "./publicCatalogFormatting";
import {
  renderPublicCatalogCardMarkdownToHtml,
  renderPublicCatalogDescriptionMarkdownToHtml,
} from "./publicCatalogMarkdownHtml";
import {
  normalizePublicCatalogCardMarkdownFragment,
  projectPublicCatalogCardMarkdownToPlainText,
} from "./publicCatalogMarkdownFragment";
import { parsePublicCatalogDump } from "./publicCatalogParser";
import {
  createCachedPublicCatalogReader,
  createPublicCatalogReadModel,
  getPublicCatalogAuthorBySlug,
  getPublicCatalogCollectionBySlug,
  getPublicCatalogCollectionCoverMediaAsset,
  getPublicCatalogCollectionsByPackageSlug,
  getPublicCatalogPackageBySlug,
  getPublicCatalogPackageCardTags,
  getPublicCatalogPackagesByAuthorSlug,
  getPublicCatalogPackagesByCollectionSlug,
  getPublicCatalogPackagesByLanguageTag,
  getPublicCatalogRelatedPackages,
} from "./publicCatalogReadModel";
import type {
  PublicCatalogDump,
  PublicCatalogPackageVersion,
} from "./publicCatalogTypes";
import {
  getPublicCatalogAuthorRoutePathname,
  getPublicCatalogCollectionRoutePathname,
  getPublicCatalogLanguageRoutePathname,
  getPublicCatalogPackageAudienceLocales,
  getPublicCatalogPackageCanonicalLocales,
  getPublicCatalogPackageCanonicalPathname,
  getPublicCatalogPackageLocalizedPathname,
  getPublicCatalogPackagePageLocales,
  getPublicCatalogPackageRoutePathname,
  getPublicCatalogRootUrl,
  PUBLIC_CATALOG_AUTHORS_ROUTE_PATHNAME,
  PUBLIC_CATALOG_COLLECTIONS_ROUTE_PATHNAME,
  isPublicCatalogPageRoutePathname,
  isPublicCatalogSharedPageRoutePathname,
  resolvePublicCatalogPackageCanonicalLocale,
  resolvePublicCatalogRouteSegment,
} from "./publicCatalogUrls";
import {
  assertUniquePublicCatalogFacetAliases,
  getMarkdownAssetDigest,
  getPublicCatalogFacetAlias,
  getPublicCatalogFacetInternalPathname,
  resolvePublicCatalogFacetAlias,
} from "./publicCatalogStaticAssets";
import { createPublicCatalogSitemapEntries } from "./publicCatalogSitemap";
import {
  getLocaleSwitcherEntries,
  getLocaleSwitcherEntriesForLocales,
} from "./routeTranslations";
import {
  createPublicCatalogCollectionMetadata,
  createPublicCatalogPackageMetadata,
  createPublicCatalogRootMetadata,
} from "./seo/createPublicCatalogMetadata";
import {
  createPublicCatalogAuthorJsonLd,
  createPublicCatalogAuthorsJsonLd,
  createPublicCatalogCollectionJsonLd,
  createPublicCatalogFacetJsonLd,
  createPublicCatalogPackageJsonLd,
  createPublicCatalogRootJsonLd,
} from "./seo/publicCatalogStructuredData";
import { serializeStructuredData } from "./seo/structuredData";
import { OPEN_GRAPH_IMAGE_URL, TWITTER_IMAGE_URL } from "./site";

type Mutable<T> = T extends ReadonlyArray<infer Item>
  ? Array<Mutable<Item>>
  : T extends object
    ? { -readonly [Key in keyof T]: Mutable<T[Key]> }
    : T;

type EducationalAlignmentField =
  | "educationalFramework"
  | "educationalLevel"
  | "educationalSubject";

// Snapshots older than schemaVersion 3 omit the educational alignment fields.
type PublicCatalogPackageVersionFixture =
  & Mutable<Omit<PublicCatalogPackageVersion, EducationalAlignmentField>>
  & Partial<Record<EducationalAlignmentField, string | null>>;

type PublicCatalogDumpFixture =
  & Mutable<Omit<PublicCatalogDump, "packageVersions">>
  & { packageVersions: Array<PublicCatalogPackageVersionFixture> };

interface MarkdownAstNode {
  readonly alt?: string | null;
  readonly checked?: boolean | null;
  readonly children?: ReadonlyArray<MarkdownAstNode>;
  readonly depth?: number;
  readonly ordered?: boolean;
  readonly type: string;
  readonly url?: string;
  readonly value?: string;
}

const emptyActivitySnapshot: GlobalActivitySnapshot = {
  schemaVersion: 3,
  generatedAtUtc: "2026-08-02T12:00:00.000Z",
  asOfUtc: "2026-08-02T00:00:00.000Z",
  from: "2026-08-01",
  to: "2026-08-01",
  totals: {
    uniqueReviewingUsers: 0,
    reviewEvents: {
      total: 0,
      byPlatform: { web: 0, android: 0, ios: 0, agent: 0, unattributed: 0 },
    },
  },
  days: [{
    date: "2026-08-01",
    uniqueReviewingUsers: 0,
    newReviewingUsers: 0,
    returningReviewingUsers: 0,
    reviewEvents: {
      total: 0,
      byPlatform: { web: 0, android: 0, ios: 0, agent: 0, unattributed: 0 },
    },
  }],
};

const asciiControlCodePoints: ReadonlyArray<number> = [
  ...Array.from({ length: 32 }, (_unused, index): number => index),
  0x7F,
];
const percentEncodedAsciiControls: ReadonlyArray<string> = asciiControlCodePoints.flatMap(
  (codePoint) => {
    const hexadecimal = codePoint.toString(16).padStart(2, "0");
    const lowercase = `%${hexadecimal}`;
    const uppercase = `%${hexadecimal.toUpperCase()}`;

    return lowercase === uppercase ? [lowercase] : [lowercase, uppercase];
  },
);

const fixtureAuthorId = "00000000-0000-4000-a001-000000000001";
const fixturePackageId = "00000000-0000-4000-a002-000000000001";
const fixtureSecondPackageId = "00000000-0000-4000-a002-000000000002";
const fixtureOldVersionId = "00000000-0000-4000-a003-000000000001";
const fixtureLatestVersionId = "00000000-0000-4000-a003-000000000002";
const fixtureSecondVersionId = "00000000-0000-4000-a003-000000000003";
const fixtureOldCardId = "00000000-0000-4000-a004-000000000001";
const fixtureFirstCardId = "00000000-0000-4000-a004-000000000002";
const fixtureSecondCardId = "00000000-0000-4000-a004-000000000003";
const fixtureOldMediaId = "00000000-0000-4000-a005-000000000001";
const fixtureCoverMediaId = "00000000-0000-4000-a005-000000000002";
const fixtureInlineMediaId = "00000000-0000-4000-a005-000000000003";
const fixtureCollectionId = "00000000-0000-4000-a006-000000000001";
const missingVersionId = "00000000-0000-4000-a003-000000000099";
const missingMediaId = "00000000-0000-4000-a005-000000000099";
const missingPackageId = "00000000-0000-4000-a002-000000000099";
const orphanAuthorId = "00000000-0000-4000-a001-000000000099";
const orphanCollectionId = "00000000-0000-4000-a006-000000000099";
// Welsh is outside the product's language set, so it stays unsupported as
// interface locales keep being added.
const unsupportedLanguageTag = "cy";

function parseMarkdownAst(markdown: string): MarkdownAstNode {
  return remark().parse(markdown) as MarkdownAstNode;
}

function listMarkdownAstNodes(node: MarkdownAstNode): ReadonlyArray<MarkdownAstNode> {
  return [node, ...(node.children ?? []).flatMap(listMarkdownAstNodes)];
}

function createValidDump(): PublicCatalogDumpFixture {
  return {
    schemaVersion: 1,
    generatedAt: "2026-08-02T12:00:00.000Z",
    authors: [
      {
        authorId: fixtureAuthorId,
        slug: "author-one",
        displayName: "Author One",
        bio: "Author bio",
        websiteUrl: "https://example.com/author-one",
      },
    ],
    packages: [
      {
        packageId: fixturePackageId,
        authorId: fixtureAuthorId,
        slug: "canonical-package",
        status: "published",
        latestPackageVersionId: fixtureLatestVersionId,
        versionCount: 2,
        publishedAt: "2026-08-02T10:00:00.000Z",
      },
    ],
    packageVersions: [
      {
        packageVersionId: fixtureOldVersionId,
        packageId: fixturePackageId,
        versionNumber: 1,
        status: "published",
        slug: "canonical-package",
        title: "Old version title",
        summary: "Old version summary",
        description: "Old version description",
        languageTags: ["zh"],
        license: "Old license",
        contentWarning: "Old warning",
        coverMediaAssetId: fixtureOldMediaId,
        cardCount: 1,
        updatedAt: "2026-08-01T11:00:00.000Z",
        publishedAt: "2026-08-01T10:00:00.000Z",
        installUrl: `https://app.flashcards-open-source-app.com/catalog/import/${fixtureOldVersionId}`,
      },
      {
        packageVersionId: fixtureLatestVersionId,
        packageId: fixturePackageId,
        versionNumber: 2,
        status: "published",
        slug: "canonical-package",
        title: "Canonical package title",
        summary: "Canonical package summary",
        description: "Canonical **package** description",
        languageTags: ["en", "es"],
        license: "CC0-1.0",
        contentWarning: null,
        coverMediaAssetId: fixtureCoverMediaId,
        cardCount: 2,
        updatedAt: "2026-08-02T11:00:00.000Z",
        publishedAt: "2026-08-02T10:00:00.000Z",
        installUrl: `https://app.flashcards-open-source-app.com/catalog/import/${fixtureLatestVersionId}`,
      },
    ],
    cards: [
      {
        packageCardId: fixtureOldCardId,
        packageVersionId: fixtureOldVersionId,
        ordinal: 1,
        frontText: "Old front ![old](fcasset:old.webp)",
        backText: "Old back",
        cardType: "basic",
        tags: [],
        mediaAssetIds: [],
      },
      {
        packageCardId: fixtureSecondCardId,
        packageVersionId: fixtureLatestVersionId,
        ordinal: 2,
        frontText: "Second front",
        backText: "Second back",
        cardType: "basic",
        tags: ["second"],
        mediaAssetIds: [],
      },
      {
        packageCardId: fixtureFirstCardId,
        packageVersionId: fixtureLatestVersionId,
        ordinal: 1,
        frontText: "First **front** ![inline](fcasset:inline.webp)",
        backText: "First [back](https://example.com)",
        cardType: "basic",
        tags: ["first"],
        mediaAssetIds: [fixtureInlineMediaId],
      },
    ],
    mediaAssets: [
      {
        packageMediaAssetId: fixtureOldMediaId,
        packageVersionId: fixtureOldVersionId,
        packageMediaKey: "old.webp",
        altText: "Old image",
        credit: null,
        license: "CC0-1.0",
        mimeType: "image/webp",
        sizeBytes: 100,
        downloadUrl: `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureOldVersionId}/media-assets/old.webp/download`,
      },
      {
        packageMediaAssetId: fixtureCoverMediaId,
        packageVersionId: fixtureLatestVersionId,
        packageMediaKey: "cover.webp",
        altText: "Cover image",
        credit: null,
        license: "CC0-1.0",
        mimeType: "image/webp",
        sizeBytes: 200,
        downloadUrl: `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/cover.webp/download`,
      },
      {
        packageMediaAssetId: fixtureInlineMediaId,
        packageVersionId: fixtureLatestVersionId,
        packageMediaKey: "inline.webp",
        altText: "Inline image",
        credit: "Example credit",
        license: "CC-BY-4.0",
        mimeType: "image/webp",
        sizeBytes: 300,
        downloadUrl: `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/inline.webp/download`,
      },
    ],
    collections: [
      {
        collectionId: fixtureCollectionId,
        slug: "starter-collection",
        title: "Starter collection",
        summary: "Collection summary",
        description: "Collection **description**",
        languageTags: ["en"],
        coverPackageId: fixturePackageId,
        status: "published",
        updatedAt: "2026-08-02T11:30:00.000Z",
        publishedAt: "2026-08-02T11:00:00.000Z",
      },
    ],
    collectionPackages: [
      {
        collectionId: fixtureCollectionId,
        packageId: fixturePackageId,
        ordinal: 1,
      },
    ],
  };
}

interface RecommendationPackageFixture {
  readonly index: number;
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly languageTags: ReadonlyArray<string>;
  readonly publishedAt: string;
  readonly cardTags: ReadonlyArray<string>;
  readonly cardContent: string;
}

function appendRecommendationPackage(
  input: PublicCatalogDumpFixture,
  fixture: RecommendationPackageFixture,
): void {
  const idSuffix = fixture.index.toString().padStart(12, "0");
  const packageId = `10000000-0000-4000-a002-${idSuffix}`;
  const packageVersionId = `10000000-0000-4000-a003-${idSuffix}`;
  const packageCardId = `10000000-0000-4000-a004-${idSuffix}`;

  input.packages.push({
    packageId,
    authorId: fixtureAuthorId,
    slug: fixture.slug,
    status: "published",
    latestPackageVersionId: packageVersionId,
    versionCount: 1,
    publishedAt: fixture.publishedAt,
  });
  input.packageVersions.push({
    packageVersionId,
    packageId,
    versionNumber: 1,
    status: "published",
    slug: fixture.slug,
    title: fixture.title,
    summary: fixture.summary,
    description: fixture.description,
    languageTags: [...fixture.languageTags],
    license: "CC0-1.0",
    contentWarning: null,
    coverMediaAssetId: null,
    cardCount: 1,
    updatedAt: fixture.publishedAt,
    publishedAt: fixture.publishedAt,
    installUrl:
      `https://app.flashcards-open-source-app.com/catalog/import/${packageVersionId}`,
  });
  input.cards.push({
    packageCardId,
    packageVersionId,
    ordinal: 1,
    frontText: fixture.cardContent,
    backText: "",
    cardType: "basic",
    tags: [...fixture.cardTags],
    mediaAssetIds: [],
  });
}

function prepareRecommendationTarget(
  input: PublicCatalogDumpFixture,
  title: string,
  languageTags: ReadonlyArray<string>,
): void {
  const targetVersion = input.packageVersions[1];

  assert.ok(targetVersion);
  targetVersion.title = title;
  targetVersion.summary = "";
  targetVersion.description = "";
  targetVersion.languageTags = [...languageTags];
  input.cards
    .filter((card) => card.packageVersionId === fixtureLatestVersionId)
    .forEach((card) => {
      card.frontText = "";
      card.backText = "";
      card.tags = [];
    });
}

test("accepts schema v1, v2 and v3 while ignoring obsolete v1 topic fields", () => {
  const v1Input = createValidDump();
  const v1Dump = parsePublicCatalogDump({
    ...v1Input,
    packageVersions: v1Input.packageVersions.map((version) => ({
      ...version,
      topicTags: "obsolete-topic",
    })),
    collections: v1Input.collections.map((collection) => ({
      ...collection,
      topicTags: "obsolete-topic",
    })),
  });
  const v2Dump = parsePublicCatalogDump({
    ...createValidDump(),
    schemaVersion: 2,
  });
  const v3Dump = parsePublicCatalogDump({
    ...createValidDump(),
    schemaVersion: 3,
  });
  const v1Version = v1Dump.packageVersions[0];
  const v1Collection = v1Dump.collections[0];

  assert.ok(v1Version);
  assert.ok(v1Collection);
  assert.equal(v1Dump.schemaVersion, 1);
  assert.equal(v2Dump.schemaVersion, 2);
  assert.equal(v3Dump.schemaVersion, 3);
  assert.equal("topicTags" in v1Version, false);
  assert.equal("topicTags" in v1Collection, false);
  assert.equal(
    JSON.stringify(createPublicCatalogReadModel(v1Dump)).includes("obsolete-topic"),
    false,
  );
  assert.throws(
    () => parsePublicCatalogDump({ ...createValidDump(), schemaVersion: 4 }),
    /schemaVersion must be one of 1, 2, 3, received 4/,
  );
});

test("reads educational alignment fields and yields null when a snapshot omits them", () => {
  const alignedInput = createValidDump();

  alignedInput.schemaVersion = 3;
  alignedInput.packageVersions[0].educationalSubject = null;
  alignedInput.packageVersions[0].educationalFramework = null;
  alignedInput.packageVersions[0].educationalLevel = null;
  alignedInput.packageVersions[1].educationalSubject = "Statistics";
  alignedInput.packageVersions[1].educationalFramework = "AP Statistics";
  alignedInput.packageVersions[1].educationalLevel = "High school";

  const listAlignments = (dump: PublicCatalogDump) =>
    dump.packageVersions.map((version) => [
      version.educationalSubject,
      version.educationalFramework,
      version.educationalLevel,
    ]);

  assert.deepEqual(listAlignments(parsePublicCatalogDump(alignedInput)), [
    [null, null, null],
    ["Statistics", "AP Statistics", "High school"],
  ]);
  assert.deepEqual(listAlignments(parsePublicCatalogDump(createValidDump())), [
    [null, null, null],
    [null, null, null],
  ]);
  assert.throws(
    () => parsePublicCatalogDump({
      ...createValidDump(),
      packageVersions: createValidDump().packageVersions.map((version) => ({
        ...version,
        educationalLevel: 7,
      })),
    }),
    /packageVersions\[0\]\.educationalLevel must be a string/,
  );
});

test("shows educational subject and level only when the deck carries a value", () => {
  const renderAlignment = (subject: string | null, level: string | null) => {
    const input = createValidDump();

    input.schemaVersion = 3;
    input.packageVersions[1].educationalSubject = subject;
    input.packageVersions[1].educationalFramework = "AP Statistics";
    input.packageVersions[1].educationalLevel = level;

    const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
    const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");
    const markdown = renderPublicCatalogMarkdownDocument(
      "catalog/packages/canonical-package",
      model,
    )?.markdown;

    assert.ok(packageView);
    assert.ok(markdown);

    return {
      facts: getPublicCatalogPackageAlignmentFacts(
        packageView.latestVersion,
        getPublicCatalogUiCopy("en"),
      ),
      markdown,
    };
  };

  const present = renderAlignment("Statistics", "High school");
  const absent = renderAlignment(null, null);
  const empty = renderAlignment("", "");
  const blank = renderAlignment("  ", "\n");
  const partial = renderAlignment("Statistics", "");

  assert.deepEqual(present.facts, [
    { label: "Subject", value: "Statistics" },
    { label: "Level", value: "High school" },
  ]);
  assert.match(present.markdown, /\n- Subject: Statistics\n- Level: High school\n/);
  // The framework stays machine-readable only, so it never reaches a rendered row.
  assert.equal(present.markdown.includes("AP Statistics"), false);
  assert.deepEqual(partial.facts, [{ label: "Subject", value: "Statistics" }]);
  assert.match(partial.markdown, /\n- Subject: Statistics\n/);
  assert.equal(partial.markdown.includes("- Level:"), false);
  assert.deepEqual(absent.facts, []);
  assert.deepEqual(empty.facts, []);
  assert.deepEqual(blank.facts, []);
  [absent, empty, blank].forEach(({ markdown }) => {
    assert.equal(markdown.includes("- Subject:"), false);
    assert.equal(markdown.includes("- Level:"), false);
  });
});

test("shows the content warning only when the deck carries a value", () => {
  const renderContentWarning = (contentWarning: string | null) => {
    const input = createValidDump();

    input.packageVersions[1].contentWarning = contentWarning;

    const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
    const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");
    const markdown = renderPublicCatalogMarkdownDocument(
      "catalog/packages/canonical-package",
      model,
    )?.markdown;

    assert.ok(packageView);
    assert.ok(markdown);

    return {
      warning: getPublicCatalogPackageContentWarning(packageView.latestVersion),
      markdown,
    };
  };

  const present = renderContentWarning("Covers graphic medical imagery");
  const absent = renderContentWarning(null);
  const empty = renderContentWarning("");
  const blank = renderContentWarning("  \n");

  assert.equal(present.warning, "Covers graphic medical imagery");
  assert.match(
    present.markdown,
    /\n> \*\*Content warning:\*\* Covers graphic medical imagery\n/,
  );
  [absent, empty, blank].forEach(({ warning, markdown }) => {
    assert.equal(warning, null);
    assert.equal(markdown.includes("Content warning"), false);
  });
});

test("parses the schema and builds latest-version-only lookup data", () => {
  const dump = parsePublicCatalogDump(createValidDump());
  const model = createPublicCatalogReadModel(dump);
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

  assert.ok(packageView);
  assert.equal(packageView.latestVersion.title, "Canonical package title");
  assert.equal(packageView.latestVersion.packageVersionId, fixtureLatestVersionId);
  assert.deepEqual(
    packageView.cards.map((card) => card.packageCardId),
    [fixtureFirstCardId, fixtureSecondCardId],
  );
  assert.deepEqual(
    packageView.mediaAssets.map((mediaAsset) => mediaAsset.packageMediaAssetId),
    [fixtureCoverMediaId, fixtureInlineMediaId],
  );
  assert.equal(packageView.coverMediaAsset?.packageMediaAssetId, fixtureCoverMediaId);
  assert.deepEqual(
    createPublicCatalogBrowseData(model, "en").packages[0].packageView.coverMediaAsset,
    {
      altText: "Cover image",
      downloadUrl:
        `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/cover.webp/download`,
      mimeType: "image/webp",
    },
  );
  assert.deepEqual(
    getPublicCatalogCollectionCoverMediaAsset(model, dump.collections[0]),
    {
      altText: "Cover image",
      downloadUrl:
        `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/cover.webp/download`,
      mimeType: "image/webp",
    },
  );
  assert.equal(packageView.latestVersion.description, "Canonical **package** description");
  assert.equal(getPublicCatalogAuthorBySlug(model, "author-one")?.authorId, fixtureAuthorId);
  assert.equal(
    getPublicCatalogCollectionBySlug(model, "starter-collection")?.collectionId,
    fixtureCollectionId,
  );
  assert.deepEqual(getPublicCatalogPackagesByAuthorSlug(model, "author-one"), [packageView]);
  assert.deepEqual(
    getPublicCatalogPackagesByCollectionSlug(model, "starter-collection"),
    [packageView],
  );
  assert.deepEqual(getPublicCatalogCollectionsByPackageSlug(model, "canonical-package"), [
    dump.collections[0],
  ]);
  assert.deepEqual(getPublicCatalogPackagesByLanguageTag(model, "es"), [packageView]);
  assert.deepEqual(model.languageTags, ["en", "es"]);
  assert.deepEqual(
    createPublicCatalogBrowseData(model, "de").languages,
    [
      { value: "de", label: "Deutsch — German" },
      { value: "en", label: "English" },
      { value: "es", label: "Español — Spanish" },
    ],
  );
});

test("matching-language blog decks fill article slots and one Markdown footer with the same public details", async (context) => {
  const cssHook = registerHooks({
    load(url, loadContext, nextLoad) {
      return url.endsWith(".module.css")
        ? { format: "module", shortCircuit: true, source: "export default {};" }
        : nextLoad(url, loadContext);
    },
  });
  context.after(() => cssHook.deregister());
  const { BlogDeckCta } = await import("../components/BlogDeckCta");
  const originalTrailingSlash = process.env.__NEXT_TRAILING_SLASH;
  context.after(() => {
    if (originalTrailingSlash === undefined) {
      delete process.env.__NEXT_TRAILING_SLASH;
    } else {
      process.env.__NEXT_TRAILING_SLASH = originalTrailingSlash;
    }
  });
  // Standalone rendering does not load next.config.ts's trailingSlash setting.
  process.env.__NEXT_TRAILING_SLASH = "true";

  for (const { articleSlug, locale, packageSlug } of [
    { articleSlug: "us-state-abbreviations", locale: "en", packageSlug: "us-state-abbreviations-flashcards" },
    { articleSlug: "git-reset-restore-revert-practice", locale: "en", packageSlug: "git-commands-flashcards" },
    { articleSlug: "planes-of-movement", locale: "en", packageSlug: "anatomical-planes-movements-flashcards" },
    { articleSlug: "anatomical-directional-terms", locale: "en", packageSlug: "anatomical-directional-terms" },
    { articleSlug: "anatomical-directional-terms", locale: "es", packageSlug: "anatomical-directional-terms-es" },
    { articleSlug: "anatomical-directional-terms", locale: "ar", packageSlug: "anatomical-directional-terms-ar" },
    { articleSlug: "periodic-table-flashcards", locale: "ru", packageSlug: "periodic-table-elements-russian-flashcards" },
    { articleSlug: "ccsp-flashcards", locale: "ja", packageSlug: "ccsp-2026-japanese-flashcards" },
  ] as const) {
    const input = createValidDump();
    input.packages[0].slug = packageSlug;
    input.packageVersions.forEach((version) => {
      version.slug = packageSlug;
    });
    input.packageVersions[1].languageTags = [locale];
    const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
    const resource = resolveBlogDeckResource(articleSlug, locale, model);
    const copy = getPublicCatalogUiCopy(locale);
    assert.ok(resource);
    assert.equal(resource.packageHref, getPublicCatalogPackageLocalizedPathname(locale, packageSlug));
    assert.equal(resource.packageId, fixturePackageId);
    assert.equal(resource.title, input.packageVersions[1].title);
    assert.equal(resource.summary, input.packageVersions[1].summary);
    assert.deepEqual(resource.coverMediaAsset, model.packages[0].coverMediaAsset);
    assert.equal(resource.cardCountLabel, formatPublicCatalogCardCount(locale, 2, copy));
    assert.equal(
      resource.languageLabel,
      `${copy.languagesLabel}: ${formatPublicCatalogLanguageLabel(getPublicCatalogLanguageName(locale))}`,
    );

    for (const placement of ["article_start_side", "mid_article", "article_end"] as const) {
      const html = renderToStaticMarkup(createElement(
        ImageConfigContext.Provider,
        { value: { ...imageConfigDefault, unoptimized: true } },
        createElement(BlogDeckCta, { locale, placement, resource }),
      ));
      const studyAnchor = html.match(new RegExp(`<a\\b[^>]*data-testid="blog-deck-${placement}-study"[^>]*>`))?.[0];
      assert.ok(studyAnchor);
      assert.ok(studyAnchor.includes(`href="${resource.packageHref}"`));
      assert.equal((html.match(/<a\b/g) ?? []).length, 1);
      assert.equal(html.includes("/catalog/import/"), false);
      assert.equal(html.includes("blog-deck-top"), false);
      assert.ok(html.includes(resource.title));
      assert.equal(html.includes(resource.summary), false);
      assert.ok(html.includes(resource.cardCountLabel));
      assert.equal(html.includes(resource.languageLabel), false);
      assert.ok(html.includes(copy.installLabel));
      assert.ok(html.includes("Cover image"));
      assert.ok(html.includes(`src="${resource.coverMediaAsset?.downloadUrl}"`));
    }

    const pagePath = locale === "en"
      ? `blog/${articleSlug}`
      : `${locale}/blog/${articleSlug}`;
    const document = renderMarkdownDocument(pagePath, {
      globalActivitySnapshot: emptyActivitySnapshot,
      publicCatalog: model,
    });
    assert.equal(document.status, 200);
    const tree = remark().use(gfm).parse(document.markdown) as MarkdownAstNode;
    const nodes = listMarkdownAstNodes(tree);
    const links = nodes.filter((node) => node.type === "link").map((node) => node.url);
    const packageUrl = `https://nibomo.com${resource.packageHref}`;
    assert.ok(links.includes(packageUrl));
    assert.equal(document.markdown.includes("/catalog/import/"), false);
    const resourceTitleIndex = document.markdown.indexOf(`**${resource.title}**`);
    const studyLinkIndex = document.markdown.indexOf(renderMarkdownLink(
      copy.installLabel,
      packageUrl,
      "Blog deck study link test",
    ));
    assert.ok(resourceTitleIndex > document.markdown.lastIndexOf("## "));
    assert.ok(studyLinkIndex > resourceTitleIndex);
    assert.ok(document.markdown.includes(resource.summary));
    assert.equal(
      nodes.filter((node) => node.type === "link" && node.children?.some(
        (child) => child.type === "text" && child.value === copy.installLabel,
      )).length,
      1,
    );
    assert.ok(nodes.some((node) => node.type === "text" && node.value?.includes(resource.languageLabel)));
    assert.equal(nodes.some((node) => node.type === "text" && node.value?.includes(`(${locale})`)), false);
    if (articleSlug === "us-state-abbreviations") {
      const firstTable = nodes.find((node) => node.type === "table");
      assert.equal(firstTable?.children?.length, 51);
      assert.ok(nodes.some((node) => node.type === "list" && node.ordered === true && node.children?.length === 12));
    }
  }
});

test("blog deck association leaves unmapped languages and articles unchanged and reports missing decks", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  assert.equal(resolveBlogDeckResource("how-to-make-better-flashcards", "en", model), null);
  assert.equal(resolveBlogDeckResource("us-state-abbreviations", "en", null), null);
  assert.equal(resolveBlogDeckResource("us-state-abbreviations", "fr-ca", model), null);
  assert.equal(resolveBlogDeckResource("git-reset-restore-revert-practice", "es", model), null);
  assert.equal(resolveBlogDeckResource("planes-of-movement", "es", model), null);
  assert.throws(
    () => resolveBlogDeckResource("us-state-abbreviations", "en", model),
    /published catalog package us-state-abbreviations-flashcards is missing/,
  );
  assert.throws(
    () => resolveBlogDeckResource("us-state-abbreviations", "es", model),
    /article us-state-abbreviations in locale es: published catalog package us-state-abbreviations-flashcards-es is missing/,
  );
  assert.throws(
    () => resolveBlogDeckResource("anatomical-directional-terms", "es", model),
    /article anatomical-directional-terms in locale es: published catalog package anatomical-directional-terms-es is missing/,
  );
  assert.throws(
    () => renderMarkdownDocument("es/blog/us-state-abbreviations", {
      globalActivitySnapshot: emptyActivitySnapshot,
      publicCatalog: model,
    }),
    /article us-state-abbreviations in locale es: published catalog package us-state-abbreviations-flashcards-es is missing/,
  );
  for (const pagePath of [
    "blog/how-to-make-better-flashcards",
    "es/blog/how-to-use-claude-for-studying",
  ]) {
    const document = renderMarkdownDocument(pagePath, {
      globalActivitySnapshot: emptyActivitySnapshot,
      publicCatalog: model,
    });
    assert.equal(document.status, 200);
    assert.equal(document.markdown, renderMarkdownDocument(pagePath, {
      globalActivitySnapshot: emptyActivitySnapshot,
      publicCatalog: null,
    }).markdown);
  }
});

test("blog deck associations reject published decks in the wrong article language", () => {
  const input = createValidDump();
  input.packages[0].slug = "anatomical-directional-terms-es";
  input.packageVersions.forEach((version) => {
    version.slug = "anatomical-directional-terms-es";
    version.languageTags = ["en"];
  });
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  assert.throws(
    () => resolveBlogDeckResource("anatomical-directional-terms", "es", model),
    /article anatomical-directional-terms in locale es: published catalog package anatomical-directional-terms-es has languageTags \[en\], which do not include es/,
  );
  assert.throws(
    () => renderMarkdownDocument("es/blog/anatomical-directional-terms", {
      globalActivitySnapshot: emptyActivitySnapshot,
      publicCatalog: model,
    }),
    /languageTags \[en\], which do not include es/,
  );
});

test("omits unrelated same-language packages without weakening relevant ranking", () => {
  const input = createValidDump();
  prepareRecommendationTarget(
    input,
    "Führerschein Klasse B Verkehrszeichen Karteikarten",
    ["de"],
  );
  appendRecommendationPackage(input, {
    index: 1,
    slug: "matching-content-other-language",
    title: "Führerschein Klasse B Verkehrszeichen Flashcards",
    summary: "",
    description: "",
    languageTags: ["ru"],
    publishedAt: "2026-08-05T10:00:00.000Z",
    cardTags: [],
    cardContent: "",
  });
  appendRecommendationPackage(input, {
    index: 2,
    slug: "matching-content-and-language",
    title: "Führerschein Klasse B Verkehrszeichen Lernkarten",
    summary: "",
    description: "",
    languageTags: ["de"],
    publishedAt: "2026-08-03T10:00:00.000Z",
    cardTags: [],
    cardContent: "",
  });
  appendRecommendationPackage(input, {
    index: 3,
    slug: "same-language-unrelated-content",
    title: "Einbürgerungstest Deutschland Karteikarten",
    summary: "",
    description: "",
    languageTags: ["de"],
    publishedAt: "2026-08-04T10:00:00.000Z",
    cardTags: [],
    cardContent: "",
  });

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const relatedPackages = getPublicCatalogRelatedPackages(model, fixturePackageId);
  const markdown = renderPublicCatalogMarkdownDocument(
    "de/catalog/packages/canonical-package",
    model,
  )?.markdown;

  assert.deepEqual(
    relatedPackages.map((packageView) => packageView.packageMetadata.slug),
    [
      "matching-content-and-language",
      "matching-content-other-language",
    ],
  );
  assert.equal(relatedPackages.length, 2);
  assert.equal(
    relatedPackages.some(({ packageMetadata }) =>
      packageMetadata.packageId === fixturePackageId),
    false,
  );
  assert.equal(
    new Set(relatedPackages.map(({ packageMetadata }) => packageMetadata.packageId)).size,
    relatedPackages.length,
  );
  assert.strictEqual(
    relatedPackages,
    getPublicCatalogRelatedPackages(model, fixturePackageId),
  );
  assert.ok(markdown);
  assert.doesNotMatch(markdown, /Einbürgerungstest Deutschland/);
});

test("caps deterministic related packages at six and rejects a missing package lookup", () => {
  const input = createValidDump();
  const candidateSlugs = [
    "tie-h",
    "tie-a",
    "tie-g",
    "tie-b",
    "tie-f",
    "tie-c",
    "tie-e",
    "tie-d",
  ];

  prepareRecommendationTarget(input, "Solar system astronomy", ["en"]);
  candidateSlugs.forEach((slug, index) => {
    appendRecommendationPackage(input, {
      index: index + 1,
      slug,
      title: "Solar system astronomy",
      summary: "",
      description: "",
      languageTags: ["en"],
      publishedAt: "2026-08-05T10:00:00.000Z",
      cardTags: [],
      cardContent: "",
    });
  });

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const relatedPackages = getPublicCatalogRelatedPackages(model, fixturePackageId);

  assert.deepEqual(
    relatedPackages.map((packageView) => packageView.packageMetadata.slug),
    ["tie-a", "tie-b", "tie-c", "tie-d", "tie-e", "tie-f"],
  );
  assert.equal(relatedPackages.length, 6);
  assert.equal(
    new Set(relatedPackages.map(({ packageMetadata }) => packageMetadata.packageId)).size,
    6,
  );
  assert.throws(
    () => getPublicCatalogRelatedPackages(model, missingPackageId),
    new RegExp(
      `Cannot get public catalog recommendations: package ${missingPackageId} is missing from the read model`,
    ),
  );
});

test("overrides only the U.S. citizenship package title in the website read model", () => {
  const citizenshipInput = createValidDump();
  citizenshipInput.packages[0].slug = "us-citizenship-test";
  citizenshipInput.packageVersions[1].title = "Catalog citizenship title";
  const citizenshipDump = parsePublicCatalogDump(citizenshipInput);
  const citizenshipCatalog = createPublicCatalogReadModel(citizenshipDump);
  const citizenshipPackage = getPublicCatalogPackageBySlug(
    citizenshipCatalog,
    "us-citizenship-test",
  );

  assert.ok(citizenshipPackage);
  assert.deepEqual(citizenshipPackage.latestVersion, {
    ...citizenshipDump.packageVersions[1],
    title: "U.S. Citizenship Test Flashcards (2025-2026): All 128 Official Questions",
  });
  assert.equal(citizenshipDump.packageVersions[1].title, "Catalog citizenship title");
  const browseData = createPublicCatalogBrowseData(citizenshipCatalog, "en");
  const searchState = parsePublicCatalogQuery("?q=Catalog+citizenship+title", browseData, "en");

  assert.equal(queryPublicCatalogPackages(browseData, searchState).totalCount, 1);

  const otherDump = parsePublicCatalogDump(createValidDump());
  const otherPackage = getPublicCatalogPackageBySlug(
    createPublicCatalogReadModel(otherDump),
    "canonical-package",
  );

  assert.ok(otherPackage);
  assert.strictEqual(otherPackage.latestVersion, otherDump.packageVersions[1]);
  assert.equal(otherPackage.latestVersion.title, "Canonical package title");
});

test("collects distinct card tags in ordered first-appearance order", () => {
  const input = createValidDump();
  input.cards[1].tags = ["shared", "second"];
  input.cards[2].tags = ["first", "shared"];
  const packageView = getPublicCatalogPackageBySlug(
    createPublicCatalogReadModel(parsePublicCatalogDump(input)),
    "canonical-package",
  );

  assert.ok(packageView);
  assert.deepEqual(
    getPublicCatalogPackageCardTags(packageView),
    ["first", "shared", "second"],
  );

  const emptyInput = createValidDump();
  emptyInput.cards[1].tags = [];
  emptyInput.cards[2].tags = [];
  const emptyPackageView = getPublicCatalogPackageBySlug(
    createPublicCatalogReadModel(parsePublicCatalogDump(emptyInput)),
    "canonical-package",
  );

  assert.ok(emptyPackageView);
  assert.deepEqual(getPublicCatalogPackageCardTags(emptyPackageView), []);
});

test("accepts nullable and empty author details while rejecting missing keys", () => {
  const nullableInput = createValidDump();
  nullableInput.authors[0].bio = null;
  nullableInput.authors[0].websiteUrl = null;

  const nullableAuthor = parsePublicCatalogDump(nullableInput).authors[0];

  assert.equal(nullableAuthor.bio, null);
  assert.equal(nullableAuthor.websiteUrl, null);

  const missingBioInput = createValidDump();
  const authorWithoutBio: Partial<PublicCatalogDumpFixture["authors"][number]> = {
    ...missingBioInput.authors[0],
  };
  delete authorWithoutBio.bio;

  assert.throws(
    () => parsePublicCatalogDump({
      ...missingBioInput,
      authors: [authorWithoutBio],
    }),
    /authors\[0\]\.bio must be a string/,
  );

  const missingWebsiteInput = createValidDump();
  const authorWithoutWebsite: Partial<PublicCatalogDumpFixture["authors"][number]> = {
    ...missingWebsiteInput.authors[0],
  };
  delete authorWithoutWebsite.websiteUrl;

  assert.throws(
    () => parsePublicCatalogDump({
      ...missingWebsiteInput,
      authors: [authorWithoutWebsite],
    }),
    /authors\[0\]\.websiteUrl must be a string/,
  );

  const emptyBioInput = createValidDump();
  emptyBioInput.authors[0].bio = "";

  assert.equal(parsePublicCatalogDump(emptyBioInput).authors[0].bio, "");

  const invalidWebsiteInput = createValidDump();
  invalidWebsiteInput.authors[0].websiteUrl = "http://example.com/author-one";

  assert.throws(
    () => parsePublicCatalogDump(invalidWebsiteInput),
    /authors\[0\]\.websiteUrl must be an absolute HTTPS URL/,
  );
});

test("does not expose historical records through the public read model", () => {
  const dump = parsePublicCatalogDump(createValidDump());
  const model = createPublicCatalogReadModel(dump);

  assert.equal(model.schemaVersion, 1);
  assert.equal(model.generatedAt, "2026-08-02T12:00:00.000Z");
  assert.equal("dump" in model, false);
  assert.equal("packageVersions" in model, false);
  assert.equal("cards" in model, false);
  assert.equal("mediaAssets" in model, false);
  assert.deepEqual(
    model.packages.map((packageView) => packageView.latestVersion.packageVersionId),
    [fixtureLatestVersionId],
  );
});

test("never renders or indexes an older emitted package version", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

  assert.ok(packageView);
  assert.deepEqual(model.languageTags, ["en", "es"]);
  assert.deepEqual(
    packageView.cards.map((card) => card.packageCardId),
    [fixtureFirstCardId, fixtureSecondCardId],
  );
  assert.deepEqual(
    packageView.mediaAssets.map((mediaAsset) => mediaAsset.packageMediaAssetId),
    [fixtureCoverMediaId, fixtureInlineMediaId],
  );

  const browseRecord = JSON.stringify(createPublicCatalogBrowseData(model, "en"));
  const markdown = renderPublicCatalogMarkdownDocument(
    "catalog/packages/canonical-package",
    model,
  )?.markdown;
  const packageJsonLd = createPublicCatalogPackageJsonLd([], "en", packageView);
  const structuredData = JSON.stringify(packageJsonLd);

  assert.ok(markdown);
  // The JSON-LD now carries language data, and the old version's `zh` tag is a
  // supported locale that the shared substring guard below cannot tell apart
  // from interface locale codes. Pin the emitted languages to the latest
  // version's tags so an older version's tags cannot reach the markup.
  assert.deepEqual(packageJsonLd["@graph"][0].inLanguage, ["en", "es"]);
  assert.deepEqual(packageView.latestVersion.languageTags, ["en", "es"]);
  assert.match(
    markdown,
    new RegExp(`https://app\\.nibomo\\.com/catalog/import/${fixtureLatestVersionId}\\?locale=en`),
  );
  assert.match(
    markdown,
    new RegExp(
      `https://api\\.flashcards-open-source-app\\.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/inline\\.webp/download`,
    ),
  );
  [browseRecord, markdown, structuredData].forEach((renderedOutput) => {
    assert.equal(renderedOutput.includes("Old version title"), false);
    assert.equal(renderedOutput.includes("Old version summary"), false);
    // The old version now carries a supported locale, so only its rendered
    // facet link identifies a leak: the bare code cannot be told apart from
    // the locale codes that canonical, hreflang and language output emit.
    assert.equal(renderedOutput.includes("/catalog/languages/zh/"), false);
    assert.equal(renderedOutput.includes(`/catalog/import/${fixtureOldVersionId}`), false);
    assert.equal(
      renderedOutput.includes(`/package-versions/${fixtureOldVersionId}/media-assets/old.webp`),
      false,
    );
  });
});

test("keeps collection packages in membership ordinal order", () => {
  const input = createValidDump();
  input.packages.push({
    packageId: fixtureSecondPackageId,
    authorId: fixtureAuthorId,
    slug: "second-package",
    status: "published",
    latestPackageVersionId: fixtureSecondVersionId,
    versionCount: 1,
    publishedAt: "2026-08-02T11:30:00.000Z",
  });
  input.packageVersions.push({
    packageVersionId: fixtureSecondVersionId,
    packageId: fixtureSecondPackageId,
    versionNumber: 1,
    status: "published",
    slug: "second-package",
    title: "Second package",
    summary: "Second summary",
    description: "Second description",
    languageTags: ["ru"],
    license: "CC0-1.0",
    contentWarning: null,
    coverMediaAssetId: null,
    cardCount: 0,
    updatedAt: "2026-08-02T11:30:00.000Z",
    publishedAt: "2026-08-02T11:30:00.000Z",
    installUrl: `https://app.flashcards-open-source-app.com/catalog/import/${fixtureSecondVersionId}`,
  });
  input.collectionPackages[0].ordinal = 2;
  input.collectionPackages.push({
    collectionId: fixtureCollectionId,
    packageId: fixtureSecondPackageId,
    ordinal: 1,
  });

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));

  assert.deepEqual(
    getPublicCatalogPackagesByCollectionSlug(model, "starter-collection")?.map(
      (packageView) => packageView.packageMetadata.slug,
    ),
    ["second-package", "canonical-package"],
  );
});

test("accepts a public collection cover that is not a collection member", () => {
  const input = createValidDump();
  input.packages.push({
    packageId: fixtureSecondPackageId,
    authorId: fixtureAuthorId,
    slug: "second-package",
    status: "published",
    latestPackageVersionId: fixtureSecondVersionId,
    versionCount: 1,
    publishedAt: "2026-08-02T11:30:00.000Z",
  });
  input.packageVersions.push({
    packageVersionId: fixtureSecondVersionId,
    packageId: fixtureSecondPackageId,
    versionNumber: 1,
    status: "published",
    slug: "second-package",
    title: "Second package",
    summary: "Second summary",
    description: "Second description",
    languageTags: ["ru"],
    license: "CC0-1.0",
    contentWarning: null,
    coverMediaAssetId: null,
    cardCount: 0,
    updatedAt: "2026-08-02T11:30:00.000Z",
    publishedAt: "2026-08-02T11:30:00.000Z",
    installUrl: `https://app.flashcards-open-source-app.com/catalog/import/${fixtureSecondVersionId}`,
  });
  input.collections[0].coverPackageId = fixtureSecondPackageId;

  assert.doesNotThrow(() => parsePublicCatalogDump(input));
});

test("creates escaped catalog JSON-LD from canonical read-model entities", () => {
  const input = createValidDump();
  input.authors[0].displayName = "Author < One";
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");
  const collection = getPublicCatalogCollectionBySlug(model, "starter-collection");
  const author = getPublicCatalogAuthorBySlug(model, "author-one");

  assert.ok(packageView);
  assert.ok(packageView.coverMediaAsset);
  assert.ok(collection);
  assert.ok(author);

  const packageSchema = createPublicCatalogPackageJsonLd(
    [collection],
    "es",
    packageView,
  );
  const packageResource = packageSchema["@graph"][0];
  const quiz = packageSchema["@graph"][1];

  assert.ok(quiz);
  assert.deepEqual(packageResource["@type"], ["LearningResource", "Collection"]);
  assert.equal(
    packageResource.url,
    "https://nibomo.com/es/catalog/packages/canonical-package/",
  );
  assert.equal(packageResource.collectionSize, 2);
  assert.equal(packageResource.dateModified, packageView.latestVersion.updatedAt);
  assert.deepEqual(packageResource.inLanguage, ["en", "es"]);
  assert.equal(packageResource.learningResourceType, "Flashcards");
  assert.equal(packageResource.isAccessibleForFree, true);
  assert.equal("keywords" in packageResource, false);
  assert.deepEqual(packageResource.license, {
    "@type": "CreativeWork",
    name: "CC0-1.0",
  });
  assert.deepEqual(packageResource.author, {
    "@id":
      "https://nibomo.com/es/catalog/authors/author-one/#author",
    name: "Author < One",
    url: "https://nibomo.com/es/catalog/authors/author-one/",
  });
  assert.deepEqual(packageResource.isPartOf, [{
    "@type": "CollectionPage",
    name: "Starter collection",
    url:
      "https://nibomo.com/es/catalog/collections/starter-collection/",
  }]);
  assert.deepEqual(packageResource.hasPart, { "@id": quiz["@id"] });
  assert.equal("@type" in packageResource.author, false);
  assert.equal(
    packageResource.image,
    packageView.coverMediaAsset.downloadUrl,
  );
  assert.equal("aggregateRating" in packageResource, false);
  assert.equal("offers" in packageResource, false);
  assert.equal(quiz["@type"], "Quiz");
  assert.equal(quiz.image, packageView.coverMediaAsset.downloadUrl);
  // The fixture snapshot carries no educational alignment, so an unclassified
  // deck keeps the title-only `about` and omits `educationalAlignment`.
  assert.deepEqual(
    quiz.about.map((about) => about.name),
    ["Canonical package title"],
  );
  assert.equal("educationalAlignment" in quiz, false);
  assert.deepEqual(
    quiz.hasPart.map((question) => ({
      acceptedAnswer: question.acceptedAnswer,
      eduQuestionType: question.eduQuestionType,
      text: question.text,
    })),
    [
      {
        acceptedAnswer: {
          "@type": "Answer",
          text: "First back",
        },
        eduQuestionType: "Flashcard",
        text: "First front inline",
      },
      {
        acceptedAnswer: {
          "@type": "Answer",
          text: "Second back",
        },
        eduQuestionType: "Flashcard",
        text: "Second front",
      },
    ],
  );
  quiz.hasPart.forEach((question) => {
    assert.equal(Array.isArray(question.acceptedAnswer), false);
  });

  const packageSchemasWithoutCoverImage = [
    createPublicCatalogPackageJsonLd([], "en", {
      ...packageView,
      coverMediaAsset: null,
    }),
    createPublicCatalogPackageJsonLd([], "en", {
      ...packageView,
      coverMediaAsset: {
        ...packageView.coverMediaAsset,
        mimeType: "application/pdf",
      },
    }),
  ];

  packageSchemasWithoutCoverImage.forEach((schema) => {
    const resourceWithoutCoverImage = schema["@graph"][0];
    const quizWithoutCoverImage = schema["@graph"][1];

    assert.ok(quizWithoutCoverImage);
    assert.equal("image" in resourceWithoutCoverImage, false);
    assert.equal("image" in quizWithoutCoverImage, false);
  });

  const rootSchema = createPublicCatalogRootJsonLd(model, "en");
  const rootItemList = rootSchema["@graph"][1];

  assert.equal(rootSchema["@graph"][0]["@type"], "CollectionPage");
  assert.equal("dateModified" in rootSchema["@graph"][0], false);
  assert.equal(rootItemList["@type"], "ItemList");
  assert.equal(rootItemList.numberOfItems, 1);
  assert.equal(
    rootItemList.itemListElement[0]?.item.url,
    "https://nibomo.com/catalog/packages/canonical-package/",
  );
  const emptyLocalizedRootItemList = createPublicCatalogRootJsonLd(
    model,
    "de",
  )["@graph"][1];

  assert.equal(emptyLocalizedRootItemList.numberOfItems, 0);
  assert.deepEqual(emptyLocalizedRootItemList.itemListElement, []);

  const collectionSchema = createPublicCatalogCollectionJsonLd(
    collection,
    "en",
    model.packagesByCollectionId.get(collection.collectionId) ?? [],
  );
  const collectionItemList = collectionSchema["@graph"][1];

  assert.equal(collectionSchema["@graph"][0].dateModified, collection.updatedAt);
  assert.equal(
    collectionItemList.itemListOrder,
    "https://schema.org/ItemListOrderAscending",
  );
  assert.deepEqual(
    collectionItemList.itemListElement.map((item) => item.position),
    [1],
  );

  const authorSchema = createPublicCatalogAuthorJsonLd(author, "en");
  const authorEntity = authorSchema["@graph"][1];

  assert.equal(authorEntity["@type"], "Thing");
  assert.equal(authorSchema["@graph"][0]["@type"], "WebPage");
  assert.equal(JSON.stringify(authorSchema).includes("Person"), false);
  assert.equal(JSON.stringify(authorSchema).includes("Organization"), false);

  const facetSchema = createPublicCatalogFacetJsonLd(
    "de",
    model.packages,
    "en",
  );

  assert.equal(
    facetSchema["@graph"][0].url,
    "https://nibomo.com/de/catalog/languages/en/",
  );
  assert.equal(
    facetSchema["@graph"][1].itemListElement[0]?.item.url,
    "https://nibomo.com/catalog/packages/canonical-package/",
  );
  assert.equal("dateModified" in facetSchema["@graph"][0], false);

  const serializedSchema = serializeStructuredData(packageSchema);

  assert.equal(serializedSchema.includes("<"), false);
  assert.equal(serializedSchema.includes("\\u003c"), true);
  assert.doesNotThrow(() => JSON.parse(serializedSchema));
});

test("aligns package JSON-LD to the deck subject, level and canonical route", () => {
  const readAlignedQuiz = (apply: (input: PublicCatalogDumpFixture) => void) => {
    const input = createValidDump();

    input.schemaVersion = 3;
    apply(input);

    const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
    const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

    assert.ok(packageView);

    const quiz = createPublicCatalogPackageJsonLd([], "en", packageView)["@graph"][1];

    assert.ok(quiz);

    return quiz;
  };

  const fullyAlignedQuiz = readAlignedQuiz((input) => {
    input.packageVersions[1].educationalSubject = "Statistics";
    input.packageVersions[1].educationalFramework = "AP Statistics";
    input.packageVersions[1].educationalLevel = "High school";
  });

  assert.deepEqual(
    fullyAlignedQuiz.about.map((about) => about.name),
    ["Canonical package title", "Statistics"],
  );
  assert.deepEqual(fullyAlignedQuiz.educationalAlignment, [
    {
      "@type": "AlignmentObject",
      alignmentType: "educationalSubject",
      educationalFramework: "AP Statistics",
      targetName: "Statistics",
    },
    {
      "@type": "AlignmentObject",
      alignmentType: "educationalLevel",
      educationalFramework: "AP Statistics",
      targetName: "High school",
    },
  ]);

  // The parser keeps a present-but-empty alignment field, so a blank framework
  // and a blank level must read as absent instead of reaching the markup.
  const subjectOnlyQuiz = readAlignedQuiz((input) => {
    input.packageVersions[1].educationalSubject = "Statistics";
    input.packageVersions[1].educationalFramework = "";
    input.packageVersions[1].educationalLevel = "   ";
  });

  assert.deepEqual(subjectOnlyQuiz.educationalAlignment, [
    {
      "@type": "AlignmentObject",
      alignmentType: "educationalSubject",
      targetName: "Statistics",
    },
  ]);

  // Without a subject there is nothing to align to, so a level alone is dropped
  // and `about` keeps only the deck title.
  const unalignedQuiz = readAlignedQuiz((input) => {
    input.packageVersions[1].educationalSubject = "";
    input.packageVersions[1].educationalFramework = "AP Statistics";
    input.packageVersions[1].educationalLevel = "High school";
  });

  assert.equal("educationalAlignment" in unalignedQuiz, false);
  assert.deepEqual(
    unalignedQuiz.about.map((about) => about.name),
    ["Canonical package title"],
  );

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");
  const starterCollection = getPublicCatalogCollectionBySlug(
    model,
    "starter-collection",
  );

  assert.ok(packageView);
  assert.ok(starterCollection);

  // `zh` is not an audience locale of this deck, so the page canonicalizes into
  // the deck's canonical route and the structured data describes that route
  // instead of a URL `rel=canonical` disavows: one `@id` per canonical
  // (audience) route, shared by every non-audience route that resolves into it.
  const canonicalPackageUrl =
    "https://nibomo.com/catalog/packages/canonical-package/";
  const chineseSchema = createPublicCatalogPackageJsonLd(
    [starterCollection],
    "zh",
    packageView,
  );
  const chineseResource = chineseSchema["@graph"][0];
  const chineseQuiz = chineseSchema["@graph"][1];

  assert.ok(chineseQuiz);
  assert.deepEqual(packageView.latestVersion.languageTags, ["en", "es"]);
  assert.equal(chineseResource.url, canonicalPackageUrl);
  assert.equal(chineseResource["@id"], `${canonicalPackageUrl}#resource`);
  assert.deepEqual(chineseResource.hasPart, { "@id": `${canonicalPackageUrl}#quiz` });
  assert.equal(chineseQuiz.url, canonicalPackageUrl);
  assert.equal(chineseQuiz["@id"], `${canonicalPackageUrl}#quiz`);
  assert.deepEqual(chineseQuiz.isPartOf, { "@id": `${canonicalPackageUrl}#resource` });
  // Author and collection pages are self-canonical in every locale, so their
  // URLs stay on the rendering locale even where the deck itself does not.
  assert.equal(
    chineseResource.author.url,
    "https://nibomo.com/zh/catalog/authors/author-one/",
  );
  assert.deepEqual(chineseResource.isPartOf, [{
    "@type": "CollectionPage",
    name: "Starter collection",
    url:
      "https://nibomo.com/zh/catalog/collections/starter-collection/",
  }]);
  assert.throws(
    () =>
      createPublicCatalogPackageJsonLd([], "en", {
        ...packageView,
        latestVersion: {
          ...packageView.latestVersion,
          languageTags: [unsupportedLanguageTag],
        },
      }),
    /package canonical-package has no supported audience locale/,
  );
});

test("names each deck by its canonical route in catalog ItemLists", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const collection = getPublicCatalogCollectionBySlug(model, "starter-collection");

  assert.ok(collection);
  assert.deepEqual(model.packages[0]?.latestVersion.languageTags, ["en", "es"]);

  const canonicalPackageUrl =
    "https://nibomo.com/catalog/packages/canonical-package/";
  const collectionPackages =
    model.packagesByCollectionId.get(collection.collectionId) ?? [];
  const readFirstItem = (schema: ReturnType<typeof createPublicCatalogFacetJsonLd>) =>
    schema["@graph"][1].itemListElement[0]?.item;

  // `ja` is not an audience locale of this deck, so `/ja/catalog/packages/...`
  // is exactly the route the deck page disavows through its own `rel=canonical`
  // and the sitemap omits. The list entry names the canonical route instead, as
  // both `url` and `@id`, so a deck keeps one identity per canonical (audience)
  // route, shared by every rendering locale that canonicalizes into it.
  const japaneseCollectionItem = readFirstItem(
    createPublicCatalogCollectionJsonLd(collection, "ja", collectionPackages),
  );

  assert.equal(japaneseCollectionItem?.url, canonicalPackageUrl);
  assert.equal(japaneseCollectionItem?.["@id"], canonicalPackageUrl);

  const germanFacetItem = readFirstItem(
    createPublicCatalogFacetJsonLd("de", model.packages, "en"),
  );

  assert.equal(germanFacetItem?.url, canonicalPackageUrl);
  assert.equal(germanFacetItem?.["@id"], canonicalPackageUrl);

  // `es` is an audience locale, so the deck is canonical on the rendering
  // locale's own route there: the entry follows it instead of collapsing every
  // list onto the deck's first audience locale.
  const spanishCollectionItem = readFirstItem(
    createPublicCatalogCollectionJsonLd(collection, "es", collectionPackages),
  );

  assert.equal(
    spanishCollectionItem?.url,
    "https://nibomo.com/es/catalog/packages/canonical-package/",
  );

  // Only package entries move. The list page itself and its author entries are
  // self-canonical in every locale, so they stay on the rendering locale.
  const germanAuthorsSchema = createPublicCatalogAuthorsJsonLd(model, "de");

  assert.equal(
    germanAuthorsSchema["@graph"][0].url,
    "https://nibomo.com/de/catalog/authors/",
  );
  assert.equal(
    readFirstItem(germanAuthorsSchema)?.url,
    "https://nibomo.com/de/catalog/authors/author-one/",
  );
});

test("names the deck's canonical route as the package page's last breadcrumb", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

  assert.ok(packageView);
  assert.deepEqual(packageView.latestVersion.languageTags, ["en", "es"]);

  const packageSlug = packageView.packageMetadata.slug;
  const languageTags = packageView.latestVersion.languageTags;

  // `ja` and `de` are not audience locales of this deck, so their package
  // routes are exactly what the page disavows through its own `rel=canonical`;
  // the breadcrumb's last element names the canonical route instead.
  assert.equal(
    getPublicCatalogPackageCanonicalPathname("ja", packageSlug, languageTags),
    "/catalog/packages/canonical-package/",
  );
  assert.equal(
    getPublicCatalogPackageCanonicalPathname("de", packageSlug, languageTags),
    "/catalog/packages/canonical-package/",
  );

  // `es` is an audience locale, so the deck is canonical on the rendering
  // locale's own route there.
  assert.equal(
    getPublicCatalogPackageCanonicalPathname("es", packageSlug, languageTags),
    "/es/catalog/packages/canonical-package/",
  );
});

test("creates deterministic localized catalog sitemap entries from real timestamps", () => {
  const input = createValidDump();
  input.packageVersions[1].languageTags = ["en", "es", "ru"];
  input.collections[0].languageTags = ["ru"];
  input.packageVersions[1].publishedAt = "2026-08-03T09:00:00.000Z";
  input.packageVersions[1].updatedAt = "2026-08-03T09:00:00.000Z";
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const entries = createPublicCatalogSitemapEntries(model);
  const entryByUrl = new Map(entries.map((entry) => [entry.url, entry]));
  const rootUrl = "https://nibomo.com/catalog/";
  const authorIndexUrl = "https://nibomo.com/catalog/authors/";
  const authorUrl =
    "https://nibomo.com/catalog/authors/author-one/";
  const collectionIndexUrl =
    "https://nibomo.com/catalog/collections/";
  const collectionUrl =
    "https://nibomo.com/catalog/collections/starter-collection/";
  const packageUrl =
    "https://nibomo.com/catalog/packages/canonical-package/";
  const localizedPackageUrl =
    "https://nibomo.com/es/catalog/packages/canonical-package/";
  const russianPackageUrl =
    "https://nibomo.com/ru/catalog/packages/canonical-package/";
  const languageFacetUrl =
    "https://nibomo.com/catalog/languages/en/";
  const localizedFacetUrl =
    "https://nibomo.com/ja/catalog/languages/ru/";
  const latestVersionUpdatedAt = "2026-08-03T09:00:00.000Z";

  // Three audience languages mean three canonical package routes. Every other
  // fixture route is emitted once per interface locale: the catalog root, the
  // authors index, one author, the collections index, one collection, and the
  // three language facets.
  const canonicalPackageRouteCount = 3;
  const perLocaleRouteCount = 8;

  assert.equal(
    entries.length,
    canonicalPackageRouteCount + SUPPORTED_LOCALES.length * perLocaleRouteCount,
  );
  assert.equal(entryByUrl.get(rootUrl)?.lastModified, latestVersionUpdatedAt);
  assert.equal(entryByUrl.get(packageUrl)?.lastModified, latestVersionUpdatedAt);
  assert.equal(
    entryByUrl.get(localizedPackageUrl)?.lastModified,
    latestVersionUpdatedAt,
  );
  assert.equal(entryByUrl.get(authorUrl)?.lastModified, latestVersionUpdatedAt);
  assert.equal(entryByUrl.get(collectionUrl)?.lastModified, latestVersionUpdatedAt);
  assert.equal(entryByUrl.get(languageFacetUrl)?.lastModified, latestVersionUpdatedAt);
  assert.equal(entryByUrl.get(localizedFacetUrl)?.lastModified, latestVersionUpdatedAt);
  assert.equal(
    entryByUrl.get(authorIndexUrl)?.lastModified,
    "2026-08-02T10:00:00.000Z",
  );
  assert.equal(
    entryByUrl.get(collectionIndexUrl)?.lastModified,
    "2026-08-02T11:30:00.000Z",
  );
  assert.ok(entryByUrl.has(localizedFacetUrl));
  assert.deepEqual(
    entries
      .filter((entry) => entry.url.includes("/catalog/packages/"))
      .map((entry) => entry.url),
    [packageUrl, localizedPackageUrl, russianPackageUrl],
  );
  assert.equal(
    entryByUrl.get(packageUrl)?.alternates?.languages?.es,
    localizedPackageUrl,
  );
  assert.equal(
    entryByUrl.get(packageUrl)?.alternates?.languages?.ja,
    undefined,
  );
  assert.equal(
    entryByUrl.get(localizedFacetUrl)?.alternates?.languages?.es,
    "https://nibomo.com/es/catalog/languages/ru/",
  );
  assert.equal(
    entryByUrl.get(localizedFacetUrl)?.alternates?.languages?.["x-default"],
    "https://nibomo.com/catalog/languages/ru/",
  );
  assert.equal(entries.some((entry) => entry.url.includes("?")), false);
  assert.equal(entries.some((entry) => entry.url.includes("/import/")), false);
  assert.equal(entries.some((entry) => entry.url.includes("media-assets")), false);
  assert.equal(entries.some((entry) => entry.url.includes("download-url")), false);
});

test("includes collection-only languages in static facets without inventing package membership", () => {
  const input = createValidDump();
  input.collections[0].languageTags = ["de"];

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));

  assert.deepEqual(model.languageTags, ["de", "en", "es"]);
  assert.deepEqual(getPublicCatalogPackagesByLanguageTag(model, "de"), []);

  const browseData = createPublicCatalogBrowseData(model, "en");

  assert.deepEqual(browseData.languages.map((choice) => choice.value), ["en", "es"]);
  assert.equal("description" in browseData.packages[0].packageView.packageMetadata, false);
  assert.equal("cards" in browseData.packages[0].packageView, false);
  assert.equal("mediaAssets" in browseData.packages[0].packageView, false);

  const sitemapEntries = createPublicCatalogSitemapEntries(model);
  const collectionOnlyFacet = sitemapEntries.find(
    (entry) => entry.url
      === "https://nibomo.com/catalog/languages/de/",
  );

  assert.equal(
    collectionOnlyFacet?.lastModified,
    "2026-08-02T11:30:00.000Z",
  );
});

test("excludes orphan authors and collections from browse controls", () => {
  const input = createValidDump();
  input.authors.push({
    authorId: orphanAuthorId,
    slug: "author-orphan",
    displayName: "Orphan Author",
    bio: null,
    websiteUrl: null,
  });

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const orphanCollection = {
    ...input.collections[0],
    collectionId: orphanCollectionId,
    slug: "orphan-collection",
    title: "Orphan Collection",
  };
  const modelWithOrphanCollection = {
    ...model,
    collectionBySlug: new Map([
      ...model.collectionBySlug,
      [orphanCollection.slug, orphanCollection] as const,
    ]),
  };
  const browseData = createPublicCatalogBrowseData(modelWithOrphanCollection, "en");

  assert.deepEqual(browseData.authors, [
    { value: "author-one", label: "Author One" },
  ]);
  assert.deepEqual(browseData.collections, [
    { value: "starter-collection", label: "Starter collection" },
  ]);
});

test("reuses one read model while enabled and returns null while disabled", () => {
  let enabled = false;
  let dumpReadCount = 0;
  const readCatalog = createCachedPublicCatalogReader(
    () => enabled,
    () => {
      dumpReadCount += 1;
      // The reader consumes an already parsed dump, exactly as production does.
      return parsePublicCatalogDump(createValidDump());
    },
  );

  assert.equal(readCatalog(), null);
  assert.equal(dumpReadCount, 0);

  enabled = true;
  const firstCatalog = readCatalog();
  const secondCatalog = readCatalog();

  assert.ok(firstCatalog);
  assert.strictEqual(secondCatalog, firstCatalog);
  assert.equal(dumpReadCount, 1);

  enabled = false;
  assert.equal(readCatalog(), null);
  assert.equal(dumpReadCount, 1);
});

test("ignores unrelated extra fields while requiring the contract fields", () => {
  const input = createValidDump() as ReturnType<typeof createValidDump> & {
    unrelated?: string;
  };

  input.unrelated = "ignored";
  const dump = parsePublicCatalogDump(input);

  assert.equal("unrelated" in dump, false);
  assert.throws(
    () => parsePublicCatalogDump({ ...input, authors: undefined }),
    /authors must be an array/,
  );
});

test("allows Markdown and autolinks but rejects raw HTML", () => {
  const validInput = createValidDump();
  validInput.cards[1].frontText = "Visit <https://example.com>";

  assert.doesNotThrow(() => parsePublicCatalogDump(validInput));

  const invalidInput = createValidDump();
  invalidInput.cards[1].frontText = "<img src=x onerror=alert(1)>";

  assert.throws(
    () => parsePublicCatalogDump(invalidInput),
    /cards\[1\]\.frontText must not contain raw HTML/,
  );
});

test("accepts every supported audience tag as a package and collection language", () => {
  const supportedTags = [...PUBLIC_CATALOG_AUDIENCE_TAGS];
  const input = createValidDump();

  input.packageVersions[1].languageTags = supportedTags;
  input.collections[0].languageTags = supportedTags;

  const dump = parsePublicCatalogDump(input);

  assert.deepEqual(dump.packageVersions[1]?.languageTags, supportedTags);
  assert.deepEqual(dump.collections[0]?.languageTags, supportedTags);
});

test("carries declared audiences through the build without changing written catalog routes or metadata", () => {
  const input = createValidDump();
  appendRecommendationPackage(input, {
    index: 1,
    slug: "spanish-review",
    title: "Repaso de ciencias",
    summary: "",
    description: "",
    languageTags: ["es"],
    publishedAt: "2026-08-05T10:00:00.000Z",
    cardTags: [],
    cardContent: "",
  });
  const legacyDump = parsePublicCatalogDump(
    JSON.parse(serializePublicCatalogDump(parsePublicCatalogDump(input))),
  );
  const legacyModel = createPublicCatalogReadModel(legacyDump);
  const legacyBrowse = createPublicCatalogBrowseData(legacyModel, "es");
  const legacyDefault = parsePublicCatalogQuery("?audienceLocale=es-mx", legacyBrowse, "es");

  assert.equal(Object.hasOwn(legacyDump, "audienceByLocale"), false);
  assert.equal(Object.hasOwn(legacyDump.packageVersions[1], "audienceLanguageTags"), false);
  assert.deepEqual(legacyDefault.languages, ["es"]);
  assert.equal(queryPublicCatalogPackages(legacyBrowse, legacyDefault).totalCount, 2);

  input.audienceByLocale = { es: "es-es", "es-mx": "es-mx", "zh-tw": "zh-hant" };
  input.packageVersions[0].audienceLanguageTags = ["en-au"];
  input.packageVersions[1].audienceLanguageTags = ["es-mx", "zh-hant"];
  input.packageVersions[2].audienceLanguageTags = ["es-es"];

  const dump = parsePublicCatalogDump(
    JSON.parse(serializePublicCatalogDump(parsePublicCatalogDump(input))),
  );
  const model = createPublicCatalogReadModel(dump);
  const browseData = createPublicCatalogBrowseData(model, "es");
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");
  const slugsMatching = (search: string): ReadonlyArray<string> => {
    const state = parsePublicCatalogQuery(search, browseData, "es");
    return queryPublicCatalogPackages(browseData, state).packages.map(
      (item) => item.packageView.packageMetadata.slug,
    );
  };

  assert.ok(packageView);
  assert.equal(dump.schemaVersion, legacyDump.schemaVersion);
  assert.deepEqual(browseData.audienceByLocale, input.audienceByLocale);
  assert.deepEqual(packageView.latestVersion.audienceLanguageTags, ["es-mx", "zh-hant"]);
  assert.deepEqual(browseData.languages, [
    { value: "es-es", label: "español (España)" },
    { value: "es-mx", label: "español (México)" },
    { value: "zh-hant", label: "chino (tradicional)" },
  ]);
  assert.deepEqual(slugsMatching(""), ["spanish-review"]);
  assert.deepEqual(slugsMatching("?audienceLocale=ES_MX"), ["canonical-package"]);
  assert.deepEqual(slugsMatching("?language=zh-TW"), ["canonical-package"]);
  assert.deepEqual(slugsMatching("?language=zh"), []);
  assert.deepEqual(slugsMatching("?language=es"), ["spanish-review", "canonical-package"]);
  assert.deepEqual(slugsMatching("?language=&q=es-mx"), ["canonical-package"]);
  assert.deepEqual(slugsMatching("?language=&q=tradicional"), ["canonical-package"]);
  assert.deepEqual(slugsMatching("?language=&q=zh"), []);

  const legacyRootItems = createPublicCatalogRootJsonLd(legacyModel, "es")["@graph"][1];
  const spanishRootItems = createPublicCatalogRootJsonLd(model, "es")["@graph"][1];
  const traditionalRootItems = createPublicCatalogRootJsonLd(model, "zh-hant")["@graph"][1];

  assert.equal(legacyRootItems.numberOfItems, 2);
  assert.equal(spanishRootItems.numberOfItems, 1);
  assert.deepEqual(spanishRootItems.itemListElement.map(({ item }) => item.url), [
    "https://nibomo.com/es/catalog/packages/spanish-review/",
  ]);
  assert.equal(traditionalRootItems.numberOfItems, 1);
  assert.deepEqual(traditionalRootItems.itemListElement.map(({ item }) => item.url), [
    "https://nibomo.com/catalog/packages/canonical-package/",
  ]);

  assert.deepEqual(
    createPublicCatalogPackageJsonLd([], "es", packageView)["@graph"][0].inLanguage,
    ["en", "es"],
  );
  assert.equal(getPublicCatalogPackagesByLanguageTag(model, "es").length, 2);
  assert.deepEqual(createPublicCatalogSitemapEntries(model), createPublicCatalogSitemapEntries(legacyModel));
});

test("searches declared audience codes, aliases, and native names alongside catalog text", () => {
  const input = createValidDump();
  prepareRecommendationTarget(input, "World History", ["en"]);
  input.audienceByLocale = { en: "en-us", no: "nb", "zh-tw": "zh-hant" };
  input.packageVersions[0].audienceLanguageTags = ["zh"];
  input.packageVersions[1].audienceLanguageTags = ["en-us"];

  const fixtures = [
    { audience: "it", title: "Algebra", summary: "" },
    { audience: "de", title: "Science", summary: "" },
    { audience: "zh-hant", title: "Poetry", summary: "" },
    { audience: "nb", title: "Grammar", summary: "" },
    { audience: "en-gb", title: "No Excuses", summary: "Make it work" },
  ] as const;

  fixtures.forEach(({ audience, title, summary }, index) => {
    appendRecommendationPackage(input, {
      index: index + 1,
      slug: `audience-${audience}`,
      title,
      summary,
      description: "",
      languageTags: ["en"],
      publishedAt: "2026-08-05T10:00:00.000Z",
      cardTags: [],
      cardContent: "",
    });
    input.packageVersions[index + 2].audienceLanguageTags = [audience];
  });

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const data = createPublicCatalogBrowseData(model, "en");
  const slugsMatching = (query: string): ReadonlyArray<string> => {
    const state = parsePublicCatalogQuery(`?language=&q=${encodeURIComponent(query)}`, data, "en");
    return queryPublicCatalogPackages(data, state).packages.map(
      (item) => item.packageView.packageMetadata.slug,
    );
  };

  assert.deepEqual(slugsMatching("it"), ["audience-it", "audience-en-gb"]);
  assert.deepEqual(slugsMatching("no"), ["audience-en-gb", "audience-nb"]);
  assert.deepEqual(slugsMatching("no excuses"), ["audience-en-gb"]);
  assert.deepEqual(slugsMatching("ZH_TW"), ["audience-zh-hant"]);
  assert.deepEqual(slugsMatching("zh-hant"), ["audience-zh-hant"]);
  assert.deepEqual(slugsMatching("繁體中文"), ["audience-zh-hant"]);
  assert.deepEqual(slugsMatching("Deutsch"), ["audience-de"]);
});

test("rejects malformed declared audience fields with their source paths", () => {
  const input = createValidDump();

  assert.throws(
    () => parsePublicCatalogDump({ ...input, audienceByLocale: [] }),
    /audienceByLocale must be an object/,
  );
  assert.throws(
    () => parsePublicCatalogDump({ ...input, audienceByLocale: { ES_MX: "es-mx" } }),
    /audienceByLocale keys must be lowercase/,
  );
  assert.throws(
    () => parsePublicCatalogDump({ ...input, audienceByLocale: { es: "es" } }),
    /audienceByLocale\.es must be a canonical catalog audience ID/,
  );

  for (const [tags, error] of [
    [null, /audienceLanguageTags must be an array/],
    [[], /audienceLanguageTags must contain at least one audience ID/],
    [["es-MX"], /audienceLanguageTags\[0\] must be a canonical catalog audience ID/],
    [["zh-cn"], /audienceLanguageTags\[0\] must be a canonical catalog audience ID/],
    [["es-mx", "es-mx"], /audienceLanguageTags contains duplicate value es-mx/],
  ] as const) {
    const packageVersions = input.packageVersions.map((version) => ({ ...version, audienceLanguageTags: tags }));
    assert.throws(() => parsePublicCatalogDump({ ...input, packageVersions }), error);
  }
});

test("rejects unsupported package and collection language tags, including regional interface locales", () => {
  const rejectedTags = [
    unsupportedLanguageTag,
    "en-US",
    "en-au",
    "en-ca",
    "en-gb",
    "fr-ca",
    "pt-pt",
    "EN",
    "",
    ".",
    "world history",
    "history%20world",
    "en\n",
    "broken-\uD800",
  ];
  const entities = ["packageVersions", "collections"] as const;

  entities.forEach((entity) => {
    rejectedTags.forEach((rejectedTag) => {
      const input = createValidDump();

      input[entity][0].languageTags = [rejectedTag];

      assert.throws(
        () => parsePublicCatalogDump(input),
        (error: unknown) => {
          assert.ok(error instanceof Error);
          assert.match(
            error.message,
            new RegExp(
              `${entity}\\[0\\]\\.languageTags\\[0\\] must be a supported catalog audience tag`,
            ),
          );
          assert.equal(error.message.endsWith(`received=${rejectedTag}`), true);
          return true;
        },
      );
    });
  });
});

test("validates every snapshot identifier as a UUID", () => {
  const invalidPackageId = createValidDump();

  invalidPackageId.packages[0].packageId = "authored package slug";
  assert.throws(
    () => parsePublicCatalogDump(invalidPackageId),
    /packages\[0\]\.packageId must be a UUID.*received=authored package slug/,
  );

  const invalidVersionId = createValidDump();

  invalidVersionId.packageVersions[0].packageVersionId = "v".repeat(129);
  assert.throws(
    () => parsePublicCatalogDump(invalidVersionId),
    /packageVersions\[0\]\.packageVersionId must be a UUID/,
  );

  const uuidInput = createValidDump();
  const packageId = "123e4567-e89b-12d3-a456-426614174000";
  const oldVersionId = "123e4567-e89b-12d3-a456-426614174001";
  const latestVersionId = "123e4567-e89b-12d3-a456-426614174002";

  uuidInput.packages[0].packageId = packageId;
  uuidInput.packages[0].latestPackageVersionId = latestVersionId;
  uuidInput.packageVersions[0].packageId = packageId;
  uuidInput.packageVersions[0].packageVersionId = oldVersionId;
  uuidInput.packageVersions[1].packageId = packageId;
  uuidInput.packageVersions[1].packageVersionId = latestVersionId;
  uuidInput.cards[0].packageVersionId = oldVersionId;
  uuidInput.cards[1].packageVersionId = latestVersionId;
  uuidInput.cards[2].packageVersionId = latestVersionId;
  uuidInput.mediaAssets.forEach((mediaAsset) => {
    mediaAsset.packageVersionId = mediaAsset.packageMediaAssetId === fixtureOldMediaId
      ? oldVersionId
      : latestVersionId;
  });
  uuidInput.collections[0].coverPackageId = packageId;
  uuidInput.collectionPackages[0].packageId = packageId;

  assert.doesNotThrow(() => parsePublicCatalogDump(uuidInput));
});

test("rejects duplicate ordinals within their parent", () => {
  const input = createValidDump();
  input.cards[2].ordinal = input.cards[1].ordinal;

  assert.throws(
    () => parsePublicCatalogDump(input),
    new RegExp(`cards\\.ordinal contains duplicate ordinal 2 for ${fixtureLatestVersionId}`),
  );
});

test("rejects broken latest-version, media, and collection references", () => {
  const missingLatestVersion = createValidDump();
  missingLatestVersion.packages[0].latestPackageVersionId = missingVersionId;
  assert.throws(
    () => parsePublicCatalogDump(missingLatestVersion),
    new RegExp(`references missing latest package version ${missingVersionId}`),
  );

  const missingCardMedia = createValidDump();
  missingCardMedia.cards[2].mediaAssetIds = [missingMediaId];
  assert.throws(
    () => parsePublicCatalogDump(missingCardMedia),
    new RegExp(`references missing media asset ${missingMediaId}`),
  );

  const missingCollectionPackage = createValidDump();
  missingCollectionPackage.collectionPackages[0].packageId = missingPackageId;
  assert.throws(
    () => parsePublicCatalogDump(missingCollectionPackage),
    new RegExp(`references missing package ${missingPackageId}`),
  );
});

test("rejects latest-version card count mismatches", () => {
  const input = createValidDump();
  input.packageVersions[1].cardCount = 3;

  assert.throws(
    () => parsePublicCatalogDump(input),
    /cardCount does not match its cards\. cardCount=3, cards=2/,
  );
});

test("rejects historical-version card count mismatches", () => {
  const input = createValidDump();
  input.packageVersions[0].cardCount = 2;

  assert.throws(
    () => parsePublicCatalogDump(input),
    new RegExp(
      `package version ${fixtureOldVersionId} cardCount does not match its cards\\. cardCount=2, cards=1`,
    ),
  );
});

test("keeps the catalog disabled by default and requires an explicit URL when enabled", () => {
  assert.deepEqual(parsePublicCatalogBuildConfiguration(undefined, undefined), { enabled: false });
  assert.deepEqual(parsePublicCatalogBuildConfiguration("false", undefined), { enabled: false });
  assert.deepEqual(
    parsePublicCatalogBuildConfiguration("true", "https://api.example.com/catalog.json"),
    {
      enabled: true,
      dumpUrl: "https://api.example.com/catalog.json",
    },
  );
  assert.throws(
    () => parsePublicCatalogBuildConfiguration("true", undefined),
    /PUBLIC_CATALOG_DUMP_URL is required/,
  );
  assert.throws(
    () => parsePublicCatalogBuildConfiguration("yes", "https://api.example.com/catalog.json"),
    /PUBLIC_CATALOG_ENABLED must be exactly/,
  );
  assert.throws(
    () => parsePublicCatalogBuildConfiguration("true", "http:\/\/api.example.com/catalog.json"),
    /must be an absolute HTTPS URL/,
  );
});

test("builds canonical catalog destinations and identifies current catalog pages", () => {
  const ambiguousTags = [
    "history world",
    "history%20world",
    "100%",
    "__facet_invalid",
    "__facet_6869",
    "hi",
    "日本語 (100%)",
  ];

  assert.equal(
    resolvePublicCatalogRouteSegment("history%20world", ambiguousTags),
    "history world",
  );
  assert.equal(
    resolvePublicCatalogRouteSegment("history%2520world", ambiguousTags),
    "history%20world",
  );
  assert.equal(
    resolvePublicCatalogRouteSegment("100%25", ambiguousTags),
    "100%",
  );
  assert.equal(
    resolvePublicCatalogRouteSegment("history world", ambiguousTags),
    "history world",
  );
  assert.equal(resolvePublicCatalogRouteSegment("missing", ambiguousTags), undefined);
  assert.equal(
    resolvePublicCatalogRouteSegment("__facet_invalid", ambiguousTags),
    "__facet_invalid",
  );
  assert.equal(
    resolvePublicCatalogRouteSegment("__facet_6869", ambiguousTags),
    "__facet_6869",
  );
  ambiguousTags.forEach((tag) => {
    assert.equal(
      resolvePublicCatalogFacetAlias(
        getPublicCatalogFacetAlias("language", tag),
        "language",
        ambiguousTags,
      ),
      tag,
    );
  });
  assert.equal(
    getPublicCatalogPackageRoutePathname("canonical-package"),
    "/catalog/packages/canonical-package/",
  );
  assert.deepEqual(
    getPublicCatalogPackageAudienceLocales(["es", "en", "world history"]),
    ["en", "es"],
  );
  assert.deepEqual(getPublicCatalogPackagePageLocales(), SUPPORTED_LOCALES);
  assert.equal(
    getPublicCatalogPackageLocalizedPathname(
      "es",
      "canonical-package",
    ),
    "/es/catalog/packages/canonical-package/",
  );
  assert.equal(
    getPublicCatalogPackageLocalizedPathname(
      "ja",
      "canonical-package",
    ),
    "/ja/catalog/packages/canonical-package/",
  );
  assert.equal(
    getPublicCatalogAuthorRoutePathname("author-one"),
    "/catalog/authors/author-one/",
  );
  assert.equal(
    getPublicCatalogCollectionRoutePathname("starter-collection"),
    "/catalog/collections/starter-collection/",
  );
  assert.equal(
    getPublicCatalogLanguageRoutePathname("pt-BR"),
    "/catalog/languages/pt-BR/",
  );
  assert.equal(
    getPublicCatalogLanguageRoutePathname("a.b"),
    "/catalog/languages/a%2Eb/",
  );
  assert.equal(resolvePublicCatalogRouteSegment("a%2Eb", ["a.b"]), "a.b");
  assert.match(
    getPublicCatalogFacetInternalPathname("es", "language", "history world"),
    /^\/catalog-facet-static\/es\/language\/[0-9a-f]{64}\/$/,
  );
  assert.equal(getPublicCatalogRootUrl("en"), "/catalog/");
  assert.equal(getPublicCatalogRootUrl("es"), "/es/catalog/");
  assert.equal(
    getLocaleSwitcherEntries("/catalog/").find((entry) => entry.locale === "es")?.href,
    "/es/catalog/",
  );
  assert.deepEqual(
    getLocaleSwitcherEntriesForLocales(
      "/catalog/packages/canonical-package/",
      ["en", "es"],
    )
      .filter((entry) => entry.available)
      .map((entry) => entry.locale),
    ["en", "es"],
  );
  assert.equal(
    getLocaleSwitcherEntries("/pricing/").find((entry) => entry.locale === "es")?.href,
    "/es/pricing/",
  );
  assert.equal(isPublicCatalogPageRoutePathname("/catalog/"), true);
  assert.equal(
    isPublicCatalogPageRoutePathname("/catalog/packages/canonical-package/"),
    true,
  );
  assert.equal(
    isPublicCatalogSharedPageRoutePathname("/catalog/packages/canonical-package/"),
    false,
  );
  assert.equal(
    isPublicCatalogPageRoutePathname("/catalog/authors/author-one/"),
    true,
  );
  assert.equal(isPublicCatalogPageRoutePathname(PUBLIC_CATALOG_AUTHORS_ROUTE_PATHNAME), true);
  assert.equal(isPublicCatalogPageRoutePathname(PUBLIC_CATALOG_COLLECTIONS_ROUTE_PATHNAME), true);
  assert.equal(isPublicCatalogPageRoutePathname("/catalog/languages/pt-BR/"), true);
  assert.equal(
    isPublicCatalogSharedPageRoutePathname("/catalog/languages/pt-BR/"),
    true,
  );
  assert.equal(isPublicCatalogPageRoutePathname("/catalog/topics/world%20history/"), false);
});

test("renders useful localized catalog Markdown from the public read model", () => {
  const input = createValidDump();
  const packageUpdatedAt = "2026-08-03T11:00:00.000Z";
  const collectionUpdatedAt = "2026-08-04T11:30:00.000Z";

  input.packageVersions[1].title = "Canonical <package> *title*";
  input.packageVersions[1].updatedAt = packageUpdatedAt;
  input.collections[0].updatedAt = collectionUpdatedAt;
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const pagePaths = listPublicCatalogMarkdownPagePaths(model);
  const packageDocument = renderPublicCatalogMarkdownDocument(
    "es/catalog/packages/canonical-package",
    model,
  );
  const rootDocument = renderPublicCatalogMarkdownDocument("catalog", model);
  const localizedRootDocument = renderPublicCatalogMarkdownDocument(
    "ar/catalog",
    model,
  );
  const additionalLocalizedPackageDocument = renderPublicCatalogMarkdownDocument(
    "ja/catalog/packages/canonical-package",
    model,
  );
  const collectionDocument = renderPublicCatalogMarkdownDocument(
    "catalog/collections/starter-collection",
    model,
  );

  // Seven fixture catalog routes (the catalog root, the authors index, one
  // author, the collections index, one collection, and two language facets)
  // are emitted once per interface locale, and the single package adds one
  // page per package page locale.
  const perLocaleRoutePathnameCount = 7;
  const fixturePackageCount = 1;

  assert.equal(
    pagePaths.length,
    SUPPORTED_LOCALES.length * perLocaleRoutePathnameCount
      + fixturePackageCount * getPublicCatalogPackagePageLocales().length,
  );
  assert.ok(pagePaths.includes("catalog/packages/canonical-package"));
  assert.ok(pagePaths.includes("es/catalog/packages/canonical-package"));
  assert.ok(pagePaths.includes("ja/catalog/packages/canonical-package"));
  assert.ok(pagePaths.includes("zh/catalog/languages/en"));
  assert.equal(pagePaths.some((pagePath) => pagePath.includes("/topics/")), false);
  assert.ok(packageDocument);
  assert.equal(packageDocument.locale, "es");
  assert.equal(
    packageDocument.markdown.startsWith("# Canonical &lt;package&gt; \\*title\\*"),
    true,
  );
  assert.match(packageDocument.markdown, /Versión: 2/);
  assert.match(packageDocument.markdown, /Tarjetas: 2 tarjetas/);
  assert.match(
    packageDocument.markdown,
    new RegExp(
      `Última actualización: ${formatPublicCatalogDate("es", packageUpdatedAt)}`,
    ),
  );
  assert.match(
    packageDocument.markdown,
    new RegExp(`https://app\\.nibomo\\.com/catalog/import/${fixtureLatestVersionId}\\?locale=es`),
  );
  assert.match(packageDocument.markdown, /Canonical \*\*package\*\* description/);
  assert.match(packageDocument.markdown, /First \*\*front\*\*/);
  assert.match(
    packageDocument.markdown,
    /https:\/\/nibomo\.com\/es\/catalog\/authors\/author-one\//,
  );
  assert.ok(rootDocument);
  assert.equal(rootDocument.markdown.includes("/catalog/import/"), false);
  assert.equal(
    listMarkdownAstNodes(parseMarkdownAst(rootDocument.markdown)).some(
      (node) => node.type === "blockquote",
    ),
    false,
  );
  assert.ok(localizedRootDocument);
  assert.equal(additionalLocalizedPackageDocument?.locale, "ja");
  assert.match(
    localizedRootDocument.markdown,
    /https:\/\/nibomo\.com\/ar\/catalog\/packages\/canonical-package\//,
  );
  assert.doesNotMatch(
    localizedRootDocument.markdown,
    /https:\/\/nibomo\.com\/catalog\/packages\/canonical-package\//,
  );
  assert.equal(
    listMarkdownAstNodes(parseMarkdownAst(localizedRootDocument.markdown)).some(
      (node) => node.type === "blockquote",
    ),
    false,
  );
  assert.ok(collectionDocument);
  assert.match(
    collectionDocument.markdown,
    new RegExp(
      `Last updated: ${formatPublicCatalogDate("en", collectionUpdatedAt)}`,
    ),
  );
  assert.match(collectionDocument.markdown, /Collection \*\*description\*\*/);
  assert.match(collectionDocument.markdown, /1\. \[Canonical/);
  assert.equal(
    collectionDocument.markdown.includes("Canonical &lt;package&gt; \\*title\\*"),
    true,
  );
});

test("renders the cached related package links in the page locale before card previews", () => {
  const input = createValidDump();
  prepareRecommendationTarget(input, "Astronomy constellations", ["en"]);

  Array.from({ length: 6 }, (_unused, index) => index + 1).forEach((index) => {
    appendRecommendationPackage(input, {
      index,
      slug: `related-package-${index}`,
      title: `Astronomy constellations ${index}`,
      summary: "",
      description: "",
      languageTags: ["en"],
      publishedAt: `2026-08-0${index + 2}T10:00:00.000Z`,
      cardTags: [],
      cardContent: "",
    });
  });

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const relatedPackages = getPublicCatalogRelatedPackages(model, fixturePackageId);
  const markdown = renderPublicCatalogMarkdownDocument(
    "es/catalog/packages/canonical-package",
    model,
  )?.markdown;

  assert.ok(markdown);
  assert.equal(relatedPackages.length, 6);
  assert.ok(markdown.indexOf("## Mazos similares") >= 0);
  assert.ok(
    markdown.indexOf("## Mazos similares")
      < markdown.indexOf("## Tarjetas de este mazo"),
  );
  const packageLinkDestinations = listMarkdownAstNodes(parseMarkdownAst(markdown))
    .filter((node) => node.type === "link")
    .map((node) => node.url)
    .filter((url) => url?.includes("/catalog/packages/") === true);

  assert.deepEqual(
    packageLinkDestinations,
    relatedPackages.map(
      (relatedPackage) =>
        `https://nibomo.com/es/catalog/packages/${relatedPackage.packageMetadata.slug}/`,
    ),
  );
});

test("renders one aggregate package Tags fact and omits empty card tags", () => {
  const input = createValidDump();
  input.cards[1].tags = ["shared", "second"];
  input.cards[2].tags = ["first", "shared"];
  const markdown = renderPublicCatalogMarkdownDocument(
    "catalog/packages/canonical-package",
    createPublicCatalogReadModel(parsePublicCatalogDump(input)),
  )?.markdown;

  assert.ok(markdown);
  assert.deepEqual(
    markdown.split("\n").filter((line) => line.includes("Tags:")),
    ["- Tags: first, shared, second"],
  );

  const emptyInput = createValidDump();
  emptyInput.cards[1].tags = [];
  emptyInput.cards[2].tags = [];
  const emptyMarkdown = renderPublicCatalogMarkdownDocument(
    "catalog/packages/canonical-package",
    createPublicCatalogReadModel(parsePublicCatalogDump(emptyInput)),
  )?.markdown;

  assert.ok(emptyMarkdown);
  assert.equal(emptyMarkdown.includes("Tags:"), false);
});

test("preserves standalone numeric card text and ordered-list markers", async () => {
  const sourceContext = "Public catalog package version deck-version-1 card card-1 frontText";
  const plainText = projectPublicCatalogCardMarkdownToPlainText(
    [
      "# Heading **one**",
      "",
      "Paragraph with [link](https://example.com) and ![diagram](fcasset:inline.webp).",
      "",
      "3. First item",
      "4. Second `item`",
      "",
      "| Term | Meaning |",
      "| --- | --- |",
      "| GFM | Table **value** |",
      "",
      "Use `a  b` exactly.",
      "",
      "```python",
      "if ready:",
      "    print(\"a  b\")",
      "```",
    ].join("\n"),
    "en",
    new Map([["inline.webp", "https://example.com/inline.webp"]]),
    sourceContext,
  );

  assert.equal(
    plainText,
    [
      "Heading one",
      "",
      "Paragraph with link and diagram.",
      "",
      "3. First item",
      "4. Second item",
      "",
      "Term | Meaning",
      "GFM | Table value",
      "",
      "Use a  b exactly.",
      "",
      "if ready:",
      "    print(\"a  b\")",
    ].join("\n"),
  );
  assert.equal(
    normalizePublicCatalogCardMarkdownFragment(
      "1945.",
      "en",
      new Map(),
      sourceContext,
    ),
    "1945\\.",
  );
  assert.equal(
    projectPublicCatalogCardMarkdownToPlainText(
      "1945.",
      "en",
      new Map(),
      sourceContext,
    ),
    "1945.",
  );
  assert.equal(
    await renderPublicCatalogCardMarkdownToHtml(
      "1945.",
      "en",
      new Map(),
      sourceContext,
    ),
    "<p>1945.</p>",
  );
  assert.equal(
    await renderPublicCatalogCardMarkdownToHtml(
      "    1945.",
      "en",
      new Map(),
      sourceContext,
    ),
    "<pre><code>1945.\n</code></pre>",
  );
  assert.throws(
    () => projectPublicCatalogCardMarkdownToPlainText(
      "",
      "en",
      new Map(),
      sourceContext,
    ),
    /deck-version-1 card card-1 frontText must contain non-empty Markdown text/,
  );
});

test("renders safe canonical links for authored URLs and catalog facet paths", () => {
  const input = createValidDump();

  input.authors[0].websiteUrl = "https://example.com/author path)>?value=&gt;";
  input.packageVersions[1].installUrl =
    "https://app.flashcards-open-source-app.com/catalog/import/version 2)>%25";

  const dump = parsePublicCatalogDump(input);
  const model = createPublicCatalogReadModel(dump);
  const languagePagePath = "catalog/languages/en";
  const documents = [
    renderPublicCatalogMarkdownDocument("catalog/authors/author-one", model)?.markdown,
    renderPublicCatalogMarkdownDocument("catalog/packages/canonical-package", model)?.markdown,
    renderMarkdownDocument(languagePagePath, {
      globalActivitySnapshot: emptyActivitySnapshot,
      publicCatalog: model,
    }).markdown,
  ];

  documents.forEach((markdown) => {
    assert.ok(markdown);
    const nodes = listMarkdownAstNodes(parseMarkdownAst(markdown));

    assert.equal(nodes.some((node) => node.type === "html"), false);
  });

  const renderedLinks = documents.flatMap((markdown) =>
    listMarkdownAstNodes(parseMarkdownAst(markdown ?? ""))
      .filter((node) => node.type === "link")
      .map((node) => node.url));
  const websiteUrl = dump.authors[0]?.websiteUrl;
  const installUrl = dump.packageVersions[1]?.installUrl;

  assert.ok(websiteUrl);
  assert.ok(installUrl);
  assert.ok(renderedLinks.includes(websiteUrl));
  assert.ok(renderedLinks.includes(
    "https://app.nibomo.com/catalog/import/version%202)%3E%25?locale=en",
  ));
  assert.ok(renderedLinks.includes(
    `https://nibomo.com/${languagePagePath}/`,
  ));
  assert.equal(documents.some((markdown) => markdown?.includes("<img")), false);
});

test("validates and localizes every authored Markdown destination form", async () => {
  const input = createValidDump();

  input.packageVersions[1].description = [
    "[Docs](/docs/getting-started/?view=full#section)",
    "",
    "[Already localized](/es/docs/api/#authentication)",
    "",
    "[Local fragment](#local-section)",
    "",
    "[Encoded fragment](#literal%2520percent)",
    "",
    "[External](HTTPS://Example.COM:443/a/../safe?value=1#part)",
    "",
    "[External percent](https://example.com/100%25/history%2520world)",
    "",
    "![Inline image](/icon.svg?theme=light#asset)",
  ].join("\n");
  input.collections[0].description = [
    "[Catalog reference][catalog-reference]",
    "",
    "![Reference image][reference-image]",
    "",
    "[catalog-reference]: /catalog/languages/history%2520world/?q=100%25#cards",
    "[reference-image]: https://cdn.example.com/path/../image.png",
  ].join("\n");
  input.cards[2].frontText = "[Card docs](/docs/api/)";
  input.cards[2].backText = [
    "[Card reference][card-reference]",
    "",
    "[card-reference]: http://example.com/card",
  ].join("\n");

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const packageMarkdown = renderPublicCatalogMarkdownDocument(
    "es/catalog/packages/canonical-package",
    model,
  )?.markdown;
  const collectionMarkdown = renderPublicCatalogMarkdownDocument(
    "es/catalog/collections/starter-collection",
    model,
  )?.markdown;
  const defaultPackageMarkdown = renderPublicCatalogMarkdownDocument(
    "catalog/packages/canonical-package",
    model,
  )?.markdown;

  assert.ok(packageMarkdown);
  assert.ok(collectionMarkdown);
  assert.ok(defaultPackageMarkdown);
  const packageNodes = listMarkdownAstNodes(remark().use(gfm).parse(packageMarkdown) as MarkdownAstNode);
  const collectionNodes = listMarkdownAstNodes(
    remark().use(gfm).parse(collectionMarkdown) as MarkdownAstNode,
  );
  const packageDestinations = packageNodes
    .filter((node) => node.type === "link" || node.type === "image")
    .map((node) => node.url);
  const collectionDestinations = collectionNodes
    .filter((node) => node.type === "link" || node.type === "image")
    .map((node) => node.url);

  assert.ok(packageDestinations.includes("/es/docs/getting-started/?view=full#section"));
  assert.ok(packageDestinations.includes("/es/docs/api/#authentication"));
  assert.ok(packageDestinations.includes("#local-section"));
  assert.ok(packageDestinations.includes("#literal%2520percent"));
  assert.ok(packageDestinations.includes("https://example.com/safe?value=1#part"));
  assert.ok(packageDestinations.includes("https://example.com/100%25/history%2520world"));
  assert.ok(packageDestinations.includes("/icon.svg?theme=light#asset"));
  assert.ok(packageDestinations.includes("/es/docs/api/"));
  assert.ok(packageDestinations.includes("http://example.com/card"));
  assert.ok(collectionDestinations.includes(
    "/es/catalog/languages/history%2520world/?q=100%25#cards",
  ));
  assert.ok(collectionDestinations.includes("https://cdn.example.com/image.png"));
  assert.equal(
    [...packageNodes, ...collectionNodes].some((node) => node.type === "definition"),
    false,
  );
  assert.match(defaultPackageMarkdown, /\/docs\/getting-started\/\?view=full#section/);
  const html = await renderMarkdownToHtml(packageMarkdown, "es");

  assert.match(html, /href="\/es\/docs\/getting-started\/\?view=full#section"/);
  assert.doesNotMatch(`${packageMarkdown}\n${collectionMarkdown}\n${html}`, /javascript:|data:|file:/iu);
});

test("fails generated Markdown for unsafe authored destinations", () => {
  const cases: ReadonlyArray<Readonly<{
    apply: (input: PublicCatalogDumpFixture) => void;
    expectedContext: RegExp;
    pagePath: string;
  }>> = [
    {
      apply: (input) => {
        input.packageVersions[1].description = "[Unsafe](JaVaScRiPt:alert(1))";
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.collections[0].description = [
          "[Unsafe][reference]",
          "",
          "[reference]: %6Aavascript:alert(1)",
        ].join("\n");
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      pagePath: "catalog/collections/starter-collection",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "![Unsafe](data:text/html;base64,PHNjcmlwdD4=)";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.cards[2].backText = [
          "![Unsafe][image]",
          "",
          "[image]: //evil.example/image.png",
        ].join("\n");
      },
      expectedContext: /card [0-9a-f-]+ backText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.packageVersions[1].description = "[Unsafe](file:///etc/passwd)";
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.collections[0].description = "[Unsafe](https://example.com/%0Ahidden)";
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      pagePath: "catalog/collections/starter-collection",
    },
    {
      apply: (input) => {
        input.packageVersions[1].description = "[Unsafe](https://example.com/%250Ahidden)";
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.collections[0].description = [
          "[Unsafe][reference]",
          "",
          "[reference]: https://example.com/%25250a",
        ].join("\n");
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      pagePath: "catalog/collections/starter-collection",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "![Unsafe](https://example.com/%2509image.png)";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.cards[2].backText = [
          "![Unsafe][image]",
          "",
          "[image]: https://example.com/%257Fimage.png",
        ].join("\n");
      },
      expectedContext: /card [0-9a-f-]+ backText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "<https://example.com/%25%30%41>";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.packageVersions[1].description = "[Unsafe](/docs/%250A/private/)";
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.collections[0].description = "[Unsafe](#section%2509)";
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      pagePath: "catalog/collections/starter-collection",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "[Unsafe](jav\u0000ascript:alert(1))";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.packageVersions[1].description = "[Unsafe](/docs/%ZZ)";
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.collections[0].description = "[Unsafe](/docs/%2e%2e/private/)";
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      pagePath: "catalog/collections/starter-collection",
    },
  ];

  cases.forEach(({ apply, expectedContext, pagePath }) => {
    const input = createValidDump();

    apply(input);
    const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));

    assert.throws(
      () => renderPublicCatalogMarkdownDocument(pagePath, model),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, expectedContext);
        assert.match(error.message, /unsafe or unsupported Markdown destination/);
        return true;
      },
    );
  });
});

test("rejects every supported authored footnote construct before serialization", () => {
  const cases: ReadonlyArray<Readonly<{
    apply: (input: PublicCatalogDumpFixture) => void;
    expectedContext: RegExp;
    expectedNodeType: "footnoteDefinition" | "footnoteReference";
    pagePath: string;
  }>> = [
    {
      apply: (input) => {
        input.packageVersions[1].description = [
          "Before the footnote.",
          "",
          "[^unsafe]: [Unsafe](javascript:alert(1))",
          "",
          "After the footnote.[^unsafe]",
        ].join("\n");
      },
      expectedContext: /package [0-9a-f-]+ description/,
      expectedNodeType: "footnoteDefinition",
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "Normal neighboring content.[^missing]";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      expectedNodeType: "footnoteReference",
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.collections[0].description = [
          "[^duplicate]: First definition.",
          "",
          "[^duplicate]: Second definition.",
        ].join("\n");
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      expectedNodeType: "footnoteDefinition",
      pagePath: "catalog/collections/starter-collection",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "A reference from one card.[^shared]";
        input.cards[2].backText = "[^shared]: A definition in its sibling fragment.";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      expectedNodeType: "footnoteReference",
      pagePath: "catalog/packages/canonical-package",
    },
  ];

  cases.forEach(({ apply, expectedContext, expectedNodeType, pagePath }) => {
    const input = createValidDump();

    apply(input);
    const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));

    assert.throws(
      () => renderPublicCatalogMarkdownDocument(pagePath, model),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, expectedContext);
        assert.match(error.message, new RegExp(`unsupported Markdown footnote ${expectedNodeType}`));
        return true;
      },
    );
  });

  const safeInput = createValidDump();

  safeInput.packageVersions[1].description = [
    "Normal neighboring content.",
    "",
    "Escaped footnote-like text: \\[^literal].",
    "",
    "Inline code: `code[^literal]`.",
  ].join("\n");
  const safeModel = createPublicCatalogReadModel(parsePublicCatalogDump(safeInput));

  listPublicCatalogMarkdownPagePaths(safeModel).forEach((pagePath) => {
    const markdown = renderPublicCatalogMarkdownDocument(pagePath, safeModel)?.markdown;

    assert.ok(markdown);
    const nodes = listMarkdownAstNodes(
      remark().use(gfm).parse(markdown) as MarkdownAstNode,
    );

    assert.equal(nodes.some((node) =>
      node.type === "footnoteDefinition" || node.type === "footnoteReference"), false);
  });
});

test("rejects raw and repeatedly encoded backslashes in every Markdown destination form", () => {
  const authoredCases: ReadonlyArray<Readonly<{
    apply: (input: PublicCatalogDumpFixture) => void;
    expectedContext: RegExp;
    pagePath: string;
  }>> = [
    {
      apply: (input) => {
        input.packageVersions[1].description = "[Inline](https:\\\\evil.example\\path)";
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.packageVersions[1].description = [
          "[Reference][unsafe]",
          "",
          "[unsafe]: https://example.com/%5Cpath",
        ].join("\n");
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "![Inline image](https://example.com/%5cpath)";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.cards[2].backText = [
          "![Reference image][unsafe]",
          "",
          "[unsafe]: https://example.com/%255Cpath",
        ].join("\n");
      },
      expectedContext: /card [0-9a-f-]+ backText/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.collections[0].description = "<https://example.com/%25255cpath>";
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      pagePath: "catalog/collections/starter-collection",
    },
    {
      apply: (input) => {
        input.collections[0].description = "[Root path](/docs/%255C../private)";
      },
      expectedContext: /collection [0-9a-f-]+ description/,
      pagePath: "catalog/collections/starter-collection",
    },
    {
      apply: (input) => {
        input.packageVersions[1].description = "[Authority confusion](https:%5C%5Cevil.example/path)";
      },
      expectedContext: /package [0-9a-f-]+ description/,
      pagePath: "catalog/packages/canonical-package",
    },
    {
      apply: (input) => {
        input.cards[2].frontText = "[Mixed encodings](https://example.com/%25255C%255cpath)";
      },
      expectedContext: /card [0-9a-f-]+ frontText/,
      pagePath: "catalog/packages/canonical-package",
    },
  ];

  authoredCases.forEach(({ apply, expectedContext, pagePath }) => {
    const input = createValidDump();

    apply(input);
    const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));

    assert.throws(
      () => renderPublicCatalogMarkdownDocument(pagePath, model),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, expectedContext);
        assert.match(
          error.message,
          /Control characters, backslashes, and their encoded variants are forbidden/,
        );
        return true;
      },
    );
  });

  const generatedCases: ReadonlyArray<Readonly<{
    apply: (input: PublicCatalogDumpFixture) => void;
    expectedContext: RegExp;
  }>> = [
    {
      apply: (input) => {
        input.authors[0].websiteUrl = "https:\\\\evil.example\\author";
      },
      expectedContext: /authors\[0\]\.websiteUrl/,
    },
    {
      apply: (input) => {
        input.packageVersions[1].installUrl = "https://example.com/%255cinstall";
      },
      expectedContext: /packageVersions\[1\]\.installUrl/,
    },
  ];

  generatedCases.forEach(({ apply, expectedContext }) => {
    const input = createValidDump();

    apply(input);
    assert.throws(
      () => parsePublicCatalogDump(input),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, expectedContext);
        assert.match(
          error.message,
          /Control characters, backslashes, and their encoded variants are forbidden/,
        );
        return true;
      },
    );
  });
});

test("uses canonical package publication and version modification dates", () => {
  const input = createValidDump();
  const packagePublishedAt = "2026-07-30T09:00:00.000Z";
  const versionPublishedAt = "2026-08-02T10:00:00.000Z";
  const versionUpdatedAt = "2026-08-04T09:00:00.000Z";

  input.packages[0].publishedAt = packagePublishedAt;
  input.packageVersions[1].publishedAt = versionPublishedAt;
  input.packageVersions[1].updatedAt = versionUpdatedAt;

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

  assert.ok(packageView);
  const markdown = renderPublicCatalogMarkdownDocument(
    "es/catalog/packages/canonical-package",
    model,
  )?.markdown;
  const jsonLd = createPublicCatalogPackageJsonLd([], "es", packageView);

  assert.ok(markdown);
  assert.match(markdown, new RegExp(formatPublicCatalogDate("es", packagePublishedAt)));
  assert.doesNotMatch(markdown, new RegExp(formatPublicCatalogDate("es", versionPublishedAt)));
  assert.match(markdown, new RegExp(formatPublicCatalogDate("es", versionUpdatedAt)));
  assert.equal(jsonLd["@graph"][0].datePublished, packagePublishedAt);
  assert.equal(jsonLd["@graph"][0].dateModified, versionUpdatedAt);
  assert.match(markdown, /Versión: 2/);
  assert.match(markdown, /Tarjetas: 2 tarjetas/);
});

test("rejects raw encoded repeated and malformed catalog HTTPS destinations", () => {
  const unsafeSuffixes = [
    ...asciiControlCodePoints.map((codePoint) =>
      `${String.fromCharCode(codePoint)}raw`),
    ...percentEncodedAsciiControls,
    "%250A",
    "%25250a",
    "%2509",
    "%25%30%41",
    "%ZZ",
  ];

  unsafeSuffixes.forEach((unsafeSuffix) => {
    const websiteInput = createValidDump();
    const websiteUrl = `https://example.com/${unsafeSuffix}`;

    websiteInput.authors[0].websiteUrl = websiteUrl;
    assert.throws(
      () => parsePublicCatalogDump(websiteInput),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /authors\[0\]\.websiteUrl/);
        assert.equal(error.message.endsWith(`received=${websiteUrl}`), true);
        return true;
      },
    );

    const installInput = createValidDump();
    const installUrl = `https://example.com/${unsafeSuffix}`;

    installInput.packageVersions[1].installUrl = installUrl;
    assert.throws(
      () => parsePublicCatalogDump(installInput),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /packageVersions\[1\]\.installUrl/);
        assert.equal(error.message.endsWith(`received=${installUrl}`), true);
        return true;
      },
    );
  });

  const safeInput = createValidDump();

  safeInput.authors[0].websiteUrl = "https://example.com/100%25/history%2520world";
  safeInput.packageVersions[1].installUrl = "https://example.com/literal%25/safe%2520value";
  const safeDump = parsePublicCatalogDump(safeInput);

  assert.equal(
    safeDump.authors[0]?.websiteUrl,
    "https://example.com/100%25/history%2520world",
  );
  assert.equal(
    safeDump.packageVersions[1]?.installUrl,
    "https://example.com/literal%25/safe%2520value",
  );
});

test("renders localized collection membership as one semantic ordered list", () => {
  const input = createValidDump();

  input.packages.push({
    packageId: fixtureSecondPackageId,
    authorId: fixtureAuthorId,
    slug: "second-package",
    status: "published",
    latestPackageVersionId: fixtureSecondVersionId,
    versionCount: 1,
    publishedAt: "2026-08-02T11:30:00.000Z",
  });
  input.packageVersions.push({
    packageVersionId: fixtureSecondVersionId,
    packageId: fixtureSecondPackageId,
    versionNumber: 1,
    status: "published",
    slug: "second-package",
    title: "Second package",
    summary: "Second summary",
    description: "Second description",
    languageTags: ["ru"],
    license: "CC0-1.0",
    contentWarning: null,
    coverMediaAssetId: null,
    cardCount: 0,
    updatedAt: "2026-08-02T11:30:00.000Z",
    publishedAt: "2026-08-02T11:30:00.000Z",
    installUrl: `https://app.flashcards-open-source-app.com/catalog/import/${fixtureSecondVersionId}`,
  });
  input.collectionPackages.push({
    collectionId: fixtureCollectionId,
    packageId: fixtureSecondPackageId,
    ordinal: 2,
  });

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const markdown = renderPublicCatalogMarkdownDocument(
    "ar/catalog/collections/starter-collection",
    model,
  )?.markdown;

  assert.ok(markdown);
  const orderedLists = listMarkdownAstNodes(parseMarkdownAst(markdown))
    .filter((node) => node.type === "list" && node.ordered === true);

  assert.equal(orderedLists.length, 1);
  assert.equal(orderedLists[0]?.children?.length, 2);
  orderedLists[0]?.children?.forEach((listItem) => {
    const nestedDetails = listItem.children?.filter(
      (node) => node.type === "list" && node.ordered === false,
    ) ?? [];

    assert.equal(nestedDetails.length, 1);
    assert.ok((nestedDetails[0]?.children?.length ?? 0) >= 6);
  });
  assert.match(markdown, /^1\. /m);
  assert.match(markdown, /^2\. /m);
  assert.doesNotMatch(markdown, /^١\. /m);
});

test("isolates authored Markdown fragments from generated and sibling content", () => {
  const input = createValidDump();

  input.packageVersions[1].description = "Description code\n\n```text\nunclosed";
  input.cards[2].frontText = [
    "[Local reference][shared]",
    "",
    "[shared]: https://example.com/local-reference",
  ].join("\n");
  input.cards[2].backText = [
    "# Authored heading",
    "",
    "- authored list item",
    "",
    "[Must stay literal][other]",
  ].join("\n");
  input.cards[1].frontText = "[other]: https://example.com/leaked-reference";

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const markdown = renderPublicCatalogMarkdownDocument(
    "catalog/packages/canonical-package",
    model,
  )?.markdown;

  assert.ok(markdown);
  const nodes = listMarkdownAstNodes(parseMarkdownAst(markdown));
  const links = nodes.filter((node) => node.type === "link").map((node) => node.url);
  const codeBlocks = nodes.filter((node) => node.type === "code");
  const cardHeadings = nodes.filter((node) => node.type === "heading" && node.depth === 3);

  assert.equal(nodes.some((node) => node.type === "html"), false);
  assert.equal(nodes.some((node) => node.type === "definition"), false);
  assert.equal(codeBlocks.length, 1);
  assert.equal(codeBlocks[0]?.value, "unclosed");
  assert.equal(cardHeadings.length, 2);
  assert.deepEqual(
    cardHeadings.map((heading) =>
      heading.children?.map((child) => child.value ?? "").join("")),
    [1, 2].map((cardNumber) =>
      interpolatePublicCatalogCardHeading(
        getPublicCatalogUiCopy("en"),
        formatPublicCatalogNumber("en", cardNumber),
      )),
  );
  assert.ok(nodes.some((node) =>
    node.type === "heading"
    && node.depth === 4
    && node.children?.some((child) => child.value === "Authored heading")));
  assert.ok(links.includes("https://example.com/local-reference"));
  assert.equal(links.includes("https://example.com/leaked-reference"), false);
  assert.ok(nodes.some((node) =>
    node.type === "text" && node.value?.includes("[Must stay literal][other]")));
});

test("renders only catalog covers and card-authorized images in generated Markdown", () => {
  const input = createValidDump();

  input.packageVersions[1].description = [
    "![Package tracker](https://tracker.example/package.gif)",
    "",
    "[**![Linked package tracker](https://tracker.example/linked-package.gif)**](https://example.com/package-link)",
  ].join("\n");
  input.collections[0].description = [
    "![Collection tracker][collection-image]",
    "",
    "[![Linked collection tracker][linked-collection-image]][collection-link]",
    "",
    "[collection-image]: https://tracker.example/collection.gif",
    "[linked-collection-image]: https://tracker.example/linked-collection.gif",
    "[collection-link]: https://example.com/collection-link",
  ].join("\n");
  // `cards[2]` (`fixtureFirstCardId`) already carries the authorized
  // `fcasset:inline.webp`, so the unauthorized trackers are appended to that same
  // card: one card holding both an authorized image and remote ones.
  input.cards[2].frontText = [
    input.cards[2].frontText,
    "",
    "![](https://tracker.example/card-front.gif)",
  ].join("\n");
  input.cards[2].backText = [
    input.cards[2].backText,
    "",
    "[![Linked card tracker][card-image]][card-link]",
    "",
    "[card-image]: https://tracker.example/linked-card.gif",
    "[card-link]: https://example.com/card-link",
  ].join("\n");

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const packageMarkdown = renderPublicCatalogMarkdownDocument(
    "catalog/packages/canonical-package",
    model,
  )?.markdown;
  const collectionMarkdown = renderPublicCatalogMarkdownDocument(
    "catalog/collections/starter-collection",
    model,
  )?.markdown;

  assert.ok(packageMarkdown);
  assert.ok(collectionMarkdown);
  const nodes = [packageMarkdown, collectionMarkdown].flatMap((markdown) =>
    listMarkdownAstNodes(parseMarkdownAst(markdown)));
  const linkDestinations = nodes
    .filter((node) => node.type === "link")
    .map((node) => node.url);
  const images = nodes
    .filter((node) => node.type === "image")
    .map((node) => ({ alt: node.alt, url: node.url }));

  assert.deepEqual(images, [
    {
      alt: "Cover image",
      url: `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/cover.webp/download`,
    },
    {
      alt: "inline",
      url: `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/inline.webp/download`,
    },
  ]);
  assert.equal(nodes.some((node) => node.type === "imageReference"), false);
  assert.ok(linkDestinations.includes("https://tracker.example/package.gif"));
  assert.ok(linkDestinations.includes("https://example.com/package-link"));
  assert.equal(linkDestinations.includes("https://tracker.example/linked-package.gif"), false);
  assert.ok(linkDestinations.includes("https://tracker.example/collection.gif"));
  assert.ok(linkDestinations.includes("https://example.com/collection-link"));
  assert.equal(linkDestinations.includes("https://tracker.example/linked-collection.gif"), false);
  assert.ok(linkDestinations.includes("https://tracker.example/card-front.gif"));
  assert.ok(linkDestinations.includes("https://example.com/card-link"));
  assert.equal(linkDestinations.includes("https://tracker.example/linked-card.gif"), false);
  assert.ok(nodes.some((node) =>
    node.type === "text" && node.value === "Linked package tracker"));
  assert.ok(nodes.some((node) =>
    node.type === "text" && node.value === "Linked collection tracker"));
  assert.ok(nodes.some((node) =>
    node.type === "text" && node.value === "Linked card tracker"));
  assert.ok(nodes.some((node) =>
    node.type === "text" && node.value === "https://tracker.example/card-front.gif"));
});

test("renders catalog Markdown with safe images and nested heading depths", async () => {
  const packageDescriptionHtml = await renderPublicCatalogDescriptionMarkdownToHtml(
    [
      "# Package heading",
      "",
      "![Package tracker](https://tracker.example/package.gif)",
      "",
      "[Ordinary link](https://example.com/package)",
    ].join("\n"),
    "en",
    "Public catalog package package-1 description",
  );
  const collectionDescriptionHtml = await renderPublicCatalogDescriptionMarkdownToHtml(
    [
      "## Collection heading",
      "",
      "![Collection tracker](https://tracker.example/collection.gif)",
    ].join("\n"),
    "en",
    "Public catalog collection collection-1 description",
  );
  const cardHtml = await renderPublicCatalogCardMarkdownToHtml(
    [
      "# Card heading",
      "",
      "![Card tracker](https://tracker.example/card.gif)",
    ].join("\n"),
    "en",
    new Map(),
    "Public catalog card card-1 frontText",
  );
  const combinedHtml = `${packageDescriptionHtml}\n${collectionDescriptionHtml}\n${cardHtml}`;

  assert.doesNotMatch(combinedHtml, /<img\b/iu);
  assert.match(packageDescriptionHtml, /<h3>Package heading<\/h3>/u);
  assert.match(collectionDescriptionHtml, /<h3>Collection heading<\/h3>/u);
  assert.match(cardHtml, /<h4>Card heading<\/h4>/u);
  assert.doesNotMatch(combinedHtml, /<h[12]>/u);
  assert.match(
    packageDescriptionHtml,
    /href="https:\/\/tracker\.example\/package\.gif"[^>]*>Package tracker<\/a>/u,
  );
  assert.match(
    collectionDescriptionHtml,
    /href="https:\/\/tracker\.example\/collection\.gif"[^>]*>Collection tracker<\/a>/u,
  );
  assert.match(
    cardHtml,
    /href="https:\/\/tracker\.example\/card\.gif"[^>]*>Card tracker<\/a>/u,
  );
  assert.match(
    packageDescriptionHtml,
    /href="https:\/\/example\.com\/package"[^>]*>Ordinary link<\/a>/u,
  );
});

test("renders eligible catalog card math inline and as static display blocks", async () => {
  const sourceContext = "Public catalog package version version-1 card card-1 frontText";
  const supportedMarkdown = [
    "Before $x$ after",
    "",
    "$$",
    String.raw`\int_0^1 x^2\,dx = \frac{1}{3}`,
    "$$",
  ].join("\n");
  const supportedHtml = await renderPublicCatalogCardMarkdownToHtml(
    supportedMarkdown,
    "en",
    new Map(),
    sourceContext,
  );
  const normalizedMarkdown = normalizePublicCatalogCardMarkdownFragment(
    supportedMarkdown,
    "en",
    new Map(),
    sourceContext,
  );

  assert.equal(supportedHtml.match(/class="katex-display"/gu)?.length, 1);
  assert.equal(supportedHtml.match(/class="katex"/gu)?.length, 2);
  assert.match(supportedHtml, /<p>Before <span class="katex">/u);
  assert.match(supportedHtml, /<\/span> after<\/p>/u);
  assert.doesNotMatch(supportedHtml, /<p>Before<\/p>/u);
  assert.match(supportedHtml, /<math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML"/u);
  assert.equal(
    normalizedMarkdown,
    [
      "Before $x$ after",
      "",
      "$$",
      String.raw`\int_0^1 x^2\,dx = \frac{1}{3}`,
      "$$",
    ].join("\n"),
  );

  const nestedLiteralMarkdown = [
    "**$strong$**",
    "",
    "- $list_item$",
    "",
    "[$link_label$](https://nibomo.com)",
    "",
    "`$inline_code$`",
    "",
    "```math",
    "$fenced_code$",
    "```",
    "",
    "    $indented_code$",
    "",
    "$$A$$",
    "$$B$$",
    "",
    "Price: \\$5",
    "",
    "Unbalanced $x",
  ].join("\n");
  const nestedLiteralHtml = await renderPublicCatalogCardMarkdownToHtml(
    nestedLiteralMarkdown,
    "en",
    new Map(),
    sourceContext,
  );

  assert.doesNotMatch(nestedLiteralHtml, /class="katex/u);
  assert.match(nestedLiteralHtml, /<strong>\$strong\$<\/strong>/u);
  assert.match(nestedLiteralHtml, /<li>\$list_item\$<\/li>/u);
  assert.match(nestedLiteralHtml, />\$link_label\$<\/a>/u);
  assert.match(nestedLiteralHtml, /<code>\$inline_code\$<\/code>/u);
  assert.match(nestedLiteralHtml, /<pre><code>\$fenced_code\$/u);
  assert.match(nestedLiteralHtml, /<pre><code>\$indented_code\$/u);
  assert.match(nestedLiteralHtml, /\$\$A\$\$\n\$\$B\$\$/u);
  assert.match(nestedLiteralHtml, /Price: \$5/u);
  assert.match(nestedLiteralHtml, /Unbalanced \$x/u);

  const referenceLiteralHtml = await renderPublicCatalogCardMarkdownToHtml(
    [
      "Reference side with $reference$ and [documentation][docs].",
      "",
      "[docs]: https://nibomo.com/docs/",
    ].join("\n"),
    "en",
    new Map(),
    sourceContext,
  );

  assert.doesNotMatch(referenceLiteralHtml, /class="katex/u);
  assert.match(referenceLiteralHtml, /\$reference\$/u);
  assert.match(
    referenceLiteralHtml,
    /href="https:\/\/nibomo\.com\/docs\/"/u,
  );

  await assert.rejects(
    renderPublicCatalogCardMarkdownToHtml(
      "Invalid $\\frac{1}{$",
      "en",
      new Map(),
      sourceContext,
    ),
    /version-1 card card-1 frontText contains invalid supported LaTeX formula.*KaTeX error/u,
  );
  const rejectedTrustCommandCases: ReadonlyArray<readonly [string, RegExp]> = [
    [
      String.raw`Unsafe $\href{https://example.com}{x}$`,
      /version-1 card card-1 frontText contains invalid supported LaTeX formula.*KaTeX command \\href requires trusted output/u,
    ],
    [
      String.raw`Unsafe $\href{1https://example.com}{x}$`,
      /version-1 card card-1 frontText contains invalid supported LaTeX formula.*KaTeX command \\href requires trusted output/u,
    ],
    [
      String.raw`Unsafe $\url{1https://example.com}$`,
      /version-1 card card-1 frontText contains invalid supported LaTeX formula.*KaTeX command \\url requires trusted output/u,
    ],
    [
      String.raw`Unsafe $\includegraphics{1https://example.com/image.png}$`,
      /version-1 card card-1 frontText contains invalid supported LaTeX formula.*KaTeX command \\includegraphics requires trusted output/u,
    ],
    [
      String.raw`Unsafe $\def\unsafe{\href{1https://example.com}{x}}\unsafe$`,
      /version-1 card card-1 frontText contains invalid supported LaTeX formula.*KaTeX command \\href requires trusted output/u,
    ],
  ];

  for (const [markdown, expectedError] of rejectedTrustCommandCases) {
    await assert.rejects(
      renderPublicCatalogCardMarkdownToHtml(
        markdown,
        "en",
        new Map(),
        sourceContext,
      ),
      expectedError,
    );
  }

  await assert.rejects(
    renderPublicCatalogCardMarkdownToHtml(
      "Safe formula $x$ <script>alert('unsafe')</script>",
      "en",
      new Map(),
      sourceContext,
    ),
    /Public catalog authored Markdown must not contain raw HTML/u,
  );
});

test("segments catalog card math by the source rules, not by parser nodes", async () => {
  const sourceContext = "Public catalog package version version-1 card card-1 backText";
  const renderCardHtml = (markdown: string): Promise<string> =>
    renderPublicCatalogCardMarkdownToHtml(markdown, "en", new Map(), sourceContext);
  const literalMarkdownCases: ReadonlyArray<readonly [string, string]> = [
    ["currency pair", "Earned value is $80,000 and actual cost is $100,000."],
    ["display fence sequence inside a sentence", "The formula $$E=mc^2$$ is famous."],
    ["opening delimiter guard", "Cost: $ x$"],
    ["closing delimiter digit guard", "Prices are $20$30"],
    ["unbalanced inline delimiter", "Unbalanced $x"],
    [
      "inline math across two lines",
      ["Mass is $m", "and energy is$E today."].join("\n"),
    ],
    [
      "single-line construct that does not start its block",
      ["Answer:", "$$E = mc^2$$"].join("\n"),
    ],
    [
      "single-line construct that does not end its block",
      ["$$E = mc^2$$", "Answer text."].join("\n"),
    ],
    [
      "single-line constructs on consecutive lines",
      ["$$A$$", "$$B$$"].join("\n"),
    ],
    ["single-line constructs on one line", "$$E=mc^2$$ $$F=ma$$"],
    ["single-line construct with a short closing run", "$$$x$$"],
    ["single-line construct with a long closing run", "$$x$$$"],
    [
      "text between the opening run and the end of its line",
      ["$$E = mc^2", "$$"].join("\n"),
    ],
    [
      "multiple-line construct that does not start its block",
      ["Answer:", "$$", "E = mc^2", "$$"].join("\n"),
    ],
    [
      "multiple-line construct with a long closing run",
      ["$$", "X", "$$$"].join("\n"),
    ],
    [
      "display math inside a list item",
      ["- Item:", "", "  $$", "  E = mc^2", "  $$"].join("\n"),
    ],
  ];

  for (const [caseName, literalMarkdown] of literalMarkdownCases) {
    const literalHtml = await renderCardHtml(literalMarkdown);

    assert.doesNotMatch(literalHtml, /class="katex/u, caseName);
    assert.match(literalHtml, /\$/u, caseName);
  }

  const singleLineDisplayHtml = await renderCardHtml("$$E = mc^2$$");

  assert.equal(singleLineDisplayHtml.match(/class="katex-display"/gu)?.length, 1);
  assert.doesNotMatch(singleLineDisplayHtml, /\$/u);

  const equalRunDisplayHtml = await renderCardHtml("$$$x$$$");

  assert.equal(equalRunDisplayHtml.match(/class="katex-display"/gu)?.length, 1);
  assert.doesNotMatch(equalRunDisplayHtml, /\$/u);

  const currencyAndFormulaHtml = await renderCardHtml(
    "A $100 bond with yield $r$ pays",
  );

  assert.equal(currencyAndFormulaHtml.match(/class="katex"/gu)?.length, 1);
  assert.match(
    currencyAndFormulaHtml,
    /<p>A \$100 bond with yield <span class="katex">/u,
  );
  assert.match(currencyAndFormulaHtml, /<\/span> pays<\/p>/u);

  const runBoundaryHtml = await renderCardHtml(
    "Cost is $x and$$E$$ here$m$ ok.",
  );

  assert.equal(runBoundaryHtml.match(/class="katex"/gu)?.length, 1);
  assert.match(
    runBoundaryHtml,
    /<p>Cost is \$x and\$\$E\$\$ here<span class="katex">/u,
  );
  assert.match(runBoundaryHtml, /<\/span> ok\.<\/p>/u);

  const repeatedInlineHtml = await renderCardHtml(
    "where $m$ is mass and $c$ is the speed of light",
  );

  assert.equal(repeatedInlineHtml.match(/class="katex"/gu)?.length, 2);
  assert.doesNotMatch(repeatedInlineHtml, /\$/u);

  const literalFenceAndFormulaHtml = await renderCardHtml(
    "$$E=mc^2$$ where $m$ is mass.",
  );

  assert.equal(literalFenceAndFormulaHtml.match(/class="katex"/gu)?.length, 1);
  assert.doesNotMatch(literalFenceAndFormulaHtml, /class="katex-display"/u);
  assert.match(
    literalFenceAndFormulaHtml,
    /<p>\$\$E=mc\^2\$\$ where <span class="katex">/u,
  );

  const adjacentConstructsHtml = await renderCardHtml(
    ["$$", "A", "$$", "$$", "B", "$$"].join("\n"),
  );

  assert.equal(adjacentConstructsHtml.match(/class="katex-display"/gu)?.length, 1);
  assert.match(adjacentConstructsHtml, /<p>\$\$\nB\n\$\$<\/p>/u);

  const separatedConstructsHtml = await renderCardHtml(
    ["$$", "A", "$$", "", "$$", "B", "$$"].join("\n"),
  );

  assert.equal(separatedConstructsHtml.match(/class="katex-display"/gu)?.length, 2);
  assert.doesNotMatch(separatedConstructsHtml, /\$/u);

  const literalMultilineHtml = await renderCardHtml(
    ["Answer:", "$$", "E = mc^2", "$$"].join("\n"),
  );

  assert.equal(literalMultilineHtml.match(/<p>/gu)?.length, 1);
  assert.match(literalMultilineHtml, /<p>Answer:\n\$\$\nE = mc\^2\n\$\$<\/p>/u);
});

test("keeps catalog card code spans out of math segmentation", async () => {
  const sourceContext = "Public catalog package version version-1 card card-1 backText";
  const renderCardHtml = (markdown: string): Promise<string> =>
    renderPublicCatalogCardMarkdownToHtml(markdown, "en", new Map(), sourceContext);

  // `remark-math` swallows the opening backtick, so the pre-escape parse
  // reports a plain paragraph of text and one formula. Only a code-span-aware
  // source scan keeps the escape pass out of the code span, which would
  // otherwise render a stray backslash that no escape can undo inside code.
  const shellMarkdown = "Costs $5. Run `echo $HOME` to check.";
  const shellHtml = await renderCardHtml(shellMarkdown);

  assert.match(
    shellHtml,
    /<p>Costs \$5\. Run <code>echo \$HOME<\/code> to check\.<\/p>/u,
  );
  assert.doesNotMatch(shellHtml, /\\/u);
  assert.doesNotMatch(shellHtml, /class="katex/u);

  const shellPlainText = projectPublicCatalogCardMarkdownToPlainText(
    shellMarkdown,
    "en",
    new Map(),
    sourceContext,
  );

  assert.match(shellPlainText, /echo \$HOME/u);
  assert.doesNotMatch(shellPlainText, /\\/u);

  const multilineShellHtml = await renderCardHtml(
    ["Costs $5. Run `echo", "$HOME` to check."].join("\n"),
  );

  assert.match(multilineShellHtml, /<code>echo\s\$HOME<\/code>/u);
  assert.doesNotMatch(multilineShellHtml, /\\/u);
  assert.doesNotMatch(multilineShellHtml, /class="katex/u);

  // A dollar a code span covers can neither open nor close a formula, so the
  // span opened before the code span never closes and stays literal.
  const unclosedSpanHtml = await renderCardHtml("$x `a$ b` y");

  assert.match(unclosedSpanHtml, /<p>\$x <code>a\$ b<\/code> y<\/p>/u);
  assert.doesNotMatch(unclosedSpanHtml, /\\/u);
  assert.doesNotMatch(unclosedSpanHtml, /class="katex/u);

  // A code span outside every accepted formula is not an ordinary text or
  // formula child, so the paragraph is not math-eligible at all.
  const codeBesideFormulaHtml = await renderCardHtml("Before $x$ after `echo $HOME`");

  assert.match(
    codeBesideFormulaHtml,
    /<p>Before \$x\$ after <code>echo \$HOME<\/code><\/p>/u,
  );
  assert.doesNotMatch(codeBesideFormulaHtml, /\\/u);
  assert.doesNotMatch(codeBesideFormulaHtml, /class="katex/u);

  // The pre-escape parse reports a `strong` child here, but the source rules
  // place `**b**` inside the accepted formula, so the paragraph stays eligible.
  const emphasisInsideFormulaHtml = await renderCardHtml("Cost $ 5$x **b** y$ done");

  assert.equal(emphasisInsideFormulaHtml.match(/class="katex"/gu)?.length, 1);
  assert.doesNotMatch(emphasisInsideFormulaHtml, /<strong>/u);
  assert.match(emphasisInsideFormulaHtml, /<p>Cost \$ 5<span class="katex">/u);
  assert.match(emphasisInsideFormulaHtml, /<\/span> done<\/p>/u);

  // Backslash escapes do not work in code spans, so the backslash the first
  // span holds is literal content that never hides the backtick closing it. A
  // scan that escaped there pairs the wrong backticks, reports the dollar of
  // `$HOME` as ordinary text, and accepts two code spans plus the prose
  // between them as one formula, which the KaTeX build gate then rejects.
  const trailingBackslashSpanHtml = await renderCardHtml(
    "$5 costs less. Use `\\` for `$HOME` paths.",
  );

  assert.match(
    trailingBackslashSpanHtml,
    /<p>\$5 costs less\. Use <code>\\<\/code> for <code>\$HOME<\/code> paths\.<\/p>/u,
  );
  assert.doesNotMatch(trailingBackslashSpanHtml, /class="katex/u);

  // The same mispairing writes an escape the author never typed into a
  // verbatim span, where no escape can undo it.
  const trailingBackslashInSpanHtml = await renderCardHtml(
    "Costs $5 for `echo $HOME \\` now.",
  );

  assert.match(
    trailingBackslashInSpanHtml,
    /<p>Costs \$5 for <code>echo \$HOME \\<\/code> now\.<\/p>/u,
  );
  assert.doesNotMatch(trailingBackslashInSpanHtml, /\\\$HOME/u);
  assert.doesNotMatch(trailingBackslashInSpanHtml, /class="katex/u);

  // Outside a span the backslash still escapes, so an escaped backtick opens
  // no code span and the formula after it stays eligible.
  const escapedBacktickHtml = await renderCardHtml("Use \\` and $x$");

  assert.equal(escapedBacktickHtml.match(/class="katex"/gu)?.length, 1);
  assert.doesNotMatch(escapedBacktickHtml, /<code>/u);
  assert.doesNotMatch(escapedBacktickHtml, /\$/u);
  assert.match(escapedBacktickHtml, / and <span class="katex">/u);
});

test("literalizes a rejected catalog card formula as decoded Markdown text", async () => {
  // `\$` cannot open or close math, so the source rules accept `$a \$ b$` as
  // one formula, while micromark applies no escape handling inside text math
  // and closes its node on the escaped dollar instead. The boundaries
  // disagree, so no source is accepted and the node falls back to literal
  // text; the author's escape has to read as the dollar sign it stands for
  // rather than as a raw backslash the source never showed.
  const html = await renderPublicCatalogCardMarkdownToHtml(
    "Cost $a \\$ b$ x",
    "en",
    new Map(),
    "Public catalog package version version-1 card card-1 backText",
  );

  assert.match(html, /<p>Cost \$a \$ b\$ x<\/p>/u);
  assert.doesNotMatch(html, /\\/u);
  assert.doesNotMatch(html, /class="katex/u);
});

test("projects accepted catalog card formulas as useful delimiter-free plain text", () => {
  const plainText = projectPublicCatalogCardMarkdownToPlainText(
    [
      "Before $x$ after",
      "",
      "$$",
      String.raw`\int_0^1 x^2\,dx = \frac{1}{3}`,
      "$$",
      "",
      "**$nested$**",
    ].join("\n"),
    "en",
    new Map(),
    "Public catalog package version version-1 card card-1 backText",
  );

  assert.equal(
    plainText,
    [
      "Before x after",
      "",
      String.raw`\int_0^1 x^2\,dx = \frac{1}{3}`,
      "",
      "$nested$",
    ].join("\n"),
  );
});

test("resolves only unambiguous card-authorized media to public download URLs", async () => {
  const downloadUrl =
    `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/inline.webp/download`;
  const mediaDownloadUrls = new Map([["inline.webp", downloadUrl]]);
  const managedMediaHtml = await renderPublicCatalogCardMarkdownToHtml(
    "![Managed media](fcasset:inline.webp)",
    "en",
    mediaDownloadUrls,
    `Public catalog card ${fixtureFirstCardId} frontText`,
  );
  const packageRelativeMediaHtml = await renderPublicCatalogCardMarkdownToHtml(
    "![Package-relative media](media/00-natural-treble.png)",
    "en",
    mediaDownloadUrls,
    `Public catalog card ${fixtureFirstCardId} frontText`,
  );
  const linkedReferenceMediaHtml = await renderPublicCatalogCardMarkdownToHtml(
    [
      "[![Reference media][asset]](https://example.com/card)",
      "",
      "[asset]: fcasset:inline.webp",
    ].join("\n"),
    "en",
    mediaDownloadUrls,
    `Public catalog card ${fixtureFirstCardId} frontText`,
  );

  assert.match(
    managedMediaHtml,
    new RegExp(`<img src="${downloadUrl}" alt="Managed media">`),
  );
  assert.match(
    packageRelativeMediaHtml,
    new RegExp(`<img src="${downloadUrl}" alt="Package-relative media">`),
  );
  assert.match(
    linkedReferenceMediaHtml,
    new RegExp(
      `<a href="https://example\\.com/card"[^>]*><img src="${downloadUrl}" alt="Reference media"></a>`,
    ),
  );
  await assert.rejects(
    renderPublicCatalogCardMarkdownToHtml(
      "![Missing media](fcasset:missing.webp)",
      "en",
      new Map(),
      `Public catalog card ${fixtureFirstCardId} frontText`,
    ),
    /references unauthorized or missing media asset missing\.webp/,
  );
  await assert.rejects(
    renderPublicCatalogCardMarkdownToHtml(
      "![Ambiguous media](media/ambiguous.png)",
      "en",
      new Map([
        ["first", "https://api.example.com/first"],
        ["second", "https://api.example.com/second"],
      ]),
      `Public catalog card ${fixtureFirstCardId} frontText`,
    ),
    /cannot safely resolve package-relative media asset media\/ambiguous\.png/,
  );
  await assert.rejects(
    renderPublicCatalogCardMarkdownToHtml(
      "![Missing package media](media/missing.png)",
      "en",
      new Map(),
      `Public catalog card ${fixtureFirstCardId} frontText`,
    ),
    /references unauthorized or missing package-relative media asset media\/missing\.png/,
  );
  const malformedPackageRelativeDestinations: ReadonlyArray<string> = [
    "media/",
    "media/nested/image.png",
    "media/../private.png",
    "media/%2e%2e.png",
    "media/image%2fprivate.png",
    "media/image.png?size=large",
    "media/image.png#preview",
  ];

  for (const destination of malformedPackageRelativeDestinations) {
    await assert.rejects(
      renderPublicCatalogCardMarkdownToHtml(
        `![Malformed package media](<${destination}>)`,
        "en",
        mediaDownloadUrls,
        `Public catalog card ${fixtureFirstCardId} frontText`,
      ),
      /unsafe or malformed package-relative media path/,
    );
  }
  await assert.rejects(
    renderPublicCatalogCardMarkdownToHtml(
      "![Arbitrary relative media](assets/inline.webp)",
      "en",
      mediaDownloadUrls,
      `Public catalog card ${fixtureFirstCardId} frontText`,
    ),
    /unsafe or unsupported Markdown destination/,
  );
});

test("preserves enclosing links around authored images", async () => {
  const html = await renderPublicCatalogDescriptionMarkdownToHtml(
    [
      "[![Inline tracker](https://tracker.example/inline.gif)](https://example.com/inline)",
      "",
      "[![Reference tracker][reference-image]][reference-link]",
      "",
      "[reference-image]: https://tracker.example/reference.gif",
      "[reference-link]: https://example.com/reference",
    ].join("\n"),
    "en",
    "Public catalog package package-1 description",
  );

  assert.doesNotMatch(html, /<img\b/iu);
  assert.match(
    html,
    /href="https:\/\/example\.com\/inline"[^>]*>Inline tracker<\/a>/u,
  );
  assert.match(
    html,
    /href="https:\/\/example\.com\/reference"[^>]*>Reference tracker<\/a>/u,
  );
  assert.doesNotMatch(html, /href="https:\/\/tracker\.example\//u);
});

test("preserves supported GFM semantics while isolating authored fragments", async () => {
  const input = createValidDump();

  input.packageVersions[1].description = [
    "~~Removed text~~",
    "",
    "- [x] Completed task",
    "- [ ] Open task",
    "",
    "| Term | Destination |",
    "| --- | --- |",
    "| GFM | [Local table reference][table-reference] |",
    "",
    "[table-reference]: https://example.com/table-reference",
  ].join("\n");
  input.cards[2].frontText = "Visit www.example.com for details.";

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const markdown = renderPublicCatalogMarkdownDocument(
    "catalog/packages/canonical-package",
    model,
  )?.markdown;

  assert.ok(markdown);
  const gfmTree = remark().use(gfm).parse(markdown) as MarkdownAstNode;
  const nodes = listMarkdownAstNodes(gfmTree);
  const html = await renderMarkdownToHtml(markdown, "en");

  assert.ok(nodes.some((node) => node.type === "delete"));
  assert.ok(nodes.some((node) => node.type === "table"));
  assert.ok(nodes.some((node) => node.type === "listItem" && node.checked === true));
  assert.ok(nodes.some((node) =>
    node.type === "link" && node.url === "https://example.com/table-reference"));
  assert.ok(nodes.some((node) =>
    node.type === "link" && node.url === "http://www.example.com/"));
  assert.equal(nodes.some((node) => node.type === "definition"), false);
  assert.equal(nodes.some((node) => node.type === "html"), false);
  assert.match(html, /<del>Removed text<\/del>/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /checked/);
  assert.match(html, /<table>/);
  assert.match(html, /href="https:\/\/example\.com\/table-reference"/);
});

test("keeps percent-encoded and literal-percent catalog Markdown assets distinct", () => {
  const encodedSpacePath = "catalog/languages/history%20world";
  const literalPercentPath = "catalog/languages/history%2520world";
  const encodedSpacePagePathname = getCanonicalPagePathname(encodedSpacePath);
  const literalPercentPagePathname = getCanonicalPagePathname(literalPercentPath);
  const encodedSpaceAssetPathname = getMarkdownAssetPathname(
    getMarkdownAssetDigest(encodedSpacePagePathname),
  );
  const literalPercentAssetPathname = getMarkdownAssetPathname(
    getMarkdownAssetDigest(literalPercentPagePathname),
  );

  assert.notEqual(
    encodedSpaceAssetPathname,
    literalPercentAssetPathname,
  );
  assert.equal(
    getPagePathnameFromMarkdownPathname("/catalog/languages/history%20world.md"),
    encodedSpacePagePathname,
  );
  assert.equal(
    getPagePathnameFromMarkdownPathname("/catalog/languages/history%2520world.md"),
    literalPercentPagePathname,
  );
});

test("validates and canonically serializes the compact static delivery manifest", () => {
  const pagePathname = "/catalog/languages/history%2520world/";
  const assetPathname = getMarkdownAssetPathname(
    getMarkdownAssetDigest(pagePathname),
  );
  const facetPathname = getPublicCatalogFacetInternalPathname(
    "es",
    "language",
    "history%20world",
  );
  const serialized = serializeMarkdownAssetManifest({
    retired: [],
    facets: { "/es/catalog/languages/history%2520world/": facetPathname },
    markdown: { [pagePathname]: assetPathname },
  });

  assert.deepEqual(parseMarkdownAssetManifest(serialized), {
    retired: [],
    facets: { "/es/catalog/languages/history%2520world/": facetPathname },
    markdown: { [pagePathname]: assetPathname },
  });
  assert.throws(
    () => parseMarkdownAssetManifest('{"retired":[],"facets":{},"markdown":{"relative/":"/__markdown/invalid.md"}}'),
    /invalid Markdown entry/,
  );
  assert.throws(
    () => parseMarkdownAssetManifest(JSON.stringify({
      retired: [],
      facets: {
        "/catalog/topics/history/":
          `/catalog-facet-static/en/topic/${"a".repeat(64)}/`,
      },
      markdown: {},
    })),
    /invalid facet entry/,
  );
  assert.doesNotThrow(() => assertUniquePublicCatalogFacetAliases(
    "language",
    ["history", "history%20", "😀".repeat(120)],
  ));
  assert.equal(
    getPublicCatalogFacetAlias("language", "history"),
    getPublicCatalogFacetAlias("language", "history"),
  );
});

test("derives catalog discovery links with the locale-default root", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const section = renderPublicCatalogLlmsSection(model);

  assert.match(section, /\/catalog\/packages\/canonical-package\//);
  assert.match(section, /\/catalog\/authors\//);
  assert.match(section, /\/catalog\/authors\/author-one\//);
  assert.match(section, /\/catalog\/collections\//);
  assert.match(section, /\/catalog\/collections\/starter-collection\//);
  assert.match(section, /\[Public catalog\]\(<https:\/\/nibomo\.com\/catalog\/>\)/);
  assert.equal(section.includes("/catalog/import/"), false);
});

test("formats localized card counts with the required plural categories", () => {
  assert.equal(
    formatPublicCatalogCardCount("en", 1, getPublicCatalogUiCopy("en")),
    "1 card",
  );
  assert.equal(
    formatPublicCatalogCardCount("en", 2, getPublicCatalogUiCopy("en")),
    "2 cards",
  );
  assert.equal(
    formatPublicCatalogCardCount("es", 1, getPublicCatalogUiCopy("es")),
    "1 tarjeta",
  );
  assert.equal(
    formatPublicCatalogCardCount("de", 1, getPublicCatalogUiCopy("de")),
    "1 Karte",
  );
  assert.equal(
    formatPublicCatalogCardCount("hi", 2, getPublicCatalogUiCopy("hi")),
    "2 कार्ड",
  );
  assert.equal(
    formatPublicCatalogCardCount("ja", 2, getPublicCatalogUiCopy("ja")),
    "2枚のカード",
  );
  assert.equal(
    formatPublicCatalogCardCount("zh", 2, getPublicCatalogUiCopy("zh")),
    "2张卡片",
  );

  const arabicCopy = getPublicCatalogUiCopy("ar");

  assert.equal(formatPublicCatalogCardCount("ar", 0, arabicCopy), "٠ بطاقات");
  assert.equal(formatPublicCatalogCardCount("ar", 1, arabicCopy), "بطاقة واحدة");
  assert.equal(formatPublicCatalogCardCount("ar", 2, arabicCopy), "بطاقتان");
  assert.equal(formatPublicCatalogCardCount("ar", 3, arabicCopy), "٣ بطاقات");
  assert.equal(formatPublicCatalogCardCount("ar", 11, arabicCopy), "١١ بطاقة");
  assert.equal(formatPublicCatalogCardCount("ar", 100, arabicCopy), "١٠٠ بطاقة");

  const russianCopy = getPublicCatalogUiCopy("ru");

  assert.equal(formatPublicCatalogCardCount("ru", 1, russianCopy), "1 карточка");
  assert.equal(formatPublicCatalogCardCount("ru", 2, russianCopy), "2 карточки");
  assert.equal(formatPublicCatalogCardCount("ru", 5, russianCopy), "5 карточек");
  assert.equal(formatPublicCatalogCardCount("ru", 21, russianCopy), "21 карточка");
});

test("formats localized deck counts", () => {
  assert.equal(
    formatPublicCatalogPackageCount("en", 1, getPublicCatalogDestinationCopy("en")),
    "1 deck",
  );
  assert.equal(
    formatPublicCatalogPackageCount("es", 2, getPublicCatalogDestinationCopy("es")),
    "2 mazos",
  );
  assert.equal(
    formatPublicCatalogPackageCount("ar", 2, getPublicCatalogDestinationCopy("ar")),
    "رزمتان",
  );
  assert.equal(
    formatPublicCatalogPackageCount("ru", 5, getPublicCatalogDestinationCopy("ru")),
    "5 колод",
  );
});

test("truncates author bio excerpts without splitting grapheme clusters", () => {
  const familyEmoji = "👨‍👩‍👧‍👦";
  const bio = `${"a".repeat(178)}${familyEmoji}bc`;

  assert.equal(
    getPublicCatalogAuthorBioExcerpt(bio, "en"),
    `${"a".repeat(178)}${familyEmoji}…`,
  );
  assert.equal(getPublicCatalogAuthorBioExcerpt(null, "en"), null);
  assert.equal(getPublicCatalogAuthorBioExcerpt("", "en"), null);
});

test("uses the shared locale mapping for Arabic catalog numbers and dates", () => {
  assert.equal(formatPublicCatalogNumber("ar", 12), "١٢");
  assert.equal(
    formatPublicCatalogDate("ar", "2026-08-02T11:00:00.000Z"),
    "٢ أغسطس ٢٠٢٦",
  );
});

test("announces a missing catalog cover placeholder", () => {
  assert.equal(
    getPublicCatalogCoverPlaceholderAccessibleLabel(
      "Package title",
      "Cover preview unavailable",
    ),
    "Package title: Cover preview unavailable",
  );
});

test("resolves collection cover placeholders when its package or media reference is absent", () => {
  const withoutPackageReference = createValidDump();
  withoutPackageReference.collections[0].coverPackageId = null;
  const packageReferenceModel = createPublicCatalogReadModel(
    parsePublicCatalogDump(withoutPackageReference),
  );

  assert.equal(
    getPublicCatalogCollectionCoverMediaAsset(
      packageReferenceModel,
      withoutPackageReference.collections[0],
    ),
    null,
  );

  const withoutMediaReference = createValidDump();
  withoutMediaReference.packageVersions[1].coverMediaAssetId = null;
  const mediaReferenceModel = createPublicCatalogReadModel(
    parsePublicCatalogDump(withoutMediaReference),
  );

  assert.equal(
    getPublicCatalogCollectionCoverMediaAsset(
      mediaReferenceModel,
      withoutMediaReference.collections[0],
    ),
    null,
  );
});

test("uses entity modification times and package covers in social metadata", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");
  const collection = getPublicCatalogCollectionBySlug(model, "starter-collection");
  const downloadUrl =
    `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/cover.webp/download`;

  assert.ok(packageView);
  assert.ok(collection);

  const metadata = createPublicCatalogPackageMetadata("en", packageView);
  const collectionMetadata = createPublicCatalogCollectionMetadata(
    "en",
    collection,
  );
  const packageOpenGraph = metadata.openGraph;
  const collectionOpenGraph = collectionMetadata.openGraph;

  assert.ok(packageOpenGraph && "modifiedTime" in packageOpenGraph);
  assert.ok(collectionOpenGraph && "modifiedTime" in collectionOpenGraph);
  assert.equal(packageOpenGraph.modifiedTime, packageView.latestVersion.updatedAt);
  assert.equal(collectionOpenGraph.modifiedTime, collection.updatedAt);
  assert.deepEqual(metadata.openGraph?.images, [
    {
      alt: "Cover image",
      type: "image/webp",
      url: downloadUrl,
    },
  ]);
  assert.deepEqual(metadata.twitter?.images, [
    {
      alt: "Cover image",
      url: downloadUrl,
    },
  ]);
});

test("canonicalizes every package route into the deck audience locales", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

  assert.ok(packageView);

  const defaultPackageUrl =
    "https://nibomo.com/catalog/packages/canonical-package/";
  const spanishPackageUrl =
    "https://nibomo.com/es/catalog/packages/canonical-package/";

  assert.deepEqual(
    getPublicCatalogPackageCanonicalLocales(
      "canonical-package",
      ["ja", "de", unsupportedLanguageTag],
    ),
    ["de", "ja"],
  );
  assert.equal(
    resolvePublicCatalogPackageCanonicalLocale(
      "canonical-package",
      ["ja", "de", unsupportedLanguageTag],
      "ja",
    ),
    "ja",
  );
  assert.equal(
    resolvePublicCatalogPackageCanonicalLocale(
      "canonical-package",
      ["ja", "de", unsupportedLanguageTag],
      "ru",
    ),
    "de",
  );

  // Multi-audience deck: every audience route is canonical, and the routes
  // outside the audience canonicalize into the first audience locale.
  const spanishMetadata = createPublicCatalogPackageMetadata("es", packageView);

  assert.deepEqual(packageView.latestVersion.languageTags, ["en", "es"]);
  assert.equal(spanishMetadata.alternates?.canonical, spanishPackageUrl);
  assert.equal(spanishMetadata.openGraph?.url, spanishPackageUrl);
  assert.equal(
    createPublicCatalogPackageMetadata("en", packageView).alternates?.canonical,
    defaultPackageUrl,
  );
  assert.equal(
    createPublicCatalogPackageMetadata("ja", packageView).alternates?.canonical,
    defaultPackageUrl,
  );
  assert.equal(spanishMetadata.alternates?.languages?.es, spanishPackageUrl);
  assert.equal(
    spanishMetadata.alternates?.languages?.["x-default"],
    defaultPackageUrl,
  );
  assert.equal(spanishMetadata.alternates?.languages?.ja, undefined);

  // Single-audience deck: the route of every interface locale canonicalizes to
  // the audience route.
  const spanishOnlyPackageView = {
    ...packageView,
    latestVersion: {
      ...packageView.latestVersion,
      languageTags: ["es"],
    },
  };

  getPublicCatalogPackagePageLocales().forEach((locale) => {
    const localeMetadata = createPublicCatalogPackageMetadata(
      locale,
      spanishOnlyPackageView,
    );

    assert.equal(localeMetadata.alternates?.canonical, spanishPackageUrl);
    // The OpenGraph block describes the canonical object, so neither og:url nor
    // og:locale may contradict rel=canonical on any non-audience locale route.
    assert.equal(localeMetadata.openGraph?.url, spanishPackageUrl);
    assert.equal(localeMetadata.openGraph?.locale, "es_ES");
  });

  const spanishOnlyMetadata = createPublicCatalogPackageMetadata(
    "en",
    spanishOnlyPackageView,
  );

  assert.equal(spanishOnlyMetadata.alternates?.languages?.en, undefined);
  assert.equal(spanishOnlyMetadata.alternates?.languages?.es, spanishPackageUrl);
  assert.equal(
    spanishOnlyMetadata.alternates?.languages?.["x-default"],
    spanishPackageUrl,
  );

  // Pages sharing the metadata factory stay self-canonical on their own route.
  const spanishCatalogRootUrl = "https://nibomo.com/es/catalog/";
  const spanishRootMetadata = createPublicCatalogRootMetadata("es");

  assert.equal(spanishRootMetadata.alternates?.canonical, spanishCatalogRootUrl);
  assert.equal(spanishRootMetadata.openGraph?.url, spanishCatalogRootUrl);
  assert.equal(spanishRootMetadata.openGraph?.locale, "es_ES");

  const spanishOnlyInput = createValidDump();

  spanishOnlyInput.packageVersions[1].languageTags = ["es"];

  const spanishOnlyModel = createPublicCatalogReadModel(
    parsePublicCatalogDump(spanishOnlyInput),
  );

  assert.deepEqual(
    createPublicCatalogSitemapEntries(spanishOnlyModel)
      .filter((entry) => entry.url.includes("/catalog/packages/"))
      .map((entry) => entry.url),
    [spanishPackageUrl],
  );
  assert.throws(
    () =>
      createPublicCatalogPackageMetadata("en", {
        ...packageView,
        latestVersion: {
          ...packageView.latestVersion,
          languageTags: [unsupportedLanguageTag],
        },
      }),
    /package canonical-package has no supported audience locale/,
  );
});

test("uses the package title when social cover alt text is null or blank", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

  assert.ok(packageView);

  const coverMediaAsset = packageView.coverMediaAsset;

  assert.ok(coverMediaAsset);

  for (const altText of [null, "   "]) {
    const metadata = createPublicCatalogPackageMetadata("en", {
      ...packageView,
      coverMediaAsset: {
        ...coverMediaAsset,
        altText,
      },
    });

    assert.deepEqual(metadata.openGraph?.images, [
      {
        alt: packageView.latestVersion.title,
        type: coverMediaAsset.mimeType,
        url: coverMediaAsset.downloadUrl,
      },
    ]);
    assert.deepEqual(metadata.twitter?.images, [
      {
        alt: packageView.latestVersion.title,
        url: coverMediaAsset.downloadUrl,
      },
    ]);
  }
});

test("keeps shared social images for catalog pages without a valid package cover", () => {
  const model = createPublicCatalogReadModel(parsePublicCatalogDump(createValidDump()));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");

  assert.ok(packageView);

  const coverMediaAsset = packageView.coverMediaAsset;

  assert.ok(coverMediaAsset);

  const metadataValues = [
    createPublicCatalogRootMetadata("en"),
    createPublicCatalogPackageMetadata("en", {
      ...packageView,
      coverMediaAsset: null,
    }),
    createPublicCatalogPackageMetadata("en", {
      ...packageView,
      coverMediaAsset: {
        ...coverMediaAsset,
        mimeType: "application/pdf",
      },
    }),
  ];

  for (const metadata of metadataValues) {
    assert.deepEqual(metadata.openGraph?.images, [{ url: OPEN_GRAPH_IMAGE_URL }]);
    assert.deepEqual(metadata.twitter?.images, [TWITTER_IMAGE_URL]);
  }
});

test("builds catalog cover render data for images and placeholders", () => {
  const downloadUrl =
    `https://api.flashcards-open-source-app.com/v1/catalog/package-versions/${fixtureLatestVersionId}/media-assets/cover.webp/download`;

  assert.deepEqual(
    getPublicCatalogCoverImage(
      "Package title",
      { altText: " Authored cover text ", downloadUrl, mimeType: "image/webp" },
    ),
    {
      altText: "Authored cover text",
      downloadUrl,
      mimeType: "image/webp",
    },
  );
  assert.deepEqual(
    getPublicCatalogCoverRenderData(
      "Package title",
      { altText: " Authored cover text ", downloadUrl, mimeType: "image/webp" },
      "Cover preview unavailable",
    ),
    {
      altText: "Authored cover text",
      downloadUrl,
      kind: "image",
    },
  );
  assert.deepEqual(
    getPublicCatalogCoverRenderData(
      "Package title",
      { altText: null, downloadUrl, mimeType: "image/webp" },
      "Cover preview unavailable",
    ),
    {
      altText: "Package title",
      downloadUrl,
      kind: "image",
    },
  );
  assert.deepEqual(
    getPublicCatalogCoverRenderData(
      "Package title",
      { altText: "Document", downloadUrl, mimeType: "application/pdf" },
      "Cover preview unavailable",
    ),
    {
      accessibleLabel: "Package title: Cover preview unavailable",
      initial: "P",
      kind: "placeholder",
    },
  );
  assert.deepEqual(
    getPublicCatalogCoverRenderData(
      "Package title",
      null,
      "Cover preview unavailable",
    ),
    {
      accessibleLabel: "Package title: Cover preview unavailable",
      initial: "P",
      kind: "placeholder",
    },
  );
});

test("uses placeholders when package and collection covers reference non-image media", () => {
  const input = createValidDump();
  const coverMediaAsset = input.mediaAssets.find(
    (mediaAsset) => mediaAsset.packageMediaAssetId === fixtureCoverMediaId,
  );

  assert.ok(coverMediaAsset);
  coverMediaAsset.mimeType = "application/pdf";

  const model = createPublicCatalogReadModel(parsePublicCatalogDump(input));
  const packageView = getPublicCatalogPackageBySlug(model, "canonical-package");
  const collection = getPublicCatalogCollectionBySlug(model, "starter-collection");

  assert.ok(packageView);
  assert.ok(collection);

  [
    getPublicCatalogCoverRenderData(
      packageView.latestVersion.title,
      packageView.coverMediaAsset,
      "Cover preview unavailable",
    ),
    getPublicCatalogCoverRenderData(
      collection.title,
      getPublicCatalogCollectionCoverMediaAsset(model, collection),
      "Cover preview unavailable",
    ),
  ].forEach((renderData) => {
    assert.equal(renderData.kind, "placeholder");
  });
});

test("formats catalog cover initials without environment-specific locale casing", () => {
  assert.equal(getPublicCatalogCoverInitial("istanbul"), "I");
  assert.equal(getPublicCatalogCoverInitial("  ßeta"), "SS");
  assert.throws(
    () => getPublicCatalogCoverInitial("   "),
    /Public catalog package title must not be empty/,
  );
});
