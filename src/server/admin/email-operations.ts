import "server-only";

import { randomUUID } from "node:crypto";

import { mailAlertEntity, operationsPage as page } from "@/content/admin/emails";
import { Prisma } from "@/generated/prisma/client";
import { canRetryTemplate } from "@/lib/mail-templates";
import { sha256 } from "@/server/account/token";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { recoveryLetter, recoveryTemplate } from "@/server/mail/admin-letters";
import { sendLetter } from "@/server/mail/letter";

import { requireAdmin } from "./access";
import { paginate } from "./paging";

const minutes = (count: number) => count * 60 * 1000;
const ago = (length: number) => new Date(Date.now() - length);

/** Bu sayıda e-posta bir saatte gitmezse yöneticiler uyarılır. */
export const alertLimit = 3;

const stalled = () =>
  ({ status: "pending", attemptedAt: { lte: ago(minutes(10)) } }) satisfies Prisma.EmailDeliveryWhereInput;
const failedLastHour = () =>
  ({ status: "failed", attemptedAt: { gte: ago(minutes(60)) } }) satisfies Prisma.EmailDeliveryWhereInput;

/* Yeniden haber vermenin ayrı bir tablosu yoktur; çözülen e-posta denetim kaydından bilinir. */
const retryAction = { action: "email_test_sent", entityType: "EmailRetry" } as const;

/** Müdahale bekleyenler: gitmeyen ya da yarıda kalan, henüz yeniden haber verilmemiş e-postalar. */
async function unresolved(): Promise<Prisma.EmailDeliveryWhereInput> {
  const retries = await db().auditLog.findMany({ where: retryAction, select: { entityId: true } });
  return {
    OR: [{ status: "failed" }, stalled()],
    id: { notIn: retries.flatMap(({ entityId }) => entityId ?? []) },
    template: { not: recoveryTemplate },
  };
}

const schedule = { id: "hourly" };

export async function getOperations() {
  const [lastHour, stalledCount, unresolvedCount, lastAccepted, check] = await Promise.all([
    db().emailDelivery.count({ where: failedLastHour() }),
    db().emailDelivery.count({ where: stalled() }),
    unresolved().then((where) => db().emailDelivery.count({ where })),
    db().emailDelivery.findFirst({
      where: { deliveryMode: "smtp", status: "sent" },
      orderBy: { sentAt: "desc" },
      select: { sentAt: true },
    }),
    db().emailOperationsSchedulerState.findUnique({ where: schedule }),
  ]);
  const isLate = !check?.lastSuccessAt || check.lastSuccessAt < ago(minutes(90));
  const needsAction = stalledCount > 0 || lastHour >= alertLimit;
  return {
    lastHour,
    stalled: stalledCount,
    unresolved: unresolvedCount,
    lastAcceptedAt: lastAccepted?.sentAt ?? null,
    check: { ...check, isLate },
    health: needsAction ? ("act" as const) : unresolvedCount > 0 || isLate ? ("watch" as const) : ("good" as const),
  };
}

export async function getUnresolvedEmails(requestedPage: number) {
  const where = await unresolved();
  return paginate(
    requestedPage,
    20,
    () => db().emailDelivery.count({ where }),
    (slice) => db().emailDelivery.findMany({ where, orderBy: { attemptedAt: "desc" }, ...slice }),
  );
}

/** Ulaşmayan bildirimin alıcısına, metni saklanmayan e-postanın yerine genel bir haber yollar. */
export async function retryEmail(id: string) {
  const { id: adminId } = await requireAdmin();
  const email = await db().emailDelivery.findFirst({ where: { AND: [await unresolved(), { id }] } });
  if (!email) throw new AccountError(page.retry.resolved);
  if (!canRetryTemplate(email.template)) throw new AccountError(page.retry.notAllowed);

  if (!(await sendLetter({ email: email.toAddress, fullName: null }, recoveryLetter(email.subject)))) {
    throw new AccountError(page.retry.failed);
  }
  await audit(db(), {
    action: retryAction.action,
    userId: adminId,
    entity: { type: retryAction.entityType, id },
    details: { source: "admin_email_retry", template: email.template },
  });
}

export const checkSources = ["hostinger", "cloudflare", "github"] as const;
type CheckSource = (typeof checkSources)[number] | "admin";

/** Aynı anda yalnız bir kontrol yürür; yarıda kalan kontrolün yeri 8 dakika sonra açılır. */
async function takeTurn(source: CheckSource) {
  const now = new Date();
  const turn = {
    leaseToken: randomUUID(),
    leaseUntil: new Date(now.getTime() + minutes(8)),
    lastAttemptAt: now,
    lastAttemptSource: source,
  };
  await db().emailOperationsSchedulerState.createMany({ data: schedule, skipDuplicates: true });
  const { count } = await db().emailOperationsSchedulerState.updateMany({
    where: { ...schedule, OR: [{ leaseUntil: null }, { leaseUntil: { lte: now } }] },
    data: turn,
  });
  return count === 1 ? turn.leaseToken : null;
}

/** Yöneticiler aynı saatte bir kez uyarılır. */
async function alertAdmins(counts: { stalled: number; failed: number }) {
  const relatedEntityId = sha256(`email-operations:${new Date().toISOString().slice(0, 13)}`).slice(0, 32);
  const admins = await db().user.findMany({
    where: {
      role: "admin",
      status: "active",
      isBanned: false,
      deletedAt: null,
      notifications: { none: { relatedEntityType: mailAlertEntity, relatedEntityId } },
    },
    select: { id: true },
  });
  await db().notification.createMany({
    data: admins.map(({ id: userId }) => ({
      userId,
      type: "system",
      title: page.alert.title,
      message: page.alert.text(counts),
      relatedEntityType: mailAlertEntity,
      relatedEntityId,
    })),
  });
}

/** Saatlik kontrol. Başka bir kontrol sürüyorsa hiçbir şey yapmadan boş döner. */
export async function checkEmails(source: CheckSource) {
  const leaseToken = await takeTurn(source);
  if (!leaseToken) return null;

  const startedAt = Date.now();
  const finish = (result: Prisma.EmailOperationsSchedulerStateUpdateManyMutationInput) =>
    db().emailOperationsSchedulerState.updateMany({
      where: { ...schedule, leaseToken },
      data: { ...result, leaseToken: null, leaseUntil: null, lastDurationMs: Date.now() - startedAt },
    });

  try {
    const { count: stalledCount } = await db().emailDelivery.updateMany({
      where: stalled(),
      data: { status: "failed", failureCode: "DELIVERY_STALLED", failureMessage: page.stalledReason },
    });
    const counts = { stalled: stalledCount, failed: await db().emailDelivery.count({ where: failedLastHour() }) };
    if (counts.stalled > 0 || counts.failed >= alertLimit) await alertAdmins(counts);
    await finish({ lastSuccessAt: new Date(), lastErrorCode: null });
    return counts;
  } catch (error) {
    await finish({ lastFailureAt: new Date(), lastErrorCode: "EMAIL_OPERATIONS_CHECK_FAILED" });
    throw error;
  }
}
