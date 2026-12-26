import "server-only";

import type { Prisma, PublisherSubmissionStatus } from "@/generated/prisma/client";
import type { InterestKind } from "@/lib/publisher/interests";
import type { PublisherAuthor, PublisherWork } from "@/lib/publisher/types";
import type { ListFilters } from "@/lib/reader/filters";
import type { MemberAuthor, Page } from "@/lib/reader/types";
import type { AgeAccess } from "@/server/age/access";
import { readSale, saleSelect } from "@/server/commerce/sale";
import { db } from "@/server/db";
import { finishedWork } from "@/server/editor/works";
import { getAuthors, withMetrics } from "@/server/reader/authors";
import { authorName, countedComment, publishedChapter } from "@/server/reader/visible";
import { filteredWork, pageSize, paginate } from "@/server/reader/works";

import type { Member } from "./access";
import { findInterests, getCollection } from "./interests";

const workSelect = (userId: string) =>
  ({
    id: true,
    slug: true,
    title: true,
    genre: true,
    contentRating: true,
    coverUrl: true,
    editorReviewStatus: true,
    publishedAt: true,
    updatedAt: true,
    author: { select: { displayName: true, fullName: true, username: true } },
    _count: {
      select: {
        chapters: { where: publishedChapter },
        comments: { where: countedComment },
        favorites: true,
        readingProgress: true,
      },
    },
    ...saleSelect(userId),
  }) satisfies Prisma.WorkSelect;

type Reader = { member: Member; age: AgeAccess };

type Process = { id: string; workId: string; status: PublisherSubmissionStatus };

function processOf(processes: Process[], workId: string): PublisherWork["process"] {
  const found = processes.find((process) => process.workId === workId);
  if (!found || found.status === "rejected" || found.status === "withdrawn") return null;
  return { id: found.id, status: found.status };
}

/** Eserleri yayınevinin ilişkileri ve editör talebinin durumuyla tamamlar. */
async function readWorks({ publisherId, userId }: Member, args: Pick<Prisma.WorkFindManyArgs, "where" | "orderBy" | "skip" | "take">) {
  const works = await db().work.findMany({ ...args, select: workSelect(userId) });
  const ids = works.map(({ id }) => id);
  const interests = await findInterests(publisherId, "work", ids);
  const finished = await db().work.findMany({ where: { AND: [finishedWork, { id: { in: ids } }] }, select: { id: true } });
  const requests = await db().publisherEditorRequest.findMany({
    where: { publisherId, workId: { in: ids }, activeKey: { not: null } },
    select: { workId: true },
  });

  const processes = await db().publisherSubmission.findMany({
    where: { publisherId, workId: { in: ids }, archivedAt: null, status: { in: ["pending", "reviewing", "accepted"] } },
    select: { id: true, workId: true, status: true },
  });

  return works.map(
    ({ _count, author, contentRating, editorReviewStatus, publishedAt, updatedAt, ...work }): PublisherWork => ({
      id: work.id,
      slug: work.slug,
      title: work.title,
      genre: work.genre,
      rating: contentRating,
      coverUrl: work.coverUrl,
      author: { name: authorName(author), username: author.username },
      review: editorReviewStatus,
      chapterCount: _count.chapters,
      readerCount: _count.readingProgress,
      favoriteCount: _count.favorites,
      commentCount: _count.comments,
      saleLabel: readSale(work).label,
      publishedAt: (publishedAt ?? updatedAt).toISOString(),
      interests: interests.get(work.id) ?? [],
      isFinished: finished.some(({ id }) => id === work.id),
      hasOpenRequest: requests.some(({ workId }) => workId === work.id),
      process: processOf(processes, work.id),
      savedAt: null,
    }),
  );
}

export async function discoverWorks({ member, age }: Reader, filters: ListFilters): Promise<Page<PublisherWork>> {
  const where = filteredWork(age.canReadAdult, filters);
  const total = await db().work.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(filters.page, pageCount);
  const items = await readWorks(member, {
    where,
    orderBy: [filters.sort === "updated" ? { updatedAt: "desc" } : { publishedAt: "desc" }, { createdAt: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
  return { items, total, page, pageCount };
}

/** Yayınevinin beğendiği ya da favorilediği eserler, son eklenen başta. */
export async function getSavedWorks({ member, age }: Reader, kind: InterestKind, filters: ListFilters) {
  const saved = await getCollection(member.publisherId, kind);
  const matching = await db().work.findMany({
    where: { AND: [filteredWork(age.canReadAdult, filters), { id: { in: [...saved.keys()] } }] },
    select: { id: true },
  });
  const matchingIds = new Set(matching.map(({ id }) => id));
  const results = paginate([...saved.keys()].filter((id) => matchingIds.has(id)), filters.page);
  const works = await readWorks(member, { where: { id: { in: results.items } } });

  return {
    ...results,
    items: results.items.flatMap((id) => {
      const work = works.find((candidate) => candidate.id === id);
      return work ? { ...work, savedAt: saved.get(id)?.toISOString() ?? null } : [];
    }),
  };
}

async function completeAuthors<Author extends MemberAuthor>({ publisherId }: Member, authors: Author[]) {
  const interests = await findInterests(publisherId, "author", authors.map(({ accountId }) => accountId));
  return (await withMetrics(authors)).map((author) => ({ ...author, interests: interests.get(author.accountId) ?? [] }));
}

export async function discoverAuthors(member: Member, filters: ListFilters): Promise<Page<PublisherAuthor>> {
  const results = paginate(await getAuthors(member.userId, filters), filters.page);
  const authors = await completeAuthors(member, results.items);
  return { ...results, items: authors.map((author) => ({ ...author, savedAt: null })) };
}

export async function getSavedAuthors(member: Member, kind: InterestKind, filters: ListFilters): Promise<Page<PublisherAuthor>> {
  const saved = await getCollection(member.publisherId, kind);
  const found = await getAuthors(member.userId, { ...filters, sort: "az" }, { id: { in: [...saved.keys()] } });
  const authors = found
    .map((author) => ({ ...author, savedAt: saved.get(author.accountId)?.toISOString() ?? null }))
    .toSorted((a, b) => (b.savedAt ?? "").localeCompare(a.savedAt ?? ""));
  const results = paginate(authors, filters.page);
  return { ...results, items: await completeAuthors(member, results.items) };
}

