import { createHash } from "node:crypto";

import { load, type CheerioAPI } from "cheerio";

import { simplify } from "@/lib/book-index/simplify";

/** Bir satış kanalının listesinde görünen kitap. */
export type ListedBook = {
  /** Kitabı o kanalda tanıtan değişmez anahtar: ISBN, ürün numarası veya adres. */
  key: string;
  externalId?: string;
  title: string;
  author?: string;
  publisher?: string;
  isbn13?: string;
  url: string;
  image?: string;
  rank: number;
  /** Kuruş cinsinden. */
  price?: bigint;
};

export type SourceProblem =
  | "ulasilamadi"
  | "engellendi"
  | "sayfa_degismis"
  | "eksik_liste"
  | "sira_bozuk"
  | "yinelenen_kitap";

/** Liste okunamadı; `problem` yönetim ekranında açıklanır, `detail` teknik ipucudur. */
export class SourceError extends Error {
  constructor(
    readonly problem: SourceProblem,
    readonly detail = "",
  ) {
    super(detail ? `${problem}: ${detail}` : problem);
  }
}

type RequestOptions = {
  language?: string;
  accept?: string;
  headers?: Record<string, string>;
  form?: Record<string, string>;
};

export async function request(
  url: string,
  { language = "tr-TR,tr;q=0.9,en;q=0.5", accept, headers, form }: RequestOptions = {},
) {
  let response: Response;
  try {
    response = await fetch(url, {
      method: form ? "POST" : "GET",
      body: form && new URLSearchParams(form),
      cache: "no-store",
      headers: {
        Accept: accept ?? "text/html,application/xhtml+xml",
        "Accept-Language": language,
        "User-Agent": "IlkOkuBookIndex/0.1 (+https://ilkoku.com)",
        ...headers,
      },
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new SourceError("ulasilamadi", "");
  }
  if (response.ok) return response;
  throw new SourceError([401, 403, 429].includes(response.status) ? "engellendi" : "ulasilamadi", `HTTP ${response.status}`);
}

export const getPage = async (url: string, options?: RequestOptions) => (await request(url, options)).text();

export async function getJson(url: string, options?: RequestOptions): Promise<unknown> {
  const response = await request(url, { accept: "application/json,text/plain,*/*", ...options });
  try {
    return await response.json();
  } catch {
    throw new SourceError("sayfa_degismis", "JSON okunamadı");
  }
}

/** Arka arkaya sayfaları sırayla okur; siteyi aynı anda birçok istekle yormaz. */
export async function getPages<Result>(count: number, read: (page: number) => Promise<Result[]>) {
  const results: Result[] = [];
  for (let page = 1; page <= count; page += 1) results.push(...(await read(page)));
  return results;
}

/** Ürün sayfalarını sınırlı sayıda aynı anda açarak eksik bilgiyi tamamlar. */
export async function forEachLimited<Item>(items: Item[], limit: number, work: (item: Item) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) await work(item);
    }),
  );
}

export const clean = (value?: string | null) => (value ?? "").replace(/\s+/gu, " ").trim();

/** Boş metni "yok" sayar. */
export const optional = (value?: string | null) => clean(value) || undefined;

/** Kaynağın içindeki metin, betik ve biçim kuralları olmadan. */
export function visibleText(html: string) {
  const $ = load(html);
  $("script, style").remove();
  $("*").append(" ");
  return clean($.root().text());
}

export const findIsbn = (value?: string | null) => value?.match(/(?<!\d)97[89]\d{10}(?!\d)/u)?.[0];

/** Tireli yazılmış ISBN'yi de tanır; ISBN değilse boş döner. */
export function toIsbn(value: unknown) {
  const digits = typeof value === "string" ? value.replace(/\D/gu, "") : "";
  return /^97[89]\d{10}$/u.test(digits) ? digits : undefined;
}

const toMinor = (amount: number) => (Number.isFinite(amount) && amount >= 0 ? BigInt(Math.round(amount * 100)) : undefined);

/** "1.234,50 TL" biçimindeki fiyatı kuruşa çevirir. */
export function turkishPrice(value?: string) {
  const plain = clean(value)
    .replace(/\s*TL$/iu, "")
    .replaceAll(".", "")
    .replace(",", ".");
  return /^\d+(\.\d{1,2})?$/u.test(plain) ? toMinor(Number(plain)) : undefined;
}

