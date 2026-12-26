import {
  Card,
  cards,
  forEachLimited,
  getPage,
  optional,
  SourceError,
  turkishPrice,
  verified,
  type ListedBook,
} from "./page";

type Shop = {
  origin: string;
  language: string;
  /** Kitap kartını başlatan öğe. */
  card?: string;
  /** Yazarı listede göstermeyen mağazada ürün sayfasına bakılır. */
  authorsOnProductPage?: boolean;
};

const authorSelector = "a.a-size-small.a-link-child, .a-row.a-size-small span.a-size-small.a-color-base div";
const productAuthorSelector = 'a[href*="field-author="], a.contributorNameID';

/** Bütün Amazon mağazalarının "çok satanlar" ve "yeni çıkanlar" sayfası aynı yapıdadır: ilk 30 kitap. */
export function amazon({
  origin,
  language,
  card: cardSelector = 'div[id^="p13n-asin-index-"]',
  authorsOnProductPage,
}: Shop) {
  return async (url: string) => {
    const html = await getPage(url, { language });
    if (/automated access|captcha/iu.test(html)) throw new SourceError("engellendi", "robot denetimi");

    const books = cards(html, cardSelector).map((card): ListedBook => {
      const asin = card.html.match(/data-asin=["']([A-Z0-9]{10})["']/iu)?.[1] ?? "";
      return {
        key: asin,
        externalId: asin,
        title: card.attr("img.p13n-product-image", "alt"),
        author: optional(card.text(authorSelector).replace(/^(\[\s*yazar\s*\]|yazar\s*:)\s*/iu, "")),
        url: `${origin}/dp/${asin}`,
        image: optional(card.attr("img.p13n-product-image", "src")),
        rank: Number(card.text(".zg-bdg-text").replace("#", "")),
        price: turkishPrice(card.text(".a-color-price")),
      };
    });
    verified(books, { exactly: 30 });

    if (authorsOnProductPage) {
      await forEachLimited(
        books.filter((book) => !book.author),
        6,
        async (book) => {
          const page = await getPage(book.url, { language }).catch(() => "");
          book.author = optional(new Card(page).text(productAuthorSelector));
        },
      );
    }
    return books;
  };
}
