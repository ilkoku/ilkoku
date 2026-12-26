import "server-only";

import { contractPaths } from "@/content/admin/contracts";
import { mailAlertEntity } from "@/content/admin/emails";
import { publishingContractEntity } from "@/content/admin/legal";
import { adminPaths } from "@/content/admin/navigation";
import { accountPath } from "@/lib/account";
import { orderEntity, orderPath } from "@/lib/commerce/paths";
import { db } from "@/server/db";
import { publishedChapter, visibleComment, visibleWork } from "@/server/reader/visible";

const listLimit = 100;

export type MemberNotification = {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  /** İlgili kaydın sayfası; kayıt silindiyse ya da yayından kalktıysa boş. */
  href: string | null;
};

export const countUnread = (userId: string) => db().notification.count({ where: { userId, readAt: null } });

export type Related = { relatedEntityType: string | null; relatedEntityId: string | null };

export const relatedIds = (related: Related[], type: string) =>
  related.flatMap(({ relatedEntityType, relatedEntityId }) =>
    relatedEntityType === type && relatedEntityId ? [relatedEntityId] : [],
  );

/** Yazarın eseriyle ilgili inceleme haberi rapora gider; aynı eserin öteki haberleri pasaporta. */
const reviewKey = (workId: string) => `editor_review:${workId}`;

/**
 * Bildirimin anlattığı kaydın adresi, kayıt hâlâ açıksa. Yazar kendi eserinin pasaportuna, okur kitaba,
 * sözleşmeyi gönderen yönetici de sözleşmenin yönetim sayfasına gider.
 */
async function getTargets(userId: string, related: Related[]) {
  const idsOf = (type: string) => relatedIds(related, type);

  const [works, comments, ownWorks, contracts, submissions, orders] = await Promise.all([
    db().work.findMany({
      where: { AND: [visibleWork(true), { id: { in: idsOf("work") } }] },
      select: { id: true, slug: true },
    }),
    db().comment.findMany({
      where: {
        ...visibleComment,
        id: { in: idsOf("comment") },
        parentId: null,
        chapter: { is: publishedChapter },
        work: { is: visibleWork(true) },
      },
      select: { id: true, chapter: { select: { position: true } }, work: { select: { slug: true } } },
    }),
    db().work.findMany({ where: { authorId: userId, id: { in: idsOf("work") } }, select: { id: true } }),
    db().userContract.findMany({
      where: { OR: [{ recipientUserId: userId }, { sentById: userId }], id: { in: idsOf("user_contract") } },
      select: { id: true, recipientUserId: true },
    }),
    db().publisherSubmission.findMany({
      where: { authorId: userId, id: { in: idsOf("publisher_submission") } },
      select: { id: true },
    }),
    db().order.findMany({
      where: { readerId: userId, id: { in: idsOf(orderEntity) } },
      select: { id: true, orderNo: true },
    }),
  ]);

  return new Map([
    ...works.map(({ id, slug }) => [id, `/kitap/${slug}`] as const),
    ...comments.map(({ id, chapter, work }) => [id, `/oku/${work.slug}/bolum-${chapter?.position}#yorum-${id}`] as const),
    ...ownWorks.map(({ id }) => [id, `/eserlerim/${id}/pasaport`] as const),
    ...ownWorks.map(({ id }) => [reviewKey(id), `/geri-bildirimler?eser=${id}`] as const),
    ...contracts.map(({ id, recipientUserId }) => {
      const isRecipient = recipientUserId === userId;
      return [id, `${isRecipient ? "/sozlesmelerim" : contractPaths.contracts}/${id}`] as const;
    }),
    ...orders.map(({ id, orderNo }) => [id, orderPath(orderNo)] as const),
    ...submissions.map(({ id }) => [id, `/yayinevleri#surec-${id}`] as const),
    ...idsOf(publishingContractEntity).map((id) => [id, `${contractPaths.publishing}/${id}`] as const),
    ...["role_request", "publisher_application"].flatMap(idsOf).map((id) => [id, `${accountPath}#rol-basvurusu`] as const),
    ...idsOf(mailAlertEntity).map((id) => [id, adminPaths.emailOperations] as const),
  ]);
}

/** Bir çalışma alanının, bildirimleri kendi sayfalarına bağlayan adresleri. */
type AreaTargets = (userId: string, related: Related[]) => Promise<Map<string, string>>;

type ListOptions = { getAreaTargets?: AreaTargets; /** Yalnız bu türdeki kayıtların bildirimleri. */ relatedType?: string };

export async function getNotifications(
  userId: string,
  { getAreaTargets, relatedType }: ListOptions = {},
): Promise<MemberNotification[]> {
  const notifications = await db().notification.findMany({
    where: { userId, relatedEntityType: relatedType },
    orderBy: { createdAt: "desc" },
    take: listLimit,
  });
  const targets = await getTargets(userId, notifications);
  const areaTargets = await getAreaTargets?.(userId, notifications);

  return notifications.map(({ id, type, title, message, readAt, createdAt, relatedEntityId }) => ({
    id,
    title,
    message,
    isRead: readAt !== null,
    createdAt: createdAt.toISOString(),
    href:
      areaTargets?.get(relatedEntityId ?? "") ??
      (type === "editor_review" ? targets.get(reviewKey(relatedEntityId ?? "")) : undefined) ??
      targets.get(relatedEntityId ?? "") ??
      null,
  }));
}
