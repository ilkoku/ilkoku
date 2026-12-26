import "server-only";

import { randomUUID } from "node:crypto";

import { roleNames } from "@/content/account";
import { contractNotices, contractsOverview, sentContractPage, type trackingFilters } from "@/content/admin/contracts";
import type { Prisma, UserContractStatus } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { startOfDay, toDay } from "@/lib/days";
import { fillTemplate, isForRole } from "@/lib/contracts/templates";
import { longDate } from "@/lib/format";
import { AccountError } from "@/server/account/error";
import { membershipAgreementCode } from "@/server/account/register";
import { isAwaiting, recordEvent } from "@/server/contracts/contracts";
import { db, isDuplicate, type Transaction } from "@/server/db";
import { contractLetter, contractReminderLetter } from "@/server/mail/contract-letters";
import { sendLetter } from "@/server/mail/letter";
import { authorName } from "@/server/reader/visible";
import { containing } from "@/server/search";

import { asAdmin } from "./access";
import { readMetadata } from "./audit-label";
import { paginate } from "./paging";
import { matchesPerson } from "./people";

const pageSize = 25;
const recentCount = 10;
const optionLimit = 1000;
const dayLength = 86_400_000;

const activeMember = { status: "active", isBanned: false, deletedAt: null } satisfies Prisma.UserWhereInput;
const personSelect = { id: true, displayName: true, fullName: true, email: true } as const;
const waiting = { in: ["sent", "viewed"] } satisfies Prisma.EnumUserContractStatusFilter;

/** Yönetimin gönderebildiği şablonlar; üyelik taahhüdü kayıt sırasında kabul edildiği için dışarıdadır. */
const sendable = {
  active: true,
  lifecycleStatus: "active",
  code: { not: membershipAgreementCode },
} satisfies Prisma.ContractTemplateWhereInput;

/** Üyelik taahhüdünün kabulleri ile yönetimin gönderdikleri aynı tabloda durur; şablonlarından ayrılır. */
async function getSources() {
  const membership = await db().contractTemplate.findUnique({
    where: { code: membershipAgreementCode },
    select: { id: true },
  });
  const templateId = membership?.id ?? "";
  return { membershipId: templateId, registration: { templateId }, manual: { templateId: { not: templateId } } };
}

/** Sözleşmelerin veritabanında bağı yoktur; alıcı, eser, şablon ve hatırlatmalar ayrıca getirilir. */
async function withParties(
  contracts: Prisma.UserContractGetPayload<{ omit: { bodySnapshot: true } }>[],
  membershipId: string,
) {
  const [people, works, reminders] = await Promise.all([
    db().user.findMany({ where: { id: { in: contracts.map((row) => row.recipientUserId) } }, select: personSelect }),
    db().work.findMany({
      where: { id: { in: contracts.flatMap(({ relatedWorkId }) => relatedWorkId ?? []) } },
      select: { id: true, title: true },
    }),
    db().userContractEvent.groupBy({
      by: ["contractId"],
      where: { contractId: { in: contracts.map(({ id }) => id) }, eventType: "reminder_requested" },
      _count: true,
      _max: { createdAt: true },
    }),
  ]);
  const personOf = new Map(people.map((person) => [person.id, person]));
  const titleOf = new Map(works.map(({ id, title }) => [id, title]));
  const reminderOf = new Map(reminders.map(({ contractId, ...reminder }) => [contractId, reminder]));
  const now = Date.now();

  return contracts.map((contract) => {
    const person = personOf.get(contract.recipientUserId);
    const reminder = reminderOf.get(contract.id);
    return {
      id: contract.id,
      title: contract.titleSnapshot,
      version: contract.templateVersion,
      status: contract.status,
      isRegistration: contract.templateId === membershipId,
      recipient: person ? { name: authorName(person), email: person.email } : null,
      role: contract.recipientRole,
      work: titleOf.get(contract.relatedWorkId ?? "") ?? null,
      viewedAt: contract.viewedAt,
      updatedAt: contract.updatedAt,
      waitingDays:
        contract.sentAt && isAwaiting(contract.status)
          ? Math.max(0, Math.floor((now - contract.sentAt.getTime()) / dayLength))
          : null,
      reminder: reminder?._max.createdAt ? { count: reminder._count, lastAt: reminder._max.createdAt } : null,
    };
  });
}

export type ContractRow = Awaited<ReturnType<typeof withParties>>[number];

export async function getContractCounts() {
  const { registration, manual } = await getSources();
  const [groups, unopened, reminded, registered, templates] = await Promise.all([
    db().userContract.groupBy({ by: ["status"], where: manual, _count: true }),
    db().userContract.count({ where: { ...manual, status: "sent", viewedAt: null } }),
    db().userContractEvent.groupBy({ by: ["contractId"], where: { eventType: "reminder_requested" } }),
    db().userContract.count({ where: registration }),
    db().contractTemplate.count({ where: sendable }),
  ]);
  const counts = new Map(groups.map(({ status, _count }) => [status, _count]));
  const of = (status: UserContractStatus) => counts.get(status) ?? 0;
  return {
    manual: groups.reduce((sum, { _count }) => sum + _count, 0),
    waiting: of("sent") + of("viewed"),
    accepted: of("accepted"),
    rejected: of("rejected"),
    cancelled: of("cancelled"),
    registration: registered,
    reminded: reminded.length,
    unopened,
    templates,
  };
}

