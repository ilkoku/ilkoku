import type { MetadataRoute } from "next";

import { aboutPageContent } from "@/content/about";
import { communityRulesPageContent } from "@/content/community-rules";
import { copyrightNoticePageContent } from "@/content/copyright-notice";
import { editorialStandardsPageContent } from "@/content/editorial-standards";
import { forEditorsPageContent } from "@/content/for-editors";
import { forPublishersPageContent } from "@/content/for-publishers";
import { forWritersPageContent } from "@/content/for-writers";
import { contentAgePolicyPageContent } from "@/content/content-age-policy";
import { howItWorksPageContent } from "@/content/how-it-works";
import { EDITOR_EDUCATION_CATEGORIES, editorEducationPublicPath } from "@/lib/editor-education";
import { hasPublishedEditorProfiles } from "@/features/editors/data";
import { getPublicGenres } from "@/features/public-discovery/library";
import { normalizeGenreLabel } from "@/lib/genre-system";
import { publicTaxonomySlug } from "@/lib/public-taxonomy";
import { GENRES } from "@/lib/genres";
import { getBookIndexSoftLaunchPageContext } from "@/lib/book-index/public-access";
import {
  getGlobalBestsellerReadModel,
  hasGlobalBestsellerContent,
} from "@/lib/book-index/global-public-read-model";
import { getTurkeyNewReleaseRows } from "@/lib/book-index/new-releases";
import { getBookIndexLastObservedAt } from "@/lib/book-index/seo";
import { getBookIndexInsights } from "@/lib/book-index/insights";
import { getPublishedBookIndexInsightPages } from "@/lib/book-index/insight-pages";
import { prisma } from "@/lib/prisma";
import { isSearchIndexExcludedPublicWorkSlug } from "@/lib/public-content-safety";
import { READER_EDUCATION_CATEGORIES, readerEducationPublicPath } from "@/lib/reader-education";
import { WRITING_CATEGORY_HUBS } from "@/lib/writing-category-hubs";
import {
  getSearchCodeFreshness,
  WRITING_INTERNAL_LINKS_UPDATED_AT,
} from "@/lib/search-content-freshness";
import { filterSoftLaunchSitemapEntries } from "@/lib/soft-launch-search-policy";

const baseUrl = "https://ilkoku.com";

function applySearchCodeFreshness(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  return entries.map((entry) => {
    const codeFreshness = getSearchCodeFreshness(entry.url);
    if (!codeFreshness) return entry;

    const currentLastModified =
      entry.lastModified instanceof Date
        ? entry.lastModified
        : entry.lastModified
          ? new Date(entry.lastModified)
          : null;

    if (
      currentLastModified &&
      !Number.isNaN(currentLastModified.getTime()) &&
      currentLastModified >= codeFreshness
    ) {
      return entry;
    }

    return {
      ...entry,
      lastModified: codeFreshness,
    };
  });
}

const READER_EDUCATION_RELEASED_AT = new Date("2026-09-13T21:02:05Z");
const EDITOR_EDUCATION_RELEASED_AT_BY_SLUG: Record<string, Date> = {
  "editorluge-baslama": new Date("2026-09-15T05:46:22Z"),
  "metin-degerlendirme": new Date("2026-09-15T06:15:14Z"),
  "yapisal-editorluk": new Date("2026-09-15T06:36:44Z"),
  "dil-ve-anlatim-editorlugu": new Date("2026-09-15T07:10:19Z"),
  "tur-editorlugu": new Date("2026-09-15T07:29:51Z"),
  "editor-notu-ve-geri-bildirim": new Date("2026-09-15T07:48:09Z"),
  "yazarla-calismak": new Date("2026-09-15T08:08:14Z"),
  "yayincilik-ve-profesyonel-editorluk": new Date("2026-09-15T08:28:02Z"),
};
const legalSlugs = [
  "kullanim-sartlari",
  "gizlilik-politikasi",
  "kvkk",
  "cerez-politikasi",
  "telif-hakki-politikasi",
] as const;

