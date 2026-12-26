import "server-only";

import { mailSettings } from "@/server/mail/send";
import { hasMailServer } from "@/server/mail/server";
import { minimumKeyLength } from "@/server/reading/access-log";

/** Hangi ayarın hazır olduğu; değerlerin kendisi hiçbir yere gönderilmez. */
export const getReadiness = () => ({
  // Bu sayfaya veritabanındaki oturumla girildiği için bağlantı zaten çalışıyordur.
  database: true,
  address: Boolean(process.env.APP_URL?.trim()),
  mailServer: hasMailServer(),
  mail: mailSettings.isLive && hasMailServer(),
  reading: (process.env.READING_ACCESS_HASH_SECRET?.trim().length ?? 0) >= minimumKeyLength,
});
