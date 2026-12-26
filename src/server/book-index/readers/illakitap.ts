import { absolute, cards, getPage, optional, toIsbn, verified, type ListedBook } from "./page";

/* Listeye karışan süreli yayın. */
const notBooks = new Set(["941554"]);

export const illaKitap = (atLeast: number) => async (url: string) => {
  const books = cards(await getPage(url), 'div[data-prd-barcode][class*="Product_"]').flatMap((card): ListedBook[] => {
    const id = card.own("class").match(/\bProduct_(\d+)\b/u)?.[1];
    if (!id || notBooks.has(id)) return [];
    const isbn13 = toIsbn(card.own("data-prd-barcode"));
    return [
      {
        key: isbn13 ?? id,
        externalId: id,
        title: card.text("div.name > a"),
        author: optional(card.text("div.writer")),
        publisher: optional(card.text("div.publisher")),
        isbn13,
        url: absolute(card.attr("div.name > a", "href"), url),
        image: absolute(card.attr("img.prd_img", "data-src", "src"), url) || undefined,
        rank: 0,
      },
    ];
  });
  return verified(
    books.slice(0, 100).map((book, index) => ({ ...book, rank: index + 1 })),
    { atLeast },
  );
};
