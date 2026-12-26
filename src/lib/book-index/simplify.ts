/** Kitap adlarını ve yazarları karşılaştırmak için yalın hâle getirir: harf büyüklüğü ve noktalama önemsizdir. */
export const simplify = (value: string) =>
  value
    .normalize("NFKC")
    .toLocaleLowerCase("tr-TR")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
