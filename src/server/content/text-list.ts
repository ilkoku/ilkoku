import "server-only";

import { emptyPage, pageSample, sectionSamples } from "@/content/custom-page";
import { legalDocuments } from "@/content/legal";
import { siteTexts, textGroups, type TextGroup } from "@/content/site-texts";
import hubIndex from "@/content/writing-school/hubs.json";
import { editingSchool, loadLessonContent, readingSchool, type School } from "@/lib/lessons";
import { findWords } from "@/lib/content/search";
import { withChanges, type TextValue } from "@/lib/content/text";
import { guides, loadGuideContent } from "@/lib/writing-school";
import { db } from "@/server/db";

import { draftNamespace, pageKeyOf, readChanges } from "./texts";

export type TextGroupId = TextGroup | "custom";

export type TextEntry = { id: string; label: string; group: TextGroupId; path: string };

/** `sample`, alanların ve eklenebilecek öğelerin biçimini gösterir. */
export type EditableText = TextEntry & { original: TextValue; sample: TextValue };

type Source = TextEntry & { load: () => object | Promise<object>; sampleOf?: (original: object) => object };

const lessonSources = (school: School, group: TextGroup, key: string): Source[] =>
  school.lessons.map(({ slug, title, href }) => ({
    id: `lesson:${key}:${slug}`,
    label: title,
    group,
    path: href,
    load: () => loadLessonContent(school, slug),
  }));

const sources: Source[] = [
  ...Object.entries(siteTexts).map(([id, { content, ...text }]) => ({ id, ...text, load: () => content })),
  ...Object.entries(legalDocuments).map(([slug, document]) => ({
    id: `legal:${slug}`,
    label: document.title,
    group: "legal" as const,
    path: `/yasal/${slug}`,
    load: () => document,
  })),
  ...hubIndex.map((hub) => ({
    id: `hub:${hub.slug}`,
    label: `${hub.title} (kategori sayfası)`,
    group: "writing" as const,
    path: `/yazarlar-icin/${hub.slug}`,
    load: () => hub,
  })),
  ...guides.map((guide) => ({
    id: `guide:${guide.slug}`,
    label: guide.title,
    group: "writing" as const,
    path: guide.href,
    load: () => loadGuideContent(guide.slug),
    // Rehbere, içinde hiç bulunmayan türde bölüm de eklenebilir.
    sampleOf: (original: object) => {
      const { sections = [] } = original as { sections?: object[] };
      return { ...original, sections: [...sections, ...sectionSamples] };
    },
  })),
  ...lessonSources(readingSchool, "reading", "reading"),
  ...lessonSources(editingSchool, "editing", "editing"),
];

export const textEntries: readonly TextEntry[] = sources.map(({ id, label, group, path }) => ({ id, label, group, path }));

/** Yalnız rehber, eğitim ve ek sayfalar metin içinde kalın yazı ve bağlantı gösterir. */
export const hasRichText = (textId: string) => ["guide:", "lesson:", customPagePrefix].some((kind) => textId.startsWith(kind));

export const customPagePrefix = "sayfa:";
export const customPageId = (slug: string) => customPagePrefix + slug;

export const groupNames: Record<TextGroupId, string> = { ...textGroups, custom: "Ek sayfalar" };

async function findCustomPage(id: string): Promise<EditableText | null> {
  const page = await db().contentPage.findUnique({ where: { contentKey: pageKeyOf(id) }, select: { title: true } });
  if (!page) return null;
  return {
    id,
    label: page.title,
    group: "custom",
    path: `/${id.slice(customPagePrefix.length)}`,
    original: emptyPage,
    sample: pageSample,
  };
}

export async function findText(id: string): Promise<EditableText | null> {
  if (id.startsWith(customPagePrefix)) return findCustomPage(id);

  const source = sources.find((text) => text.id === id);
  if (!source) return null;
  const { load, sampleOf, ...entry } = source;
  const original = await load();
  return { ...entry, original: original as TextValue, sample: (sampleOf?.(original) ?? original) as TextValue };
}

/** Kaydın hangi metne ait olduğunu söyler; ek sayfanın adı kaydın kendisindedir. */
export const describeText = (id: string, title: string): TextEntry =>
  textEntries.find((entry) => entry.id === id) ?? {
    id,
    label: title,
    group: "custom",
    path: `/${id.slice(customPagePrefix.length)}`,
  };

export type TextState = { publishedAt: Date | null; draftAt: Date | null; draftBy: string | null; publishAt: Date | null };

/** Değiştirilmiş ya da taslağı olan metinlerin durumu; listede olmayan metin özgün halindedir. */
export async function getTextStates(): Promise<Map<string, TextState>> {
  const [pages, drafts] = await Promise.all([
    db().contentPage.findMany({
      where: { contentKey: { startsWith: pageKeyOf("") }, status: "published" },
      select: { contentKey: true, publishedAt: true, bodyJson: true },
    }),
    db().siteContent.findMany({
      where: { namespace: draftNamespace },
      select: { contentKey: true, valueJson: true, updatedAt: true, updatedBy: { select: { fullName: true } } },
    }),
  ]);

  const states = new Map<string, TextState>();
  const empty: TextState = { publishedAt: null, draftAt: null, draftBy: null, publishAt: null };
  for (const { contentKey, publishedAt, bodyJson } of pages) {
    const id = contentKey.slice(pageKeyOf("").length);
    // Özgün haline döndürülüp yayınlanan metin değiştirilmiş sayılmaz.
    if (id.startsWith(customPagePrefix) || readChanges(bodyJson) !== undefined) states.set(id, { ...empty, publishedAt });
  }
  for (const { contentKey, valueJson, updatedAt, updatedBy } of drafts) {
    const { publishAt } = JSON.parse(valueJson) as { publishAt: string | null };
    states.set(contentKey, {
      ...empty,
      ...states.get(contentKey),
      draftAt: updatedAt,
      draftBy: updatedBy?.fullName ?? null,
      publishAt: publishAt ? new Date(publishAt) : null,
    });
  }
  return states;
}

/** Bugün sitede yazan metinlerde arar; bulunan ilk cümleyi de döndürür. */
export async function searchTexts(query: string): Promise<(TextEntry & { found: string })[]> {
  const pages = await db().contentPage.findMany({
    where: { contentKey: { startsWith: pageKeyOf("") }, status: "published" },
    select: { contentKey: true, title: true, bodyJson: true },
  });
  const published = new Map(pages.map((page) => [page.contentKey.slice(pageKeyOf("").length), page]));
  const customIds = [...published.keys()].filter((id) => id.startsWith(customPagePrefix));

  const results = await Promise.all(
    [...textEntries.map(({ id }) => id), ...customIds].map(async (id) => {
      const page = published.get(id);
      const text = id.startsWith(customPagePrefix)
        ? { ...describeText(id, page?.title ?? ""), original: emptyPage as TextValue }
        : await findText(id);
      if (!text) return [];
      const found = findWords(withChanges(text.original, page && readChanges(page.bodyJson)), query);
      const { label, group, path } = text;
      return found || findWords(label, query) ? [{ id, label, group, path, found: found ?? "" }] : [];
    }),
  );
  return results.flat();
}
