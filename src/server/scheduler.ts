import "server-only";

import { timingSafeEqual } from "node:crypto";

const minimumLength = 32;

/** Kendi anahtarı tanımlı değilse yazar özetinin anahtarı geçerlidir; canlı sunucuda yalnız o vardır. */
const readSecret = () =>
  process.env.EMAIL_OPERATIONS_SECRET?.trim() || process.env.WRITER_DAILY_SUMMARY_SECRET?.trim() || "";

/** Zamanlanmış işlerin anahtarı tanımlı mı? */
export const hasSchedulerSecret = () => readSecret().length >= minimumLength;

/** İsteği, anahtarı bilen zamanlayıcı mı yolladı? */
export function isScheduler(request: Request) {
  const expected = Buffer.from(`Bearer ${readSecret()}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  return hasSchedulerSecret() && expected.length === given.length && timingSafeEqual(expected, given);
}
