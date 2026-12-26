import "server-only";

import { workPage, type commentFilters, type workFilters } from "@/content/admin/works";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { AccountError } from "@/server/account/error";
import { saleSelect } from "@/server/commerce/sale";
import { getChosenDocument } from "@/server/commerce/sale-document";
import { db } from "@/server/db";
import { containing } from "@/server/search";
import { activeEditor } from "@/server/editor/access";
import { lockReview, mailTo, moveWork, notify } from "@/server/editor/record";
import { returnToPool } from "@/server/editor/review";
import { assignmentLetter, authorLetter, type Envelope } from "@/server/mail/editor-letters";

import { asAdmin } from "./access";
import { getReports } from "./comments";
import { paginate } from "./paging";
import { matchesPerson } from "./people";

const { messages } = workPage;

const personSelect = { select: { id: true, publicId: true, displayName: true, fullName: true, email: true } } as const;

const saleModels = {
  ucretli: { is: { saleModel: "paid" } },
  ucretsiz: { is: { saleModel: "free" } },
  secilmedi: { is: null },
} as const satisfies Record<string, Prisma.WorkWhereInput["saleConfiguration"]>;

type WorkFilterValues = FilterValues<typeof workFilters>;

/** `authorPublicId` yalnız yazar listesindeki bağlantıdan gelir; formda alanı yoktur. */
export async function getWorks(
  { arama, durum, hitap, model }: WorkFilterValues,
  authorPublicId: string | undefined,
  page: number,
) {
  const where: Prisma.WorkWhereInput = {
    status: durum,
    contentRating: hitap,
    saleConfiguration: model && saleModels[model],
    author: authorPublicId ? { is: { publicId: authorPublicId } } : undefined,
    OR: arama
      ? [
          ...containing(arama).flatMap((text) => [{ title: text }, { publicId: text }]),
          { author: { is: matchesPerson(arama) } },
        ]
      : undefined,
  };
  return paginate(
    page,
    20,
    () => db().work.count({ where }),
    (slice) =>
      db().work.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        ...slice,
        select: {
          id: true,
          publicId: true,
          title: true,
          status: true,
          visibility: true,
          contentRating: true,
          editorReviewStatus: true,
          createdAt: true,
          updatedAt: true,
          author: personSelect,
          ...saleSelect(""),
          saleConfiguration: {
            select: { saleModel: true, status: true, activatedAt: true, priceAmount: true, priceTaxTreatment: true },
          },
        },
      }),
  );
}

export const getAuthorName = (publicId: string) =>
  db().user.findUnique({ where: { publicId }, select: { displayName: true, fullName: true } });

export async function getWork(id: string) {
  const work = await db().work.findUnique({
    where: { id },
    select: {
      id: true,
      publicId: true,
      title: true,
      slug: true,
      genre: true,
      language: true,
      status: true,
      visibility: true,
      contentRating: true,
      editorReviewStatus: true,
      createdAt: true,
      updatedAt: true,
      author: personSelect,
      assignedEditor: personSelect,
      editorReviewAssignments: { select: { stage: true, status: true, editor: personSelect } },
      chapters: {
        orderBy: { position: "asc" },
        select: { id: true, position: true, title: true, status: true, commerceAccess: { select: { accessType: true } } },
      },
      _count: { select: { comments: true, favorites: true, publisherSubmissions: true, readingProgress: true } },
      ...saleSelect(""),
      saleConfiguration: {
        select: { saleModel: true, status: true, activatedAt: true, priceAmount: true, priceTaxTreatment: true },
      },
    },
  });
  return work && { ...work, document: await getChosenDocument(db(), id) };
}

/** Bekleyen incelemeye atanabilecek editörler. */
export const getAssignableEditors = (excludedIds: string[]) =>
  db().user.findMany({
    where: { ...activeEditor, id: { notIn: excludedIds } },
    orderBy: { fullName: "asc" },
    take: 200,
    select: personSelect.select,
  });

/** Yanıt vermeyen editörün görevini havuza döndürür. */
export const returnReview = (workId: string) =>
  asAdmin(async ({ transaction, adminId }) => {
    const work = await lockReview(transaction, workId);
    const assignment = { in_progress: work.first, second_in_progress: work.second }[String(work.status)];
    if (!assignment?.editorId) throw new AccountError(messages.changed);

    await returnToPool(transaction, work, assignment, adminId, "admin_review_returned_to_pool");
    await notify(transaction, assignment.editorId, workId, {
      type: "editor_review",
      title: "İnceleme görevi geri alındı",
      message: `Yönetici "${work.title}" eserinin inceleme görevini editör havuzuna geri aldı. Taslak raporun silindi.`,
    });
  });

