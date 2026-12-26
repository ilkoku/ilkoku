import "server-only";

import { createHash } from "node:crypto";

import { demoPage } from "@/content/admin/demo";
import { Prisma } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { hashPassword } from "@/server/account/password";
import { nextPublicId } from "@/server/account/public-id";
import { db, type Transaction } from "@/server/db";

import {
  chapterText,
  chapterTitles,
  demoAccounts,
  demoEmails,
  demoPublisherSlug,
  demoWorks,
  type DemoName,
  type DemoWork,
} from "./cast";

const daysAgo = (count: number) => new Date(Date.now() - count * 24 * 60 * 60 * 1000);
const hashOf = (text: string) => createHash("sha256").update(text).digest("hex");

type People = Record<DemoName, string>;
type PlacedWork = { id: string; authorId: string; chapterIds: string[] };

async function addPeople(transaction: Transaction, password: string): Promise<People> {
  const passwordHash = await hashPassword(password);
  const people = {} as People;
  for (const [name, account] of Object.entries(demoAccounts) as [DemoName, (typeof demoAccounts)[DemoName]][]) {
    const { email, role, birthYear, city } = account;
    const { id } = await transaction.user.create({
      data: {
        publicId: await nextPublicId(transaction, "user"),
        email,
        passwordHash,
        fullName: account.name,
        displayName: account.name,
        username: email.split("@")[0],
        role,
        bio: "bio" in account ? account.bio : null,
        emailVerified: new Date(),
        termsAcceptedAt: new Date(),
        profile: {
          create: {
            birthYear,
            city,
            country: "Türkiye",
            writingGenres: "genre" in account ? JSON.stringify([account.genre]) : null,
          },
        },
        // Editör alanı yalnız onaylı başvurusu olana açılır.
        roleRequests:
          role === "editor" ? { create: { requestedRole: role, status: "approved", reviewedAt: new Date() } } : undefined,
      },
    });
    people[name] = id;
  }
  await transaction.auditLog.createMany({
    data: Object.entries(people).map(([name, id]) => ({
      action: "profile_updated",
      actorId: id,
      entityType: "AgeVerification",
      entityId: id,
      metadata: JSON.stringify({
        adultEligibleAt: new Date(Date.UTC(demoAccounts[name as DemoName].birthYear + 18, 11, 31)),
      }),
    })),
  });
  return people;
}

/** Eserin geldiği aşamaya kadarki editör görevleri ve raporları. */
async function addReviews(
  transaction: Transaction,
  { review }: DemoWork,
  { id: workId, authorId }: PlacedWork,
  people: People,
) {
  const add = async (stage: "first" | "second", editorId: string, state: "waiting" | "in_progress" | "completed") => {
    const isTaken = state !== "waiting";
    const start = stage === "first" ? 12 : 7;
    const completedAt = state === "completed" ? daysAgo(start - 4) : null;
    const { id: assignmentId } = await transaction.editorReviewAssignment.create({
      data: {
        workId,
        stage,
        source: "pool",
        status: state,
        ...(isTaken ? { editorId, assignedAt: daysAgo(start), startedAt: daysAgo(start), completedAt } : {}),
      },
    });
    if (!isTaken) return;
    await transaction.editorFeedback.create({
      data: {
        ...demoPage.scene.report[stage],
        workId,
        authorId,
        editorId,
        assignmentId,
        isProfessionalReview: true,
        reportStatus: completedAt ? "completed" : "draft",
      },
    });
  };

  if (review === "not_requested") return;
  const isFirstDone = review !== "requested" && review !== "in_progress";
  await add("first", people.editorA, review === "requested" ? "waiting" : isFirstDone ? "completed" : "in_progress");
  if (isFirstDone) {
    await add(
      "second",
      people.editorB,
      review === "awaiting_second_editor" ? "waiting" : review === "completed" ? "completed" : "in_progress",
    );
  }
}

async function addWork(transaction: Transaction, work: DemoWork, people: People): Promise<PlacedWork> {
  const { slug, title, genre, rating, review, status } = work;
  const authorId = people[work.author];
  const publishedAt = status === "published" ? daysAgo(18) : null;
  const archivedAt = status === "archived" ? daysAgo(25) : null;
  const isAssigned = review !== "not_requested" && review !== "requested";

  const { id, publicId, chapters } = await transaction.work.create({
    data: {
      publicId: await nextPublicId(transaction, "work"),
      slug,
      title,
      subtitle: demoPage.scene.subtitle,
      description: demoPage.scene.description(title),
      genre,
      contentRating: rating,
      contentRatingConfirmedAt: daysAgo(20),
      authorId,
      status,
      visibility: publishedAt ? "public" : "private",
      publishedAt,
      archivedAt,
      editorReviewStatus: review,
      editorReviewRequestedAt: review === "not_requested" ? null : daysAgo(13),
      editorReviewCompletedAt: review === "completed" ? daysAgo(3) : null,
      assignedEditorId: isAssigned ? people.editorA : null,
      assignedAt: isAssigned ? daysAgo(12) : null,
      chapters: {
        create: chapterTitles.map((chapter, index) => ({
          authorId,
          title: chapter,
          content: chapterText(work, chapter),
          position: index + 1,
          status,
          publishedAt,
          archivedAt,
        })),
      },
    },
    include: { chapters: { orderBy: { position: "asc" } } },
  });

  const contentHash = hashOf(chapters.map(({ content }) => content).join("\n"));
  await transaction.workVersion.create({ data: { workId: id, versionNumber: 1, title, contentHash } });
  await transaction.ownershipStamp.create({
    data: { workId: id, authorId, contentHash, stampCode: `DEMO-${publicId}` },
  });

  const placed = { id, authorId, chapterIds: chapters.map((chapter) => chapter.id) };
  await addReviews(transaction, work, placed, people);
  return placed;
}

