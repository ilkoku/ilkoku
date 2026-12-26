import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { nextPublicId } from "@/server/account/public-id";
import { readingPage } from "@/content/reader";
import { readSale, saleSelect } from "@/server/commerce/sale";
import { db, type Transaction } from "@/server/db";
import { authorName, countedComment, publishedChapter, readableWork, visibleComment, visibleWork } from "@/server/reader/visible";
import type { Reader } from "@/server/reader/works";

const { comments: texts } = readingPage;
const latest = 50;

export const commentSelect = {
  id: true,
  userId: true,
  content: true,
  createdAt: true,
  editedAt: true,
  user: { select: { displayName: true, fullName: true, username: true } },
} satisfies Prisma.CommentSelect;

type CommentRecord = Prisma.CommentGetPayload<{ select: typeof commentSelect }>;

export type ReaderComment = {
  id: string;
  userId: string;
  name: string;
  text: string;
  at: Date;
  isEdited: boolean;
  isAuthor: boolean;
};

/** Yorumun altında görünen ad: rumuzu olan üyenin gerçek adı yazılmaz. */
export const commenterName = (user: { displayName: string | null; fullName: string; username: string | null }) =>
  user.displayName ?? user.username?.replace(/^@/, "") ?? user.fullName;

export const toComment = ({ id, userId, content, createdAt, editedAt, user }: CommentRecord, authorId: string): ReaderComment => ({
  id,
  userId,
  name: commenterName(user),
  text: content,
  at: createdAt,
  isEdited: editedAt !== null,
  isAuthor: userId === authorId,
});

export async function getComments(chapterId: string) {
  const where = { ...countedComment, chapterId };
  const [total, comments] = await Promise.all([
    db().comment.count({ where }),
    db().comment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: latest,
      select: {
        ...commentSelect,
        work: { select: { authorId: true } },
        replies: { where: visibleComment, orderBy: { createdAt: "asc" }, take: latest, select: commentSelect },
      },
    }),
  ]);
  return {
    total,
    items: comments.map(({ work, replies, ...comment }) => ({
      ...toComment(comment, work.authorId),
      replies: replies.map((reply) => toComment(reply, work.authorId)),
    })),
  };
}

/** Yorumu yazar, yazara bildirim bırakır; e-posta gönderilecekse alıcısını döndürür. */
export async function addComment(reader: Reader, chapterId: string, content: string) {
  const chapter = await db().chapter.findFirst({
    where: { ...publishedChapter, id: chapterId, work: { is: visibleWork(reader.canReadAdult) } },
    select: {
      id: true,
      position: true,
      commerceAccess: { select: { accessType: true } },
      work: {
        select: {
          id: true,
          slug: true,
          title: true,
          author: { select: { id: true, email: true, emailVerified: true, displayName: true, fullName: true } },
          ...saleSelect(reader.id),
        },
      },
    },
  });
  if (!chapter || readSale(chapter.work).isLocked(chapter)) throw new AccountError(texts.unavailable);

  const { work } = chapter;
  const { author } = work;
  const isOwnWork = author.id === reader.id;

  await db().$transaction(async (transaction) => {
    const comment = await transaction.comment.create({
      data: { publicId: await nextPublicId(transaction, "comment"), userId: reader.id, workId: work.id, chapterId, content },
    });
    if (isOwnWork) return;
    await transaction.notification.create({
      data: {
        userId: author.id,
        type: "system",
        title: "Eserine yeni okur yorumu",
        message: `"${work.title}" eserine yeni bir okur yorumu geldi.`,
        relatedEntityType: "comment",
        relatedEntityId: comment.id,
      },
    });
  });

  return {
    path: `/oku/${work.slug}/bolum-${chapter.position}`,
    workTitle: work.title,
    recipient: !isOwnWork && author.emailVerified ? { email: author.email, fullName: authorName(author) } : null,
  };
}

/**
 * Okurun, bir yorumun altına yazdığı yanıt. Yanıta yanıt da aynı yorumun altına düşer. Yorumun sahibi
 * ve konuşmaya daha önce katılanlar bildirim alır; e-posta yalnız yorumun sahibine gider.
 */
