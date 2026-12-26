import "server-only";

import type { NotificationType } from "@/generated/prisma/client";
import { can } from "@/lib/publisher/permissions";
import { sendNewChapterMail, sendNewWorkMail } from "@/server/mail/account-mails";
import { db } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import type { Publication } from "./publish";

const activeUser = { deletedAt: null, status: "active" } as const;
const recipientSelect = { id: true, email: true, emailVerified: true, fullName: true } as const;
type Recipient = { id: string; email: string; emailVerified: Date | null; fullName: string };

type Notice = { type: NotificationType; title: string; message: string };

/** Bildirimi aynı eser için daha önce almış üyelere yeniden göndermez; yeni alanları döndürür. */
async function notifyOnce(workId: string, recipients: Recipient[], notice: Notice) {
  const known = await db().notification.findMany({
    where: { type: notice.type, title: notice.title, relatedEntityType: "work", relatedEntityId: workId },
    select: { userId: true },
  });
  const knownIds = new Set(known.map(({ userId }) => userId));
  return notify(workId, recipients.filter(({ id }) => !knownIds.has(id)), notice);
}

async function notify(workId: string, recipients: Recipient[], notice: Notice) {
  await db().notification.createMany({
    data: recipients.map(({ id }) => ({ ...notice, userId: id, relatedEntityType: "work", relatedEntityId: workId })),
  });
  return recipients;
}

const mailAll = (recipients: Recipient[], send: (recipient: Recipient) => Promise<unknown>) =>
  Promise.allSettled(recipients.filter(({ emailVerified }) => emailVerified).map(send));

/** Doğrulanmış yayınevlerinde "yazarı takip etme" yetkisi olan üyeler. */
async function getFollowingPublishers(authorId: string): Promise<Recipient[]> {
  const memberships = await db().publisherMembership.findMany({
    where: {
      active: true,
      user: { is: activeUser },
      publisher: { is: { active: true, archivedAt: null, verified: true, authorFollows: { some: { authorId } } } },
    },
    select: { role: true, permissionOverrides: true, user: { select: recipientSelect } },
  });
  const following = memberships.filter((seat) => can(seat, "follow_author"));
  return [...new Map(following.map(({ user }) => [user.id, user])).values()];
}

/** Yayından sonra: yeni bölümü eseri favorileyenlere, ilk yayını yazarı izleyenlere duyurur. */
export async function announcePublication({ workId, isFirst, newChapter }: Publication) {
  const work = await db().work.findUniqueOrThrow({
    where: { id: workId },
    select: {
      title: true,
      slug: true,
      authorId: true,
      contentRating: true,
      author: { select: { displayName: true, fullName: true } },
    },
  });
  // 18+ eserin adı, yaşı ve onayı bilinmeyen birine gönderilmez.
  if (work.contentRating === "adult_18") return;
  const { title, slug, authorId } = work;

  if (newChapter) {
    const favorites = await db().favorite.findMany({
      where: { workId, user: { is: activeUser } },
      select: { user: { select: recipientSelect } },
    });
    const readers = await notify(workId, favorites.map(({ user }) => user), {
      type: "system",
      title: "Favorindeki esere yeni bölüm eklendi",
      message: `Favori eserin ${title} için ${newChapter.title} bölümü yayımlandı.`,
    });
    const path = `/oku/${slug}/bolum-${newChapter.position}`;
    await mailAll(readers, (reader) => sendNewChapterMail(reader, { workTitle: title, title: newChapter.title, path }));
  }

  if (isFirst) {
    const name = authorName(work.author);
    const message = `${name}, ${title} adlı yeni eserini yayımladı.`;
    const favorites = await db().readerAuthorFavorite.findMany({
      where: { authorId, userId: { not: authorId }, user: { is: activeUser } },
      select: { user: { select: recipientSelect } },
    });
    await notifyOnce(workId, favorites.map(({ user }) => user), {
      type: "system",
      title: "Favori yazarın yeni eser yayımladı",
      message,
    });
    const publishers = await notifyOnce(workId, await getFollowingPublishers(authorId), {
      type: "publisher_followed_author_published",
      title: "Favori yazarınız yeni eser yayımladı",
      message,
    });
    await mailAll(publishers, (member) => sendNewWorkMail(member, { authorName: name, title, path: `/kitap/${slug}` }));
  }
}
