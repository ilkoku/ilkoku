import "server-only";

import { submissionPage } from "@/content/publisher";
import { toDay } from "@/lib/days";
import type { PublicationPlan } from "@/lib/publisher/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";

import { confirmMember, type Member } from "./access";
import { lockSubmission, notifyAuthor } from "./submissions";

/** Plan alanlarının ekrandaki adları. */
const fieldNames = {
  status: "status",
  coverStatus: "cover",
  layoutStatus: "layout",
  isbn: "isbn",
  printRun: "printRun",
  notes: "notes",
  targetPublicationDate: "date",
} satisfies Record<keyof PublicationPlan, keyof typeof submissionPage.plan.fields>;

const valueOf = (value: PublicationPlan[keyof PublicationPlan]) => (value instanceof Date ? value.getTime() : value);

/**
 * Yayın planını kaydeder; bir şey değişmediyse yazara haber verilmez. `seen`, formun açıldığı planın
 * tarihidir: plan o sırada başkasınca değiştirildiyse üstüne yazılmaz.
 */
export const savePlan = (member: Member, submissionId: string, plan: PublicationPlan, seen: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "manage_publication_plan");
    const { unavailable } = submissionPage.plan;
    const { status, author, work } = await lockSubmission(transaction, member, submissionId, unavailable);
    if (status !== "accepted") throw new AccountError(unavailable);

    const previous = await transaction.publicationPlan.findUnique({ where: { submissionId } });
    if ((previous?.updatedAt.toISOString() ?? "") !== seen) throw new AccountError(submissionPage.plan.changed);
    const fields = Object.keys(plan) as (keyof PublicationPlan)[];
    const changedFields = fields.filter((field) => !previous || valueOf(previous[field]) !== valueOf(plan[field]));
    if (changedFields.length === 0) return;
    const { targetPublicationDate: target } = plan;
    const isPast = target !== null && target.toISOString().slice(0, 10) < toDay(new Date());
    if (isPast && plan.status !== "published" && changedFields.includes("targetPublicationDate")) {
      throw new AccountError(submissionPage.plan.pastDate);
    }

    const saved = await transaction.publicationPlan.upsert({
      where: { submissionId },
      create: { submissionId, ...plan },
      update: plan,
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: member.userId,
      entity: { type: "Work", id: work.id },
      details: {
        source: previous ? "publisher_publication_plan_updated" : "publisher_publication_plan_created",
        publicationPlanId: saved.id,
        publisherId: member.publisherId,
        publisherSubmissionId: submissionId,
        changedFields,
        from: previous?.status ?? null,
        to: plan.status,
      },
    });
    const { created, updated, fields: names } = submissionPage.plan;
    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId,
        actorId: member.userId,
        type: "internal_note",
        title: previous ? updated : created,
        detail: previous ? changedFields.map((field) => names[fieldNames[field]]).join(", ") : null,
      },
    });
    await notifyAuthor(transaction, submissionId, author.id, {
      title: "Yayın planı güncellendi",
      message: `${work.title} eserin için yayın planı güncellendi.`,
    });
  });
