"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { closeAccount as closeAccountTexts, messages, roles, type RoleId } from "@/content/account";
import { accountPath } from "@/lib/account";
import { safeNextPath } from "@/lib/return-path";
import { readBirthDate } from "@/server/age/birth-date";
import { db } from "@/server/db";
import { setFlash } from "@/server/flash";
import { check } from "@/server/form";
import {
  sendAccountClosedMail,
  sendNewDeviceMail,
  sendPasswordChangedMail,
  sendPasswordResetMail,
  sendVerificationMail,
} from "@/server/mail/account-mails";

import { audit } from "./audit";
import { closeAccount } from "./close";
import { AccountError } from "./error";
import { readExpertise } from "./expertise";
import { logIn } from "./login";
import { changePassword, createPasswordReset, resetPassword } from "./password-change";
import { saveEmailPreferences } from "./preferences";
import { saveProfile } from "./profile";
import { readPublisherApplication } from "./publisher-application";
import { registerUser } from "./register";
import { getVisitor } from "./request";
import { changeRole, needsApproval, resubmitPublisherApplication, type RoleChoice } from "./role";
import { clearSession, getDeviceHash, getSession, requireUser, setSession } from "./session";
import { renewVerification } from "./verification";
import { workspaceOf } from "./workspace";

export type FormState = {
  status: "error" | "success";
  message: string;
  /** Hatanın ilgili olduğu alanın adı; ileti o alanın altında gösterilir. */
  field?: string;
  /** Sonuçla birlikte verilen, kopyalanabilir bağlantı. */
  link?: { label: string; url: string };
} | null;

const failure = (message: string, field?: string): FormState => ({ status: "error", message, field });
const success = (message: string): FormState => ({ status: "success", message });

const emailField = z.email(messages.invalidEmail).max(191, messages.invalidEmail).toLowerCase();

const newPasswordField = z
  .string()
  .regex(/^(?=.*\p{L})(?=.*\d).{8,}$/u, messages.weakPassword)
  // bcrypt 72 bayttan sonrasını yok sayar; sessizce kısaltmak yerine söylenir.
  .refine((password) => Buffer.byteLength(password) <= 72, messages.longPassword);

const newPassword = z
  .object({ password: newPasswordField, "password-confirmation": z.string() })
  .refine((form) => form.password === form["password-confirmation"], {
    message: messages.passwordsDiffer,
    path: ["password-confirmation"],
  })
  .transform((form) => form.password);

/** Şifrelerde de baştaki ve sondaki boşluk atılır; canlı sitedeki şifreler böyle kaydedildi. */
const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

const readNewPassword = (form: FormData) =>
  check(newPassword, {
    password: text(form, "password"),
    "password-confirmation": text(form, "password-confirmation"),
  });

function readApplication(form: FormData) {
  const application = readPublisherApplication(form);
  if (!application.success) {
    const [{ message, path }] = application.error.issues;
    throw new AccountError(message, String(path[0]));
  }
  return application.data;
}

function readRoleChoice(form: FormData): RoleChoice {
  const role: RoleId = check(
    z.enum(
      roles.map(({ id }) => id),
      messages.invalidRole,
    ),
    text(form, "role"),
  );
  if (role === "publisher") return { role, application: readApplication(form) };
  return role === "editor" ? { role, expertise: readExpertise(form) } : { role };
}

/** Beklenen hatayı forma, beklenmeyeni sunucu kaydına yazar. Sonuç yoksa `error` doludur. */
async function run<Result>(work: () => Promise<Result>) {
  try {
    return { result: await work(), error: null };
  } catch (error) {
    if (error instanceof AccountError) return { result: null, error: failure(error.message, error.field) };
    console.error("Hesap işlemi tamamlanamadı:", error);
    return { result: null, error: failure(messages.failed) };
  }
}

