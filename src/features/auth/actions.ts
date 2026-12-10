"use server";

import { createHash, randomBytes } from "node:crypto";
import { redirect, unstable_rethrow } from "next/navigation";
import { notificationContent, validationContent } from "@/content";
import { clearAdminRoleViewCookie } from "@/features/admin-role-view/cookie";
import { sendPasswordResetEmail } from "@/lib/email/auth-emails";
import { getCurrentUser } from "@/lib/auth/current-user";
import { loginUser } from "@/lib/auth/login";
import { safeAuthNextPath } from "@/lib/auth/safe-next-path.mjs";
import { hashPassword } from "@/lib/auth/password";
import { registerUser } from "@/lib/auth/register";
import { clearSessionCookie, getSessionCookie, setSessionCookie } from "@/lib/auth/cookies";
import { hashSessionToken } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  toPublisherApplicationData,
  validatePublisherApplicationFormData,
} from "@/features/publisher-applications/schema";
import { roleDestinations } from "./data";
import { getAuthenticatedDestination } from "./destination";
import {
  issuePasswordReset,
  redeemPasswordReset,
} from "./password-reset-state";
import type { RegistrationRole, UserRole } from "./types";

export type AuthActionState = {
  message: string;
  status: "idle" | "error" | "success";
};

const MAX_NEXT_PATH_LENGTH = 5000;
const loginRoles: UserRole[] = ["reader", "writer", "editor_pending", "editor", "publisher", "admin"];
const registrationRoles: RegistrationRole[] = ["reader", "writer", "editor", "publisher"];
const standardRoles: RegistrationRole[] = ["reader", "writer"];
const selfServiceRoleSources: UserRole[] = ["reader", "writer", "editor_pending"];

type SelfServiceRoleUserRow = {
  deletedAt: Date | null;
  id: string;
  role: UserRole;
  status: "active" | "suspended" | "disabled";
};

function error(message: string): AuthActionState {
  return { message, status: "error" };
}

function success(message: string): AuthActionState {
  return { message, status: "success" };
}

function getText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function safeInternalPath(value: string) {
  return safeAuthNextPath(value, MAX_NEXT_PATH_LENGTH);
}

function validPassword(password: string) {
  return password.length >= 8 && /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(password) && /\d/.test(password);
}

export async function loginAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = getText(formData, "email");
  const password = getText(formData, "password");
  const safeNextPath = safeInternalPath(getText(formData, "next"));

  if (!email || !password) return error(validationContent.requiredCredentials);

  try {
    const result = await loginUser({ email, password });
    const role = result.user.role as UserRole;
    if (!loginRoles.includes(role)) return error(validationContent.genericFailure);
    await setSessionCookie(result.token);
    redirect(
      safeNextPath ||
        await getAuthenticatedDestination({
          id: result.user.id,
          role,
        }),
    );
  } catch (loginError) {
    unstable_rethrow(loginError);
    if (loginError instanceof Error && loginError.message === "LOGIN_RATE_LIMITED") {
      return error(validationContent.rateLimited);
    }
    if (loginError instanceof Error && loginError.message === "INVALID_CREDENTIALS") {
      return error(validationContent.invalidCredentials);
    }
    return error(validationContent.genericFailure);
  }
}

export async function registerAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const fullName = getText(formData, "full-name");
  const email = getText(formData, "email");
  const password = getText(formData, "password");
  const confirmation = getText(formData, "password-confirmation");
  const role = getText(formData, "role") as RegistrationRole;
  const editorInviteToken = getText(formData, "editor-invite-token");
  const safeNextPath = safeInternalPath(getText(formData, "next"));
  const termsAccepted = formData.get("terms") === "accepted";

  if (fullName.length < 2) return error(validationContent.fullNameRequired);
  if (!/^\S+@\S+\.\S+$/.test(email)) return error(validationContent.invalidEmail);
  if (!validPassword(password)) return error(validationContent.invalidPassword);
  if (password !== confirmation) return error(validationContent.passwordsDoNotMatch);
  if (!registrationRoles.includes(role)) return error(validationContent.invalidRole);
  if (!termsAccepted) return error(validationContent.termsRequired);

  const publisherApplication = role === "publisher"
    ? validatePublisherApplicationFormData(formData)
    : null;

  if (publisherApplication && !publisherApplication.success) {
    return error(publisherApplication.message);
  }

  try {
    const result = await registerUser({
      editorInviteToken: editorInviteToken || undefined,
      email,
      fullName,
      password,
      publisherApplication: publisherApplication?.success
        ? publisherApplication.data
        : undefined,
      role,
      termsAcceptedAt: new Date(),
    });
    await setSessionCookie(result.token);
    if (result.requestedRole) {
      redirect("/hesabim?sekme=rol-basvurusu");
    }
    redirect(safeNextPath || roleDestinations[role]);
  } catch (registrationError) {
    unstable_rethrow(registrationError);
    if (registrationError instanceof Error && registrationError.message === "EMAIL_EXISTS") {
      return error(validationContent.emailAlreadyRegistered);
    }
    return error(validationContent.genericFailure);
  }
}