const { comment, share, note, letter, editorRequest, editorReview, notices } = demoPage.scene;

/** Okurun izleri: favoriler, okuma ilerlemesi, yer işareti ve yazarın yanıtladığı yorum. */
async function addReader(transaction: Transaction, workOf: (slug: string) => PlacedWork, { reader: userId, nehir }: People) {
  const reading = workOf("karanlik-iskele");
  const finished = workOf("mavi-defter");
  const [chapterId, lastChapterId] = reading.chapterIds;

  await transaction.favorite.createMany({ data: [reading, finished].map(({ id: workId }) => ({ userId, workId })) });
  await transaction.readingProgress.createMany({
    data: [
      { userId, workId: reading.id, chapterId: lastChapterId, progressPercent: 60 },
      {
        userId,
        workId: finished.id,
        chapterId: finished.chapterIds[1],
        progressPercent: 100,
        completed: true,
        completedAt: daysAgo(2),
      },
    ],
  });
  await transaction.bookmark.create({ data: { userId, workId: reading.id, chapterId, position: 1 } });

  const { id: parentId } = await transaction.comment.create({
    data: {
      publicId: await nextPublicId(transaction, "comment"),
      userId,
      workId: reading.id,
      chapterId,
      content: comment.question,
    },
  });
  await transaction.comment.create({
    data: {
      publicId: await nextPublicId(transaction, "comment"),
      userId: nehir,
      workId: reading.id,
      chapterId,
      parentId,
      content: comment.answer,
    },
  });
  await transaction.notification.create({
    data: {
      userId,
      type: "reader_comment_reply",
      ...notices.reply,
      relatedEntityType: "comment",
      relatedEntityId: parentId,
    },
  });
}

/** Demo yayınevi: ekibi, keşif izleri, paylaşımı, editör talepleri ve iki başvurusu. */
async function addPublisher(transaction: Transaction, workOf: (slug: string) => PlacedWork, people: People) {
  const { owner: ownerId, member: memberUserId, editorA, editorB, mert, ipek, arda } = people;
  const { id: publisherId, members } = await transaction.publisher.create({
    data: {
      ...demoPage.scene.publisher,
      publicId: await nextPublicId(transaction, "publisher"),
      slug: demoPublisherSlug,
      corporateEmail: demoAccounts.owner.email,
      publicationCategories: JSON.stringify(["Roman", "Öykü", "Gençlik"]),
      verified: true,
      members: {
        create: [
          { userId: ownerId, role: "owner" },
          { userId: memberUserId, role: "editorial" },
        ],
      },
    },
    include: { members: { where: { role: "editorial" } } },
  });
  const [{ id: membershipId }] = members;
  const by = { publisherId, createdById: ownerId };
  const [liked, followed, accepted, pending] = ["ruzgarin-defteri", "haritadaki-bosluk", "mavi-defter", "kayip-harfler"].map(
    workOf,
  );

  await transaction.publisherWorkLike.createMany({ data: [liked, followed].map(({ id: workId }) => ({ ...by, workId })) });
  await transaction.publisherWorkFavorite.create({ data: { ...by, workId: followed.id } });
  await transaction.publisherAuthorLike.create({ data: { ...by, authorId: mert } });
  await transaction.publisherAuthorFavorite.create({ data: { ...by, authorId: ipek } });
  await transaction.publisherAuthorFollow.create({ data: { ...by, authorId: ipek } });
  await transaction.publisherDiscoveryShare.create({
    data: { ...by, workId: followed.id, channel: "team", note: share, recipients: { create: { membershipId } } },
  });
  await transaction.publisherPermissionRequest.create({
    data: {
      publisherId,
      membershipId,
      requestedById: memberUserId,
      permission: "share_internal",
      requestNote: note,
      pendingKey: `${membershipId}:share_internal`,
    },
  });

  await transaction.publisherEditorRequest.create({
    data: {
      publisherId,
      workId: liked.id,
      requestedById: ownerId,
      requestNote: editorRequest,
      activeKey: `${publisherId}:${liked.id}`,
    },
  });
  await transaction.publisherEditorRequest.create({
    data: {
      publisherId,
      workId: followed.id,
      requestedById: ownerId,
      assignedEditorId: editorB,
      requestNote: editorRequest,
      status: "completed",
      claimedAt: daysAgo(6),
      startedAt: daysAgo(6),
      completedAt: daysAgo(1),
      review: { create: { editorId: editorB, ...editorReview, status: "completed", completedAt: daysAgo(1) } },
    },
  });

  const submission = { publisherId, authorId: arda, coverLetter: letter };
  await transaction.publisherSubmission.create({
    data: {
      ...submission,
      workId: pending.id,
      submittedAt: daysAgo(2),
      events: { create: { type: "submitted", actorId: arda, title: "Başvuru alındı" } },
    },
  });
  await transaction.publisherSubmission.create({
    data: {
      ...submission,
      workId: accepted.id,
      status: "accepted",
      submittedAt: daysAgo(10),
      events: {
        create: [
          { type: "submitted", actorId: arda, title: "Başvuru alındı", createdAt: daysAgo(10) },
          { type: "decision_changed", actorId: ownerId, title: "Başvuru kabul edildi", createdAt: daysAgo(5) },
        ],
      },
      publicationPlan: {
        create: {
          status: "production",
          targetPublicationDate: daysAgo(-60),
          coverStatus: "completed",
          layoutStatus: "in_progress",
          printRun: 1000,
        },
      },
    },
  });

  await transaction.editorFavorite.create({ data: { editorId: editorA, workId: followed.id } });
  await transaction.editorRecommendation.create({
    data: { workId: followed.id, senderEditorId: editorA, recipientEditorId: editorB },
  });
  await transaction.notification.createMany({
    data: [
      { userId: mert, type: "system", ...notices.liked, relatedEntityType: "work", relatedEntityId: liked.id },
      {
        userId: editorB,
        type: "editor_recommendation",
        ...notices.recommended,
        relatedEntityType: "work",
        relatedEntityId: followed.id,
      },
      { userId: memberUserId, type: "publisher_discovery_shared", ...notices.shared },
    ],
  });
}