const requestPath = `${accountPath}#rol-basvurusu`;

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const { result, error } = await run(async () => {
    const fullName = check(
      z.string().min(2, messages.nameRequired).max(160, messages.nameRequired),
      text(form, "full-name"),
      "full-name",
    );
    const email = check(emailField, text(form, "email"), "email");
    const password = readNewPassword(form);
    const birthDate = readBirthDate(text(form, "birth-date"));
    const invitation = text(form, "invitation") || null;
    const choice = invitation ? ({ role: "editor", expertise: readExpertise(form) } as const) : readRoleChoice(form);
    if (form.get("terms") !== "accepted") throw new AccountError(messages.termsRequired);

    const deviceHash = await getDeviceHash();
    const registered = await registerUser({ fullName, email, password, birthDate, choice, invitation, deviceHash });
    await setSession(registered.sessionToken, true);
    return { ...registered, role: choice.role };
  });
  if (!result) return error;

  after(() => sendVerificationMail(result.user, result.verificationToken));
  await setFlash("registered");
  redirect(needsApproval(result.role) ? requestPath : safeNextPath(form.get("next"), workspaceOf(result) ?? accountPath));
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const visitor = await getVisitor();
  const { result, error } = await run(async () => {
    const email = check(emailField, text(form, "email"), "email");
    const password = check(z.string().min(1, messages.passwordRequired), text(form, "password"), "password");
    const login = await logIn({ email, password, deviceHash: await getDeviceHash(), ...visitor });
    await setSession(login.sessionToken, form.get("remember") !== null);
    return login;
  });
  if (!result) return error;

  if (result.isNewDevice) after(() => sendNewDeviceMail(result.user, { ...visitor, at: result.at }));
  redirect(safeNextPath(form.get("next"), workspaceOf(result.user) ?? accountPath));
}

/** Oturumu kapatır; formda `next` varsa o sayfaya, yoksa ana sayfaya götürür. */
export async function logoutAction(form: FormData) {
  const session = await getSession();
  if (session) {
    await db().$transaction(async (transaction) => {
      await transaction.session.deleteMany({ where: { id: session.id } });
      await audit(transaction, { action: "logout", userId: session.userId });
    });
  }
  await clearSession();
  redirect(safeNextPath(form.get("next"), "/"));
}

export async function closeAccountAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser(accountPath);
  if (form.get("confirmed") !== "on") return failure(closeAccountTexts.unconfirmed);
  const { ip } = await getVisitor();
  const { result, error } = await run(() => closeAccount(user.id, text(form, "close-password"), ip));
  if (!result) return error;

  after(() => sendAccountClosedMail(result.user, result.at));
  await clearSession();
  await setFlash("accountClosed");
  redirect("/");
}

export async function forgotPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const { ip } = await getVisitor();
  const { error } = await run(async () => {
    const reset = await createPasswordReset(check(emailField, text(form, "email"), "email"), ip);
    // Yanıttan sonra gönderilir; hesabı olan ile olmayan aynı sürede yanıt alır.
    if (reset) after(() => sendPasswordResetMail(reset.user, reset.token));
  });
  return error ?? success(messages.resetSent);
}

export async function newPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const { result, error } = await run(() => resetPassword(text(form, "token"), readNewPassword(form)));
  if (!result) return error;

  after(() => sendPasswordChangedMail(result.user, result.at));
  await clearSession();
  redirect("/giris?durum=sifre-guncellendi");
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/giris?sonraki=/hesabim");
  const { ip } = await getVisitor();

  const { result, error } = await run(() =>
    changePassword({
      userId: session.userId,
      sessionId: session.id,
      current: text(form, "current-password"),
      next: readNewPassword(form),
      ip,
    }),
  );
  if (!result) return error;

  after(() => sendPasswordChangedMail(result.user, result.at));
  return success(messages.passwordChanged);
}

export async function updateProfileAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser(accountPath);
  const { error } = await run(() => saveProfile(user, form));
  if (error) return error;

  revalidatePath(accountPath);
  return success(messages.profileSaved);
}

export async function updatePreferencesAction(_: FormState, form: FormData): Promise<FormState> {
  const { id } = await requireUser(accountPath);
  const { error } = await run(() => saveEmailPreferences(id, form));
  return error ?? success(messages.preferencesSaved);
}

export async function resendVerificationAction(): Promise<FormState> {
  const { id } = await requireUser(accountPath);
  const { error } = await run(async () => {
    const { user, token } = await renewVerification(id);
    if (!(await sendVerificationMail(user, token))) throw new AccountError(messages.verificationNotSent);
  });
  return error ?? success(messages.verificationSent);
}

export async function changeRoleAction(_: FormState, form: FormData): Promise<FormState> {
  const { id } = await requireUser("/rol-secimi");
  const { result: role, error } = await run(() => changeRole(id, readRoleChoice(form)));
  if (!role) return error;

  revalidatePath("/", "layout");
  if (role !== "reader" && role !== "writer") redirect(requestPath);
  await setFlash(role);
  redirect(workspaceOf({ role }) ?? accountPath);
}

export async function resubmitApplicationAction(_: FormState, form: FormData): Promise<FormState> {
  const { id } = await requireUser(accountPath);
  const { error } = await run(() => resubmitPublisherApplication(id, readApplication(form)));
  if (error) return error;

  revalidatePath(accountPath);
  redirect(`${accountPath}?durum=basvuru-yenilendi#rol-basvurusu`);
}
