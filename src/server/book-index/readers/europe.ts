import { load } from "cheerio";

import { simplify } from "@/lib/book-index/simplify";

import {
  absolute,
  byRank,
  Card,
  cards,
  clean,
  findIsbn,
  getJson,
  getPage,
  keyFrom,
  optional,
  SourceError,
  tableRows,
  toIsbn,
  verified,
  visibleText,
  type ListedBook,
} from "./page";

/** İtalya: IBS günlük ilk 40. */
export async function ibsItaly(url: string) {
  const language = "it-IT,it;q=0.9,en;q=0.6";
  const link = 'a[data-ean][data-list="Classifica Libri - 1day"]';

  const books = cards(await getPage(url, { language }), ".cc-product-list-item.cc-product-list-item--ranking").flatMap(
    (card): ListedBook[] => {
      const isbn13 = toIsbn(card.attr(link, "data-ean"));
      if (!isbn13) return [];
      const title = `${link}[href]:not(:has(img))`;
      return [
        {
          key: isbn13,
          externalId: isbn13,
          title: card.text(title),
          author: optional(card.text("a.cc-author-name")),
          isbn13,
          url: absolute(card.attr(title, "href"), url),
          image: absolute(card.attr("img", "src", "data-src"), url) || undefined,
          rank: Number(card.text(".cc-position") || card.text(".cc-ranking-position").match(/\d+/u)?.[0]),
        },
      ];
    },
  );
  verified(books, { exactly: 40 });

  /* Yazarı listede olmayan birkaç kitabın sayfa başlığı "Kitap - Yazar - Libro - Yayınevi" biçimindedir. */
  for (const book of books.filter(({ author }) => !author)) {
    const pageTitle = new Card(await getPage(book.url, { language })).text("title");
    const end = pageTitle.lastIndexOf(" - Libro - ");
    const start = `${book.title} - `;
    if (pageTitle.startsWith(start) && end > start.length)
      book.author = pageTitle.slice(start.length, end).replaceAll(" - ", "; ");
  }
  return books;
}

