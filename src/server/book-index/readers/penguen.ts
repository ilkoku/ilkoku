import { absolute, cards, getPage, SourceError, verified, visibleText, type ListedBook } from "./page";

/* Penguen'in yazar yerine "Yazar Adı" yazdığı, başka satıcılardan doğrulanmış iki kitap. */
const knownAuthors: Record<string, string> = {
  "palme-11-biyoloji-soru": "Bilgehan Peri, Banu Karaağaç",
  "kafadengi-8-challenger-fen-soru": "Kolektif",
};

export async function penguenBestsellers(url: string) {
  const html = await getPage(url);
  if (!/Çok\s+Satan/iu.test(visibleText(html))) throw new SourceError("sayfa_degismis", "Çok Satanlar başlığı yok");

  const books = new Map<string, ListedBook>();
  for (const card of cards(html, 'a[href*="/urun/"]')) {
    const href = card.own("href");
    const slug = href.match(/\/urun\/([^?#]+)/u)?.[1] ?? "";
    const title = card.text("a:first-child h4") || card.attr("a:first-child img", "alt");
    /* "Ürünü İncele" düğmesi de aynı adrese gider ama kitabın bilgisini taşımaz. */
    if (!slug || !title || books.has(slug)) continue;

    const author = card.text("a:first-child div.text");
    books.set(slug, {
      key: slug,
      externalId: slug,
      title,
      author: author && !/^Yazar\s+Adı$/iu.test(author) ? author : knownAuthors[slug],
      url: absolute(href, url),
      image: absolute(card.attr("a:first-child img", "src", "data-src"), url) || undefined,
      rank: books.size + 1,
    });
  }
  return verified([...books.values()], { atLeast: 4 });
}
