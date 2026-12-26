import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";

import { fieldPlace, textMessages as messages } from "@/content/cms/texts";
import { changesOf, findProblem, withChanges, type TextValue } from "@/lib/content/text";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";

import { customPagePrefix, findText, type EditableText } from "./text-list";
import { draftNamespace, pageKeyOf, readChanges, textTag } from "./texts";

const checkEvery = 60_000;
/** Sayfalar ve zamanlayıcı sunucuda ayrı paketlerde çalışır; son denetimi ikisi de buradan okur. */
const shared = globalThis as { lastDraftCheck?: number };

const draftKey = (contentKey: string) => ({ namespace_contentKey: { namespace: draftNamespace, contentKey } });

export const isCustomPage = (textId: string) => textId.startsWith(customPagePrefix);

export async function requireText(textId: string): Promise<EditableText> {
  const text = await findText(textId);
  if (!text) throw new AccountError(messages.missing);
  return text;
}

/** Düzenleyicinin gördüğü sürümün izi; kaydederken arada başkasının yazıp yazmadığını gösterir. */
export async function getVersion(textId: string, client: Transaction = db()): Promise<string> {
  const [draft, page] = [
    await client.siteContent.findUnique({ where: draftKey(textId), select: { updatedAt: true } }),
    await client.contentPage.findUnique({ where: { contentKey: pageKeyOf(textId) }, select: { publishedAt: true } }),
  ];
  return [draft?.updatedAt, page?.publishedAt].map((date) => date?.getTime() ?? 0).join("-");
}

/** Düzenleyicide açılacak metin: varsa taslak, yoksa sitede yazan. */
export async function getEditedValue(text: EditableText): Promise<TextValue> {
  const draft = await db().siteContent.findUnique({ where: draftKey(text.id), select: { valueJson: true } });
  const page = await db().contentPage.findUnique({ where: { contentKey: pageKeyOf(text.id) }, select: { bodyJson: true } });
  const json = draft?.valueJson ?? page?.bodyJson;
  return withChanges(text.original, json ? readChanges(json) : undefined);
}

function validate({ sample }: EditableText, value: TextValue, isDraft = false) {
  const problem = findProblem(sample, value, isDraft);
  if (problem) throw new AccountError((problem.isLink ? messages.link : messages.invalid)(fieldPlace(problem.path)));
}

type Draft = {
  userId: string;
  seen: string;
  value: TextValue;
  /** Yalnız saklanacak taslakta eksik alan olabilir. */
  isUnfinished: boolean;
  publishAt?: Date;
};

/**
 * Taslağı kaydeder. Zaman verilmediyse eski zamanlama da kalkar: yeni taslak kendiliğinden yayınlanmaz.
 * Metin sitedekiyle aynıysa taslak tutulmaz ve sonuç `false` olur.
 */
export async function saveDraft(text: EditableText, { userId, seen, value, isUnfinished, publishAt }: Draft) {
  validate(text, value, isUnfinished);
  const changes = JSON.stringify(changesOf(text.original, value) ?? null);
  const valueJson = `{"changes":${changes},"publishAt":${JSON.stringify(publishAt?.toISOString() ?? null)}}`;
  return db().$transaction(async (transaction) => {
    if ((await getVersion(text.id, transaction)) !== seen) throw new AccountError(messages.stale);
    if (changes === (await getLiveChanges(text.id, transaction))) {
      await transaction.siteContent.deleteMany({ where: { namespace: draftNamespace, contentKey: text.id } });
      return false;
    }
    await transaction.siteContent.upsert({
      where: draftKey(text.id),
      create: { namespace: draftNamespace, contentKey: text.id, valueJson, updatedById: userId },
      update: { valueJson, updatedById: userId },
    });
    return true;
  });
}

/** Sitede görünen değişiklikler; yayınlanmamış ek sayfanın sitede karşılığı yoktur. */
async function getLiveChanges(textId: string, transaction: Transaction): Promise<string | null> {
  const page = await transaction.contentPage.findUnique({
    where: { contentKey: pageKeyOf(textId) },
    select: { status: true, bodyJson: true },
  });
  if (page?.status === "published") return JSON.stringify(readChanges(page.bodyJson) ?? null);
  return isCustomPage(textId) ? null : "null";
}

