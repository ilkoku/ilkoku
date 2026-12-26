import { absolute, cards, getPage, getPages, optional, turkishPrice, verified, type ListedBook } from "./page";

/* Listeye karışan, kitap olmayan ürünler. */
const notBooks = new Set([
  "/3-in-1-puzzle",
  "/ntt-magnum-jel-kalem-hediyeli-6-li-defter-love",
  "/ntt-magnum-jel-kalem-hediyeli-6-li-defter-geometri",
  "/kuromi-1006-10-renk-tukenmez-kalem",
  "/note-the-time-2li-defter-set-soft-pastel-buyuk-ve-kucuk-cizgisiz",
  "/kenko-kk-613d-dijital-kucuk-masa-araba-saati-alarm-kronometre",
  "/canli-cicek-kitap-ayraci",
  "/testttttttt",
]);

function parse(html: string, origin: string) {
  const [catalog] = html.split(/<div\b[^>]*class=["'][^"']*folder-products-bottom/iu);

  return cards(catalog, 'div[id^="catalog"] div.product-item:not([class^="product-item"])').flatMap((card): ListedBook[] => {
    const href = card.attr("a.product-title", "href");
    if (!href || notBooks.has(href)) return [];
    return [
      {
        key: href,
        title: card.text("a.product-title"),
        author: optional(card.text("a.model-title")),
        publisher: optional(card.text("a.brand-title")),
        url: absolute(href, origin),
        image: absolute(card.attr("img[data-src]", "data-src"), origin) || undefined,
        rank: 0,
        price: turkishPrice(card.text("span.product-price")),
      },
    ];
  });
}

/** Sayfa sayfa okunur; kitap olmayan ürünler ayıklandıktan sonra sıra yeniden verilir. */
export const kitapsepeti =
  ({ pages, books: size, atLeast }: { pages: number; books: number; atLeast: number }) =>
  async (url: string) => {
    const books = await getPages(pages, async (page) => parse(await getPage(page === 1 ? url : `${url}?pg=${page}`), url));
    return verified(
      books.slice(0, size).map((book, index) => ({ ...book, rank: index + 1 })),
      { atLeast },
    );
  };