const bundledPublicPages = [
  {
    canonical: "/hakkimizda",
    url: `${baseUrl}/hakkimizda`,
    updatedAt: aboutPageContent.updatedAt,
    priority: 0.8,
  },
  {
    canonical: "/nasil-calisir",
    url: `${baseUrl}/nasil-calisir`,
    updatedAt: howItWorksPageContent.updatedAt,
    priority: 0.8,
  },
  {
    canonical: "/editoryal-standartlar",
    url: `${baseUrl}/editoryal-standartlar`,
    updatedAt: editorialStandardsPageContent.updatedAt,
    priority: 0.75,
  },
  {
    canonical: "/icerik-ve-yas-politikasi",
    url: `${baseUrl}/icerik-ve-yas-politikasi`,
    updatedAt: contentAgePolicyPageContent.updatedAt,
    priority: 0.75,
  },
  {
    canonical: "/topluluk-kurallari",
    url: `${baseUrl}/topluluk-kurallari`,
    updatedAt: communityRulesPageContent.updatedAt,
    priority: 0.75,
  },
  {
    canonical: "/telif-bildirimi",
    url: `${baseUrl}/telif-bildirimi`,
    updatedAt: copyrightNoticePageContent.updatedAt,
    priority: 0.75,
  },
  {
    canonical: "/yazarlar-icin",
    url: `${baseUrl}/yazarlar-icin`,
    updatedAt: forWritersPageContent.updatedAt,
    priority: 0.8,
  },
  {
    canonical: "/editorler-icin",
    url: `${baseUrl}/editorler-icin`,
    updatedAt: forEditorsPageContent.updatedAt,
    priority: 0.8,
  },
  {
    canonical: "/yayinevleri-icin",
    url: `${baseUrl}/yayinevleri-icin`,
    updatedAt: forPublishersPageContent.updatedAt,
    priority: 0.8,
  },
] as const;

const writingCategoryHrefByCategory = new Map(
  WRITING_CATEGORY_HUBS.map((hub) => [hub.category, hub.href] as const),
);

const writingGenreHrefs = GENRES.map((genre) => {
  const categoryHref = writingCategoryHrefByCategory.get(genre.category);
  if (!categoryHref) {
    throw new Error(`Missing writing category hub for ${genre.category}`);
  }
  return `${categoryHref}/${genre.slug}`;
});

const writingEducationEntries: MetadataRoute.Sitemap = [
  ...WRITING_CATEGORY_HUBS.map((hub) => ({
    url: `${baseUrl}${hub.href}`,
    lastModified: WRITING_INTERNAL_LINKS_UPDATED_AT,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  })),
  ...GENRES.map((genre) => {
    const categoryHref = writingCategoryHrefByCategory.get(genre.category);
    if (!categoryHref) {
      throw new Error(`Missing writing category hub for ${genre.category}`);
    }
    return {
      url: `${baseUrl}${categoryHref}/${genre.slug}`,
      // Per-guide lastModified is merged below only from a published CMS row.
      changeFrequency: "monthly" as const,
      priority: 0.7,
    };
  }),
];

const readerEducationHrefs = READER_EDUCATION_CATEGORIES.map((category) => readerEducationPublicPath(category));

const readerEducationEntries: MetadataRoute.Sitemap = readerEducationHrefs.map((href) => ({
  url: `${baseUrl}${href}`,
  lastModified: READER_EDUCATION_RELEASED_AT,
  changeFrequency: "monthly" as const,
  priority: 0.7,
}));

const editorEducationHrefs = EDITOR_EDUCATION_CATEGORIES.map((category) => editorEducationPublicPath(category));

const editorEducationEntries: MetadataRoute.Sitemap = EDITOR_EDUCATION_CATEGORIES.map((category) => ({
  url: `${baseUrl}${editorEducationPublicPath(category)}`,
  lastModified: EDITOR_EDUCATION_RELEASED_AT_BY_SLUG[category.slug],
  changeFrequency: "monthly" as const,
  priority: 0.7,
}));

const staticCmsPageSlugs = new Set<string>([
  ...bundledPublicPages.map((page) => page.canonical),
  ...WRITING_CATEGORY_HUBS.map((hub) => hub.href),
  ...writingGenreHrefs,
  ...readerEducationHrefs,
  ...editorEducationHrefs,
  "/site-haritasi",
  "/okurlar-icin",
]);

