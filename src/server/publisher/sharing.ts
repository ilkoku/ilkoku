import "server-only";

import { publisherMessages, publisherPaths, sharing } from "@/content/publisher";
import type { Prisma } from "@/generated/prisma/client";
import { can } from "@/lib/publisher/permissions";
import { shareKinds, type ShareFilters } from "@/lib/publisher/share-filters";
import type { ShareEntity, SharedItem, ShareRecipient } from "@/lib/publisher/types";
import type { Page } from "@/lib/reader/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";
import { containing } from "@/server/search";
import { authorName, visibleWork } from "@/server/reader/visible";
import { pageSize } from "@/server/reader/works";

import { activeSeat, confirmMember, hasPermission, type Member } from "./access";

const minute = 60 * 1000;
const emailLimit = { count: 12, window: 10 * minute };
const sameRecipientWindow = 5 * minute;
const messageNoteLength = 280;
const nameSelect = { select: { displayName: true, fullName: true } } as const;

const recipientSeats = (database: Transaction, { publisherId, userId }: Member) =>
  database.publisherMembership
    .findMany({
      where: { ...activeSeat, publisherId, userId: { not: userId } },
      orderBy: { createdAt: "asc" },
      include: { user: nameSelect },
    })
    .then((seats) => seats.filter((seat) => can(seat, "view_shared_items")));

/** Paylaşılanları görebilen ekip arkadaşları. */
const getShareRecipients = async (member: Member): Promise<ShareRecipient[]> =>
  (await recipientSeats(db(), member)).map(({ id, role, user }) => ({ id, role, name: authorName(user) }));

/** Üyenin açabileceği paylaşım yolları; hiçbiri yoksa paylaşım düğmesi görünmez. */
export async function getShareOptions(member: Member) {
  const canEmail = hasPermission(member, "share_email");
  if (hasPermission(member, "share_internal")) return { canEmail, recipients: await getShareRecipients(member) };
  return canEmail ? { canEmail, recipients: null } : null;
}

type Subject = { kind: ShareEntity; id: string };

/** Paylaşılacak kayıt; `path` üye olmayanın da açabildiği sayfadır. */
async function findSubject(transaction: Transaction, { kind, id }: Subject) {
  if (kind === "work") {
    const work = await transaction.work.findFirst({
      where: { AND: [visibleWork(true), { id }] },
      select: { title: true, slug: true, contentRating: true },
    });
    if (!work) throw new AccountError(publisherMessages.workNotFound);
    return { title: work.title, path: `/kitap/${work.slug}`, isAdult: work.contentRating === "adult_18" };
  }
  const author = await transaction.user.findFirst({
    where: { id, works: { some: visibleWork(false) } },
    select: { ...nameSelect.select, publicId: true },
  });
  if (!author) throw new AccountError(publisherMessages.authorNotFound);
  return { title: authorName(author), path: `/yazarlar/${author.publicId}`, isAdult: false };
}

const subjectColumns = ({ kind, id }: Subject) => (kind === "work" ? { workId: id } : { authorId: id });

export const shareWithTeam = (member: Member, subject: Subject, seatIds: string[], note: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "share_internal");
    const { title } = await findSubject(transaction, subject);
    const seats = (await recipientSeats(transaction, member)).filter(({ id }) => seatIds.includes(id));
    if (seats.length === 0 || seats.length !== seatIds.length) throw new AccountError(sharing.errors.recipients);

    const { publisherId, userId } = member;
    const { id } = await transaction.publisherDiscoveryShare.create({
      data: {
        publisherId,
        ...subjectColumns(subject),
        createdById: userId,
        channel: "team",
        note,
        recipients: { create: seats.map((seat) => ({ membershipId: seat.id })) },
      },
    });
    await transaction.notification.createMany({
      data: seats.map((seat) => ({
        userId: seat.userId,
        type: "publisher_discovery_shared" as const,
        title: "Yeni yayınevi ekip paylaşımı",
        message: `${member.name}, “${title}” kaydını sizinle paylaştı: ${note.slice(0, messageNoteLength)}`,
        relatedEntityType: "publisher_discovery_share",
        relatedEntityId: id,
      })),
    });
    await audit(transaction, {
      action: "publisher_discovery_shared",
      userId,
      entity: { type: "PublisherDiscoveryShare", id },
      details: { channel: "team", publisherId, ...subjectColumns(subject), recipientCount: seats.length },
    });
  });

