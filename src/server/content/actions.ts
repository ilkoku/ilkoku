"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import {
  accessMessages,
  messageMessages,
  messagesPage,
  noticeMessages,
  noticesPage,
  redirectMessages,
  settingsMessages,
} from "@/content/cms/pages";
import { consentSchema, measurementSchema } from "@/lib/privacy";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { check, emptyToNull, idField, submit, text } from "@/server/form";
import { post } from "@/server/mail/editor-letters";
import { savePrivacySettings } from "@/server/site/privacy";

import { getActingContentAdmin, getActingContentRights, requirePublisher } from "./access";
import { moveMessage, type MessageState } from "./messages";
import { logContent } from "./log";
import { archiveNotice, deleteNotice, saveNotice } from "./notices";
import { isOpenPath, removeRedirect, saveRedirect } from "./redirects";
import { grantAccess, revokeAccess } from "./team";

const keysOf = <Key extends string>(labels: Record<Key, string>) => Object.keys(labels) as [Key, ...Key[]];

/** Tarih alanı saat dilimi göndermez; yazılan saat Türkiye saatidir. */
const momentField = z.preprocess(
  emptyToNull,
  z.iso
    .datetime({ local: true, error: noticeMessages.time })
    .transform((time) => new Date(`${time.slice(0, 16)}:00+03:00`))
    .nullable(),
);

const noticeSchema = z
  .object({
    id: z.preprocess((id) => id || undefined, idField.optional()),
    title: z.string().trim().min(1, noticeMessages.title).max(180, noticeMessages.title),
    body: z.string().trim().min(1, noticeMessages.body).max(1200, noticeMessages.body),
    audience: z.enum(keysOf(noticesPage.audiences)),
    level: z.enum(keysOf(noticesPage.levels)),
    startsAt: momentField,
    endsAt: momentField,
    status: z.enum(keysOf(noticesPage.statuses)),
  })
  .refine(({ startsAt, endsAt }) => !startsAt || !endsAt || startsAt < endsAt, noticeMessages.order);

/** Yayındaki duyuruyu yalnız yayın yetkisi olan değiştirir. */
export async function saveNoticeAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(noticeMessages.saved, async () => {
    const { user } = await requirePublisher();
    const notice = check(noticeSchema, Object.fromEntries(form));
    await saveNotice(notice, user.id);
    await logContent(user.id, "content_notice_saved", "Notice", notice.id ?? "yeni", { title: notice.title, status: notice.status });
    refresh();
  });
}

export async function archiveNoticeAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(noticeMessages.archived, async () => {
    const { user } = await requirePublisher();
    const id = check(idField, text(form, "notice"));
    await archiveNotice(id, user.id);
    await logContent(user.id, "content_notice_archived", "Notice", id);
    refresh();
  });
}

export async function deleteNoticeAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(noticeMessages.deleted, async () => {
    const { user } = await requirePublisher();
    const id = check(idField, text(form, "notice"));
    await deleteNotice(id);
    await logContent(user.id, "content_notice_deleted", "Notice", id);
    refresh();
  });
}

export async function moveMessageAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messageMessages.saved, async () => {
    const { user } = await getActingContentRights();
    const state = check(z.enum(keysOf<MessageState>(messagesPage.states)), text(form, "state"));
    await moveMessage(check(idField, text(form, "message")), state, user.id);
    refresh();
  });
}

export async function saveRedirectAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(redirectMessages.saved, async () => {
    const { user } = await getActingContentAdmin();
    const [source, target] = [text(form, "source"), text(form, "target")];
    const previous = await saveRedirect(source, target, user.id);
    await logContent(user.id, "content_redirect_saved", "Redirect", source, { target });
    refresh();
    if (previous && previous !== target.trim()) return { message: redirectMessages.replaced(previous) };
  });
}

export async function removeRedirectAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(redirectMessages.removed, async () => {
    const { user } = await getActingContentAdmin();
    const id = check(idField, text(form, "redirect"));
    await removeRedirect(id, user.id);
    await logContent(user.id, "content_redirect_removed", "Redirect", id);
    refresh();
  });
}

const grantSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email(accessMessages.email)),
  level: z.enum(["draft", "publish"]),
});

export async function grantAccessAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(accessMessages.saved, async () => {
    const { user } = await getActingContentAdmin();
    const { email, level } = check(grantSchema, Object.fromEntries(form));
    const envelope = await grantAccess(email, level === "publish", user.id);
    after(() => post([envelope]));
    refresh();
  });
}

export async function revokeAccessAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(accessMessages.revoked, async () => {
    const { user } = await getActingContentAdmin();
    await revokeAccess(check(idField, text(form, "access")), user.id);
    refresh();
  });
}

/** İşaretlenmeyen kutu formda hiç gelmez. */
const readFields = (form: FormData, fields: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(fields).map(([name, field]) => {
      const value = form.get(name);
      if (field instanceof z.ZodBoolean) return [name, value === "on"];
      return [name, field instanceof z.ZodNumber ? Number(value) : value];
    }),
  );

export async function saveSettingsAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(settingsMessages.saved, async () => {
    const { user } = await getActingContentAdmin();
    const consent = consentSchema.safeParse(readFields(form, consentSchema.shape));
    if (!consent.success) throw new AccountError(settingsMessages.invalid);
    if (!(await isOpenPath(consent.data.policyPath))) throw new AccountError(settingsMessages.missingPolicy);
    const measurement = measurementSchema.safeParse(readFields(form, measurementSchema.shape));
    const { data } = measurement;
    const isMissing = (field: "gtmId" | "ga4MeasurementId") =>
      measurement.error?.issues.some(({ path }) => path[0] === field) ?? false;
    if (isMissing("gtmId") || (data?.gtmEnabled && !data.gtmId)) throw new AccountError(settingsMessages.gtm);
    if (!data || (data.ga4Enabled && !data.ga4MeasurementId)) throw new AccountError(settingsMessages.ga4);
    await savePrivacySettings({ consent: consent.data, measurement: data }, user.id);
    await logContent(user.id, "content_settings_saved", "SiteSettings", "cerez-ve-olcum");
    refresh();
  });
}
