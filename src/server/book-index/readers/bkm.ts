import {
  absolute,
  cards,
  clean,
  getJson,
  getPage,
  optional,
  SourceError,
  toIsbn,
  turkishPrice,
  verified,
  type ListedBook,
} from "./page";

type Item = Partial<
  Record<"product_code" | "product_id" | "title" | "link" | "image" | "sale_price" | "brand" | "writer" | "gtin", unknown>
>;

const string = (value: unknown) => (typeof value === "string" ? clean(value) : "");

/** BKM'nin çok satanlar sayfası sıralamayı bu adresten, seçilen döneme göre alır. */
export const bkmBestsellers = (span: "week" | "month" | "year") => async () => {
  const answer = await getJson(`https://bkm-best.wawlabs.com/top_sellers?span=${span}`);
  const items = (answer as { res?: Item[] } | null)?.res;
  if (!Array.isArray(items)) throw new SourceError("sayfa_degismis", "Liste alanı yok");

  const books = items.slice(0, 100).map((item, index): ListedBook => {
    const isbn13 = toIsbn(item.gtin);
    const link = string(item.link);
    return {
      key: isbn13 ?? (string(item.product_code) || string(item.product_id) || link),
      externalId: optional(string(item.product_id)),
      title: string(item.title),
      author: optional(string(item.writer)),
      publisher: optional(string(item.brand)),
      isbn13,
      url: link.startsWith("https://bkmkitap.com/") ? link : "",
      image: optional(string(item.image)),
      rank: index + 1,
      price: turkishPrice(string(item.sale_price)),
    };
  });
  return verified(books, { exactly: 100 });
};

export async function bkmNewReleases(url: string) {
  const books = cards(await getPage(url), "div.product-item.product-item-catalog").map((card, index): ListedBook => {
    const id = card.html.match(/\baddToCart\(\s*(\d+)\s*,/iu)?.[1] ?? "";
    return {
      key: id,
      externalId: id,
      title: card.text("a.product-title"),
      author: optional(card.text("a.model-title")),
      publisher: optional(card.text("a.brand-title")),
      url: absolute(card.attr("a.product-title", "href"), url),
      image: absolute(card.attr("img[data-src]", "data-src"), url) || undefined,
      rank: index + 1,
      price: turkishPrice(card.text("span.product-price")),
    };
  });
  return verified(books.slice(0, 100), { atLeast: 8 });
}
