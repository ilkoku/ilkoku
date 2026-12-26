const dateFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", ...options });

const short = dateFormat({ dateStyle: "medium" });
const long = dateFormat({ dateStyle: "long" });
const shortWithTime = dateFormat({ dateStyle: "medium", timeStyle: "short" });
const longWithTime = dateFormat({ dateStyle: "long", timeStyle: "short" });

export const shortDate = (value: string | Date) => short.format(new Date(value));
export const shortDateTime = (value: string | Date) => shortWithTime.format(new Date(value));
export const longDate = (value: string | Date) => long.format(new Date(value));
export const dateTime = (value: string | Date) => longWithTime.format(new Date(value));

const istanbulClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Istanbul",
  dateStyle: "short",
  timeStyle: "short",
});
/** Tablo programının tarih olarak tanıdığı yazım: "2026-12-25 00:11", Türkiye saatiyle. */
export const tableTime = (value: Date) => istanbulClock.format(value);

/** `datetime-local` alanının beklediği biçim, Türkiye saatiyle. */
export const dateTimeInput = (value: Date) => istanbulClock.format(value).replace(" ", "T");

const lira = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
export const money = (amount: number) => lira.format(amount);
/** Ondalık sayının form alanındaki yazılışı: "12,5". */
export const decimalInput = (value: number) => String(value).replace(".", ",");

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toLocaleUpperCase("tr-TR");

export function excerpt(text: string | undefined, maxLength: number, fallback: string): string {
  const clean = text?.replace(/\s+/g, " ").trim() || fallback;
  return clean.length > maxLength ? `${clean.slice(0, maxLength - 3).trimEnd()}...` : clean;
}

const amount = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });
/** Dosya boyutu; 1 KB altındaki dosya da 1 KB görünür. */
export function fileSize(bytes: number): string {
  const kilobytes = Math.max(1, bytes / 1024);
  return kilobytes < 1024 ? `${amount.format(Math.round(kilobytes))} KB` : `${amount.format(kilobytes / 1024)} MB`;
}
