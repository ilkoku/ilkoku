import "server-only";

import type { editorFilters, readerFilters, userFilters, writerFilters } from "@/content/admin/people";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { db } from "@/server/db";
import { finishedReading } from "@/server/reader/works";
import { containing } from "@/server/search";

import { paginate } from "./paging";

const userPageSize = 20;
const writerPageSize = 12;

/** Kimlik, ad, e-posta ya da kullanıcı adında arama. */
export const matchesPerson = (query: string | undefined): Prisma.UserWhereInput =>
  query
    ? {
        // Listelerde kullanıcı adı "@" ile yazar.
        OR: containing(query.replace(/^@/, "")).flatMap((text) => [
          { publicId: text },
          { fullName: text },
          { displayName: text },
          { email: text },
          { username: text },
        ]),
      }
    : {};

const personSelect = {
  id: true,
  publicId: true,
  fullName: true,
  displayName: true,
  email: true,
  username: true,
  role: true,
  status: true,
  deletedAt: true,
  lastLoginAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export async function getUsers({ arama, rol, durum }: FilterValues<typeof userFilters>, page: number) {
  const where: Prisma.UserWhereInput = { ...matchesPerson(arama), role: rol, status: durum };
  return paginate(
    page,
    userPageSize,
    () => db().user.count({ where }),
    (slice) =>
      db().user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { ...personSelect, _count: { select: { works: true, readingProgress: true, comments: true } } },
        ...slice,
      }),
  );
}

const writers = { role: "writer", deletedAt: null } satisfies Prisma.UserWhereInput;

const writerOrder = {
  giris: [{ lastLoginAt: "desc" }, { createdAt: "desc" }],
  yeni: [{ createdAt: "desc" }],
  eski: [{ createdAt: "asc" }],
  eser: [{ works: { _count: "desc" } }, { createdAt: "desc" }],
} satisfies Record<string, Prisma.UserOrderByWithRelationInput[]>;

export async function getWriters(filters: FilterValues<typeof writerFilters>, page: number) {
  const { arama, durum, eser, dogrulama, uyelik, sira = "giris" } = filters;
  const where: Prisma.UserWhereInput = {
    ...writers,
    ...matchesPerson(arama),
    status: durum,
    works: eser && (eser === "var" ? { some: {} } : { none: {} }),
    emailVerified: dogrulama && (dogrulama === "var" ? { not: null } : null),
    isPremium: uyelik && uyelik === "premium",
  };
  return paginate(
    page,
    writerPageSize,
    () => db().user.count({ where }),
    (slice) =>
      db().user.findMany({
        where,
        orderBy: [...writerOrder[sira], { id: "desc" }],
        select: {
          ...personSelect,
          isPremium: true,
          emailVerified: true,
          profile: { select: { city: true, completionPercentage: true } },
          _count: { select: { works: true, feedbackReceived: true, ownershipStamps: true, publisherSubmissions: true } },
        },
        ...slice,
      }),
  );
}

export async function countWriters() {
  const [total, active, withWorks, suspended] = await Promise.all([
    db().user.count({ where: writers }),
    db().user.count({ where: { ...writers, status: "active" } }),
    db().user.count({ where: { ...writers, works: { some: {} } } }),
    db().user.count({ where: { ...writers, status: "suspended" } }),
  ]);
  return { total, active, withWorks, suspended };
}

const readers = { role: "reader", deletedAt: null } satisfies Prisma.UserWhereInput;

const readerActivity = {
  okuyor: { readingProgress: { some: { completed: false } } },
  bitirdi: { readingProgress: { some: finishedReading } },
  yorum: { comments: { some: {} } },
  favori: { favorites: { some: {} } },
} satisfies Record<string, Prisma.UserWhereInput>;

export async function getReaders({ arama, durum, hareket }: FilterValues<typeof readerFilters>, page: number) {
  const where: Prisma.UserWhereInput = {
    ...readers,
    ...matchesPerson(arama),
    status: durum,
    ...(hareket && readerActivity[hareket]),
  };
  return paginate(
    page,
    userPageSize,
    () => db().user.count({ where }),
    (slice) =>
      db().user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: {
          ...personSelect,
          _count: { select: { comments: true, favorites: true, readingProgress: true } },
          readingProgress: {
            orderBy: { lastReadAt: "desc" },
            take: 1,
            select: { completed: true, progressPercent: true, work: { select: { publicId: true, title: true } } },
          },
        },
        ...slice,
      }),
  );
}

export async function countReaders() {
  const [total, active, reading, commenting] = await Promise.all([
    db().user.count({ where: readers }),
    db().user.count({ where: { ...readers, status: "active" } }),
    db().user.count({ where: { ...readers, readingProgress: { some: {} } } }),
    db().user.count({ where: { ...readers, comments: { some: {} } } }),
  ]);
  return { total, active, reading, commenting };
}

