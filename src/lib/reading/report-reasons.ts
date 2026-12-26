/** Yorum bildirirken seçilen nedenler; seçim denetim kaydında bu anahtarla durur. */
export const reportReasons = {
  insult: "Hakaret, taciz ya da nefret söylemi",
  personal: "Kişisel bilgi paylaşımı",
  adult: "Uygunsuz ya da cinsel içerik",
  spoiler: "Sürprizbozan",
  spam: "Reklam ya da spam",
  other: "Başka bir neden",
} as const;

export type ReportReason = keyof typeof reportReasons;

export const isReportReason = (value: unknown): value is ReportReason =>
  typeof value === "string" && Object.hasOwn(reportReasons, value);
