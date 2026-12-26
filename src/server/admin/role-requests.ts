import "server-only";

import { roleNames } from "@/content/account";
import { decisionMessages as messages, type requestFilters } from "@/content/admin/applications";
import type { Prisma, PublisherApplication, UserRole } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { startOfDay } from "@/lib/days";
import { requestState } from "@/lib/role-request";
import { slugify } from "@/lib/slug";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { nextPublicId } from "@/server/account/public-id";
import { isOpen } from "@/server/account/user";
import { db, isDuplicate, type Transaction } from "@/server/db";
import { getOpenInvitations } from "@/server/editor/invitation";
import { roleDecisionLetter, type LetterRole, type RoleDecision } from "@/server/mail/role-letters";

import { asAdmin, type AdminWork } from "./access";
import { matchesPerson } from "./people";
import { lockUser } from "./user-control";

const listLimit = 250;
const byName = { select: { fullName: true } } as const;

const inCorrection = {
  status: "pending",
  publisherApplication: { is: { verificationStatus: "changes_requested" } },
} satisfies Prisma.RoleRequestWhereInput;

/** Yöneticinin karar vermesini bekleyen başvurular; düzeltme istenen başvuru burada sayılmaz. */
export const awaitingDecision = {
  status: "pending",
  OR: [
    { publisherApplication: { is: null } },
    { publisherApplication: { is: { verificationStatus: { not: "changes_requested" } } } },
  ],
} satisfies Prisma.RoleRequestWhereInput;

const stateFilter = (state: FilterValues<typeof requestFilters>["durum"]): Prisma.RoleRequestWhereInput => {
  if (state === "pending") return awaitingDecision;
  return state === "correction" ? inCorrection : { status: state };
};

/** Karar bekleyenler başta, sonra düzeltme beklenenler, sonra en yeniden eskiye. */
export async function getRoleRequests({ arama, durum, rol }: FilterValues<typeof requestFilters>) {
  const requests = await db().roleRequest.findMany({
    where: { ...stateFilter(durum), requestedRole: rol, user: { is: matchesPerson(arama) } },
    orderBy: { createdAt: "desc" },
    take: listLimit,
    include: {
      publisherApplication: true,
      reviewedBy: byName,
      user: {
        select: {
          publicId: true,
          displayName: true,
          fullName: true,
          email: true,
          username: true,
          bio: true,
          profile: { select: { writingGenres: true } },
          role: true,
          createdAt: true,
          roleRequests: { orderBy: { createdAt: "desc" }, take: 6 },
        },
      },
    },
  });
  const rank = (request: (typeof requests)[number]) =>
    ["correction", "pending"].indexOf(requestState(request));
  return requests.toSorted((a, b) => rank(b) - rank(a));
}

export type RoleRequestRecord = Awaited<ReturnType<typeof getRoleRequests>>[number];

export async function countRoleRequests() {
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short" }).format(new Date());
  const count = (where: Prisma.RoleRequestWhereInput) => db().roleRequest.count({ where });
  const [pending, editors, publishers, today] = await Promise.all([
    count(awaitingDecision),
    count({ ...awaitingDecision, requestedRole: "editor" }),
    count({ ...awaitingDecision, requestedRole: "publisher" }),
    count({ createdAt: { gte: startOfDay(day) } }),
  ]);
  return { pending, editors, publishers, today };
}

const latestLimit = 100;
const applicant = { select: { fullName: true, email: true } } as const;

/** Başvuru merkezindeki kayıtlar; rol verilmezse hepsi gelir. */
export const getLatestRequests = (requestedRole?: UserRole) =>
  db().roleRequest.findMany({
    where: { requestedRole },
    orderBy: { createdAt: "desc" },
    take: latestLimit,
    include: { reviewedBy: byName, user: applicant, publisherApplication: { select: { verificationStatus: true } } },
  });

/** Yayınevlerine gönderilen son eserler. */
export const getLatestSubmissions = () =>
  db().publisherSubmission.findMany({
    where: { archivedAt: null },
    orderBy: { submittedAt: "desc" },
    take: latestLimit,
    select: {
      id: true,
      status: true,
      submittedAt: true,
      updatedAt: true,
      author: applicant,
      publisher: { select: { companyName: true } },
      work: { select: { id: true, title: true } },
    },
  });

