import "server-only";

import { emailPreferences, type EmailPreference } from "@/content/account";
import { db } from "@/server/db";

import { audit } from "./audit";

export type EmailPreferences = Record<EmailPreference, boolean>;

/** Hiç seçim yapmamış üye süreç bildirimlerini alır, özet ve duyuruları almaz. */
const defaults: EmailPreferences = {
  socialEmail: true,
  followedContentEmail: true,
  editorWorkflowEmail: true,
  publisherWorkflowEmail: true,
  dailySummaryEmail: false,
  weeklySummaryEmail: false,
  productUpdatesEmail: false,
};

const names = Object.keys(emailPreferences) as EmailPreference[];
const pick = (isOn: (name: EmailPreference) => boolean) =>
  Object.fromEntries(names.map((name) => [name, isOn(name)])) as EmailPreferences;

export async function getEmailPreferences(userId: string): Promise<EmailPreferences> {
  const saved = await db().notificationPreference.findUnique({ where: { userId } });
  return saved ? pick((name) => saved[name]) : defaults;
}

/** İşaretlenen kutular açık, diğerleri kapalıdır. */
export async function saveEmailPreferences(userId: string, form: FormData) {
  const preferences = pick((name) => form.get(name) === "on");

  await db().$transaction(async (transaction) => {
    await transaction.notificationPreference.upsert({
      where: { userId },
      create: { userId, ...preferences },
      update: preferences,
    });
    await audit(transaction, {
      action: "profile_updated",
      userId,
      entity: { type: "NotificationPreference", id: userId },
      details: { preferences },
    });
  });
}