/** Dış paylaşımı kaydeder ve e-postanın bilgilerini döndürür. */
export const shareByEmail = (member: Member, subject: Subject, email: string, note: string) =>
  db().$transaction(async (transaction) => {
    // Üyeliğin kilidi, sınırı aşmak için aynı anda gönderilen istekleri sıraya sokar.
    await confirmMember(transaction, member, "share_email");
    const { title, path, isAdult } = await findSubject(transaction, subject);
    if (isAdult) throw new AccountError(sharing.errors.adult);

    const { publisherId, userId } = member;
    const countSince = (window: number, where: Prisma.PublisherDiscoveryShareWhereInput) =>
      transaction.publisherDiscoveryShare.count({
        where: { ...where, channel: "email", createdAt: { gte: new Date(Date.now() - window) } },
      });
    if ((await countSince(emailLimit.window, { createdById: userId })) >= emailLimit.count) {
      throw new AccountError(sharing.errors.tooMany);
    }
    if (await countSince(sameRecipientWindow, { publisherId, recipientEmail: email })) {
      throw new AccountError(sharing.errors.sameRecipient);
    }

    const { id } = await transaction.publisherDiscoveryShare.create({
      data: {
        publisherId,
        ...subjectColumns(subject),
        createdById: userId,
        channel: "email",
        recipientEmail: email,
        note,
      },
    });
    await audit(transaction, {
      action: "publisher_discovery_shared",
      userId,
      entity: { type: "PublisherDiscoveryShare", id },
      details: { channel: "email", publisherId, ...subjectColumns(subject), recipientDomain: email.split("@").at(-1) },
    });
    return { publisher: member.publisher, kind: subject.kind, title, note, path };
  });

/** Yayından kalkan kayıtların paylaşımı listede kalmaz. */
const receivedBy = (member: Member, canReadAdult: boolean): Prisma.PublisherDiscoveryShareRecipientWhereInput => ({
  membershipId: member.id,
  share: {
    is: {
      channel: "team",
      publisherId: member.publisherId,
      OR: [
        { work: { is: visibleWork(canReadAdult) } },
        { author: { is: { works: { some: visibleWork(canReadAdult) } } } },
      ],
    },
  },
});

export const countUnreadShares = (member: Member, canReadAdult: boolean) =>
  db().publisherDiscoveryShareRecipient.count({ where: { ...receivedBy(member, canReadAdult), readAt: null } });

function matching({ arama, tip, okunma }: ShareFilters): Prisma.PublisherDiscoveryShareRecipientWhereInput {
  const texts = arama ? containing(arama) : [];
  const name = { OR: texts.flatMap((text) => [{ displayName: text }, { fullName: text }]) };
  return {
    ...(okunma ? { readAt: null } : {}),
    share: {
      is: {
        AND: [
          tip ? (shareKinds[tip] === "work" ? { workId: { not: null } } : { authorId: { not: null } }) : {},
          arama
            ? {
                OR: [
                  ...texts.flatMap((text) => [{ note: text }, { work: { is: { title: text } } }]),
                  { work: { is: { author: { is: name } } } },
                  { author: { is: name } },
                  { createdBy: { is: name } },
                ],
              }
            : {},
        ],
      },
    },
  };
}

export async function getSharedItems(
  member: Member,
  canReadAdult: boolean,
  filters: ShareFilters,
): Promise<Page<SharedItem>> {
  const where = { AND: [receivedBy(member, canReadAdult), matching(filters)] };
  const total = await db().publisherDiscoveryShareRecipient.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(filters.sayfa, pageCount);
  const received = await db().publisherDiscoveryShareRecipient.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * pageSize,
    take: pageSize,
    include: {
      share: {
        include: {
          work: { select: { title: true, slug: true } },
          author: { select: { ...nameSelect.select, publicId: true } },
          createdBy: nameSelect,
        },
      },
    },
  });

  return {
    total,
    page,
    pageCount,
    items: received.flatMap(({ id, readAt, createdAt, share }) => {
      const { work, author, createdBy, note, workId } = share;
      const subject = work
        ? { kind: "work" as const, title: work.title, href: `/kitap/${work.slug}` }
        : author && {
            kind: "author" as const,
            title: authorName(author),
            href: `${publisherPaths.authors}?arama=${author.publicId}`,
          };
      if (!subject) return [];
      return {
        ...subject,
        id,
        note,
        workId,
        sender: createdBy ? authorName(createdBy) : member.publisher,
        sharedAt: createdAt.toISOString(),
        readAt: readAt?.toISOString() ?? null,
      };
    }),
  };
}

/** Paylaşımı ve ona ait bildirimi okundu sayar. */
export const markShareRead = (member: Member, id: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "view_shared_items");
    const received = await transaction.publisherDiscoveryShareRecipient.findFirst({
      where: { id, membershipId: member.id },
      select: { shareId: true },
    });
    if (!received) return;

    const readAt = new Date();
    await transaction.publisherDiscoveryShareRecipient.updateMany({ where: { id, readAt: null }, data: { readAt } });
    await transaction.notification.updateMany({
      where: {
        userId: member.userId,
        relatedEntityType: "publisher_discovery_share",
        relatedEntityId: received.shareId,
        readAt: null,
      },
      data: { readAt },
    });
  });
