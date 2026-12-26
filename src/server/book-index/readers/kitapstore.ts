import {
  absolute,
  Card,
  cards,
  findIsbn,
  forEachLimited,
  getPage,
  getPages,
  SourceError,
  turkishPrice,
  verified,
  type ListedBook,
} from "./page";

const pageSize = 25;

/* Çok satanlara karışan bir dergi ve bir defter. */
const notBooks = new Set(["776749", "773082"]);

/* KitapStore'un yazarını yazmadığı, ISBN'siyle doğrulanmış kitap. */
const knownAuthors: Record<string, string> = { "9789754293982": "Bülent Kandiller, Aysun Velioğlu" };

function parse(html: string, heading: string, offset: number) {
  const parts = html.split(
    new RegExp(`<div\\b[^>]*class=["'][^"']*\\bIcBaslik\\b[^"']*["'][^>]*>\\s*${heading}\\s*</div>`, "iu"),
  );
  if (parts.length < 2) throw new SourceError("sayfa_degismis", "Liste başlığı yok");

  const books = cards(
    parts.at(-1) ?? "",
    'ul.IslemliL:first-of-type li[itemtype="http://schema.org/Book"][id^="Urun-"]',
  ).map((card, index): ListedBook => {
    const id = card.own("id").replace("Urun-", "");
    const href = card.attr('.UrunAdi a[itemprop="url"]', "href");
    return {
      key: id,
      externalId: id,
      title: card.names('.UrunAdi a[itemprop="url"]')[0] ?? "",
      author: card.names(".KisiAdi a")[0],
      publisher: card.names(".FirmaAdi a")[0],
      url: href.includes(`/urun/${id}/`) ? absolute(href, "https://www.kitapstore.com") : "",
      image: absolute(card.attr('img[itemprop="image"]', "src"), "https://www.kitapstore.com") || undefined,
      rank: Number(card.text("div.No")) || offset + index + 1,
      price: turkishPrice(card.attr('meta[itemprop="price"]', "content")),
    };
  });
  return verified(books, { exactly: pageSize, consecutive: false });
}

/** Listede yazarı olmayan birkaç kitabın yazarı ve ISBN'si ürün sayfasından alınır. */
async function withAuthors(books: ListedBook[]) {
  const unknown = books.filter((book) => !book.author);
  if (unknown.length > 8) throw new SourceError("sayfa_degismis", `${unknown.length} kitabın yazarı yok`);

  await forEachLimited(unknown, 3, async (book) => {
    const html = await getPage(book.url);
    book.isbn13 = findIsbn(new Card(html).text('span[itemprop="isbn"]').replace(/[\s-]/gu, ""));
    /* Sayfanın altındaki "ilgili ürünler" başka kitapların yazarlarını taşır. */
    const [product] = html.split(/<div\b[^>]*class=["'][^"']*\bKisiAdi\b/iu);
    book.author =
      new Card(product).names('a[href^="/kisi/"][itemprop="url"]').join(", ") ||
      (book.isbn13 && knownAuthors[book.isbn13]) ||
      undefined;
    if (!book.author && !book.isbn13) throw new SourceError("sayfa_degismis", `${book.rank}. kitabın yazarı ve ISBN'si yok`);
  });
  return books;
}

const readPages = (url: string, heading: string) =>
  getPages(4, async (page) => parse(await getPage(url.replace(/\d+$/u, `${page}`)), heading, (page - 1) * pageSize));

/** Aynı sırayı paylaşan kitaplar olabilir; sıra ya aynı kalır ya da bir artar. */
export async function kitapStoreBestsellers(url: string) {
  const books = verified(await readPages(url, "ÇOK\\s+SATANLAR"), { exactly: 100, consecutive: false });
  const steps = books.map((book, index) => book.rank - (books[index - 1]?.rank ?? 0));
  if (steps[0] !== 1 || steps.some((step) => step !== 0 && step !== 1)) throw new SourceError("sira_bozuk");
  return withAuthors(books.filter((book) => !notBooks.has(book.key)));
}

export const kitapStoreNewReleases = async (url: string) =>
  withAuthors(verified(await readPages(url, "YENİ\\s+ÇIKANLAR"), { exactly: 100 }));
