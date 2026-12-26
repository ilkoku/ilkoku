import {
  absolute,
  Card,
  cards,
  forEachLimited,
  getPage,
  optional,
  SourceError,
  toIsbn,
  verified,
  visibleText,
  type ListedBook,
} from "./page";

const pageSize = 30;

function parse(html: string, origin: string, offset = 0) {
  return cards(html, "div.card-product")
    .flatMap((card, index): ListedBook[] => {
      const id = card.html.match(/\baddCart\(\s*(\d+)\s*,\s*["']card["']\s*\)/iu)?.[1];
      const title = card.attr("a.c-p-i-link", "title");
      if (!id || !title) return [];
      return [
        {
          key: id,
          externalId: id,
          title,
          url: absolute(card.attr("a.c-p-i-link", "href"), origin),
          image: absolute(card.attr("img.img-auto", "data-src"), origin) || undefined,
          rank: offset + index + 1,
        },
      ];
    })
    .slice(0, pageSize);
}

/** "Yazar: …" gibi etiketli bir satırın değeri; bağlantıysa adı, değilse satırın kalanı. */
function labelled(html: string, label: string) {
  const start = html.search(new RegExp(`(?<!\\p{L})${label}\\s*:`, "u"));
  if (start < 0) return undefined;
  const rest = html.slice(start).replace(/^[^:]*:\s*/u, "");
  return optional(
    /^<a\b/iu.test(rest) ? new Card(rest).text("a") : visibleText(rest.match(/^(?:<[^>]+>\s*)*[^<\r\n]+/u)?.[0] ?? ""),
  );
}

/** Liste yalnız kitabın adını verir; yazar, yayınevi ve ISBN ürün sayfasındadır. */
async function withDetails(books: ListedBook[]) {
  await forEachLimited(books, 6, async (book) => {
    const html = await getPage(book.url);
    book.author = labelled(html, "Yazar");
    book.publisher = labelled(html, "Yayınevi");
    book.isbn13 = toIsbn(visibleText(html).match(/\bBarkod\s*:\s*(97[89][\d-]{10,20})/iu)?.[1]);
    if (!book.isbn13 && !book.author) throw new SourceError("sayfa_degismis", `${book.rank}. kitabın yazarı ve ISBN'si yok`);
    book.key = book.isbn13 ?? book.key;
  });
  return books;
}

export async function kitaplarSepetteBestsellers(url: string) {
  const books: ListedBook[] = [];
  for (let page = 1; books.length < 100; page += 1) {
    const found = parse(await getPage(page === 1 ? url : `${url}?etiket=3&sayfa=${page}`), url, books.length);
    books.push(...found);
    if (found.length < pageSize) break;
  }
  const rule = { atLeast: 60 };
  return verified(await withDetails(verified(books.slice(0, 100), rule)), rule);
}

/** Ana sayfadaki "Yeni Çıkanlar" bölümü, "Çok Satanlar" başlığına kadar. */
export async function kitaplarSepetteNewReleases(url: string) {
  const html = await getPage(url);
  const heading = (title: string) =>
    new RegExp(`<div\\b[^>]*class=["'][^"']*\\bp-g-m-h-i-title\\b[^"']*["'][^>]*>\\s*${title}\\s*</div>`, "iu");
  const [, list] = html.split(heading("Yeni\\s+Çıkanlar"));
  const [section, after] = list?.split(heading("Çok\\s+Satanlar")) ?? [];
  if (after === undefined) throw new SourceError("sayfa_degismis", "Yeni Çıkanlar bölümü yok");

  const rule = { atLeast: 8 };
  return verified(await withDetails(verified(parse(section, url), rule)), rule);
}
