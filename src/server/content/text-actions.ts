"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { contentPaths, textPath } from "@/content/cms/navigation";
import { pageMessages } from "@/content/cms/pages";
import { textMessages as messages } from "@/content/cms/texts";
import { emptyPage } from "@/content/custom-page";
import { isSitePath, isSlug } from "@/lib/content/address";
import { changesOf, siteLinksOf, type TextValue } from "@/lib/content/text";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { db, isDuplicate } from "@/server/db";
import { check, idField, requireConfirmation, submit, text } from "@/server/form";

import { getActingContentRights, requirePublisher } from "./access";
import { logContent } from "./log";
import {
  discardDraft,
  isCustomPage,
  publishDraft,
  refreshSite,
  replaceDraft,
  requireText,
  restoreRevision,
  saveDraft,
} from "./publish";
import { isOpenPath } from "./redirects";
import { customPageId } from "./text-list";
import { pageKeyOf } from "./texts";

export type EditorIntent = "draft" | "preview" | "publish" | "schedule";

const timeField = z.iso.datetime({ local: true, error: messages.past }).transform((time) => new Date(`${time}:00+03:00`));

function readPublishTime(form: FormData) {
  const time = check(timeField, text(form, "publishAt").slice(0, 16));
  if (time <= new Date()) throw new AccountError(messages.past);
  return time;
}

function readValue(form: FormData): TextValue {
  try {
    return JSON.parse(text(form, "value")) as TextValue;
  } catch {
    throw new AccountError(messages.missing);
  }
}

/** Düzenleyicinin düğmeleri: hepsi önce taslağı kaydeder, bazıları ardından siteye geçirir. */
export async function saveTextAction(_: FormState, form: FormData): Promise<FormState> {
  const intent = text(form, "intent") as EditorIntent;
  return submit(messages.saved, async () => {
    const isPublishing = intent === "publish" || intent === "schedule";
    const { user } = isPublishing ? await requirePublisher() : await getActingContentRights();
    const target = await requireText(text(form, "text"));
    const value = readValue(form);
    if (isPublishing) {
      for (const path of new Set(siteLinksOf(value)))
        if (!(await isOpenPath(path))) throw new AccountError(messages.deadLink(path));
    }

    const isSaved = await saveDraft(target, {
      userId: user.id,
      seen: text(form, "seen"),
      value,
      isUnfinished: intent === "draft",
      publishAt: intent === "schedule" ? readPublishTime(form) : undefined,
    });
    if (isSaved && intent === "publish") {
      await publishDraft(target, user.id);
      await logContent(user.id, "content_text_published", "ContentPage", target.id);
    }
    refresh();
    if (!isSaved) return { message: messages.unchanged };
    if (intent === "publish") return { message: messages.published };
    if (intent === "schedule") return { message: messages.scheduled };
  });
}

export async function discardDraftAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messages.discarded, async () => {
    await getActingContentRights();
    requireConfirmation(form, messages.confirm);
    await discardDraft((await requireText(text(form, "text"))).id);
    refresh();
  });
}

export async function restoreRevisionAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messages.restored, async () => {
    const { user } = await getActingContentRights();
    await restoreRevision(check(idField, text(form, "revision")), user.id);
    refresh();
  });
}

export async function restoreOriginalAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messages.restoredOriginal, async () => {
    const { user } = await getActingContentRights();
    await replaceDraft((await requireText(text(form, "text"))).id, undefined, user.id);
    refresh();
  });
}

const pageSchema = z.object({
  title: z.string().trim().min(1, pageMessages.title).max(220, pageMessages.title),
  slug: z
    .string()
    .trim()
    .refine(isSlug, pageMessages.slug)
    .refine((slug) => !isSitePath(`/${slug}`), pageMessages.taken),
});

export async function createPageAction(_: FormState, form: FormData): Promise<FormState> {
  let textId = "";
  const result = await submit("", async () => {
    const { user } = await getActingContentRights();
    const { title, slug } = check(pageSchema, Object.fromEntries(form));
    textId = customPageId(slug);
    const contentKey = pageKeyOf(textId);
    try {
      await db().contentPage.create({
        data: { contentKey, slug: contentKey, title, bodyJson: "{}", createdById: user.id, updatedById: user.id },
      });
    } catch (error) {
      if (isDuplicate(error)) throw new AccountError(pageMessages.exists);
      throw error;
    }
    const page = { ...emptyPage, title, seoTitle: `${title} | İlkOku` };
    await replaceDraft(textId, changesOf(emptyPage as TextValue, page as TextValue), user.id);
  });
  if (result?.status === "success") redirect(textPath(textId));
  return result;
}

async function requireCustomPage(form: FormData) {
  const page = await requireText(text(form, "text"));
  if (!isCustomPage(page.id)) throw new AccountError(messages.missing);
  return page;
}

export async function unpublishPageAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messages.unpublished, async () => {
    const { user } = await requirePublisher();
    requireConfirmation(form, messages.confirm);
    const page = await requireCustomPage(form);
    await db().contentPage.updateMany({
      where: { contentKey: pageKeyOf(page.id), status: "published" },
      data: { status: "archived", updatedById: user.id },
    });
    await logContent(user.id, "content_page_unpublished", "ContentPage", page.id);
    refreshSite(page);
    refresh();
  });
}

export async function deletePageAction(_: FormState, form: FormData): Promise<FormState> {
  const result = await submit("", async () => {
    const { user } = await requirePublisher();
    requireConfirmation(form, messages.confirm);
    const page = await requireCustomPage(form);
    const { count } = await db().contentPage.deleteMany({
      where: { contentKey: pageKeyOf(page.id), status: { not: "published" } },
    });
    if (count === 0) throw new AccountError(messages.stillPublished);
    await discardDraft(page.id);
    await logContent(user.id, "content_page_deleted", "ContentPage", page.id);
  });
  if (result?.status === "success") redirect(contentPaths.pages);
  return result;
}
