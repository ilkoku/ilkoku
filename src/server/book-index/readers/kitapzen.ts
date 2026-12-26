import { absolute, cards, getPage, getPages, optional, plainPrice, toIsbn, verified, type ListedBook } from "./page";

/* Kitap Ambarı'nın listede yazar yazmadığı, ISBN'leriyle doğrulanmış iki kitap. */
const knownAuthors: Record<string, string> = {
  "9786258992090": "Ebru Asya",
  "9786258483239": "Yasemin Tuzcu Şahin",
};

const pageSize = 20;

/** Kitapzen ile Kitap Ambarı aynı mağaza yazılımını kullanır. */
function parse(html: string, origin: string, offset = 0) {
  return cards(html, "div.Product_b[data-prd-id][data-prd-barcode]")
    .slice(0, pageSize)
    .map((card, index): ListedBook => {
      const id = card.own("data-prd-id");
      const isbn13 = toIsbn(card.own("data-prd-barcode"));
      return {
        key: isbn13 ?? id,
        externalId: id,
        title: card.text("div.name > a"),
        author: optional(card.text("div.writer > a")) ?? (isbn13 && knownAuthors[isbn13]),
        publisher: optional(card.text("div.publisher > a")),
        isbn13,
        url: absolute(card.attr("div.name > a", "href"), origin),
        image: absolute(card.attr("img.prd_img", "data-src"), origin) || undefined,
        rank: offset + index + 1,
        price: plainPrice(card.attr("span.price_sale", "data-price")),
      };
    });
}

/** İlk 100: yirmişer kitaplık beş sayfa. */
export async function kitapzenBestsellers(url: string) {
  const address = new URL(url);
  const books = await getPages(5, async (page) => {
    address.searchParams.set("page", `${page}`);
    return parse(await getPage(address.toString()), url, (page - 1) * pageSize);
  });
  return verified(books, { atLeast: 75, consecutive: false });
}

export const kitapzenNewReleases = async (url: string) => verified(parse(await getPage(url), url), { atLeast: 15 });

export const kitapAmbariBestsellers = async (url: string) =>
  verified(
    await getPages(5, async (page) => parse(await getPage(`${url}?mod_id=41&page=${page}`), url, (page - 1) * pageSize)),
    { exactly: 100 },
  );
