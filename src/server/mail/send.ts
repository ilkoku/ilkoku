import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";

import { brand } from "@/lib/brand";
import { templatePreference } from "@/lib/mail-templates";
import { getEmailPreferences } from "@/server/account/preferences";
import { db } from "@/server/db";

import { mailServer } from "./server";

export type Mail = { to: string; template: string; subject: string; html: string; text: string };

const sender = { name: "İlkOku Sistem", address: process.env.SMTP_USER || "noreply@ilkoku.com" };
const isLive = process.env.EMAIL_DELIVERY_MODE === "smtp";

/** Yönetim ekranında görünen gönderim ayarları. */
export const mailSettings = { isLive, sender: `${sender.name} <${sender.address}>`, replyTo: brand.supportEmail };

const errorCode = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error ? String(error.code).slice(0, 120) : null;

/** Denemede e-posta kimseye gitmez: `.posta` klasörüne yazılır, içindeki bağlantı terminalde görünür. */
async function keepLocally(mail: Mail): Promise<string> {
  const folder = path.join(process.cwd(), ".posta");
  const file = path.join(folder, `${Date.now()}-${mail.template}-${randomUUID().slice(0, 8)}.txt`);
  await mkdir(folder, { recursive: true });
  await writeFile(file, `Kime: ${mail.to}\nKonu: ${mail.subject}\n\n${mail.text}\n`, { mode: 0o600 });
  console.info(`\n✉️  ${mail.subject} → ${mail.to}\n${mail.text}\n`);
  return path.basename(file);
}

async function sendBySmtp({ to, subject, html, text }: Mail): Promise<string> {
  const transport = nodemailer.createTransport({
    ...mailServer(),
    connectionTimeout: 10_000,
    socketTimeout: 20_000,
  });
  const { messageId } = await transport.sendMail({ from: sender, replyTo: brand.supportEmail, to, subject, html, text });
  return messageId;
}

/** Üye bu türdeki e-postaları kapattı mı? */
async function isUnwanted({ to, template }: Mail): Promise<boolean> {
  const preference = templatePreference(template);
  if (!preference) return false;
  const user = await db().user.findUnique({ where: { email: to }, select: { id: true } });
  return user !== null && !(await getEmailPreferences(user.id))[preference];
}

/**
 * E-postayı gönderir ve sonucunu kaydeder. Hata fırlatmaz: gitmeyen bir bildirim,
 * tamamlanmış kaydı ya da girişi bozmamalı. Gidip gitmediğini döndürür;
 * üyenin kapattığı bir e-posta gönderilmez ve hata sayılmaz.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  try {
    if (await isUnwanted(mail)) return true;
    const { id } = await db().emailDelivery.create({
      data: {
        channel: "system",
        deliveryMode: isLive ? "smtp" : "local",
        fromAddress: sender.address,
        fromName: sender.name,
        replyTo: brand.supportEmail,
        toAddress: mail.to,
        subject: mail.subject,
        template: mail.template,
      },
    });

    try {
      const providerMessageId = isLive ? await sendBySmtp(mail) : await keepLocally(mail);
      await db().emailDelivery.update({
        where: { id },
        data: { status: "sent", sentAt: new Date(), providerMessageId },
      });
      return true;
    } catch (error) {
      await db().emailDelivery.update({
        where: { id },
        data: { status: "failed", failureCode: errorCode(error), failureMessage: String(error).slice(0, 1000) },
      });
      throw error;
    }
  } catch (error) {
    console.error(`E-posta gönderilemedi (${mail.template}):`, error);
    return false;
  }
}
