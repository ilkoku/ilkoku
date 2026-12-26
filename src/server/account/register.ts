import "server-only";

import { randomUUID } from "node:crypto";

import { messages } from "@/content/account";
import { ageGate } from "@/content/reader";
import type { User } from "@/generated/prisma/client";
import { saveBirthDate } from "@/server/age/access";
import { isOldEnough } from "@/server/age/birth-date";
import { db, isDuplicate, type Transaction } from "@/server/db";

import { audit } from "./audit";
import { AccountError } from "./error";
import { hashPassword } from "./password";
import { nextPublicId } from "./public-id";
import { requestApproval, startingRole, type RoleChoice } from "./role";
import { openSession } from "./session";
import { sha256 } from "./token";
import { createVerification } from "./verification";

/** Her üyenin kayıt olurken kabul ettiği metnin şablonu. */
export const membershipAgreementCode = "PLATFORM_MEMBERSHIP_CONFIDENTIALITY_V1";

type Registration = {
  fullName: string;
  email: string;
  password: string;
  birthDate: Date;
  choice: RoleChoice;
  /** Bir yazarın editör davetindeki anahtar. */
  invitation: string | null;
  deviceHash: string;
};

/** Yürürlükteki üyelik taahhüdü; yoksa yeni üye alınmaz. */
export const getMembershipAgreement = (database: Transaction) =>
  database.contractTemplate.findFirst({
    where: { code: membershipAgreementCode, active: true, lifecycleStatus: "active" },
  });

/** Üyenin kabul ettiği taahhüdü, o günkü metniyle birlikte saklar. */
async function recordAgreement(transaction: Transaction, user: User) {
  const agreement = await getMembershipAgreement(transaction);
  if (!agreement) throw new AccountError(messages.registrationClosed);

  const now = new Date();
  const contractId = randomUUID();
  await transaction.userContract.create({
    data: {
      id: contractId,
      templateId: agreement.id,
      templateVersion: agreement.version,
      recipientUserId: user.id,
      recipientRole: user.role,
      status: "accepted",
      titleSnapshot: agreement.title,
      bodySnapshot: agreement.body,
      respondedAt: now,
      acceptedAt: now,
    },
  });
  await transaction.userContractEvent.create({
    data: {
      id: randomUUID(),
      contractId,
      actorId: user.id,
      eventType: "accepted",
      metadata: JSON.stringify({ source: "registration", templateCode: agreement.code, templateVersion: agreement.version }),
    },
  });
}

/** Daveti üyeye bağlar, eseri yeni editöre önerir ve davet eden kişiye üyeliğin açıldığını bildirir. */
async function acceptInvitation(transaction: Transaction, user: User, invitation: string) {
  const invite = await transaction.editorInvite.findFirst({
    where: { tokenHash: sha256(invitation), invitedEmail: user.email, usedAt: null, expiresAt: { gt: new Date() } },
    include: { work: { select: { title: true } } },
  });
  if (!invite) throw new AccountError(messages.invalidInvitation);

  await transaction.editorInvite.update({
    where: { id: invite.id },
    data: { acceptedById: user.id, usedAt: new Date() },
  });
  await transaction.editorRecommendation.create({
    data: { recipientEditorId: user.id, senderEditorId: invite.invitedById, workId: invite.workId },
  });
  await transaction.notification.create({
    data: {
      userId: invite.invitedById,
      type: "editor_recommendation",
      title: "Davet ettiğiniz editör üye oldu",
      message: `${user.fullName}, ${invite.work.title} adlı eser için gönderdiğiniz davetle üye oldu; editörlüğü yönetici onayı bekliyor.`,
      relatedEntityId: invite.workId,
      relatedEntityType: "work",
    },
  });
}

/** Hesabı açar ve oturumunu başlatır; bir adım başarısız olursa hiçbir şey kaydedilmez. */
export async function registerUser(registration: Registration) {
  const { fullName, email, password, birthDate, choice, invitation, deviceHash } = registration;
  if (!isOldEnough(birthDate)) throw new AccountError(ageGate.birth.tooYoung, "birth-date");
  if (await db().user.count({ where: { email } })) throw new AccountError(messages.emailTaken, "email");
  const passwordHash = await hashPassword(password);

  try {
    return await db().$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          publicId: await nextPublicId(transaction, "user"),
          fullName,
          email,
          passwordHash,
          role: startingRole(choice.role),
          termsAcceptedAt: new Date(),
          lastLoginAt: new Date(),
        },
      });

      await recordAgreement(transaction, user);
      await saveBirthDate(transaction, user.id, birthDate);
      await requestApproval(transaction, user.id, choice);
      if (invitation) await acceptInvitation(transaction, user, invitation);
      await audit(transaction, { action: "register", userId: user.id, details: { role: user.role, deviceHash } });

      return {
        user,
        sessionToken: await openSession(transaction, user.id),
        verificationToken: await createVerification(transaction, user.id),
      };
    });
  } catch (error) {
    // Aynı e-postayla aynı anda gelen iki kayıttan ikincisi.
    if (isDuplicate(error)) throw new AccountError(messages.emailTaken, "email");
    throw error;
  }
}