/** Bekleyen incelemeyi seçilen editöre verir; editör ayrıca kabul etmez, inceleme hemen başlar. */
export const assignReview = (workId: string, editorId: string): Promise<Envelope[]> =>
  asAdmin(async ({ transaction, adminId }) => {
    const work = await lockReview(transaction, workId);
    const { title, author, firstEditor, status, first, second } = work;
    const stage = status === "requested" ? "first" : status === "awaiting_second_editor" ? "second" : null;
    const current = stage === "first" ? first : second;
    const isOpen = await transaction.work.count({ where: { id: workId, status: "published", archivedAt: null } });
    if (!stage || !isOpen || (current && current.status !== "waiting")) throw new AccountError(messages.changed);

    const editor = await transaction.user.findFirst({
      where: { ...activeEditor, id: editorId },
      select: { id: true, email: true, emailVerified: true, fullName: true },
    });
    if (!editor || editor.id === author.id || editor.id === firstEditor?.id) {
      throw new AccountError(messages.editorUnavailable);
    }

    const now = new Date();
    const assignment = {
      editorId,
      invitedEmail: null,
      source: "specific_editor",
      status: "in_progress",
      assignedAt: now,
      startedAt: now,
      completedAt: null,
    } as const;
    await transaction.editorReviewAssignment.upsert({
      where: { workId_stage: { workId, stage } },
      create: { workId, stage, ...assignment },
      update: assignment,
    });
    const isFirst = stage === "first";
    await moveWork(
      transaction,
      work,
      adminId,
      "admin_review_assigned_editor",
      isFirst
        ? { editorReviewStatus: "in_progress", assignedEditorId: editorId, assignedAt: now }
        : { editorReviewStatus: "second_in_progress" },
      editorId,
    );
    await notify(transaction, editorId, workId, {
      type: "editor_review",
      title: "Sana inceleme görevi atandı",
      message: `Yönetici "${title}" eserinin ${isFirst ? "birinci" : "ikinci"} editör incelemesini sana atadı.`,
    });
    await notify(transaction, author.id, workId, {
      type: "editor_review",
      title: isFirst ? "Editör eserini seçti" : "İkinci editör incelemesi başladı",
      message: isFirst
        ? `${title} adlı eserin profesyonel editör incelemesine alındı.`
        : `${title} adlı eserin için ikinci editör bağımsız incelemeye başladı.`,
    });
    return [
      ...mailTo(editor, assignmentLetter(title)),
      ...mailTo(author, authorLetter(isFirst ? "author_editor_claimed" : "author_second_editor_started", title)),
    ];
  });

export async function countComments() {
  const groups = await db().comment.groupBy({ by: ["status"], where: { deletedAt: null }, _count: true });
  const countOf = (status: (typeof groups)[number]["status"]) =>
    groups.find((group) => group.status === status)?._count ?? 0;
  const counts = { visible: countOf("visible"), reported: countOf("reported"), hidden: countOf("hidden") };
  return { total: counts.visible + counts.reported + counts.hidden, ...counts };
}

export async function getComments({ arama, durum }: FilterValues<typeof commentFilters>, page: number) {
  const where: Prisma.CommentWhereInput = {
    deletedAt: null,
    status: durum,
    OR: arama
      ? [
          ...containing(arama).flatMap((text) => [
            { publicId: text },
            { content: text },
            { work: { is: { OR: [{ publicId: text }, { title: text }] } } },
          ]),
          { user: { is: matchesPerson(arama) } },
        ]
      : undefined,
  };
  const list = await paginate(
    page,
    25,
    () => db().comment.count({ where }),
    (slice) =>
      db().comment.findMany({
        where,
        orderBy: { createdAt: "desc" },
        ...slice,
        select: {
          id: true,
          publicId: true,
          content: true,
          status: true,
          parentId: true,
          editedAt: true,
          createdAt: true,
          user: personSelect,
          work: { select: { id: true, publicId: true, title: true } },
          _count: { select: { replies: true } },
        },
      }),
  );
  const reports = await getReports(list.rows.map(({ id }) => id));
  return { ...list, rows: list.rows.map((comment) => ({ ...comment, reports: reports.get(comment.id) ?? [] })) };
}
