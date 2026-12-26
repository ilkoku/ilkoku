import "server-only";

import { createHash } from "node:crypto";

import { simplify } from "@/lib/book-index/simplify";
import { db, type Transaction } from "@/server/db";

/*
 * Aynı kitap her satış kanalında başka bir kayıttır. Buradaki işlevler bu kayıtları ISBN'ye,
 * ISBN yoksa ad ve yazara bakarak ortak bir kitaba bağlar.
 */

type Listed = {
  id: string;
  title: string;
  authorName: string | null;
  publisherName: string | null;
  isbn13: string | null;
  isbn10: string | null;
  imageUrl: string | null;
  matchStatus: string;
  masterBookId: string | null;
};

type Book = Awaited<ReturnType<Transaction["bookIndexBook"]["findUniqueOrThrow"]>>;

export const listedFields = {
  id: true,
  title: true,
  authorName: true,
  publisherName: true,
  isbn13: true,
  isbn10: true,
  imageUrl: true,
  matchStatus: true,
  masterBookId: true,
} as const;

const same = (left: string | null, right: string | null) => Boolean(left && left === right);
const conflict = (left: string | null, right: string | null) => Boolean(left && right && left !== right);

function slugOf(listed: Listed) {
  const identity = listed.isbn13 ?? listed.isbn10 ?? `${simplify(listed.title)}|${simplify(listed.authorName ?? "")}`;
  const plain = listed.title
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 180);
  return `${plain || "kitap"}-${createHash("sha256").update(identity).digest("hex").slice(0, 12)}`;
}

async function findBook(tx: Transaction, listed: Listed): Promise<{ book: Book; confidence: number } | "belirsiz" | null> {
  const byIsbn13 = listed.isbn13 && (await tx.bookIndexBook.findUnique({ where: { isbn13: listed.isbn13 } }));
  if (byIsbn13) return { book: byIsbn13, confidence: 1 };

  const byIsbn10 = listed.isbn10 && (await tx.bookIndexBook.findUnique({ where: { isbn10: listed.isbn10 } }));
  if (byIsbn10) return { book: byIsbn10, confidence: 0.98 };

  if (!listed.authorName) return listed.isbn13 || listed.isbn10 ? null : "belirsiz";

  const candidates = await tx.bookIndexBook.findMany({
    where: { normalizedTitle: simplify(listed.title), normalizedAuthor: simplify(listed.authorName) },
    take: 3,
  });
  const compatible = candidates.filter(
    (book) => !conflict(book.isbn13, listed.isbn13) && !conflict(book.isbn10, listed.isbn10),
  );
  if (compatible.length > 1) return "belirsiz";
  return compatible[0] ? { book: compatible[0], confidence: 0.92 } : null;
}

/** "Kitap Yazar Yayınevi" gibi eklentili kayıtlı adı, aynı ISBN'li yalın ad gelince kısaltır. */
function isCleanerTitle(listed: Listed, book: Book) {
  const incoming = simplify(listed.title);
  const current = simplify(book.title);
  if (!incoming || !current.startsWith(`${incoming} `)) return false;
  const extra = current.slice(incoming.length);
  return [listed.authorName, listed.publisherName].some((name) => name && extra.includes(simplify(name)));
}

function missingDetails(listed: Listed, book: Book) {
  if (!same(listed.isbn13, book.isbn13) && !same(listed.isbn10, book.isbn10)) return {};
  return {
    ...(isCleanerTitle(listed, book) && { title: listed.title, normalizedTitle: simplify(listed.title) }),
    ...(!book.authorName &&
      listed.authorName && { authorName: listed.authorName, normalizedAuthor: simplify(listed.authorName) }),
    ...(!book.publisherName && listed.publisherName && { publisherName: listed.publisherName }),
  };
}