/** "1234.50" biçimindeki veya sayı olarak verilen fiyatı kuruşa çevirir. */
export function plainPrice(value: unknown) {
  if (typeof value === "number") return toMinor(value);
  return typeof value === "string" && /^\d+(\.\d{1,2})?$/u.test(value.trim()) ? toMinor(Number(value)) : undefined;
}

/** Bir liste kartı: içinden seçiciyle metin ve nitelik okunur. */
export class Card {
  private readonly $: CheerioAPI;

  constructor(readonly html: string) {
    this.$ = load(html, {}, false);
  }

  /** Kartı başlatan öğenin niteliği. */
  own(name: string) {
    return clean(this.$.root().children().first().attr(name));
  }
  text(selector: string) {
    return clean(this.$(selector).first().text());
  }
  texts(selector: string) {
    return [
      ...new Set(
        this.$(selector)
          .toArray()
          .map((element) => clean(this.$(element).text())),
      ),
    ].filter(Boolean);
  }
  /** Kısaltılmış bağlantılarda tam ad `title` niteliğindedir. */
  names(selector: string) {
    const elements = this.$(selector)
      .toArray()
      .map((element) => this.$(element));
    return [...new Set(elements.map((element) => clean(element.attr("title")) || clean(element.text())))].filter(Boolean);
  }
  attr(selector: string, ...names: string[]) {
    const element = this.$(selector).first();
    return names.map((name) => clean(element.attr(name))).find(Boolean) ?? "";
  }
}

/**
 * Sayfayı kartlara böler. Her kart, seçiciye uyan öğeden bir sonrakinin başladığı yere kadardır;
 * böylece kitabın bilgisi kartı başlatan öğenin dışına taşsa da kaçmaz.
 */
export function cards(html: string, selector: string) {
  const $ = load(html, { sourceCodeLocationInfo: true });
  const starts = $(selector)
    .toArray()
    .map((element) => element.sourceCodeLocation?.startOffset)
    .filter((offset) => offset !== undefined);
  return starts.map((start, index) => new Card(html.slice(start, starts[index + 1])));
}

/** Tablo satırlarının hücre metinleri. */
export function tableRows(html: string, selector: string) {
  const $ = load(html);
  return $(selector)
    .find("tr")
    .toArray()
    .map((row) =>
      $(row)
        .children("td, th")
        .toArray()
        .map((cell) => clean($(cell).text())),
    );
}

/** Kendi kitap numarası olmayan listelerde kitabı adından, yazarından ve yayınevinden tanır. */
export const keyFrom = (...parts: string[]) =>
  createHash("sha256").update(parts.map(simplify).join("|")).digest("hex").slice(0, 32);

export const byRank = (left: { rank: number }, right: { rank: number }) => left.rank - right.rank;

type Rule = {
  /** Listede tam bu kadar kitap olmalı. */
  exactly?: number;
  atLeast?: number;
  /** Sıra 1'den başlayıp birer birer artmalı. */
  consecutive?: boolean;
};

/** Beklenen biçimde gelmeyen listeyi reddeder: yarım liste, hiç liste olmamasından kötüdür. */
export function verified(books: ListedBook[], { exactly, atLeast = 1, consecutive = true }: Rule) {
  if (exactly !== undefined ? books.length !== exactly : books.length < atLeast) {
    throw new SourceError("eksik_liste", `${books.length} kitap bulundu, ${exactly ?? `en az ${atLeast}`} bekleniyordu`);
  }
  const broken = books.find((book) => !book.key || !book.title || !URL.canParse(book.url));
  if (broken) throw new SourceError("sayfa_degismis", `${broken.rank}. sıradaki kitabın bilgisi eksik`);

  if (new Set(books.map((book) => book.key)).size !== books.length) throw new SourceError("yinelenen_kitap");
  if (consecutive && books.some((book, index) => book.rank !== index + 1)) throw new SourceError("sira_bozuk");
  return books;
}

/** Adresi olmayan kart boş adres döndürür; denetim onu yakalar. */
export const absolute = (href: string, origin: string) =>
  href && URL.canParse(href, origin) ? new URL(href, origin).toString() : "";