export async function getRecentContracts() {
  const { manual, membershipId } = await getSources();
  const contracts = await db().userContract.findMany({
    where: manual,
    omit: { bodySnapshot: true },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    take: recentCount,
  });
  return withParties(contracts, membershipId);
}

const flows = {
  waiting: { status: waiting },
  accepted: { status: "accepted" },
  rejected: { status: "rejected" },
  cancelled: { status: "cancelled" },
} satisfies Record<string, Prisma.UserContractWhereInput>;

async function matchesContract(query: string): Promise<Prisma.UserContractWhereInput> {
  const [people, works] = await Promise.all([
    db().user.findMany({ where: matchesPerson(query), select: { id: true }, take: optionLimit }),
    db().work.findMany({ where: { OR: containing(query).map((title) => ({ title })) }, select: { id: true }, take: optionLimit }),
  ]);
  return {
    OR: [
      ...containing(query).map((titleSnapshot) => ({ titleSnapshot })),
      { recipientUserId: { in: people.map(({ id }) => id) } },
      { relatedWorkId: { in: works.map(({ id }) => id) } },
    ],
  };
}

export async function getTrackedContracts({ akis, arama }: FilterValues<typeof trackingFilters>, page: number) {
  const { registration, manual, membershipId } = await getSources();
  const flow = akis === "registration" ? registration : { ...manual, ...(akis ? flows[akis] : {}) };
  const where: Prisma.UserContractWhereInput = { AND: [flow, arama ? await matchesContract(arama) : {}] };
  const list = await paginate(
    page,
    pageSize,
    () => db().userContract.count({ where }),
    (slice) =>
      db().userContract.findMany({
        where,
        omit: { bodySnapshot: true },
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
        ...slice,
      }),
  );
  return { ...list, rows: await withParties(list.rows, membershipId) };
}

export async function getSentContract(id: string) {
  const [contract, { membershipId }] = await Promise.all([db().userContract.findUnique({ where: { id } }), getSources()]);
  if (!contract) return null;

  const [[row], events] = await Promise.all([
    withParties([contract], membershipId),
    db().userContractEvent.findMany({ where: { contractId: id }, orderBy: { createdAt: "desc" } }),
  ]);
  const actors = await db().user.findMany({
    where: { id: { in: [contract.sentById, ...events.map(({ actorId }) => actorId)].flatMap((actor) => actor ?? []) } },
    select: personSelect,
  });
  const nameOf = new Map(actors.map((actor) => [actor.id, authorName(actor)]));
  const { sentAt, respondedAt, adminNote, responseNote, bodySnapshot: body, templateId } = contract;

  return {
    ...row,
    ...{ sentAt, respondedAt, adminNote, responseNote, body, templateId },
    sentBy: nameOf.get(contract.sentById ?? "") ?? null,
    isOpen: isAwaiting(contract.status) && !row.isRegistration,
    events: events.map(({ id: eventId, actorId, eventType, metadata, createdAt }) => {
      const { reason } = readMetadata(metadata);
      return {
        id: eventId,
        eventType,
        createdAt,
        actor: nameOf.get(actorId ?? "") ?? null,
        reason: typeof reason === "string" ? reason : null,
      };
    }),
  };
}

/** Gönderim formundaki seçenekler ve aynı sözleşmenin ikinci kez gönderilmesini önleyen açık kayıtlar. */
export async function getSendOptions() {
  const [members, templates, works, open] = await Promise.all([
    db().user.findMany({
      where: activeMember,
      orderBy: { fullName: "asc" },
      take: optionLimit,
      select: { ...personSelect, role: true },
    }),
    db().contractTemplate.findMany({
      where: sendable,
      orderBy: { title: "asc" },
      select: { id: true, title: true, version: true, targetRole: true, body: true },
    }),
    db().work.findMany({
      where: { archivedAt: null },
      orderBy: { title: "asc" },
      take: optionLimit,
      select: { id: true, title: true, authorId: true },
    }),
    db().userContract.findMany({
      where: { status: waiting, activeKey: { not: null } },
      select: { id: true, templateId: true, recipientUserId: true, relatedWorkId: true },
    }),
  ]);
  const recipients = members.map(({ id, email, role, ...person }) => ({ id, email, role, name: authorName(person) }));
  return { recipients, templates, works, open, today: longDate(new Date().toISOString()) };
}

export type SendOptions = Awaited<ReturnType<typeof getSendOptions>>;
export type Dispatch = { recipientId: string; templateId: string; workId: string | null; note: string | null };

const notify = (transaction: Transaction, userId: string, contractId: string, notice: { title: string; message: string }) =>
  transaction.notification.create({
    data: { ...notice, userId, type: "system", relatedEntityType: "user_contract", relatedEntityId: contractId },
  });

