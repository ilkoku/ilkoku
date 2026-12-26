import { absolute, cards, getPage, optional, SourceError, verified, type ListedBook } from "./page";

const origin = "https://www.remzi.com.tr";

/* Remzi'nin yazar yazmadığı, ISBN'leriyle doğrulanmış iki ortak yapıt. */
const knownAuthors: Record<string, string> = {
  "/kitap/sevimli-cikartmali-neseli-kafeler": "Kolektif",
  "/kitap/sevimli-cikartmali-neseli-yuvalar": "Kolektif",
};

/** Ana sayfadaki "Çok Satanlar" sütununun Türkçe kitapları. */
export async function remziBestsellers(url: string) {
  const books = cards(await getPage(url), "ol.turkish-books > li").flatMap((card, index): ListedBook[] => {
    const href = card.attr("a.book-name", "href");
    if (!href) return [];
    return [
      {
        key: href,
        title: card.text("a.book-name"),
        author: optional(card.text('a[href^="/yazar/"] h4')),
        publisher: card.text("span").match(/\(([^()]+)\)$/u)?.[1],
        url: absolute(href, origin),
        rank: index + 1,
      },
    ];
  });
  return verified(books, { atLeast: 10, consecutive: false });
}

export async function remziNewReleases(url: string) {
  const html = await getPage(url);
  const start = html.search(/<h3\b[^>]*>\s*En\s+Yeniler\s*<\/h3>/iu);
  if (start < 0) throw new SourceError("sayfa_degismis", "En Yeniler başlığı yok");
  const [list] = html.slice(start).split(/<div\b[^>]*class=["'][^"']*\bpagination\b/iu);

  const books = cards(list, 'div[class="book"]').map((card, index): ListedBook => {
    const href = card.attr('h4 a[href^="/kitap/"]', "href");
    return {
      key: href,
      title: card.text('h4 a[href^="/kitap/"]'),
      author: optional(card.text('a[href^="/yazar/"] h4')) ?? knownAuthors[href],
      url: absolute(href, origin),
      image: absolute(card.attr(".book-image img", "src"), origin) || undefined,
      rank: index + 1,
    };
  });
  return verified(books, { atLeast: 10 });
}