export async function resetPasswordAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = getText(formData, "email").toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return error(validationContent.invalidEmail);

  try {
    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const issued = await issuePasswordReset({
      email,
      tokenHash,
    });

    if (issued) {
      try {
        await sendPasswordResetEmail({
          email: issued.email,
          fullName: issued.fullName,
          token,
        });
      } catch (emailError) {
        console.error(
          "PASSWORD_RESET_DELIVERY_FAILED",
          emailError,
        );
      }
    }
  } catch {
    return error(validationContent.genericFailure);
  }

  return success(notificationContent.passwordResetSent);
}

export async function updatePasswordAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const password = getText(formData, "password");
  const confirmation = getText(formData, "password-confirmation");
  const token = getText(formData, "token");
  if (!validPassword(password)) return error(validationContent.invalidPassword);
  if (password !== confirmation) return error(validationContent.passwordsDoNotMatch);
  if (!token) return error(validationContent.expiredResetLink);

  const tokenHash = createHash("sha256").update(token).digest("hex");

  try {
    const candidate = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true },
    });
    if (!candidate) {
      return error(validationContent.expiredResetLink);
    }

    const passwordHash = await hashPassword(password);
    const redeemed = await redeemPasswordReset({
      passwordHash,
      tokenHash,
    });
    if (!redeemed) {
      return error(validationContent.expiredResetLink);
    }
  } catch {
    return error(validationContent.expiredResetLink);
  }

  await clearSessionCookie();
  redirect("/giris?durum=sifre-guncellendi");
}

