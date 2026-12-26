import {
  absolute,
  clean,
  getJson,
  optional,
  plainPrice,
  SourceError,
  toIsbn,
  turkishPrice,
  verified,
  type ListedBook,
} from "./page";

const origin = "https://www.pandora.com.tr";

type Row = Partial<
  Record<
    | "id"
    | "adi"
    | "yazar"
    | "yayinci"
    | "ean"
    | "fiyat"
    | "gorselUrl"
    | "cokid"
    | "aktif"
    | "yayintarih"
    | "dil"
    | "yeniUrun",
    string | number | null
  >
>;

const text = (value: unknown) => clean(typeof value === "number" ? `${value}` : typeof value === "string" ? value : "");

function slugOf(title: string) {
  const plain = title.toLocaleLowerCase("tr-TR").replaceAll("ı", "i").normalize("NFKD").replace(/\p{M}/gu, "");
  return plain.replace(/[^a-z0-9]+/gu, "-").replace(/^-+|-+$/gu, "") || "kitap";
}

function toBook(row: Row, rank: number): ListedBook {
  const id = text(row.id);
  const title = text(row.adi);
  const isbn13 = toIsbn(row.ean);
  return {
    key: isbn13 ?? id,
    externalId: id,
    title,
    author: optional(text(row.yazar)),
    publisher: optional(text(row.yayinci)),
    isbn13,
    url: id && `${origin}/kitap/${slugOf(title)}/${encodeURIComponent(id)}`,
    image: absolute(text(row.gorselUrl), origin) || undefined,
    rank,
    price: text(row.fiyat).includes(",") ? turkishPrice(text(row.fiyat)) : plainPrice(row.fiyat),
  };
}

/** Pandora aynı kitabı iki sırada gösterebilir: en iyi sırası kalır, ötekiler yeniden numaralanmaz. */
export async function pandoraBestsellers() {
  const rows = (await getJson(`${origin}/api/coksatanlar`)) as Row[];
  if (!Array.isArray(rows) || rows.length !== 50) throw new SourceError("eksik_liste", "50 satır bekleniyordu");
  if (rows.some((row, index) => Number(row.cokid) !== index + 1)) throw new SourceError("sira_bozuk");

  const books = new Map<string, ListedBook>();
  for (const [index, row] of rows.entries()) {
    const book = toBook(row, index + 1);
    if (!books.has(book.key)) books.set(book.key, book);
  }
  return verified([...books.values()], { atLeast: 40, consecutive: false });
}

/** Yayın tarihinin haftası (pazartesi). */
function weekOf(value: Row["yayintarih"]) {
  const date = new Date(text(value));
  if (Number.isNaN(date.getTime())) return "";
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date.toDateString();
}

/** Aynı haftanın kitaplarını yayınevlerinden sırayla birer birer alır. */
function alternatePublishers(rows: Row[]) {
  const publishers = [...Map.groupBy(rows, (row) => text(row.yayinci)).values()];
  const longest = Math.max(...publishers.map((group) => group.length));
  return Array.from({ length: longest }, (_, index) => publishers.flatMap((group) => group.slice(index, index + 1))).flat();
}

const time = (row: Row) => new Date(text(row.yayintarih)).getTime();

/**
 * Pandora'nın kendi sayfası listeyi tarayıcıda sıralar; aynı sırayı elde etmek için aynı kural
 * uygulanır: önce satıştakiler, sonra yeniden eskiye, her haftada yayınevleri dönüşümlü.
 */
export async function pandoraNewReleases() {
  const answer = (await getJson(`${origin}/api/yenikitaplar?dil=1`)) as { categoryId?: string; books?: Row[] } | null;
  if (answer?.categoryId !== "yenikitaplar" || !Array.isArray(answer.books)) {
    throw new SourceError("sayfa_degismis", "Yeni kitaplar listesi yok");
  }

  const status = (row: Row) => Number(row.aktif);
  const groups = [
    answer.books.filter((row) => status(row) === 5),
    answer.books.filter((row) => status(row) === 4),
    answer.books.filter((row) => status(row) !== 5 && status(row) !== 4),
  ];
  const ordered = groups.flatMap((group) => {
    const dated = group.filter((row) => weekOf(row.yayintarih)).sort((left, right) => time(right) - time(left));
    const weeks = [...Map.groupBy(dated, (row) => weekOf(row.yayintarih)).values()];
    return [...weeks.flatMap(alternatePublishers), ...group.filter((row) => !weekOf(row.yayintarih))];
  });
  return verified(
    ordered.slice(0, 40).map((row, index) => toBook(row, index + 1)),
    { exactly: 40 },
  );
}
