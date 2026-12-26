import { absolute, cards, findIsbn, getPage, SourceError, verified, type ListedBook } from "./page";

/** Etiket sayfası satışa göre sıralanmış istenir; sıralama uygulanmadıysa liste çok satanlar listesi değildir. */
export async function imgeBestsellers(url: string) {
  const html = await getPage(url);
  if (!/sort_type:["']7["']/u.test(html)) throw new SourceError("sayfa_degismis", "Satış sıralaması uygulanmamış");

  const books = new Map<string, ListedBook>();
  for (const card of cards(html, 'a[href*="/urun/"]:has(> img:first-child)')) {
    const href = card.own("href");
    const link = absolute(href, url);
    const isbn13 = findIsbn(href) ?? findIsbn(card.attr("img", "alt")) ?? "";
    if (books.has(link)) continue;

    const authors = card.texts('a[href^="/kisi/"]');
    const publisher = card.text('a[href^="/uretici/"] span');
    if (!isbn13 || authors.length === 0 || !publisher)
      throw new SourceError("sayfa_degismis", `${books.size + 1}. kitabın bilgisi eksik`);
    books.set(link, {
      key: isbn13,
      externalId: isbn13,
      title: card.attr("h5[title]", "title"),
      author: authors.join(";"),
      publisher,
      isbn13,
      url: link,
      image: absolute(card.attr("img", "src"), url) || undefined,
      rank: books.size + 1,
    });
  }
  return verified([...books.values()].slice(0, 100), { atLeast: 20 });
}
