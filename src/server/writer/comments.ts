import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { writerComments } from "@/content/writer";
import { tableTime } from "@/lib/format";
import { AccountError } from "@/server/account/error";
import { nextPublicId } from "@/server/account/public-id";
import { db } from "@/server/db";
import { authorName, visibleComment, visibleWork } from "@/server/reader/visible";
import { commentSelect, toComment } from "@/server/reading/comments";

const latest = 50;
const day = 24 * 60 * 60 * 1000;

/** Yazarın yayındaki eserlerine okurların yazdığı ana yorumlar; yazarın kendi yorumu sayılmaz. */
const readerComments = (authorId: string) =>
  ({
    ...visibleComment,
    parentId: null,
    userId: { not: authorId },
    work: { is: { ...visibleWork(true), authorId } },
  }) satisfies Prisma.CommentWhereInput;

const authorReplies = (authorId: string) =>
  ({ where: { ...visibleComment, userId: authorId }, orderBy: { createdAt: "asc" }, take: 1 }) satisfies Prisma.CommentFindManyArgs;

type Tally = { total: number; waiting: number };
export type CommentSummary = Tally & {
  last30Days: number;
  latestAt: Date | null;
  works: (Tally & { id: string; title: string })[];
};

export async function getCommentSummary(authorId: string): Promise<CommentSummary> {
  const comments = await db().comment.findMany({
    where: readerComments(authorId),
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      work: { select: { id: true, title: true } },
      replies: { ...authorReplies(authorId), select: { id: true } },
    },
  });

  const works = new Map<string, CommentSummary["works"][number]>();
  for (const { work, replies } of comments) {
    const tally = works.get(work.id) ?? { ...work, total: 0, waiting: 0 };
    works.set(work.id, { ...tally, total: tally.total + 1, waiting: tally.waiting + (replies.length === 0 ? 1 : 0) });
  }
  const monthAgo = Date.now() - 30 * day;

  return {
    total: comments.length,
    waiting: comments.filter(({ replies }) => replies.length === 0).length,
    last30Days: comments.filter(({ createdAt }) => createdAt.getTime() >= monthAgo).length,
    latestAt: comments.at(0)?.createdAt ?? null,
    works: [...works.values()].sort((a, b) => b.total - a.total || a.title.localeCompare(b.title, "tr")),
  };
}

export async function getLatestComments(authorId: string) {
  const comments = await db().comment.findMany({
    where: readerComments(authorId),
    orderBy: { createdAt: "desc" },
    take: latest,
    select: {
      ...commentSelect,
      work: { select: { title: true } },
      chapter: { select: { title: true } },
      replies: { where: visibleComment, orderBy: { createdAt: "asc" }, take: latest, select: commentSelect },
    },
  });
  return comments.map(({ work, chapter, replies, ...comment }) => ({
    ...toComment(comment, authorId),
    place: [work.title, chapter?.title].filter(Boolean).join(" · "),
    isAnswered: replies.some(({ userId }) => userId === authorId),
    replies: replies.map((reply) => toComment(reply, authorId)),
  }));
}

/** CSV dosyasının satırları; en eski yorumdan başlar. */
export async function getCommentRows(authorId: string): Promise<string[][]> {
  const comments = await db().comment.findMany({
    where: readerComments(authorId),
    orderBy: { createdAt: "asc" },
    select: {
      ...commentSelect,
      publicId: true,
      work: { select: { title: true } },
      chapter: { select: { title: true } },
      replies: { ...authorReplies(authorId), select: { content: true, createdAt: true } },
    },
  });
  return comments.map(({ publicId, work, chapter, user, content, createdAt, replies: [reply] }) => [
    publicId,
    work.title,
    chapter?.title ?? "",
    authorName(user),
    user.username ?? "",
    content,
    tableTime(createdAt),
    reply ? "Evet" : "Hayır",
    reply?.content ?? "",
    reply ? tableTime(reply.createdAt) : "",
  ]);
}

/** Yazarın yoruma tek yanıtını yazar, okura bildirir; e-posta gidecekse alıcısını döndürür. */
export async function replyToComment(authorId: string, commentId: string, content: string) {
  return db().$transaction(async (transaction) => {
    // Aynı yoruma iki pencereden birden yanıt yazılamasın.
    await transaction.$queryRaw`SELECT id FROM Comment WHERE id = ${commentId} FOR UPDATE`;
    const comment = await transaction.comment.findFirst({
      where: { ...readerComments(authorId), id: commentId },
      select: {
        userId: true,
        workId: true,
        chapterId: true,
        user: { select: { email: true, emailVerified: true, fullName: true } },
        work: { select: { slug: true, title: true } },
        chapter: { select: { position: true } },
        replies: { ...authorReplies(authorId), select: { id: true } },
      },
    });
    if (!comment) throw new AccountError(writerComments.unavailable);
    if (comment.replies.length > 0) throw new AccountError(writerComments.alreadyAnswered);

    const { userId, workId, chapterId, user, work, chapter } = comment;
    await transaction.comment.create({
      data: {
        publicId: await nextPublicId(transaction, "comment"),
        userId: authorId,
        workId,
        chapterId,
        parentId: commentId,
        content,
      },
    });
    await transaction.notification.create({
      data: {
        userId,
        type: "reader_comment_reply",
        title: "Yazar yorumuna yanıt verdi",
        message: `"${work.title}" eserindeki yorumuna yazar yanıt verdi.`,
        relatedEntityType: "comment",
        relatedEntityId: commentId,
      },
    });
    const path = chapter ? `/oku/${work.slug}/bolum-${chapter.position}` : `/kitap/${work.slug}`;
    return {
      path,
      workTitle: work.title,
      link: chapter ? `${path}#yorum-${commentId}` : path,
      recipient: user.emailVerified ? { email: user.email, fullName: user.fullName } : null,
    };
  });
}
