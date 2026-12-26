import "server-only";

import { messages, type RoleId } from "@/content/account";
import type { PublisherApplication, RoleRequestStatus, UserRole } from "@/generated/prisma/client";
import { db, type Transaction } from "@/server/db";

import { audit } from "./audit";
import { AccountError } from "./error";
import { saveExpertise, type EditorExpertise } from "./expertise";
import type { PublisherApplicationData } from "./publisher-application";
import { lockAccount } from "./user";

/** Kişinin seçtiği rol. Yayınevi rolü kurumsal başvurusuz, editör rolü uzmanlık yazılmadan seçilemez. */
export type RoleChoice =
  | { role: Exclude<RoleId, "publisher" | "editor"> }
  | { role: "editor"; expertise: EditorExpertise }
  | { role: "publisher"; application: PublisherApplicationData };

/** Okur ve yazar hemen başlar; editör ile yayınevi yönetici onayını bekler. */
export const needsApproval = (role: RoleId): role is "editor" | "publisher" => role === "editor" || role === "publisher";

/** Onay beklerken üyenin sahip olduğu rol. */
export const startingRole = (role: RoleId): UserRole =>
  role === "editor" ? "editor_pending" : role === "publisher" ? "reader" : role;

/** Rolünü kendisi değiştirebilenler; onaylanmış editör, yayınevi ve yönetici değiştiremez. */
export const canChooseRole = (role: UserRole) => ["reader", "writer", "editor_pending"].includes(role);

export async function requestApproval(transaction: Transaction, userId: string, choice: RoleChoice) {
  if (!needsApproval(choice.role)) return;
  if (choice.role === "editor") await saveExpertise(transaction, userId, choice.expertise);

  const request = await transaction.roleRequest.create({
    data: {
      userId,
      requestedRole: choice.role,
      // Tekil alan: bir üyenin aynı rol için ikinci bekleyen başvurusu olamaz.
      pendingKey: `${userId}:${choice.role}`,
      publisherApplication:
        choice.role === "publisher"
          ? {
              create: {
                ...choice.application,
                applicant: { connect: { id: userId } },
                submittedAt: new Date(),
                verificationStatus: "submitted",
              },
            }
          : undefined,
    },
  });

  await audit(transaction, {
    action: "role_requested",
    userId,
    entity: { type: "RoleRequest", id: request.id },
    details: { requestedRole: choice.role },
  });
}

/** Hesabım sayfasındaki "Son başvuru durumu". */
export const getLatestRequest = (userId: string) =>
  db().roleRequest.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { publisherApplication: true },
  });

type RequestState = {
  requestedRole: UserRole;
  status: RoleRequestStatus;
  publisherApplication: PublisherApplication | null;
};

/** Kurumsal bilgiler eksikse ya da yönetici düzeltme istediyse başvuran formu yeniden doldurur. */
export const needsCompanyDetails = ({ requestedRole, status, publisherApplication }: RequestState) =>
  requestedRole === "publisher" &&
  status === "pending" &&
  (!publisherApplication || ["draft", "changes_requested"].includes(publisherApplication.verificationStatus));

/** Bekleyen yayınevi başvurusunun bilgilerini yeniler ve yeniden incelemeye gönderir. */
export async function resubmitPublisherApplication(userId: string, data: PublisherApplicationData) {
  await db().$transaction(async (transaction) => {
    await lockAccount(transaction, userId);
    const request = await transaction.roleRequest.findFirst({
      where: { userId, requestedRole: "publisher", status: "pending" },
      orderBy: { createdAt: "desc" },
      include: { publisherApplication: true },
    });
    if (!request || !needsCompanyDetails(request)) throw new AccountError(messages.companyDetailsClosed);

    const details = { ...data, correctionNote: null, submittedAt: new Date(), verificationStatus: "submitted" } as const;
    await transaction.publisherApplication.upsert({
      where: { roleRequestId: request.id },
      create: { ...details, roleRequestId: request.id, applicantUserId: userId },
      update: details,
    });
    await audit(transaction, {
      action: "role_requested",
      userId,
      entity: { type: "RoleRequest", id: request.id },
      details: { requestedRole: "publisher", source: "publisher_application_resubmitted" },
    });
  });
}

export const getPendingRequest = (userId: string) =>
  db().roleRequest.findFirst({ where: { userId, status: "pending" }, select: { id: true } });

/** Rolü değiştirir ya da onaya gönderir; seçilen rolü döndürür. */
export async function changeRole(userId: string, choice: RoleChoice): Promise<RoleId> {
  await db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, userId);
    if (!user || !canChooseRole(user.role)) throw new AccountError(messages.roleLocked);

    const pending = await transaction.roleRequest.count({ where: { userId, status: "pending" } });
    if (pending > 0) throw new AccountError(messages.rolePending);

    const role = startingRole(choice.role);
    if (role !== user.role) {
      await transaction.user.update({ where: { id: userId }, data: { role } });
      await audit(transaction, {
        action: "profile_updated",
        userId,
        details: { oldRole: user.role, newRole: role, source: "self_service_role_changed" },
      });
    }
    await requestApproval(transaction, userId, choice);
  });
  return choice.role;
}