const openPublisher = { active: true, verified: true, archivedAt: null } satisfies Prisma.PublisherWhereInput;

/** Başvurunun bağlanabileceği yayınevleri. */
export const getOpenPublishers = () =>
  db().publisher.findMany({
    where: openPublisher,
    orderBy: { companyName: "asc" },
    select: { id: true, companyName: true },
  });

/** Başvuranı ve başvuruyu kilitler; aynı başvuruyu iki yönetici birden sonuçlandıramaz. */
async function lockRequest(transaction: Transaction, requestId: string) {
  const found = await transaction.roleRequest.findUnique({ where: { id: requestId }, select: { userId: true } });
  if (!found) throw new AccountError(messages.missing);

  const user = await lockUser(transaction, found.userId);
  await transaction.$queryRaw`SELECT id FROM RoleRequest WHERE id = ${requestId} FOR UPDATE`;
  const request = await transaction.roleRequest.findUniqueOrThrow({
    where: { id: requestId },
    include: { publisherApplication: true },
  });
  if (request.status !== "pending") throw new AccountError(messages.reviewed);
  return { request, user };
}

type LockedRequest = Awaited<ReturnType<typeof lockRequest>>;

const isLetterRole = (role: UserRole): role is LetterRole => role === "editor" || role === "publisher";

/** Kararı denetim kaydına yazar ve gönderilecek mektubu döndürür. */
async function record(
  { transaction, adminId }: AdminWork,
  { request, user }: LockedRequest,
  decision: RoleDecision,
  note: string | null,
) {
  const { id, requestedRole } = request;
  await audit(transaction, {
    action: "role_request_reviewed",
    userId: adminId,
    entity: { type: "RoleRequest", id },
    details: { decision, requestedRole, userId: user.id },
  });
  if (decision !== "changes_requested") {
    await transaction.notification.create({
      data: {
        userId: user.id,
        type: "system",
        title: messages.decisionNotice[decision](roleNames[requestedRole]),
        message: note ?? messages.decisionText[decision],
        relatedEntityType: "role_request",
        relatedEntityId: id,
      },
    });
  }
  if (!isLetterRole(requestedRole)) return null;
  const invitations = decision === "approved" && requestedRole === "editor" ? await getOpenInvitations(user, transaction) : [];
  const waiting = invitations.map(({ title }) => messages.waitingInvitation(title));
  return { to: user, letter: roleDecisionLetter(requestedRole, decision, note, waiting) };
}

async function createPublisher(transaction: Transaction, application: PublisherApplication) {
  const companyName = application.publisherName.trim();
  const slug = slugify(companyName).slice(0, 180);
  if (!slug) throw new AccountError(messages.incomplete);
  const existing = await transaction.publisher.count({ where: { OR: [{ companyName }, { slug }] } });
  if (existing > 0) throw new AccountError(messages.publisherExists);

  try {
    const { id } = await transaction.publisher.create({
      data: {
        publicId: await nextPublicId(transaction, "publisher"),
        slug,
        companyName,
        legalCompanyName: application.legalCompanyName,
        companyType: application.companyType,
        establishmentYear: application.establishmentYear,
        taxOffice: application.taxOffice,
        taxNumber: application.taxNumber,
        registryNumber: application.mersisOrRegistryNumber,
        address: application.address,
        city: application.city,
        district: application.district,
        corporatePhone: application.corporatePhone,
        corporateEmail: application.corporateEmail,
        websiteUrl: application.websiteUrl,
        logoUrl: application.logoUrl,
        description: application.description,
        publicationCategories: application.publicationCategories,
        acceptsSubmissions: application.acceptsSubmissions,
        verified: true,
      },
    });
    return id;
  } catch (error) {
    throw isDuplicate(error) ? new AccountError(messages.publisherExists) : error;
  }
}

