import "server-only";

import { publisherMessages } from "@/content/publisher";
import type { AuditAction } from "@/generated/prisma/client";
import { kindsOf, type InterestKind } from "@/lib/publisher/interests";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";
import { interestNews } from "@/server/mail/publisher-letters";
import { visibleWork } from "@/server/reader/visible";

import { confirmMember, type Member } from "./access";

type Target = { publisherId: string; targetId: string };
type Saved = { id: string; targetId: string; createdAt: Date };

/** Beş ilişki tablosunun aynı üç işi: bul, ekle, sil. */
type Store = {
  audit: { action: AuditAction; type: string };
  find: (database: Transaction, publisherId: string, targetIds?: string[]) => Promise<Saved[]>;
  add: (database: Transaction, target: Target, createdById: string) => Promise<{ id: string }>;
  remove: (database: Transaction, id: string) => Promise<unknown>;
};

const latestFirst = { orderBy: { createdAt: "desc" } } as const;
const byWork = ({ workId, ...saved }: { id: string; workId: string; createdAt: Date }) => ({ ...saved, targetId: workId });
const byAuthor = ({ authorId, ...saved }: { id: string; authorId: string; createdAt: Date }) => ({
  ...saved,
  targetId: authorId,
});
const inTargets = (targetIds?: string[]) => (targetIds ? { in: targetIds } : undefined);

const stores: Record<InterestKind, Store> = {
  "work-like": {
    audit: { action: "publisher_work_liked", type: "PublisherWorkLike" },
    find: async (database, publisherId, ids) =>
      (await database.publisherWorkLike.findMany({ where: { publisherId, workId: inTargets(ids) }, ...latestFirst })).map(byWork),
    add: (database, { publisherId, targetId }, createdById) =>
      database.publisherWorkLike.create({ data: { publisherId, workId: targetId, createdById } }),
    remove: (database, id) => database.publisherWorkLike.delete({ where: { id } }),
  },
  "work-favorite": {
    audit: { action: "publisher_work_favorited", type: "PublisherWorkFavorite" },
    find: async (database, publisherId, ids) =>
      (await database.publisherWorkFavorite.findMany({ where: { publisherId, workId: inTargets(ids) }, ...latestFirst })).map(byWork),
    add: (database, { publisherId, targetId }, createdById) =>
      database.publisherWorkFavorite.create({ data: { publisherId, workId: targetId, createdById } }),
    remove: (database, id) => database.publisherWorkFavorite.delete({ where: { id } }),
  },
  "author-like": {
    audit: { action: "publisher_author_liked", type: "PublisherAuthorLike" },
    find: async (database, publisherId, ids) =>
      (await database.publisherAuthorLike.findMany({ where: { publisherId, authorId: inTargets(ids) }, ...latestFirst })).map(byAuthor),
    add: (database, { publisherId, targetId }, createdById) =>
      database.publisherAuthorLike.create({ data: { publisherId, authorId: targetId, createdById } }),
    remove: (database, id) => database.publisherAuthorLike.delete({ where: { id } }),
  },
  "author-favorite": {
    audit: { action: "publisher_author_favorited", type: "PublisherAuthorFavorite" },
    find: async (database, publisherId, ids) =>
      (await database.publisherAuthorFavorite.findMany({ where: { publisherId, authorId: inTargets(ids) }, ...latestFirst })).map(byAuthor),
    add: (database, { publisherId, targetId }, createdById) =>
      database.publisherAuthorFavorite.create({ data: { publisherId, authorId: targetId, createdById } }),
    remove: (database, id) => database.publisherAuthorFavorite.delete({ where: { id } }),
  },
  "author-follow": {
    audit: { action: "publisher_author_followed", type: "PublisherAuthorFollow" },
    find: async (database, publisherId, ids) =>
      (await database.publisherAuthorFollow.findMany({ where: { publisherId, authorId: inTargets(ids) }, ...latestFirst })).map(byAuthor),
    add: (database, { publisherId, targetId }, createdById) =>
      database.publisherAuthorFollow.create({ data: { publisherId, authorId: targetId, createdById } }),
    remove: (database, id) => database.publisherAuthorFollow.delete({ where: { id } }),
  },
};

/** Bir koleksiyonun kayıtları, son eklenen başta: hesap ya da eser kimliği → eklendiği an. */
export const getCollection = async (publisherId: string, kind: InterestKind) =>
  new Map((await stores[kind].find(db(), publisherId)).map(({ targetId, createdAt }) => [targetId, createdAt]));

/** Listede görünen kayıtların her biri için yayınevinin ilişkileri. */
export async function findInterests(publisherId: string, entity: "work" | "author", targetIds: string[]) {
  const interests = new Map<string, InterestKind[]>();
  for (const kind of kindsOf(entity)) {
    for (const { targetId } of await stores[kind].find(db(), publisherId, targetIds)) {
      interests.set(targetId, [...(interests.get(targetId) ?? []), kind]);
    }
  }
  return interests;
}

const recipientSelect = { id: true, email: true, fullName: true, emailVerified: true } as const;

/** İlişkinin konusu: herkese açık eser ya da böyle bir eseri olan yazar. */
async function findSubject(transaction: Transaction, isWork: boolean, id: string) {
  if (isWork) {
    const work = await transaction.work.findFirst({
      where: { AND: [visibleWork(true), { id }] },
      select: { slug: true, title: true, author: { select: recipientSelect } },
    });
    if (!work) throw new AccountError(publisherMessages.workNotFound);
    return { author: work.author, title: work.title, path: `/kitap/${work.slug}`, related: { type: "work", id } };
  }
  const author = await transaction.user.findFirst({
    where: { id, works: { some: visibleWork(true) } },
    select: recipientSelect,
  });
  if (!author) throw new AccountError(publisherMessages.authorNotFound);
  return { author, title: "", path: "/yazar", related: { type: "user", id } };
}

/**
 * İlişkiyi ekler ya da kaldırır. Yeni ilişkide yazara, yayınevinin adı verilmeden bildirim bırakır
 * ve e-postanın bilgilerini döndürür.
 */
export const toggleInterest = (member: Member, kind: InterestKind, targetId: string) =>
  db().$transaction(async (transaction) => {
    const store = stores[kind];
    const { publisherId, userId } = member;
    // Aynı yayınevinden iki üye aynı anda basarsa işlemler sıraya girer.
    await transaction.$queryRaw`SELECT id FROM Publisher WHERE id = ${publisherId} FOR UPDATE`;
    await confirmMember(transaction, member);

    const [existing] = await store.find(transaction, publisherId, [targetId]);
    const record = (id: string, active: boolean) =>
      audit(transaction, {
        action: store.audit.action,
        userId,
        entity: { type: store.audit.type, id },
        details: { active, publisherId, targetId },
      });

    if (existing) {
      await store.remove(transaction, existing.id);
      await record(existing.id, false);
      return null;
    }

    const { author, title, path, related } = await findSubject(transaction, kind.startsWith("work"), targetId);
    const { id } = await store.add(transaction, { publisherId, targetId }, userId);
    await record(id, true);

    const message = interestNews[kind].message(title);
    await transaction.notification.create({
      data: {
        userId: author.id,
        type: "system",
        title: interestNews[kind].title,
        message,
        relatedEntityType: related.type,
        relatedEntityId: related.id,
      },
    });
    return author.emailVerified ? { recipient: author, message, path } : null;
  });
