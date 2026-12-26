import "server-only";

import { ageGate } from "@/content/reader";
import { AccountError } from "@/server/account/error";

/** İlkOku'ya üye olunabilecek en küçük yaş. */
export const minimumAge = 13;
export const adultAge = 18;
const oldestAge = 120;

const yearsAgo = (years: number) => {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear() - years);
  return date;
};

/** Formdaki doğum tarihini okur; geçersizse nedenini söyler. */
export function readBirthDate(value: string): Date {
  const date = new Date(`${value}T00:00:00Z`);
  // "2010-02-31" gibi olmayan bir gün sessizce başka bir güne kaymasın.
  const isReal = !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  if (!isReal || date > new Date() || date < yearsAgo(oldestAge)) throw new AccountError(ageGate.birth.invalid, "birth-date");
  return date;
}

export const isOldEnough = (birthDate: Date) => birthDate <= yearsAgo(minimumAge);
