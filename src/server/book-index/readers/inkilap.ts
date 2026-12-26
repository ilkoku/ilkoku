import { absolute, cards, getPage, getPages, optional, toIsbn, turkishPrice, verified, type ListedBook } from "./page";

const pageSize = 20;

function parse(html: string, origin: string, offset = 0) {
  return cards(html, "div.productBox[data-barcode]")
    .slice(0, pageSize)
    .map((card, index): ListedBook => {
      const barcode = card.own("data-barcode");
      const id = card.html.match(/\bdata-productid=["'](\d+)["']/iu)?.[1];
      const name = card.text("p.item-product-name > a");
      /* İnkılâp başlığı "Kitap | Yazar" biçiminde yazar. */
      const split = name.lastIndexOf(" | ");
      const href = card.attr("p.item-product-name > a", "href");
      return {
        key: barcode || id || href,
        externalId: id,
        title: split > 0 ? name.slice(0, split).trim() : name,
        author: split > 0 ? optional(name.slice(split + 3)) : undefined,
        publisher: optional(card.text("p.item-product-brand > a")),
        isbn13: toIsbn(barcode),
        url: absolute(href, origin),
        image: absolute(card.attr("img.item-product-image", "src"), origin) || undefined,
        rank: offset + index + 1,
        price: turkishPrice(card.text("span.salePrice")),
      };
    });
}

/** İlk 100: yirmişer kitaplık beş sayfa. */
export const inkilapBestsellers = async (url: string) =>
  verified(
    await getPages(5, async (page) =>
      parse(await getPage(page === 1 ? url : `${url}/sayfa/${page}`), url, (page - 1) * pageSize),
    ),
    { atLeast: 75, consecutive: false },
  );

export const inkilapNewReleases = async (url: string) => verified(parse(await getPage(url), url), { atLeast: 15 });