/** Kanaldaki kaydı ortak kitabına bağlar; elle verilmiş kararlara dokunmaz. Bağlandıysa `true`. */
export async function matchBook(tx: Transaction, listed: Listed, seenAt: Date) {
  if (listed.masterBookId) {
    if (listed.matchStatus !== "auto_matched") return true;
    const book = await tx.bookIndexBook.findUnique({ where: { id: listed.masterBookId } });
    if (book) {
      await tx.bookIndexBook.update({
        where: { id: book.id },
        data: { lastSeenAt: seenAt, ...missingDetails(listed, book) },
      });
    }
    return true;
  }
  if (listed.matchStatus !== "unmatched") return false;

  const found = await findBook(tx, listed);
  if (found === "belirsiz") return false;

  const book =
    found?.book ??
    (await tx.bookIndexBook.create({
      data: {
        slug: slugOf(listed),
        title: listed.title,
        normalizedTitle: simplify(listed.title),
        authorName: listed.authorName,
        normalizedAuthor: listed.authorName && simplify(listed.authorName),
        publisherName: listed.publisherName,
        isbn13: listed.isbn13,
        isbn10: listed.isbn10,
        coverUrl: listed.imageUrl,
        firstSeenAt: seenAt,
        lastSeenAt: seenAt,
      },
    }));

  if (found) {
    const withIsbn = { ...book, isbn13: book.isbn13 ?? listed.isbn13, isbn10: book.isbn10 ?? listed.isbn10 };
    await tx.bookIndexBook.update({
      where: { id: book.id },
      data: {
        lastSeenAt: seenAt,
        isbn13: withIsbn.isbn13,
        isbn10: withIsbn.isbn10,
        ...missingDetails(listed, withIsbn),
      },
    });
  }
  await tx.bookIndexExternalBook.update({
    where: { id: listed.id },
    data: { masterBookId: book.id, matchStatus: "auto_matched", matchConfidence: found?.confidence ?? 0 },
  });
  return true;
}

/** Bağlanamamış kayıtları yeniden dener; sonradan gelen bir ISBN veya yazar eşleşmeyi mümkün kılmış olabilir. */
export async function matchWaitingBooks() {
  const waiting = await db().bookIndexExternalBook.findMany({
    where: { masterBookId: null, matchStatus: "unmatched" },
    orderBy: { lastSeenAt: "desc" },
    take: 200,
    select: { ...listedFields, lastSeenAt: true },
  });

  let matched = 0;
  for (const listed of waiting) {
    if (await db().$transaction((tx) => matchBook(tx, listed, listed.lastSeenAt))) matched += 1;
  }
  return { matched, waiting: waiting.length - matched };
}

/** Sonradan aynı ada ve yazara kavuşan ortak kitapları birleştirir; ISBN'leri çelişenlere dokunmaz. */
export async function mergeDuplicateBooks() {
  const groups = await db().bookIndexBook.groupBy({
    by: ["normalizedTitle", "normalizedAuthor"],
    where: { normalizedAuthor: { not: null } },
    having: { id: { _count: { gt: 1 } } },
    orderBy: { normalizedTitle: "asc" },
    take: 200,
  });

  let merged = 0;
  for (const { normalizedTitle, normalizedAuthor } of groups) {
    const books = await db().bookIndexBook.findMany({
      where: { normalizedTitle, normalizedAuthor },
      include: { externalBooks: { select: { matchStatus: true, isbn13: true, isbn10: true } } },
      orderBy: { firstSeenAt: "asc" },
    });
    const records = books.flatMap((book) => [book, ...book.externalBooks]);
    const isbn13s = new Set(records.map((record) => record.isbn13).filter(Boolean));
    const isbn10s = new Set(records.map((record) => record.isbn10).filter(Boolean));
    const decidedByHand = books.some((book) => book.externalBooks.some(({ matchStatus }) => matchStatus !== "auto_matched"));
    if (isbn13s.size > 1 || isbn10s.size > 1 || decidedByHand) continue;

    const kept = books.find((book) => book.isbn13) ?? books.find((book) => book.isbn10) ?? books[0];
    const others = books.filter((book) => book !== kept).map(({ id }) => id);
    await db().$transaction([
      db().bookIndexExternalBook.updateMany({ where: { masterBookId: { in: others } }, data: { masterBookId: kept.id } }),
      db().bookIndexBook.deleteMany({ where: { id: { in: others } } }),
      db().bookIndexBook.update({
        where: { id: kept.id },
        data: {
          isbn13: [...isbn13s][0] ?? null,
          isbn10: [...isbn10s][0] ?? null,
          firstSeenAt: books[0].firstSeenAt,
        },
      }),
    ]);
    merged += others.length;
  }
  return merged;
}
