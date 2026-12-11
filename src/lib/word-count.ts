/**
 * İlkOku'nun tek kelime sayacı. Yazar ekranı, eser sayfası, okuyucu, editör
 * ve yayınevi listeleri aynı metin için aynı sayıyı göstermeli.
 *
 * Bölüm metni düz metindir; eski kayıtlarda kalmış olabilecek HTML
 * etiketleri ve &nbsp; boşluk sayılır. Yalnız gerçek etiket biçimi
 * (`<p>`, `</em>`, `<br/>`) atılır; "a < b" gibi düz metin korunur.
 */
const HTML_TAG = /<\/?[a-z][^<>]*>/giu;
const NBSP = /&nbsp;| /giu;

export function countWords(value: string | null | undefined): number {
  if (!value) {
    return 0;
  }

  const normalized = value.replace(HTML_TAG, " ").replace(NBSP, " ").trim();

  return normalized ? normalized.split(/\s+/u).length : 0;
}
