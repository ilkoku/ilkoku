import { load } from "cheerio";

import {
  absolute,
  clean,
  forEachLimited,
  getPage,
  optional,
  plainPrice,
  SourceError,
  toIsbn,
  verified,
  visibleText,
  type ListedBook,
} from "./page";

type Variant = {
  id?: string | number;
  name?: string;
  originalName?: string;
  authorName?: string;
  handleUrl?: string;
  isSponsored?: boolean;
  price?: number;
  discountedSalesPrice?: number;
  images?: { src?: string }[];
};

type Item = {
  name?: string;
  originalName?: string;
  authorName?: string;
  brandName?: string;
  categoryTree?: { id?: number; name?: string }[];
  variants?: Variant[];
};

/* Yazarı ürün sayfasının yalnız tanıtım yazısında geçen kitap. */
const knownAuthors: Record<string, string> = { "6081947": "Beth Ferry" };

const isBook = (item: Item) => item.categoryTree?.some((category) => category.id === 3307 || category.name === "Kitap");

/** Sayfa verisi, tarayıcı için sayfaya gömülü JSON olarak gelir. */
function readItems(html: string) {
  try {
    const { landingData } = JSON.parse(load(html)("#__NEXT_DATA__").text()).props.pageProps;
    if (landingData.success === true && Array.isArray(landingData.items)) return landingData.items as Item[];
  } catch {
    /* Aşağıda tek hata olarak bildirilir. */
  }
  throw new SourceError("sayfa_degismis", "Sayfa verisi okunamadı");
}

/** Reklam olarak öne çıkarılan kitaplar sıralamaya katılmaz. */
function parse(html: string, origin: string) {
  return readItems(html)
    .filter(isBook)
    .flatMap((item) => (item.variants?.[0] && !item.variants[0].isSponsored ? [{ item, variant: item.variants[0] }] : []))
    .map(({ item, variant }, index): ListedBook => {
      const image = variant.images?.find(({ src }) => src)?.src;
      return {
        key: String(variant.id ?? ""),
        externalId: String(variant.id ?? ""),
        title: clean(variant.originalName || variant.name || item.originalName || item.name),
        author: optional(variant.authorName || item.authorName),
        publisher: optional(item.brandName),
        url: absolute(clean(variant.handleUrl), origin),
        image: image?.includes("{size}") ? undefined : image,
        rank: index + 1,
        price: plainPrice(variant.discountedSalesPrice ?? variant.price),
      };
    });
}

const nextLabels = [
  "Çevirmen",
  "Editör",
  "Hazırlayan",
  "Yayına Hazırlayan",
  "Derleyen",
  "Çizer",
  "Çizimler",
  "Resimleyen",
  "Kapak",
  "Kapak Tasarımı",
  "Grafik Tasarım",
  "Yayınevi",
  "Genel Yayın Yönetmeni",
  "Yayın Yönetmeni",
  "Sayfa Düzeni",
  "Redaksiyon",
  "Düzelti",
  "ISBN-13",
  "Basım Yılı",
  "Baskı Yılı",
  "Sayfa Sayısı",
  "Kağıt Türü",
  "Ebat",
  "Dil",
  "Cilt Durumu",
].join("|");

const labelledAuthor = new RegExp(`(?<!\\p{L})Yazar ?: ?(.+?)(?= (?:(?:${nextLabels}) ?:|Neden idefix)|$)`, "iu");

/** Tanıtım cümlesini yazar adı sanmamak için uzun, noktalamalı veya yayınevi gibi biten metinleri eler. */
function plausibleName(value?: string) {
  const name = clean(value);
  const plausible =
    /\p{L}/u.test(name) &&
    name.length <= 120 &&
    name.split(" ").length <= 12 &&
    !name.includes(":") &&
    !/[-–—;,]$|(?:Yayınları|Yayınevi|Yayıncılık)$/iu.test(name);
  return plausible ? name : undefined;
}

/** Yazar ürün sayfasında birkaç ayrı yerde yazılabilir; en güvenilir yerden başlanır. */
function productAuthor(html: string, title: string) {
  const $ = load(html);
  const paragraph = $("p")
    .toArray()
    .map((element) => clean($(element).text()))
    .find((text) => text.endsWith(` - ${title}`));
  const pageTitle = clean($("title").first().text());
  const heading = clean($("h1").first().text());
  const afterHeading = heading.startsWith(title) ? heading.slice(title.length).trim() : "";

  return (
    plausibleName(visibleText(html).match(labelledAuthor)?.[1]) ??
    plausibleName(paragraph?.slice(0, -` - ${title}`.length)) ??
    plausibleName(
      pageTitle.startsWith(title)
        ? pageTitle.slice(title.length).match(/^\s*-\s*(.+?)\s+Kitabı(?:\s+Fiyatları)?\s*&?\s*Satın\s+Al/iu)?.[1]
        : undefined,
    ) ??
    plausibleName(/^(?:Sepette|Ürün|TL\b)/iu.test(afterHeading) ? undefined : afterHeading)
  );
}

export async function idefixBestsellers(url: string) {
  const books = verified(parse(await getPage(url), url), { atLeast: 15 });

  await forEachLimited(books, 6, async (book) => {
    const html = await getPage(book.url);
    book.author ??= productAuthor(html, book.title) ?? knownAuthors[book.key];
    book.isbn13 = toIsbn(visibleText(html).match(/\bISBN-13\s*:\s*(97[89][\d-]{10,20})/iu)?.[1]);
  });
  if (!books.some((book) => book.author || book.isbn13)) throw new SourceError("sayfa_degismis", "Ürün sayfaları okunamadı");
  return books;
}