/** Başvuranı seçilen ya da başvurudan açılan yayınevinin sahibi yapar. */
async function joinPublisher(
  transaction: Transaction,
  { user, request: { publisherApplication: application } }: LockedRequest,
  chosenPublisherId: string | null,
) {
  if (application?.verificationStatus !== "submitted") throw new AccountError(messages.incomplete);

  if (chosenPublisherId) {
    await transaction.$queryRaw`SELECT id FROM Publisher WHERE id = ${chosenPublisherId} FOR UPDATE`;
    const chosen = await transaction.publisher.count({ where: { ...openPublisher, id: chosenPublisherId } });
    if (chosen === 0) throw new AccountError(messages.publisherMissing);
  }
  const otherMemberships = await transaction.publisherMembership.count({
    where: { userId: user.id, active: true, publisherId: { not: chosenPublisherId ?? undefined } },
  });
  if (otherMemberships > 0) throw new AccountError(messages.otherMembership);

  const publisherId = chosenPublisherId ?? (await createPublisher(transaction, application));
  const seat = { role: "owner", active: true } as const;
  await transaction.publisherMembership.upsert({
    where: { publisherId_userId: { publisherId, userId: user.id } },
    create: { publisherId, userId: user.id, ...seat },
    update: seat,
  });
  await transaction.publisherApplication.update({
    where: { id: application.id },
    data: { publisherId, verificationStatus: "approved", correctionNote: null },
  });
}

/** Rolü verir. Yayınevinde seçim boşsa başvurudaki bilgilerle yeni yayınevi açılır. */
export const approveRequest = (requestId: string, note: string | null, publisherId: string | null) =>
  asAdmin(async (work) => {
    const { transaction, adminId } = work;
    const locked = await lockRequest(transaction, requestId);
    const { request, user } = locked;
    const { requestedRole } = request;
    if (!isLetterRole(requestedRole) && requestedRole !== "writer") throw new AccountError(messages.unsupported);
    if (!isOpen(user)) throw new AccountError(messages.inactive);

    if (requestedRole === "publisher") await joinPublisher(transaction, locked, publisherId);
    await transaction.user.update({ where: { id: user.id }, data: { role: requestedRole } });
    await transaction.roleRequest.update({
      where: { id: requestId },
      data: { status: "approved", pendingKey: null, reviewNote: note, reviewedAt: new Date(), reviewedById: adminId },
    });
    // Tekil anahtarı olmayan eski kayıtlarda aynı rol için ikinci bir bekleyen başvuru bulunabilir.
    await transaction.roleRequest.updateMany({
      where: { userId: user.id, requestedRole, status: "pending" },
      data: { status: "cancelled", pendingKey: null },
    });
    return record(work, locked, "approved", note);
  });

/** Başvuru beklemede kalır; başvuran bilgilerini Hesabım sayfasından düzeltip yeniden gönderir. */
export const requestCorrection = (requestId: string, note: string) =>
  asAdmin(async (work) => {
    const { transaction, adminId } = work;
    const locked = await lockRequest(transaction, requestId);
    if (locked.request.requestedRole !== "publisher") throw new AccountError(messages.unsupported);

    await transaction.publisherApplication.updateMany({
      where: { roleRequestId: requestId },
      data: { verificationStatus: "changes_requested", correctionNote: note },
    });
    await transaction.roleRequest.update({
      where: { id: requestId },
      data: { reviewNote: note, reviewedAt: new Date(), reviewedById: adminId },
    });
    await transaction.notification.create({
      data: {
        userId: locked.user.id,
        type: "system",
        title: messages.correctionNotice,
        message: note,
        relatedEntityType: "publisher_application",
        relatedEntityId: requestId,
      },
    });
    return record(work, locked, "changes_requested", note);
  });

export const rejectRequest = (requestId: string, note: string) =>
  asAdmin(async (work) => {
    const { transaction, adminId } = work;
    const locked = await lockRequest(transaction, requestId);
    const { user } = locked;

    await transaction.roleRequest.update({
      where: { id: requestId },
      data: { status: "rejected", pendingKey: null, reviewNote: note, reviewedAt: new Date(), reviewedById: adminId },
    });
    await transaction.publisherApplication.updateMany({
      where: { roleRequestId: requestId },
      data: { verificationStatus: "rejected", correctionNote: note },
    });
    if (user.role === "editor_pending" && locked.request.requestedRole === "editor") {
      await transaction.user.update({ where: { id: user.id }, data: { role: "reader" } });
    }
    return record(work, locked, "rejected", note);
  });
