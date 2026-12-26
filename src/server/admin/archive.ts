import "server-only";

import { deletionPage, removals } from "@/content/admin/archive";
import type { Prisma } from "@/generated/prisma/client";
import type { ArchivedKind, RemovableKind } from "@/lib/admin/records";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { soldWork } from "@/server/commerce/seller";
import { db, type Transaction } from "@/server/db";
import type { Envelope } from "@/server/mail/editor-letters";
import { containing } from "@/server/search";
import { moveToArchive, restoreAsDraft } from "@/server/writer/archive";
import { removeDesk } from "@/server/writer/desk-settings";

import { asAdmin, type AdminWork } from "./access";
import { showComment } from "./comments";
import { matchesPerson } from "./people";
import { changeUserStatus, lockUser } from "./user-control";

const { messages } = deletionPage;
const archiveLimit = 100;
export const removalLimit = 40;

const nameSelect = { select: { publicId: true, displayName: true, fullName: true } } as const;

/** Kapatılmış, arşivlenmiş ve gizlenmiş son kayıtlar. */
export async function getArchive() {
  const recent = { orderBy: { updatedAt: "desc" }, take: archiveLimit } as const;
  const [users, works, publishers, comments] = await Promise.all([
    db().user.findMany({
      where: { OR: [{ status: { not: "active" } }, { deletedAt: { not: null } }] },
      ...recent,
      select: { id: true, ...nameSelect.select, email: true, role: true, status: true, updatedAt: true },
    }),
    db().work.findMany({
      where: { OR: [{ status: "archived" }, { archivedAt: { not: null } }] },
      ...recent,
      select: { id: true, publicId: true, title: true, archivedAt: true, updatedAt: true, author: nameSelect },
    }),
    db().publisher.findMany({
      where: { OR: [{ active: false }, { archivedAt: { not: null } }] },
      ...recent,
      select: { id: true, publicId: true, companyName: true, archivedAt: true, updatedAt: true },
    }),
    db().comment.findMany({
      where: { OR: [{ status: "hidden" }, { deletedAt: { not: null } }] },
      ...recent,
      select: {
        id: true,
        publicId: true,
        content: true,
        updatedAt: true,
        user: nameSelect,
        work: { select: { title: true } },
      },
    }),
  ]);
  return { users, works, publishers, comments };
}

async function restoreWork({ transaction, adminId }: AdminWork, id: string) {
  await transaction.$queryRaw`SELECT id FROM Work WHERE id = ${id} FOR UPDATE`;
  const work = await transaction.work.findUnique({
    where: { id },
    select: { publicId: true, status: true, archivedAt: true },
  });
  if (!work || (work.status !== "archived" && !work.archivedAt)) throw new AccountError(messages.missing);
  await restoreAsDraft(transaction, id);
  await audit(transaction, {
    action: "work_status_changed",
    userId: adminId,
    entity: { type: "Work", id },
    details: { source: "admin_archive_center", oldStatus: work.status, newStatus: "draft", publicId: work.publicId },
  });
}

async function restorePublisher({ transaction, adminId }: AdminWork, id: string) {
  const publisher = await transaction.publisher.findUnique({ where: { id }, select: { publicId: true, active: true } });
  if (!publisher) throw new AccountError(messages.missing);
  await transaction.publisher.update({ where: { id }, data: { active: true, archivedAt: null } });
  await audit(transaction, {
    action: "publisher_status_changed",
    userId: adminId,
    entity: { type: "Publisher", id },
    details: { source: "admin_archive_center", oldStatus: "archived", newStatus: "active", publicId: publisher.publicId },
  });
}

/** Arşivden çıkarır; yeniden açılan üyeye gidecek mektubu döndürür. */
export async function restoreRecord(kind: ArchivedKind, id: string): Promise<Envelope | null> {
  if (kind === "user") return (await changeUserStatus(id, "active")).envelope;
  const restore = { work: restoreWork, publisher: restorePublisher, comment: showComment }[kind];
  await asAdmin((work) => restore(work, id));
  return null;
}

const openReview = {
  status: { in: ["waiting", "assigned", "in_progress"] },
} satisfies Prisma.EditorReviewAssignmentWhereInput;
const openRequest = { status: { in: ["waiting", "in_progress"] } } satisfies Prisma.PublisherEditorRequestWhereInput;

const removablePeople = (role: "writer" | "editor", query: string | undefined): Prisma.UserWhereInput => ({
  role,
  deletedAt: null,
  ...matchesPerson(query),
});

const removableWorks = (query: string | undefined): Prisma.WorkWhereInput => ({
  archivedAt: null,
  status: { not: "archived" },
  OR: query
    ? [
        ...containing(query).flatMap((text) => [{ publicId: text }, { title: text }]),
        { author: { is: matchesPerson(query) } },
      ]
    : undefined,
});

const removablePublishers = (query: string | undefined): Prisma.PublisherWhereInput => ({
  archivedAt: null,
  OR: query
    ? containing(query).flatMap((text) => [{ companyName: text }, { publicId: text }, { slug: text }])
    : undefined,
});

export async function countRemovable(query: string | undefined): Promise<Record<RemovableKind, number>> {
  const [yazar, eser, yayinevi, editor] = await Promise.all([
    db().user.count({ where: removablePeople("writer", query) }),
    db().work.count({ where: removableWorks(query) }),
    db().publisher.count({ where: removablePublishers(query) }),
    db().user.count({ where: removablePeople("editor", query) }),
  ]);
  return { yazar, eser, yayinevi, editor };
}

const recentRemovable = { orderBy: { updatedAt: "desc" }, take: removalLimit } as const;
const accountSelect = { id: true, ...nameSelect.select, email: true, status: true } as const;