/** Almanya: SPIEGEL ciltli kurgu ilk 20. */
export async function spiegelGermany(url: string) {
  const books = cards(await getPage(url, { language: "de-DE,de;q=0.9,en;q=0.6" }), "article.product-box")
    .map((card): ListedBook => {
      const link = absolute(card.attr("a.product-box__full-link", "href"), url);
      const id = link.match(/\/(a\d{8})(?:[/?#]|$)/u)?.[1] ?? "";
      return {
        key: id,
        externalId: id,
        title: card.text("div.product-box__name"),
        author: optional(card.text("div.product-box__manufacturer")),
        url: link,
        image: absolute(card.attr("img", "src"), url) || undefined,
        rank: Number(card.text("div.product-box__top-seller-number").replace("#", "")),
      };
    })
    .filter((book) => book.rank > 0)
    .sort(byRank);
  return verified(books, { exactly: 20 });
}

/** Hollanda: De Bestseller 60. Sayfa düz metin satırları olarak okunur: sıra, ad, yazar, …, ISBN. */
export async function bestseller60Netherlands(url: string) {
  const $ = load(await getPage(url, { language: "nl-NL,nl;q=0.9,en;q=0.5" }));
  $("script, style").remove();
  $("img[alt]").each((_, image) => void $(image).replaceWith(`\n${$(image).attr("alt")}\n`));
  $("*").append("\n").prepend("\n");
  const lines = $.root().text().split("\n").map(clean).filter(Boolean);

  const start = lines.findIndex((line) => simplify(line) === "toepassen");
  if (start < 0) throw new SourceError("sayfa_degismis", "Listenin başı bulunamadı");

  const books: ListedBook[] = [];
  let cursor = start;
  for (let rank = 1; rank <= 60; rank += 1) {
    const from = lines.indexOf(`${rank}`, cursor + 1);
    const to = rank < 60 ? lines.indexOf(`${rank + 1}`, from + 1) : lines.length;
    if (from < 0 || to < 0) throw new SourceError("eksik_liste", `${rank}. sıra bulunamadı`);

    const [title, author, ...rest] = lines.slice(from + 1, to);
    const isbn13 = rest.join(" ").match(/\bISBN\s*(97[89]\d{10})\b/u)?.[1];
    if (!isbn13 || !rest.some((line) => simplify(line) === simplify(title))) {
      throw new SourceError("sayfa_degismis", `${rank}. sıradaki kitabın bilgisi eksik`);
    }
    books.push({
      key: isbn13,
      externalId: isbn13,
      title,
      author,
      isbn13,
      url: `https://www.bol.com/nl/nl/s/?searchtext=${isbn13}`,
      rank,
    });
    cursor = to - 1;
  }
  return verified(books, { exactly: 60 });
}

/** Finlandiya: Kitapçılar Birliği'nin bütün biçimleri kapsayan aylık ilk 20 tablosu. */
export async function kirjakauppaliittoFinland(url: string) {
  const [table] = cards(await getPage(url, { language: "fi-FI,fi;q=0.9,en;q=0.5" }), "table").filter((card) =>
    card.text("table").toLocaleLowerCase("fi-FI").includes("myydyimmät kaikki formaatit"),
  );
  if (!table) throw new SourceError("sayfa_degismis", "Tablo bulunamadı");

  const books = tableRows(table.html, "table:first-of-type")
    .filter((cells) => cells.length >= 5 && /^\d{1,2}\.$/u.test(cells[0]))
    .map(([rank, , author, title, publisher]): ListedBook => {
      const key = keyFrom(title, author, publisher);
      return { key, externalId: key, title, author, publisher, url, rank: Number.parseInt(rank, 10) };
    })
    .sort(byRank);
  return verified(books, { exactly: 20 });
}

/** Danimarka: Pubhub haftalık e-kitap ilk 10; aynı sırayı paylaşan kitaplar olabilir. */
export async function pubhubDenmark(url: string) {
  const books = tableRows(await getPage(url, { language: "da-DK,da;q=0.9,en;q=0.5" }), "table#GridView_Bestseller")
    .filter((cells) => cells.length >= 6 && Number(cells[0]) > 0)
    .map(([rank, , title, isbn, author, publisher]): ListedBook => {
      const isbn13 = findIsbn(isbn);
      return { key: isbn13 ?? "", externalId: isbn13, title, author, publisher, isbn13, url, rank: Number(rank) };
    })
    .sort(byRank);

  verified(books, { exactly: 10, consecutive: false });
  if (books.some((book, index) => book.rank !== index + 1 && book.rank !== books[index - 1]?.rank)) {
    throw new SourceError("sira_bozuk");
  }
  return books;
}

/** İsveç: Yayıncılar Birliği'nin haftalık kurgu ilk 5'i, sayfanın geniş ekran tablosundan. */
export async function forlaggareSweden(url: string) {
  const answer = await getJson("https://forlaggare.se/wp-json/wp/v2/pages?slug=topplistor", {
    language: "sv-SE,sv;q=0.9,en;q=0.5",
  });
  const html = (answer as { content?: { rendered?: string } }[])[0]?.content?.rendered ?? "";
  const [, list = ""] = html.slice(html.indexOf("Topplista: Skönlitteratur")).split(/(?=jet-listing-grid--13066)/u);
  const [grid] = list.split("Topplista: Skönlitteratur");

  const field = ".jet-listing-dynamic-field__content";
  const books = cards(grid, "div.jet-listing-grid__item")
    .flatMap((card): ListedBook[] => {
      const headings = card.texts(`h2${field}`);
      const rank = headings.find((text) => /^[1-5]$/u.test(text));
      const author = headings.find((text) => !/^[1-5]$/u.test(text));
      const title = card.text(`h1${field}`);
      const publisher = card.text(`div${field}`);
      if (!rank || !author || !title || !publisher) return [];
      const key = keyFrom(title, author, publisher);
      return [
        {
          key,
          externalId: key,
          title,
          author,
          publisher,
          url,
          image: optional(card.attr("img", "src")),
          rank: Number(rank),
        },
      ];
    })
    .sort(byRank);
  return verified(books, { exactly: 5 });
}

/** Seçili ay ve yıl, arşivin seçim kutularında yazar; liste parça parça ayrı bir adresten gelir. */
export async function boklistaNorway(url: string) {
  const language = "nb-NO,nb;q=0.9,no;q=0.8,en;q=0.5";
  const category = "261";
  const archive = new Card(await getPage(`${url}?bookcat=${category}`, { language }));
  const year = archive.attr("select#book_detail_year option[selected]", "value");
  const month = archive.attr("select#book_detail_week option[selected]", "value");
  if (!year || !month) throw new SourceError("sayfa_degismis", "Ay seçimi bulunamadı");

  const books = new Map<string, ListedBook>();
  for (let page = 1; books.size < 50; page += 1) {
    const answer = await getJson("https://bokhandlerforeningen.no/wp-admin/admin-ajax.php", {
      language,
      headers: { Referer: url, "X-Requested-With": "XMLHttpRequest" },
      form: { action: "load_book_archive_list", bookcat: category, bookyear: year, bookweek: month, paged: `${page}` },
    });
    const before = books.size;
    for (const book of parseNorway((answer as { html?: string }).html ?? "", url)) {
      if (!books.has(book.key)) books.set(book.key, book);
    }
    if (books.size === before) break;
  }
  return verified([...books.values()].sort(byRank), { exactly: 50 });
}

/** Her kitabın bilgisi ISBN'siyle biter: "Plassering", sıra, h3 ad, h3 yazar, yayınevi, ISBN. */
function parseNorway(html: string, url: string) {
  const parts = html.split(/\b(97[89]\d{10})\b/u);
  const books: ListedBook[] = [];
  for (let index = 1; index < parts.length; index += 2) {
    const isbn13 = parts[index];
    const segment = parts[index - 1];
    const headings = [...segment.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/giu)];
    if (headings.length === 0) continue;

    const lines = (value: string) =>
      value
        .split(/<[^>]+>|\n/u)
        .map(visibleText)
        .filter(Boolean);
    const last = headings[headings.length - 1];
    const beforeTitle = lines(segment.slice(0, headings[0].index)).join(" ");
    books.push({
      key: isbn13,
      externalId: isbn13,
      title: visibleText(headings[0][1]),
      author: headings[1] && optional(visibleText(headings[1][1])),
      publisher: lines(segment.slice(last.index + last[0].length)).at(-1),
      isbn13,
      url,
      rank: Number([...beforeTitle.matchAll(/plassering\D{0,20}?(\d{1,2})\b/giu)].at(-1)?.[1]),
    });
  }
  return books;
}

const author = /(?:[A-ZÁÉÍÓÚÑÜ][^,.;]+?)/u.source;

/* ABC, yazarı düz yazı içinde anar; bugüne kadar görülen anlatım biçimleri. */
const spanishAuthor = [
  /^\s*,\s*de\s+(.+?)(?=[.;,]\s+[A-ZÁÉÍÓÚÑÜ]|\s+[A-ZÁÉÍÓÚÑÜ][\p{L}.'’-]+\s+[a-záéíóúñü]|$)/u,
  /^\.\s*Vuelve[^.]{0,180}?\bfirma\s+como\s+([^,.;]+?)(?=\s*,)/iu,
  new RegExp(`^\\.\\s*La\\s+escritora(?:\\s+[\\p{Ll}-]+)?\\s+(${author})\\s+ha\\b`, "u"),
  new RegExp(`^\\.\\s*La\\s+francesa\\s+(${author})\\s+explora\\b`, "u"),
  new RegExp(`^\\.\\s*(${author})(?:\\s+nos\\b|\\s*,\\s*autora\\b)`, "u"),
];

/** İspanya: ABC Cultural'ın haftalık kurgu ilk 10 yazısı. */
export async function abcSpain(url: string) {
  const language = "es-ES,es;q=0.9,en;q=0.5";
  const article = absolute(
    new Card(await getPage(url, { language })).attr('a[href*="/cultura/cultural/libros-vendidos-ficcion-semana-"]', "href"),
    url,
  );
  if (new URL(article || url).hostname !== "www.abc.es" || !article)
    throw new SourceError("sayfa_degismis", "Haftanın yazısı bulunamadı");

  const [, ...entries] = visibleText(await getPage(article, { language })).split(/puesto\s+(?=\d+º)/iu);
  const books = entries.flatMap((entry): ListedBook[] => {
    const found = entry.match(/^(\d+)º[^‘’]{0,120}‘([^’]+)’\s*\(([^)]+)\)/u);
    if (!found) return [];
    const [start, rank, title, publisher] = found;
    const rest = entry.slice(start.length, start.length + 500);
    const name = spanishAuthor.map((pattern) => rest.match(pattern)?.[1]).find(Boolean);
    const key = keyFrom(title, publisher);
    return [{ key, externalId: key, title, author: optional(name), publisher, url: article, rank: Number(rank) }];
  });
  const firstMentions = [...Map.groupBy(books, (book) => book.rank).values()].map(([book]) => book).sort(byRank);
  if (firstMentions.some((book) => !book.author)) throw new SourceError("sayfa_degismis", "Yazar adı okunamadı");
  return verified(firstMentions, { exactly: 10 });
}
