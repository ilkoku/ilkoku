import {
  absolute,
  byRank,
  cards,
  forEachLimited,
  getPages,
  optional,
  plainPrice,
  request,
  SourceError,
  toIsbn,
  verified,
  visibleText,
  type ListedBook,
} from "./page";

/* Listeye karışan, kitap olmayan ürün. */
const notBooks = new Set(["712938"]);

/* Yazarı yalnız ürün sayfasında görünen, elle doğrulanmış kitaplar. */
const knownAuthors: Record<string, string> = {
  "9786257582896": "Pegem Komisyon",
  "923115": "Ramazan Yetgin",
  "930457": "Emrah Vahap Özkaraca;Zeynep Salman İçli",
};

const generalPageSize = 56;

/** Site eski Türkçe karakter kodlamasını kullanır. */
const getPage = async (url: string) => new TextDecoder("windows-1254").decode(await (await request(url)).arrayBuffer());

function parse(html: string, origin: string, size: number) {
  const [, list] = html.split(/(?=<div\b[^>]*class=["'][^"']*\bKs_ContentUrunList\b[^"']*\burunListeleDiv\b)/iu);
  if (!list) throw new SourceError("sayfa_degismis", "Liste bölümü yok");

  return cards(list.split(/<\/table>/iu)[0], 'div.Ks_UrunSatir[itemprop="itemListElement"][id]')
    .map((card): ListedBook => {
      const meta = (name: string) => card.attr(`meta[itemprop="${name}"]`, "content");
      const id = card.own("id");
      const isbn13 = toIsbn(meta("sku"));
      return {
        key: isbn13 ?? id,
        externalId: id,
        title: meta("name"),
        publisher: optional(card.attr("span.yynImg a[title]", "title")),
        isbn13,
        url: absolute(meta("url"), origin),
        image: absolute(meta("image"), origin) || undefined,
        rank: Number(meta("position")),
        price: plainPrice(meta("price")),
      };
    })
    .sort(byRank)
    .slice(0, size);
}

export const kitapSecCategory = async (url: string) => verified(parse(await getPage(url), url, 48), { atLeast: 20 });

function productAuthor(html: string) {
  const after = "Kazancınız|Kazanacağınız Puan|Sayfa Sayısı|Kitap Ebatı|Stok|Toplam Satılan|Kargo İndirimi";
  const author = visibleText(html).match(new RegExp(`(?<!\\p{L})Yazar ?: ?(.+?)(?= (?:${after}))`, "iu"))?.[1];
  return author && author.length <= 180 && !/^Yazar Adı$/iu.test(author) ? author : undefined;
}

/** Genel liste iki sayfadır ve ilk 100'e kadar alınır; yazarlar ürün sayfalarından tamamlanır. */
export async function kitapSecGeneral(url: string) {
  const found = await getPages(2, async (page) => {
    const address = url.replace(/\/\d+-6-(?=[^/]*$)/u, `/${page}-6-`);
    const books = verified(parse(await getPage(address), url, generalPageSize), { atLeast: 55 });
    return books.map((book) => ({ ...book, rank: book.rank + (page - 1) * generalPageSize }));
  });
  const books = found.filter((book) => book.rank <= 100 && !notBooks.has(book.externalId ?? ""));

  await forEachLimited(books, 6, async (book) => {
    const html = await getPage(book.url).catch(() => "");
    book.author = productAuthor(html) ?? knownAuthors[book.externalId ?? ""] ?? knownAuthors[book.key];
  });
  if (!books.some((book) => book.author)) throw new SourceError("sayfa_degismis", "Hiçbir kitabın yazarı okunamadı");
  return verified(books, { consecutive: false });
}