const WEBTOON_SITEMAP_ENTRY: MetadataRoute.Sitemap[number] = {
  url: `${baseUrl}/yazarlar-icin/cizgi-anlati/webtoon`,
  lastModified: WRITING_INTERNAL_LINKS_UPDATED_AT,
  changeFrequency: "monthly",
  priority: 0.7,
};
function dedupeSitemapEntries(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  return Array.from(new Map(entries.map((entry) => [entry.url, entry] as const)).values());
}

const staticDiscoveryEntries: MetadataRoute.Sitemap = [
  {
    url: `${baseUrl}/`,
    changeFrequency: "daily",
    priority: 1,
  },
  ...(["eserler", "yazarlar", "turler"] as const).map((route) => ({
    url: `${baseUrl}/${route}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  })),
  // These self-canonical, indexable lists are publicly available.
  ...(["yeni", "guncellenen"] as const).map((slug) => ({
    url: `${baseUrl}/eserler/${slug}`,
    changeFrequency: "daily" as const,
    priority: 0.75,
  })),
  ...writingEducationEntries,
  ...readerEducationEntries,
  ...editorEducationEntries,
  {
    url: `${baseUrl}/okurlar-icin`,
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    url: `${baseUrl}/yardim`,
    changeFrequency: "weekly",
    priority: 0.6,
  },
  ...(hasPublishedEditorProfiles
    ? [{
        url: `${baseUrl}/editorler`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }]
    : []),
  {
    url: `${baseUrl}/iletisim`,
    changeFrequency: "monthly",
    priority: 0.6,
  },
  {
    url: `${baseUrl}/site-haritasi`,
    changeFrequency: "weekly",
    priority: 0.7,
  },
  {
    // Published registration agreement is already public and self-canonical.
    url: `${baseUrl}/uyelik-sozlesmesi`,
    changeFrequency: "monthly",
    priority: 0.5,
  },
];

const staticFallbackEntries: MetadataRoute.Sitemap = dedupeSitemapEntries([
  ...staticDiscoveryEntries,
  WEBTOON_SITEMAP_ENTRY,
  ...bundledPublicPages.map((page) => ({
    url: page.url,
    lastModified: new Date(page.updatedAt),
    changeFrequency: "monthly" as const,
    priority: page.priority,
  })),
  ...legalSlugs.map((slug) => ({
    url: `${baseUrl}/yasal/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.4,
  })),
]);

type CmsSitemapRow = {
  slug: string;
  noIndex: boolean;
  updatedAt: Date;
};

type CmsLegalSitemapRow = CmsSitemapRow;

type EducationFreshnessRow = {
  namespace: string;
  contentKey: string;
  updatedAt: Date;
};

async function loadBookIndexSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  // Keep each public collection independent: a temporary source failure must
  // not hide otherwise usable Turkey, world, or new-release pages.
  const [turkeyResult, insightsResult, globalResult, newReleaseResult] =
    await Promise.allSettled([
      getBookIndexSoftLaunchPageContext(100),
      getBookIndexInsights(50),
      getGlobalBestsellerReadModel(100),
      getTurkeyNewReleaseRows(500),
    ]);

  const entries: MetadataRoute.Sitemap = [];

  if (
    turkeyResult.status === "fulfilled"
    && turkeyResult.value.model.turkey.availability === "available"
  ) {
    const lastModified = getBookIndexLastObservedAt(turkeyResult.value.model) ?? undefined;
    entries.push(
      {
        url: `${baseUrl}/en-cok-satanlar`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "daily",
        priority: 0.85,
      },
      {
        url: `${baseUrl}/en-cok-satanlar/turkiye`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "daily",
        priority: 0.85,
      },
    );

    if (insightsResult.status === "fulfilled") {
      entries.push(
        ...getPublishedBookIndexInsightPages(insightsResult.value).map((page) => ({
          url: `${baseUrl}/en-cok-satanlar/${page.slug}`,
          ...(lastModified ? { lastModified } : {}),
          changeFrequency: "daily" as const,
          priority: 0.78,
        })),
      );
    }
  }

  if (
    globalResult.status === "fulfilled"
    && hasGlobalBestsellerContent(globalResult.value)
  ) {
    const lastModified = globalResult.value.latestObservedAt ?? undefined;
    entries.push({
      url: `${baseUrl}/en-cok-satanlar/dunya`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "daily",
      priority: 0.82,
    });
  }

  if (newReleaseResult.status === "fulfilled" && newReleaseResult.value.length > 0) {
    const lastModified = newReleaseResult.value.reduce<Date | null>(
      (latest, row) =>
        !latest || row.latestObservedAt.getTime() > latest.getTime()
          ? row.latestObservedAt
          : latest,
      null,
    ) ?? undefined;
    entries.push({
      url: `${baseUrl}/yeni-cikanlar`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "daily",
      priority: 0.82,
    });
  }

  return entries;
}