export async function replyToReader(reader: Reader, commentId: string, content: string) {
  const comment = await db().comment.findFirst({
    where: { ...countedComment, id: commentId, chapter: { is: publishedChapter }, work: { is: readableWork(reader) } },
    select: {
      userId: true,
      workId: true,
      chapterId: true,
      user: { select: { email: true, emailVerified: true, fullName: true } },
      chapter: { select: { id: true, position: true, commerceAccess: { select: { accessType: true } } } },
      work: { select: { slug: true, title: true, ...saleSelect(reader.id) } },
      replies: { where: visibleComment, select: { userId: true } },
    },
  });
  if (!comment?.chapter || readSale(comment.work).isLocked(comment.chapter)) throw new AccountError(texts.replyClosed);

  const { userId: ownerId, workId, chapterId, user: owner, chapter, work, replies } = comment;
  const others = new Set([ownerId, ...replies.map(({ userId }) => userId)]);
  others.delete(reader.id);

  await db().$transaction(async (transaction) => {
    await transaction.comment.create({
      data: {
        publicId: await nextPublicId(transaction, "comment"),
        userId: reader.id,
        workId,
        chapterId,
        parentId: commentId,
        content,
      },
    });
    await transaction.notification.createMany({
      data: [...others].map((userId) => ({
        userId,
        type: "reader_comment_reply" as const,
        ...texts.replyNews[userId === ownerId ? "owner" : "participant"](work.title),
        relatedEntityType: "comment",
        relatedEntityId: commentId,
      })),
    });
  });
  const path = `/oku/${work.slug}/bolum-${chapter.position}`;
  return {
    path,
    workTitle: work.title,
    link: `${path}#yorum-${commentId}`,
    recipient: ownerId !== reader.id && owner.emailVerified ? { email: owner.email, fullName: owner.fullName } : null,
  };
}

/** Üyenin yazdığı yorumlar, yanıtlar ve aldığı yanıtlar; yönetimin gizledikleri de kendisine görünür. */
export async function getOwnComments(userId: string) {
  const comments = await db().comment.findMany({
    where: { userId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      ...commentSelect,
      status: true,
      work: { select: { authorId: true, slug: true, title: true } },
      chapter: { select: { position: true, title: true, status: true } },
      parent: { select: { content: true, deletedAt: true, status: true } },
      replies: { where: visibleComment, orderBy: { createdAt: "asc" }, take: latest, select: commentSelect },
    },
  });
  return comments.map(({ work, chapter, parent, status, replies, ...comment }) => ({
    ...toComment(comment, work.authorId),
    isHidden: status === "hidden",
    isReply: parent !== null,
    /** Yanıtsa, altına yazıldığı yorum; o yorum artık görünmüyorsa boş. */
    answered: parent && parent.deletedAt === null && parent.status !== "hidden" ? parent.content : null,
    place: [work.title, chapter?.title].filter(Boolean).join(" · "),
    path:
      status !== "hidden" && chapter?.status === "published"
        ? `/oku/${work.slug}/bolum-${chapter.position}#yorum-${comment.id}`
        : null,
    replies: replies.map((reply) => toComment(reply, work.authorId)),
  }));
}

/** Üyenin kendi yorumunu bulur ve işlem bitene kadar başka değişikliğe kapatır. */
async function lockOwnComment(transaction: Transaction, userId: string, id: string) {
  await transaction.$queryRaw`SELECT id FROM Comment WHERE id = ${id} FOR UPDATE`;
  const comment = await transaction.comment.findFirst({
    where: { id, userId, deletedAt: null },
    select: {
      publicId: true,
      status: true,
      content: true,
      chapter: { select: { position: true } },
      work: { select: { slug: true } },
    },
  });
  if (!comment) throw new AccountError(texts.missing);
  const { work, chapter } = comment;
  return { ...comment, path: chapter ? `/oku/${work.slug}/bolum-${chapter.position}` : `/kitap/${work.slug}` };
}

type OwnComment = Awaited<ReturnType<typeof lockOwnComment>>;

/** Bildirilmiş yorum değişse de yönetim neyin bildirildiğini görebilsin diye eski metin kayda geçer. */
const recordChange = (transaction: Transaction, userId: string, id: string, comment: OwnComment, newStatus: string) =>
  audit(transaction, {
    action: "comment_status_changed",
    userId,
    entity: { type: "Comment", id },
    details: {
      source: "member_own_comment",
      oldStatus: comment.status,
      newStatus,
      publicId: comment.publicId,
      ...(comment.status === "visible" ? {} : { text: comment.content }),
    },
  });

export const editComment = (userId: string, id: string, content: string) =>
  db().$transaction(async (transaction) => {
    const comment = await lockOwnComment(transaction, userId, id);
    if (comment.status === "hidden") throw new AccountError(texts.hidden);
    await transaction.comment.update({ where: { id }, data: { content, editedAt: new Date() } });
    if (comment.status === "reported") await recordChange(transaction, userId, id, comment, comment.status);
    return comment.path;
  });

/** Yorumu altındaki yanıtlarla birlikte kalıcı olarak siler. */
export const deleteComment = (userId: string, id: string) =>
  db().$transaction(async (transaction) => {
    const comment = await lockOwnComment(transaction, userId, id);
    await transaction.comment.deleteMany({ where: { OR: [{ parentId: id }, { id }] } });
    await recordChange(transaction, userId, id, comment, "deleted");
    return comment.path;
  });