export async function updateRoleAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const role = getText(formData, "role") as RegistrationRole;
  if (!registrationRoles.includes(role)) return error(validationContent.invalidRole);

  const publisherApplication = role === "publisher"
    ? validatePublisherApplicationFormData(formData)
    : null;

  if (publisherApplication && !publisherApplication.success) {
    return error(publisherApplication.message);
  }

  const user = await getCurrentUser();
  if (!user) redirect("/giris?sonraki=/rol-secimi");

  if (standardRoles.includes(role)) {
    try {
      await prisma.$transaction(async (transaction) => {
        const rows = await transaction.$queryRaw<SelfServiceRoleUserRow[]>`
          SELECT id, role, status, deletedAt
          FROM User
          WHERE id = ${user.id}
          LIMIT 1
          FOR UPDATE
        `;
        const current = rows[0] ?? null;
        if (
          !current ||
          current.status !== "active" ||
          current.deletedAt ||
          !selfServiceRoleSources.includes(current.role)
        ) {
          throw new Error("SELF_SERVICE_ROLE_CHANGE_FORBIDDEN");
        }

        await transaction.user.update({
          where: { id: current.id },
          data: { role },
        });
        await transaction.roleRequest.updateMany({
          where: { userId: current.id, status: "pending" },
          data: { pendingKey: null, status: "cancelled" },
        });
        if (current.role !== role) {
          await transaction.auditLog.create({
            data: {
              action: "profile_updated",
              actorId: current.id,
              entityId: current.id,
              entityType: "User",
              metadata: JSON.stringify({
                newRole: role,
                oldRole: current.role,
                source: "self_service_role_changed",
              }),
            },
          });
        }
      });
    } catch {
      return error(validationContent.roleSaveFailed);
    }
    redirect(roleDestinations[role]);
  }

  try {
    await prisma.$transaction(async (transaction) => {
      const rows = await transaction.$queryRaw<SelfServiceRoleUserRow[]>`
        SELECT id, role, status, deletedAt
        FROM User
        WHERE id = ${user.id}
        LIMIT 1
        FOR UPDATE
      `;
      const current = rows[0] ?? null;
      if (
        !current ||
        current.status !== "active" ||
        current.deletedAt ||
        !selfServiceRoleSources.includes(current.role)
      ) {
        throw new Error("SELF_SERVICE_ROLE_CHANGE_FORBIDDEN");
      }

      await transaction.user.update({
        where: { id: current.id },
        data: { role: role === "editor" ? "editor_pending" : "reader" },
      });
      await transaction.roleRequest.updateMany({
        where: { userId: current.id, status: "pending", requestedRole: { not: role } },
        data: { pendingKey: null, status: "cancelled" },
      });
      const existingRequests = await transaction.roleRequest.findMany({
        where: { userId: current.id, requestedRole: role, status: "pending" },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      const [existing, ...duplicates] = existingRequests;
      if (duplicates.length) {
        await transaction.roleRequest.updateMany({
          where: { id: { in: duplicates.map((request) => request.id) } },
          data: { pendingKey: null, status: "cancelled" },
        });
      }
      if (existing) {
        await transaction.roleRequest.update({
          where: { id: existing.id },
          data: { pendingKey: `${current.id}:${role}` },
        });

        if (role === "publisher" && publisherApplication?.success) {
          await transaction.publisherApplication.upsert({
            where: { roleRequestId: existing.id },
            create: {
              ...toPublisherApplicationData(publisherApplication.data),
              applicantUserId: current.id,
              roleRequestId: existing.id,
              submittedAt: new Date(),
              verificationStatus: "submitted",
            },
            update: {
              ...toPublisherApplicationData(publisherApplication.data),
              correctionNote: null,
              submittedAt: new Date(),
              verificationStatus: "submitted",
            },
          });
        }
      } else {
        const roleRequest = await transaction.roleRequest.create({
          data: { pendingKey: `${current.id}:${role}`, requestedRole: role, userId: current.id },
          select: { id: true },
        });

        if (role === "publisher" && publisherApplication?.success) {
          await transaction.publisherApplication.create({
            data: {
              ...toPublisherApplicationData(publisherApplication.data),
              applicantUserId: current.id,
              roleRequestId: roleRequest.id,
              submittedAt: new Date(),
              verificationStatus: "submitted",
            },
          });
        }
      }

      const activeRequest =
        await transaction.roleRequest.findFirst({
          where: {
            requestedRole: role,
            status: "pending",
            userId: current.id,
          },
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
          },
        });

      if (!activeRequest) {
        throw new Error(
          "ACTIVE_ROLE_REQUEST_NOT_FOUND",
        );
      }

      await transaction.auditLog.create({
        data: {
          action: "role_requested",
          actorId: current.id,
          entityId: activeRequest.id,
          entityType: "RoleRequest",
          metadata: JSON.stringify({
            requestedRole: role,
          }),
        },
      });
    });
  } catch {
    return error(validationContent.roleRequestFailed);
  }

  redirect("/hesabim?sekme=rol-basvurusu");
}

export async function logoutAction() {
  const token = await getSessionCookie();
  let userId: string | null = null;

  if (token) {
    const tokenHash = hashSessionToken(token);

    try {
      const session = await prisma.session.findUnique({
        where: {
          tokenHash,
        },
        select: {
          userId: true,
        },
      });

      userId = session?.userId ?? null;

      await prisma.session.deleteMany({
        where: {
          tokenHash,
        },
      });
    } catch (sessionError) {
      console.error("LOGOUT_SESSION_REVOKE_FAILED", sessionError);
    }

    if (userId) {
      try {
        await prisma.auditLog.create({
          data: {
            action: "logout",
            actorId: userId,
            entityId: userId,
            entityType: "User",
          },
        });
      } catch (auditError) {
        console.error("LOGOUT_AUDIT_FAILED", auditError);
      }
    }
  }

  try {
    await clearSessionCookie();
  } catch (cookieError) {
    console.error("LOGOUT_SESSION_COOKIE_CLEAR_FAILED", cookieError);
  }

  try {
    await clearAdminRoleViewCookie();
  } catch (cookieError) {
    console.error("LOGOUT_ADMIN_COOKIE_CLEAR_FAILED", cookieError);
  }

  redirect("/");
}