/** Okurun bütün yorumları, yazıldıkları esere göre gruplanmış. */
export async function getReader(publicId: string) {
  const reader = await db().user.findFirst({
    where: { ...readers, publicId },
    select: {
      ...personSelect,
      profile: { select: { city: true, country: true, completionPercentage: true } },
      _count: { select: { favorites: true, readingProgress: true } },
      comments: {
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          publicId: true,
          content: true,
          status: true,
          parentId: true,
          createdAt: true,
          editedAt: true,
          work: { select: { id: true, publicId: true, title: true } },
          _count: { select: { replies: true } },
        },
      },
    },
  });
  return reader && { ...reader, works: [...Map.groupBy(reader.comments, ({ work }) => work.id).values()] };
}

const editors = { role: "editor", deletedAt: null } satisfies Prisma.UserWhereInput;

export async function getEditors({ arama, durum }: FilterValues<typeof editorFilters>, page: number) {
  const where: Prisma.UserWhereInput = { ...editors, ...matchesPerson(arama), status: durum };
  return paginate(
    page,
    userPageSize,
    () => db().user.count({ where }),
    (slice) =>
      db().user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: {
          ...personSelect,
          profile: { select: { completionPercentage: true } },
          roleRequests: { orderBy: { createdAt: "desc" }, take: 1, select: { status: true } },
          _count: {
            select: {
              editorReviewAssignments: { where: { status: { in: ["assigned", "in_progress"] } } },
              feedbackWritten: { where: { isProfessionalReview: true, reportStatus: "completed" } },
            },
          },
        },
        ...slice,
      }),
  );
}

export const countEditorCandidates = () => db().roleRequest.count({ where: { requestedRole: "editor", status: "pending" } });

export const getEditor = (id: string) =>
  db().user.findFirst({
    where: { ...editors, id },
    select: {
      ...personSelect,
      bio: true,
      profile: { select: { city: true, website: true } },
      editorReviewAssignments: {
        orderBy: { updatedAt: "desc" },
        take: 20,
        select: { id: true, stage: true, status: true, work: { select: { id: true, title: true } } },
      },
      roleRequests: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          requestedRole: true,
          status: true,
          reviewNote: true,
          reviewedBy: { select: { fullName: true } },
        },
      },
    },
  });

const recordLimit = 30;
const latest = { orderBy: { createdAt: "desc" }, take: recordLimit } as const;
const workName = { select: { id: true, publicId: true, title: true } } as const;

/** Kullanıcının hesabı ve platformdaki bütün izleri; listelerde en yeni 30 kayıt. */
export const getUser = (publicId: string) =>
  db().user.findUnique({
    where: { publicId },
    select: {
      ...personSelect,
      bio: true,
      emailVerified: true,
      isBanned: true,
      updatedAt: true,
      profile: { select: { city: true, country: true, completionPercentage: true } },
      works: {
        ...latest,
        select: {
          id: true,
          publicId: true,
          title: true,
          status: true,
          editorReviewStatus: true,
          createdAt: true,
          _count: { select: { readingProgress: true, comments: true, favorites: true } },
        },
      },
      comments: {
        ...latest,
        where: { deletedAt: null },
        select: { id: true, publicId: true, content: true, status: true, createdAt: true, work: workName },
      },
      readingProgress: {
        orderBy: { lastReadAt: "desc" },
        take: recordLimit,
        select: { id: true, progressPercent: true, completed: true, lastReadAt: true, work: workName },
      },
      favorites: { ...latest, select: { id: true, createdAt: true, work: workName } },
      editorReviewAssignments: {
        ...latest,
        select: {
          id: true,
          stage: true,
          status: true,
          assignedAt: true,
          startedAt: true,
          completedAt: true,
          work: workName,
        },
      },
      publisherMemberships: {
        ...latest,
        select: {
          id: true,
          role: true,
          active: true,
          publisher: { select: { id: true, publicId: true, companyName: true } },
        },
      },
      publisherApplications: {
        ...latest,
        select: { id: true, publisherName: true, verificationStatus: true, submittedAt: true, createdAt: true },
      },
      roleRequests: {
        ...latest,
        select: { id: true, requestedRole: true, status: true, reviewNote: true, reviewedAt: true, createdAt: true },
      },
      auditLogs: { ...latest, select: { id: true, action: true, metadata: true, createdAt: true } },
      _count: {
        select: {
          works: true,
          comments: { where: { deletedAt: null } },
          readingProgress: true,
          favorites: true,
          editorReviewAssignments: { where: { status: "completed" } },
        },
      },
    },
  });
