import "server-only";

import { about } from "@/content/about";
import { insightPages, insightPath } from "@/content/book-index";
import { communityRules } from "@/content/community-rules";
import { contentAgePolicy } from "@/content/content-age-policy";
import { copyrightNotice } from "@/content/copyright-notice";
import { emptyPage } from "@/content/custom-page";
import { editorialStandards } from "@/content/editorial-standards";
import { forEditors } from "@/content/for-editors";
import { forPublishers } from "@/content/for-publishers";
import { forWriters } from "@/content/for-writers";
import { howItWorks } from "@/content/how-it-works";
import { legalDocuments } from "@/content/legal";
import { editingSchool, loadLessonContent, readingSchool, type School } from "@/lib/lessons";
import { guides, hubs, loadGuideContent } from "@/lib/writing-school";
import { getNewReleases, getTurkeyRanking, getWorldRanking } from "@/server/book-index/read";
import { getEditors } from "@/server/catalog/editors";
import { getAllWorks, getAuthors, getGenres } from "@/server/catalog/listing";
import { getCustomPages } from "@/server/content/history";
import { customPageId } from "@/server/content/text-list";
import { editedText } from "@/server/content/texts";
import { hasDatabase } from "@/server/database-address";

/** `updatedAt` yalnız sayfanın gerçekten değiştiği tarih biliniyorsa yazılır. */
export type PublicPage = { path: string; updatedAt?: string };

const undatedPaths = [
  "/",
  "/okurlar-icin",
  "/iletisim",
  "/yardim",
  "/uyelik-sozlesmesi",
  "/site-haritasi",
  "/eserler",
  "/eserler/yeni",
  "/eserler/guncellenen",
  "/turler",
  "/yazarlar",
];

const datedPages = [
  about,
  howItWorks,
  forPublishers,
  forWriters,
  forEditors,
  editorialStandards,
  communityRules,
  contentAgePolicy,
  copyrightNotice,
];

const getGuidePages = () =>
  Promise.all(
    guides
      .filter(({ indexed }) => indexed)
      .map(async ({ slug, href }) => ({ path: href, updatedAt: (await loadGuideContent(slug)).updatedAt })),
  );

const getLessonPages = (school: School) =>
  Promise.all(
    school.lessons.map(async ({ slug, href }) => ({
      path: href,
      updatedAt: (await loadLessonContent(school, slug)).updatedAt,
    })),
  );

async function getBookIndexPages(): Promise<PublicPage[]> {
  const [turkey, world, newReleases] = await Promise.all([getTurkeyRanking(1), getWorldRanking(), getNewReleases()]);
  return [
    ...["/en-cok-satanlar", "/en-cok-satanlar/turkiye", ...insightPages.map(insightPath)].map((path) => ({
      path,
      updatedAt: turkey.observedAt ?? undefined,
    })),
    { path: "/en-cok-satanlar/dunya", updatedAt: world.observedAt ?? undefined },
    { path: "/yeni-cikanlar", updatedAt: newReleases.observedAt ?? undefined },
  ];
}

/** İçerik Yönetimi'nden açılmış, arama motorlarına kapatılmamış sayfalar. */
export async function getIndexedCustomPages(): Promise<(PublicPage & { title: string })[]> {
  if (!hasDatabase()) return [];
  const pages = (await getCustomPages()).filter(({ status }) => status === "published");
  const contents = await Promise.all(pages.map(({ slug }) => editedText(customPageId(slug), emptyPage)));
  return pages.flatMap(({ slug, title, updatedAt }, index) =>
    contents[index].isIndexed ? [{ path: `/${slug}`, title, updatedAt: updatedAt.toISOString() }] : [],
  );
}

/** Arama motorlarına açık bütün sayfalar; site haritası, güncelleme akışı ve SEO denetimi aynı listeyi kullanır. */
export async function getPublicPages(): Promise<PublicPage[]> {
  const [works, authors, genres, bookIndex, guidePages, readingLessons, editingLessons, customPages, editors] = await Promise.all([
    getAllWorks(),
    getAuthors(),
    getGenres(),
    getBookIndexPages(),
    getGuidePages(),
    getLessonPages(readingSchool),
    getLessonPages(editingSchool),
    getIndexedCustomPages(),
    getEditors(),
  ]);

  return [
    ...undatedPaths.map((path) => ({ path })),
    ...(editors.length > 0 ? [{ path: "/editorler" }] : []),
    ...datedPages.map(({ path, updatedAt }) => ({ path, updatedAt })),
    ...Object.keys(legalDocuments).map((slug) => ({ path: `/yasal/${slug}` })),
    ...hubs.map(({ href }) => ({ path: href })),
    ...guidePages,
    ...readingLessons,
    ...editingLessons,
    ...bookIndex,
    ...customPages.map(({ path, updatedAt }) => ({ path, updatedAt })),
    ...genres.map(({ slug }) => ({ path: `/turler/${slug}` })),
    ...authors.map(({ id }) => ({ path: `/yazarlar/${id}` })),
    ...works.map(({ slug, updatedAt }) => ({ path: `/kitap/${slug}`, updatedAt })),
  ];
}
