import "server-only";

import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { cache } from "react";

import { siteTexts, type SiteTextId } from "@/content/site-texts";
import { withChanges, type TextValue } from "@/lib/content/text";
import { hasDatabase } from "@/server/database-address";
import { db } from "@/server/db";

/** Değiştirilen metinler ContentPage tablosunda bu önekle durur; taslaklar SiteContent tablosundadır. */
export const pageKeyOf = (textId: string) => `metin:${textId}`;
export const draftNamespace = "metin_taslak";

export const textTag = (textId: string) => `metin-${textId}`;

export type TextDraft = { changes: TextValue | null; publishAt: string | null };

export const readChanges = (json: string): TextValue | undefined => {
  const { changes } = JSON.parse(json) as { changes: TextValue | null };
  return changes ?? undefined;
};

const getPublishedChanges = (textId: string) =>
  unstable_cache(
    async () => {
      const page = await db().contentPage.findUnique({
        where: { contentKey: pageKeyOf(textId) },
        select: { status: true, bodyJson: true },
      });
      return page?.status === "published" ? page.bodyJson : null;
    },
    ["metin", textId],
    { tags: [textTag(textId)] },
  )();

export const isTextPublished = async (textId: string) =>
  hasDatabase() && (await getPublishedChanges(textId)) !== null;

export const getDraft = cache(async (textId: string) =>
  db().siteContent.findUnique({
    where: { namespace_contentKey: { namespace: draftNamespace, contentKey: textId } },
    select: { valueJson: true, updatedAt: true, updatedBy: { select: { fullName: true } } },
  }),
);

/** Yönetici önizlemesinde taslak, herkes için yayındaki değişiklikler. */
async function currentChanges(textId: string) {
  if (!hasDatabase()) return undefined;
  try {
    const draft = (await draftMode()).isEnabled ? await getDraft(textId) : null;
    const json = draft?.valueJson ?? (await getPublishedChanges(textId));
    return json ? readChanges(json) : undefined;
  } catch (error) {
    // Metin okunamazsa sayfa kapanmaz, özgün metniyle açılır.
    console.error(`"${textId}" metni okunamadı:`, error);
    return undefined;
  }
}

/** Koddaki özgün metnin, İçerik Yönetimi'nde yapılan değişikliklerle bugünkü hali. */
export async function editedText<Text>(textId: string, original: Text): Promise<Text> {
  return withChanges(original as TextValue, await currentChanges(textId)) as Text;
}

export const siteText = <Id extends SiteTextId>(id: Id) =>
  editedText<(typeof siteTexts)[Id]["content"]>(id, siteTexts[id].content);