/** Yayındaki metin değişince o metni gösteren bütün sayfalar yenilenir. */
export function refreshSite({ id, path, group }: Pick<EditableText, "id" | "path" | "group">) {
  revalidateTag(textTag(id), "max");
  if (group === "main") revalidatePath("/", "layout");
  else revalidatePath(path);
}

/** Taslağı siteye geçirir ve eski sürümler listesine ekler. */
export async function publishDraft(text: EditableText, userId: string | null) {
  await db().$transaction(async (transaction) => {
    const draft = await transaction.siteContent.findUnique({ where: draftKey(text.id) });
    if (!draft) throw new AccountError(messages.noDraft);
    const changes = readChanges(draft.valueJson);
    // Taslak yazıldıktan sonra koddaki metnin yapısı değişmiş olabilir.
    validate(text, withChanges(text.original, changes));

    const contentKey = pageKeyOf(text.id);
    const bodyJson = JSON.stringify({ changes: changes ?? null });
    const title = text.group === "custom" ? customTitle(changes, text.label) : text.label;
    const shared = { title, bodyJson, status: "published", publishedAt: new Date(), updatedById: userId } as const;
    const page = await transaction.contentPage.upsert({
      where: { contentKey },
      create: { contentKey, slug: contentKey, createdById: userId, ...shared },
      update: shared,
    });
    const last = await transaction.contentRevision.aggregate({ where: { pageId: page.id }, _max: { version: true } });
    await transaction.contentRevision.create({
      data: { pageId: page.id, version: (last._max.version ?? 0) + 1, snapshotJson: bodyJson, createdById: userId },
    });
    await transaction.siteContent.delete({ where: { id: draft.id } });
  });
  refreshSite(text);
}

const customTitle = (changes: TextValue | undefined, fallback: string) =>
  ((changes as { title?: string } | undefined)?.title ?? fallback).slice(0, 220);

export async function restoreRevision(revisionId: string, userId: string) {
  const revision = await db().contentRevision.findUnique({
    where: { id: revisionId },
    select: { snapshotJson: true, page: { select: { contentKey: true } } },
  });
  if (!revision?.page.contentKey.startsWith(pageKeyOf(""))) throw new AccountError(messages.missing);
  await replaceDraft(revision.page.contentKey.slice(pageKeyOf("").length), readChanges(revision.snapshotJson), userId);
}

/** Taslağın yerine başka bir sürüm koyar; `changes` verilmezse özgün metin gelir. */
export async function replaceDraft(textId: string, changes: TextValue | undefined, userId: string) {
  const valueJson = JSON.stringify({ changes: changes ?? null, publishAt: null });
  await db().siteContent.upsert({
    where: draftKey(textId),
    create: { namespace: draftNamespace, contentKey: textId, valueJson, updatedById: userId },
    update: { valueJson, updatedById: userId },
  });
}

export const discardDraft = (textId: string) =>
  db().siteContent.deleteMany({ where: { namespace: draftNamespace, contentKey: textId } });

/** Zamanı gelen taslakları yayınlar. Yayınlanamayan taslak durur, diğerlerini engellemez. */
export async function publishDueDrafts(now = new Date()): Promise<{ published: number; failed: number }> {
  const drafts = await db().siteContent.findMany({
    where: { namespace: draftNamespace },
    select: { contentKey: true, valueJson: true, updatedById: true },
  });
  shared.lastDraftCheck = Date.now();
  const counts = { published: 0, failed: 0 };
  for (const { contentKey, valueJson, updatedById } of drafts) {
    const { publishAt } = JSON.parse(valueJson) as { publishAt: string | null };
    if (!publishAt || new Date(publishAt) > now) continue;
    try {
      await publishDraft(await requireText(contentKey), updatedById);
      counts.published += 1;
    } catch (error) {
      counts.failed += 1;
      console.error(`"${contentKey}" zamanında yayınlanamadı:`, error);
    }
  }
  return counts;
}

/** Bu sunucunun son denetimi; sunucu yeniden başlayınca sıfırlanır. */
export const getLastDraftCheck = () => (shared.lastDraftCheck ? new Date(shared.lastDraftCheck) : null);

/** Sitede gezinilirken en çok dakikada bir denetler; zamanlayıcı kurulmasa da yayın gecikmez. */
export async function publishDueSoon() {
  if (Date.now() - (shared.lastDraftCheck ?? 0) < checkEvery) return;
  shared.lastDraftCheck = Date.now();
  await publishDueDrafts();
}
