import { gunzipSync } from "node:zlib";

import {
  absolute,
  byRank,
  Card,
  cards,
  clean,
  getJson,
  getPage,
  keyFrom,
  optional,
  request,
  SourceError,
  tableRows,
  toIsbn,
  verified,
  visibleText,
  type ListedBook,
} from "./page";

type RakutenBook = {
  id?: string | number;
  rank?: string | number;
  title?: string;
  author?: string | (string | null)[];
  publisher?: string;
  isbn_jan?: string;
  image_url?: string;
  url?: string;
};

/** Japonya: Rakuten Books haftalık ilk 30. */
export async function rakutenJapan(url: string) {
  const answer = (await getJson(url, { language: "ja-JP,ja;q=0.9,en;q=0.6" })) as {
    genre_id?: string;
    data?: RakutenBook[];
  };
  if (answer.genre_id !== "001" || !Array.isArray(answer.data)) throw new SourceError("sayfa_degismis", "Kitap listesi yok");

  const books = answer.data.map((item): ListedBook => {
    const isbn13 = toIsbn(item.isbn_jan);
    const id = clean(`${item.id ?? ""}`);
    return {
      key: isbn13 ?? (id || clean(item.url)),
      externalId: optional(id) ?? isbn13,
      title: clean(item.title),
      author: optional([item.author].flat().map(clean).filter(Boolean).join("; ")),
      publisher: optional(item.publisher),
      isbn13,
      url: clean(item.url),
      image: optional(item.image_url),
      rank: Number(item.rank),
    };
  });
  return verified(books, { exactly: 30 });
}

type KyoboBook = Partial<Record<"cmdtName" | "chrcName" | "pbcmName" | "cmdtCode" | "saleCmdtid" | "imgPath", string>> & {
  prstRnkn?: string | number;
};

/** Güney Kore: Kyobo haftalık ilk 20. Yanıt, başlığında belirtilmeden sıkıştırılmış gelebilir. */
export async function kyoboKorea(url: string) {
  const response = await request(url, {
    language: "ko-KR,ko;q=0.9,en;q=0.7",
    accept: "application/json,text/plain,*/*",
    headers: { Referer: "https://store.kyobobook.co.kr/bestseller/online/weekly/domestic?page=1&pcMode=on" },
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  const zipped = bytes[0] === 0x1f && bytes[1] === 0x8b;

  let rows: KyoboBook[] | undefined;
  try {
    rows = JSON.parse((zipped ? gunzipSync(bytes) : bytes).toString("utf8")).data.bestSeller;
  } catch {
    throw new SourceError("sayfa_degismis", "JSON okunamadı");
  }

  const books = (rows ?? []).map((item): ListedBook => {
    const id = clean(item.saleCmdtid);
    return {
      key: id,
      externalId: id,
      title: clean(item.cmdtName),
      author: optional(item.chrcName),
      publisher: optional(item.pbcmName),
      isbn13: toIsbn(item.cmdtCode),
      url: `https://product.kyobobook.co.kr/detail/${id}`,
      image: optional(item.imgPath),
      rank: Number(item.prstRnkn),
    };
  });
  return verified(books, { exactly: 20 });
}

/** Avustralya: Readings her ay ilk 20'sini bir yazıyla duyurur; en yeni yazı haber sayfalarından bulunur. */
export async function readingsAustralia(url: string) {
  const language = "en-AU,en;q=0.9";
  const pages = [url, "https://www.readings.com.au/news/categories/non-fiction"];
  let article = "";
  for (const page of pages) {
    const href = (await getPage(page, { language })).match(
      /href=["']([^"']*\/news\/our-[a-z]+-20\d{2}-bestsellers)["']/iu,
    )?.[1];
    article = absolute(href ?? "", url);
    if (article) break;
  }
  if (!article) throw new SourceError("sayfa_degismis", "Ayın yazısı bulunamadı");

  const books = cards(await getPage(article, { language }), "p:has(> strong:first-child)")
    .flatMap((card): ListedBook[] => {
      const rank = card.text("p:first-child > strong").match(/^(\d{1,2})\.$/u)?.[1];
      if (!rank) return [];
      const href = card.attr('a[href*="/product/"]', "href");
      const isbn13 = toIsbn(href.match(/\/product\/(\d{13})\//u)?.[1]);
      return [
        {
          key: isbn13 ?? "",
          externalId: isbn13,
          title: card.text('a[href*="/product/"]'),
          author: card.text("p:first-child").match(/\sby\s+(.+)$/iu)?.[1],
          isbn13,
          url: absolute(href, url),
          rank: Number(rank),
        },
      ];
    })
    .sort(byRank);
  return verified(books, { exactly: 20 });
}

/** Kanada: The Globe and Mail'in haftalık ciltli kurgu ilk 10 tablosu. */
export async function globeAndMailCanada(url: string) {
  const language = "en-CA,en;q=0.9";
  const prefix = "/culture/books/bestsellers/article-the-globe-and-mail-bestsellers-for-the-week-of-";
  const article = absolute(new Card(await getPage(url, { language })).attr(`a[href*="${prefix}"]`, "href"), url);
  if (!article.startsWith("https://www.theglobeandmail.com/"))
    throw new SourceError("sayfa_degismis", "Haftanın yazısı bulunamadı");

  const [, section] = (await getPage(article, { language })).split(/<h3\b[^>]*>\s*Hardcover Fiction:/iu);
  if (!section) throw new SourceError("sayfa_degismis", "Hardcover Fiction başlığı yok");

  const [table = ""] = section.match(/<table\b[\s\S]*?<\/table>/iu) ?? [];
  const books = tableRows(table, "table")
    .filter((cells) => cells.length >= 4 && visibleText(cells[0]).toLowerCase() !== "rank")
    .map(([rank, title, author, publisher]): ListedBook => {
      const key = keyFrom(title, author, publisher);
      return { key, externalId: key, title, author, publisher, url: article, rank: Number(rank) };
    })
    .sort(byRank);
  return verified(books, { exactly: 10 });
}
