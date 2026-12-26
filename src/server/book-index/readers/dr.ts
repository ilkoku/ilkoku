import { absolute, Card, cards, getPage, SourceError, verified, visibleText, type ListedBook } from "./page";

const longest = (texts: string[]) => texts.sort((left, right) => right.length - left.length)[0];

/** D&R'nin "Çok Satanlar" ve "Yeni Çıkanlar" sayfaları: kırk kitap, sayfadaki sırasıyla. */
export const dr =
  ({ heading, detailsRequired }: { heading: string; detailsRequired: boolean }) =>
  async (url: string) => {
    const html = await getPage(url);
    if (!visibleText(html).includes(heading)) throw new SourceError("sayfa_degismis", `${heading} başlığı yok`);

    /* Aynı kitaba kartın içinde birkaç bağlantı gider: ilkinden sonraki kitaba kadar olan bölüm karttır. */
    const products = new Map<string, { href: string; html: string }>();
    for (const card of cards(html, 'a[href*="/kitap/"][href*="/urunno"]')) {
      const href = card.own("href");
      const id = href.match(/\/urunno(?:=|%3D)(\d+)/iu)?.[1];
      if (!id) continue;
      const known = products.get(id);
      if (known) known.html += card.html;
      else products.set(id, { href, html: card.html });
    }

    const books = [...products].map(([id, product], index): ListedBook => {
      const card = new Card(product.html);
      const authors = card.texts('a[href*="/yazar/"]');
      const publishers = card.texts('a[href*="/yayinevi/"]');
      if (detailsRequired && (authors.length === 0 || publishers.length !== 1)) {
        throw new SourceError("sayfa_degismis", `${index + 1}. kitabın yazarı veya yayınevi eksik`);
      }
      return {
        key: id,
        externalId: id,
        title: longest(card.texts('a[href*="/kitap/"][href*="/urunno"]')) ?? card.attr("img", "alt"),
        author: authors.join(";") || undefined,
        publisher: publishers.length === 1 ? publishers[0] : undefined,
        url: absolute(product.href, url),
        image: absolute(card.attr("img", "src"), url) || undefined,
        rank: index + 1,
      };
    });
    return verified(books, { exactly: 40 });
  };
