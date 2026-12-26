/** Metin düz yazıdır; eski kayıtlarda kalmış HTML etiketleri, boşluk kodları ve sahne ayracının yıldızları sayılmaz. */
export function countWords(text: string): number {
  const clean = text.replace(/<\/?[a-z][^<>]*>|&nbsp;/giu, " ");
  return clean.split(/\s+/u).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

export const readingMinutes = (words: number) => Math.ceil(words / 200);
/** Sayfa düzeni kaydedilmemiş metnin kitapta tutacağı yaklaşık yer. */
export const estimatedPages = (words: number) => Math.max(1, Math.ceil(words / 280));