export async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const [
      works,
      pages,
      legalRows,
      bookIndexEntries,
      educationFreshnessRows,
      livePublicGenres,
    ] = await Promise.all([
      prisma.work.findMany({
        where: {
          archivedAt: null,
          contentRating: {
            not: "adult_18",
          },
          author: {
            is: {
              deletedAt: null,
              status: "active",
            },
          },
          isActive: true,
          language: "tr",
          publishedAt: {
            not: null,
          },
          status: "published",
          visibility: "public",
        },
        orderBy: {
          updatedAt: "desc",
        },
        select: {
          slug: true,
          genre: true,
          updatedAt: true,
          author: { select: { publicId: true } },
        },
        take: 50_000,
      }),
      prisma.$queryRaw<CmsSitemapRow[]>`
        SELECT slug, noIndex, updatedAt
        FROM ContentPage
        WHERE contentKey LIKE 'page:tr:%'
          AND status = 'published'
        ORDER BY updatedAt DESC
        LIMIT 5000
      `,
      prisma.$queryRaw<CmsLegalSitemapRow[]>`
        SELECT slug, noIndex, updatedAt
        FROM ContentPage
        WHERE contentKey LIKE 'legal:%'
          AND contentKey NOT LIKE 'legal:en:%'
          AND status = 'published'
        ORDER BY updatedAt DESC
        LIMIT 100
      `,
      loadBookIndexSitemapEntries(),
      prisma.$queryRaw<EducationFreshnessRow[]>`
        SELECT namespace, contentKey, updatedAt
        FROM SiteContent
        WHERE namespace IN (
          'education_guide',
          'reader_education_guide',
          'editor_education_guide',
          'editor_education_text'
        )
          AND status = 'published'
        ORDER BY updatedAt DESC
        LIMIT 1000
      `,
      getPublicGenres(),
    ]);

    const educationFreshnessByKey = new Map<string, Date>();
    for (const row of educationFreshnessRows) {
      const key = `${row.namespace}:${row.contentKey}`;
      const current = educationFreshnessByKey.get(key);
      if (!current || row.updatedAt > current) {
        educationFreshnessByKey.set(key, row.updatedAt);
      }
    }

    const educationLastModifiedByUrl = new Map<string, Date>();
    for (const genre of GENRES) {
      const href = writingGenreHrefs.find((candidate) => candidate.endsWith(`/${genre.slug}`));
      const updatedAt = educationFreshnessByKey.get(`education_guide:${genre.slug}`);
      if (href && updatedAt) {
        educationLastModifiedByUrl.set(`${baseUrl}${href}`, updatedAt);
      }
    }
    for (const category of READER_EDUCATION_CATEGORIES) {
      const updatedAt = educationFreshnessByKey.get(`reader_education_guide:${category.slug}`);
      if (updatedAt) {
        educationLastModifiedByUrl.set(
          `${baseUrl}${readerEducationPublicPath(category)}`,
          updatedAt,
        );
      }
    }
    for (const category of EDITOR_EDUCATION_CATEGORIES) {
      const guideUpdatedAt = educationFreshnessByKey.get(`editor_education_guide:${category.slug}`);
      const textUpdatedAt = educationFreshnessByKey.get(`editor_education_text:${category.slug}`);
      const updatedAt =
        guideUpdatedAt && textUpdatedAt
          ? (guideUpdatedAt > textUpdatedAt ? guideUpdatedAt : textUpdatedAt)
          : guideUpdatedAt ?? textUpdatedAt;
      if (updatedAt) {
        educationLastModifiedByUrl.set(
          `${baseUrl}${editorEducationPublicPath(category)}`,
          updatedAt,
        );
      }
    }

    const liveStaticDiscoveryEntries: MetadataRoute.Sitemap =
      staticDiscoveryEntries.map((entry) => {
        const cmsLastModified = educationLastModifiedByUrl.get(entry.url);
        const configuredLastModified = entry.lastModified
          ? new Date(entry.lastModified)
          : undefined;
        const lastModified =
          cmsLastModified && (!configuredLastModified || cmsLastModified > configuredLastModified)
            ? cmsLastModified
            : configuredLastModified;

        return lastModified ? { ...entry, lastModified } : entry;
      });

    const pageBySlug = new Map(
      pages.map((row) => [row.slug, row]),
    );
    const publicPageEntries: MetadataRoute.Sitemap = bundledPublicPages.map((page) => {
      const row = pageBySlug.get(page.canonical);

      return {
        url: page.url,
        lastModified: row?.updatedAt ?? new Date(page.updatedAt),
        changeFrequency: "monthly" as const,
        priority: page.priority,
      };
    });

    const legalBySlug = new Map(
      legalRows.map((row) => [row.slug, row]),
    );
    const legalEntries: MetadataRoute.Sitemap =
      legalSlugs.map((slug) => {
        const path = `/yasal/${slug}`;
        const row = legalBySlug.get(path);

        return {
          url: `${baseUrl}${path}`,
          ...(row
            ? {
                lastModified: row.updatedAt,
              }
            : {}),
          changeFrequency: "monthly" as const,
          priority: 0.4,
        };
      });

    const searchEligibleWorks = works.filter((work) =>
      !isSearchIndexExcludedPublicWorkSlug(work.slug),
    );
    const searchEligibleAuthors = [...new Set(
      searchEligibleWorks.map((work) => work.author.publicId),
    )];
    // Genre landing pages require at least one independently indexable work.
    // A demo/test-only genre must not enter Google's sitemap inventory.
    const searchEligibleGenreSlugs = new Set(
      searchEligibleWorks.flatMap((work) => {
        const label = normalizeGenreLabel(work.genre);
        return label ? [publicTaxonomySlug(label)] : [];
      }),
    );

    return applySearchCodeFreshness(filterSoftLaunchSitemapEntries(dedupeSitemapEntries([
      ...liveStaticDiscoveryEntries,
      WEBTOON_SITEMAP_ENTRY,
      ...bookIndexEntries,
      // Only genres backed by currently public, eligible published works.
      // In particular, do not advertise legacy or demo-only invalid slugs.
      ...livePublicGenres
        .filter((genre) => searchEligibleGenreSlugs.has(genre.slug))
        .map((genre) => ({
          url: `${baseUrl}/turler/${genre.slug}`,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        })),
      ...publicPageEntries,
      ...legalEntries,
      // Author pages are discoverable only if they have at least one
      // independently indexable public work; demo-only authors are excluded.
      ...searchEligibleAuthors.map((publicId) => ({
        url: `${baseUrl}/yazarlar/${publicId}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...searchEligibleWorks
        .map((work) => ({
          url: `${baseUrl}/kitap/${work.slug}`,
          lastModified: work.updatedAt,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        })),
      ...pages
        .filter((page) => !page.noIndex && !staticCmsPageSlugs.has(page.slug))
        .map((page) => ({
          url: `${baseUrl}${page.slug}`,
          lastModified: page.updatedAt,
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
    ])));
  } catch {
    // Search engines must keep seeing the currently enabled code-owned public
    // surface even when CMS/database lookups are temporarily unavailable.
    // Dynamic author, genre, work and CMS-owned URLs fail closed.
    return applySearchCodeFreshness(filterSoftLaunchSitemapEntries(staticFallbackEntries));
  }
}
