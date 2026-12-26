import "server-only";

import type { Prisma } from "@/generated/prisma/client";

/** Yayında görünse de hiçbir listede ve okuma ekranında açılmayan eserler. */
const blockedSlugs = ["test0408-2959175c"];

/** Üyelerin görebileceği eserler. 18+ olanlar yalnız onay vermiş yetişkine açılır. */
export const visibleWork = (canReadAdult: boolean) =>
  ({
    archivedAt: null,
    isActive: true,
    publishedAt: { not: null },
    status: "published",
    visibility: "public",
    slug: { notIn: blockedSlugs },
    author: { is: { role: "writer", status: "active", deletedAt: null } },
    ...(canReadAdult ? {} : { contentRating: { not: "adult_18" } }),
  }) satisfies Prisma.WorkWhereInput;

/** Satın alınan eser, yazarın hesabı kapansa da alıcısına açık kalır; arşivlenen eser kalmaz. */
export const ownedWork = (readerId: string) =>
  ({
    archivedAt: null,
    publishedAt: { not: null },
    status: "published",
    entitlements: { some: { readerId, status: "active" } },
  }) satisfies Prisma.WorkWhereInput;

/** Okurun açıp okuyabileceği eserler: herkese açık olanlar ve kendi satın aldıkları. */
export const readableWork = ({ id, canReadAdult }: { id: string; canReadAdult: boolean }) =>
  ({
    OR: [
      visibleWork(canReadAdult),
      { ...ownedWork(id), ...(canReadAdult ? {} : { contentRating: { not: "adult_18" } }) },
    ],
  }) satisfies Prisma.WorkWhereInput;

export const publishedChapter = {
  archivedAt: null,
  publishedAt: { not: null },
  status: "published",
} satisfies Prisma.ChapterWhereInput;

/** Bildirilen yorum, yönetim karar verene kadar görünür kalır: tek bir bildirim kimseyi susturamaz. */
export const visibleComment = {
  deletedAt: null,
  status: { in: ["visible", "reported"] },
} satisfies Prisma.CommentWhereInput;

/** Eserin yorum sayısı; yorumlara yazılan yanıtlar sayılmaz. */
export const countedComment = { ...visibleComment, parentId: null } satisfies Prisma.CommentWhereInput;

export const authorName = (author: { displayName: string | null; fullName: string }) =>
  author.displayName ?? author.fullName;