/**
 * Demo kayıtlarını siler. Demo hesapları gerçek bir üyenin eserine ya da başvurusuna karıştıysa hiçbir
 * şey silinmez: o kayıtlar gerçek üyenindir.
 */
async function clear(transaction: Transaction) {
  const demoUser = { email: { in: demoEmails } };
  const people = await transaction.user.findMany({ where: demoUser, select: { id: true } });
  const publisher = await transaction.publisher.findUnique({ where: { slug: demoPublisherSlug }, select: { id: true } });
  const ids = people.map(({ id }) => id);

  const others = { is: { NOT: demoUser } };
  const [reports, submissions] = [
    await transaction.editorFeedback.count({ where: { editorId: { in: ids }, author: others } }),
    await transaction.publisherSubmission.count({ where: { publisherId: publisher?.id ?? "", author: others } }),
  ];
  if (reports + submissions > 0) throw new AccountError(demoPage.errors.shared);

  await transaction.work.deleteMany({ where: { authorId: { in: ids } } });
  if (publisher) {
    await transaction.publisherEditorRequest.deleteMany({ where: { publisherId: publisher.id } });
    await transaction.publisher.delete({ where: { id: publisher.id } });
  }
  await transaction.user.deleteMany({ where: { id: { in: ids } } });
}

/** Demo hesaplarına bağlanmış, silinemeyen bir kayıt (ör. sipariş) varsa işlem bütünüyle geri alınır. */
async function run(work: (transaction: Transaction) => Promise<void>) {
  try {
    await db().$transaction(work, { timeout: 60_000 });
  } catch (error) {
    const isBound = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003";
    throw isBound ? new AccountError(demoPage.errors.shared) : error;
  }
}

export const removeDemo = () => run(clear);

/** Demoyu baştan kurar; önceki demo varsa yerine geçer. */
export const buildDemo = (password: string) =>
  run(async (transaction) => {
    await clear(transaction);
    const people = await addPeople(transaction, password);
    const works = new Map<string, PlacedWork>();
    for (const work of demoWorks) works.set(work.slug, await addWork(transaction, work, people));

    const workOf = (slug: string) => {
      const work = works.get(`demo-${slug}`);
      if (!work) throw new Error(`Demo eser bulunamadı: ${slug}`);
      return work;
    };
    await addReader(transaction, workOf, people);
    await addPublisher(transaction, workOf, people);
  });

export async function getDemoCounts() {
  const demoUser = { email: { in: demoEmails } };
  const [accounts, works, submissions] = await Promise.all([
    db().user.count({ where: demoUser }),
    db().work.count({ where: { author: { is: demoUser } } }),
    db().publisherSubmission.count({ where: { publisher: { is: { slug: demoPublisherSlug } } } }),
  ]);
  return { accounts, works, submissions };
}
