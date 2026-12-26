import "server-only";

import { randomUUID } from "node:crypto";

import { brand } from "@/lib/brand";
import { db } from "@/server/db";
import { sendLetter } from "@/server/mail/letter";

export type ContactMessage = { name: string; email: string; subject: string; message: string };

const recipient = process.env.SITE_CONTACT_NOTIFICATION_EMAIL?.trim() || brand.generalEmail;

/** Kayıt biçimi canlı sitedekiyle aynıdır. */
export async function saveContactMessage(message: ContactMessage) {
  const id = randomUUID();
  await db().siteContent.create({
    data: {
      id,
      namespace: "form_submission",
      contentKey: `contact_${id}`,
      valueJson: JSON.stringify({ id, ...message, state: "new" }),
      status: "published",
    },
  });
}

export const notifyContactMessage = ({ name, email, subject, message }: ContactMessage) =>
  sendLetter(
    { email: recipient, fullName: null },
    {
      template: "site_contact_notification",
      subject: "İlkOku — Yeni iletişim formu mesajı",
      title: "Yeni iletişim formu mesajı",
      paragraphs: [`Gönderen: ${name} (${email})`, `Konu: ${subject || "Genel talep"}`, message],
      action: { label: "Yanıtla", url: `mailto:${email}` },
    },
  );

/** Aynı adresten aynı konuyla gelmiş mesajın tarihi; yoksa boş. */
export async function findContactMessage(email: string, subject: string): Promise<Date | null> {
  const message = await db().siteContent.findFirst({
    where: {
      namespace: "form_submission",
      AND: [
        { valueJson: { contains: `"email":${JSON.stringify(email)}` } },
        { valueJson: { contains: `"subject":${JSON.stringify(subject)}` } },
      ],
    },
    select: { createdAt: true },
  });
  return message?.createdAt ?? null;
}
