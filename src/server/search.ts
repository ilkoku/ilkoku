import "server-only";

/** Bundan çok i/ı harfi olan aramada bütün yazılışlar tek tek sayılmaz; o harflerin yerine her harf uyar. */
const mostSpelled = 4;

/**
 * Aranan yazının veritabanı karşılıkları. Veritabanı büyük-küçük harfi ve aksanı kendisi eşler ama
 * i ile ı'yı ayrı harf sayar ("Işıl" ile "IŞIL" tutmaz); bu yüzden ikisiyle de yazılmış halleri aranır.
 */
export function containing(query: string): { contains: string }[] {
  // % ve _ arama işareti değil, yazılan harfin kendisidir.
  const parts = query.replace(/[\\%_]/g, "\\$&").split(/[iıİI]/);
  if (parts.length - 1 > mostSpelled) return [{ contains: parts.join("_") }];
  return parts
    .slice(1)
    .reduce((spellings, part) => spellings.flatMap((text) => [`${text}i${part}`, `${text}ı${part}`]), [parts[0]])
    .map((contains) => ({ contains }));
}