/** Şablonu kilitleyip alıcının bilgileriyle doldurur ve metnin o anki hâlini sözleşme olarak saklar. */
const createContract = ({ recipientId, templateId, workId, note }: Dispatch) =>
  asAdmin(async ({ transaction, adminId }) => {
    const { errors } = contractsOverview;
    await transaction.$queryRaw`SELECT id FROM ContractTemplate WHERE id = ${templateId} FOR UPDATE`;
    const recipient = await transaction.user.findFirst({ where: { ...activeMember, id: recipientId } });
    const template = await transaction.contractTemplate.findFirst({ where: { ...sendable, id: templateId } });
    const work = workId ? await transaction.work.findFirst({ where: { id: workId, archivedAt: null } }) : null;
    if (!recipient) throw new AccountError(errors.recipient);
    if (!template) throw new AccountError(errors.template);
    if (!isForRole(template.targetRole, recipient.role)) throw new AccountError(errors.role);
    const isForeign = recipient.role === "writer" && work?.authorId !== recipientId;
    if (workId && (!work || isForeign)) throw new AccountError(errors.work);

    const id = randomUUID();
    const now = new Date();
    const { title, code, version } = template;
    await transaction.userContract.create({
      data: {
        id,
        templateId,
        templateVersion: version,
        recipientUserId: recipientId,
        recipientRole: recipient.role,
        titleSnapshot: title,
        bodySnapshot: fillTemplate(template.body, {
          ad_soyad: authorName(recipient),
          eposta: recipient.email,
          rol: roleNames[recipient.role],
          tarih: longDate(now.toISOString()),
          eser: work?.title ?? "—",
        }),
        adminNote: note,
        relatedWorkId: workId,
        sentById: adminId,
        activeKey: `${templateId}:${recipientId}:${workId ?? "none"}`,
        sentAt: now,
        createdAt: now,
        updatedAt: now,
      },
    });
    await recordEvent(transaction, id, adminId, "sent", {
      source: "manual_admin",
      templateCode: code,
      templateVersion: version,
      recipientRole: recipient.role,
      relatedWorkId: workId,
    });
    await notify(transaction, recipientId, id, contractNotices.sent(title));
    return { id, title, recipient: { email: recipient.email, fullName: authorName(recipient) } };
  });

export async function sendContract(dispatch: Dispatch) {
  try {
    const { recipient, ...contract } = await createContract(dispatch);
    await sendLetter(recipient, contractLetter(contract));
    return contract.id;
  } catch (error) {
    if (isDuplicate(error)) throw new AccountError(contractsOverview.errors.duplicate);
    throw error;
  }
}

/** Yanıt bekleyen sözleşmeyi kilitler; üyelik taahhüdü hiçbir zaman yanıt beklemez. */
async function lockOpenContract(transaction: Transaction, id: string) {
  const { errors } = sentContractPage;
  await transaction.$queryRaw`SELECT id FROM UserContract WHERE id = ${id} FOR UPDATE`;
  const contract = await transaction.userContract.findUnique({ where: { id }, omit: { bodySnapshot: true } });
  if (!contract) throw new AccountError(errors.notFound);
  if (!isAwaiting(contract.status)) throw new AccountError(errors.closed);
  return contract;
}

/** Hatırlatır; e-postanın gidip gitmediğini döndürür. */
export async function remindContract(id: string) {
  const { errors } = sentContractPage;
  const { adminId, title, recipient } = await asAdmin(async ({ transaction, adminId }) => {
    const contract = await lockOpenContract(transaction, id);
    const recipient = await transaction.user.findFirst({ where: { ...activeMember, id: contract.recipientUserId } });
    if (!recipient) throw new AccountError(errors.recipient);

    const today = toDay(new Date());
    const reminded = await transaction.userContractEvent.count({
      where: { contractId: id, eventType: "reminder_requested", createdAt: { gte: startOfDay(today) } },
    });
    if (reminded > 0) throw new AccountError(errors.reminded);

    await recordEvent(transaction, id, adminId, "reminder_requested", { source: "manual_admin", dateKey: today });
    await notify(transaction, recipient.id, id, contractNotices.reminder(contract.titleSnapshot));
    return { adminId, title: contract.titleSnapshot, recipient };
  });

  const letter = contractReminderLetter({ id, title });
  const isSent = await sendLetter({ email: recipient.email, fullName: authorName(recipient) }, letter);
  await recordEvent(db(), id, adminId, isSent ? "reminder_email_sent" : "reminder_email_failed", { source: "manual_admin" });
  return isSent;
}

export const cancelContract = (id: string, reason: string | null) =>
  asAdmin(async ({ transaction, adminId }) => {
    const { recipientUserId, titleSnapshot } = await lockOpenContract(transaction, id);
    const now = new Date();
    await transaction.userContract.update({
      where: { id },
      data: { status: "cancelled", activeKey: null, cancelledAt: now, updatedAt: now },
    });
    await recordEvent(transaction, id, adminId, "cancelled", { reason });
    await notify(transaction, recipientUserId, id, contractNotices.cancelled(titleSnapshot));
  });