export async function getRemovableWriters(query: string | undefined) {
  const writers = await db().user.findMany({
    where: removablePeople("writer", query),
    ...recentRemovable,
    select: {
      ...accountSelect,
      _count: { select: { works: true, publisherSubmissions: true } },
      works: { where: soldWork, take: 1, select: { id: true } },
    },
  });
  return writers.map(({ works, ...writer }) => ({ ...writer, isBlocked: works.length > 0 }));
}

export async function getRemovableEditors(query: string | undefined) {
  const editors = await db().user.findMany({
    where: removablePeople("editor", query),
    ...recentRemovable,
    select: {
      ...accountSelect,
      _count: {
        select: {
          editorReviewAssignments: { where: openReview },
          feedbackWritten: { where: { isProfessionalReview: true, reportStatus: "completed" } },
        },
      },
    },
  });
  const requests = await db().publisherEditorRequest.groupBy({
    by: ["assignedEditorId"],
    where: { ...openRequest, assignedEditorId: { in: editors.map(({ id }) => id) } },
    _count: true,
  });
  const requestCounts = new Map(requests.map(({ assignedEditorId, _count }) => [assignedEditorId, _count]));

  return editors.map(({ _count, ...editor }) => {
    const openReviews = _count.editorReviewAssignments;
    const openRequests = requestCounts.get(editor.id) ?? 0;
    return {
      ...editor,
      openReviews,
      openRequests,
      completed: _count.feedbackWritten,
      isBlocked: openReviews + openRequests > 0,
    };
  });
}

export async function getRemovableWorks(query: string | undefined) {
  const works = await db().work.findMany({
    where: removableWorks(query),
    ...recentRemovable,
    select: {
      id: true,
      publicId: true,
      title: true,
      status: true,
      author: nameSelect,
      _count: {
        select: {
          chapters: { where: { archivedAt: null } },
          commerceOrders: { where: { status: "paid" } },
          entitlements: { where: { status: "active" } },
        },
      },
    },
  });
  return works.map((work) => ({ ...work, isBlocked: work._count.commerceOrders + work._count.entitlements > 0 }));
}

export const getRemovablePublishers = (query: string | undefined) =>
  db().publisher.findMany({
    where: removablePublishers(query),
    ...recentRemovable,
    select: {
      id: true,
      publicId: true,
      companyName: true,
      slug: true,
      active: true,
      _count: { select: { members: { where: { active: true } }, submissions: { where: { archivedAt: null } } } },
    },
  });

const source = "admin_deletion_center";

async function isBusy(transaction: Transaction, role: "writer" | "editor", userId: string) {
  if (role === "writer") return (await transaction.work.count({ where: { authorId: userId, ...soldWork } })) > 0;
  const reviews = await transaction.editorReviewAssignment.count({ where: { editorId: userId, ...openReview } });
  const requests = await transaction.publisherEditorRequest.count({ where: { assignedEditorId: userId, ...openRequest } });
  return reviews + requests > 0;
}

/** Hesabı kapatır ve oturumlarını bitirir; kayıtları ve geçmişi kalır. */
async function removeAccount({ transaction, adminId }: AdminWork, role: "writer" | "editor", userId: string) {
  const user = await lockUser(transaction, userId);
  if (user.role !== role || user.deletedAt) throw new AccountError(messages.missing);
  if (await isBusy(transaction, role, userId))
    throw new AccountError(removals[role === "writer" ? "yazar" : "editor"].blocked);

  await transaction.user.update({ where: { id: userId }, data: { status: "disabled", deletedAt: new Date() } });
  await transaction.session.deleteMany({ where: { userId } });
  await removeDesk(transaction, userId);
  await audit(transaction, {
    action: "user_status_changed",
    userId: adminId,
    entity: { type: "User", id: userId },
    details: { source, oldStatus: user.status, newStatus: "disabled", publicId: user.publicId, role, sessionsRevoked: true },
  });
}

async function removeWork({ transaction, adminId }: AdminWork, id: string) {
  await transaction.$queryRaw`SELECT id FROM Work WHERE id = ${id} FOR UPDATE`;
  const work = await transaction.work.findUnique({
    where: { id },
    select: { id: true, title: true, publicId: true, status: true },
  });
  if (!work || work.status === "archived") throw new AccountError(messages.missing);
  if ((await transaction.work.count({ where: { id, ...soldWork } })) > 0) throw new AccountError(removals.eser.blocked);

  await moveToArchive(transaction, work, { id: adminId, name: "yönetim" });
  await audit(transaction, {
    action: "work_status_changed",
    userId: adminId,
    entity: { type: "Work", id },
    details: { source, oldStatus: work.status, newStatus: "archived", publicId: work.publicId },
  });
}

async function removePublisher({ transaction, adminId }: AdminWork, id: string) {
  await transaction.$queryRaw`SELECT id FROM Publisher WHERE id = ${id} FOR UPDATE`;
  const publisher = await transaction.publisher.findUnique({
    where: { id },
    select: { publicId: true, active: true, archivedAt: true },
  });
  if (!publisher || publisher.archivedAt) throw new AccountError(messages.missing);

  await transaction.publisher.update({ where: { id }, data: { active: false, archivedAt: new Date() } });
  await audit(transaction, {
    action: "publisher_status_changed",
    userId: adminId,
    entity: { type: "Publisher", id },
    details: {
      source,
      oldStatus: publisher.active ? "active" : "disabled",
      newStatus: "archived",
      publicId: publisher.publicId,
    },
  });
}

export const removeRecord = (kind: RemovableKind, id: string) =>
  asAdmin((work) => {
    if (kind === "eser") return removeWork(work, id);
    if (kind === "yayinevi") return removePublisher(work, id);
    return removeAccount(work, kind === "yazar" ? "writer" : "editor", id);
  });
