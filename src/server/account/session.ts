import "server-only";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { messages } from "@/content/account";
import { ageGate } from "@/content/reader";
import { memberCookie, roleViewCookie, sessionCookie } from "@/lib/account";
import { getAgeAccess } from "@/server/age/access";
import { db, type Transaction } from "@/server/db";

import { AccountError } from "./error";
import { createToken, sha256 } from "./token";
import { isOpen } from "./user";

const days = (count: number) => count * 24 * 60 * 60;
const sessionLength = days(30);
const deviceCookie = "ilkoku_known_device";

const secure = process.env.NODE_ENV === "production";
const privateCookie = { httpOnly: true, secure, sameSite: "lax", path: "/" } as const;

/** Oturumu veritabanına yazar; çerezi `setSession` işlem başarıyla bitince koyar. */
export async function openSession(transaction: Transaction, userId: string): Promise<string> {
  const { token, tokenHash } = createToken();
  await transaction.session.create({
    data: { userId, tokenHash, expiresAt: new Date(Date.now() + sessionLength * 1000) },
  });
  return token;
}

/** "Beni hatırla" seçilmediyse çerez tarayıcı kapanınca silinir. */
export async function setSession(token: string, remember: boolean) {
  const store = await cookies();
  const maxAge = remember ? sessionLength : undefined;
  store.set(sessionCookie, token, { ...privateCookie, maxAge });
  // Üst menü üyeyi buradan tanır; anahtar taşımaz, hiçbir yetki vermez.
  store.set(memberCookie, "1", { ...privateCookie, httpOnly: false, maxAge });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(sessionCookie);
  store.delete(memberCookie);
  store.delete(roleViewCookie);
}

/** Geçerli oturum ve üyesi. Aynı sayfa içinde kaç kez sorulursa sorulsun veritabanına bir kez gidilir. */
export const getSession = cache(async () => {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;

  const session = await db().session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  return session && session.expiresAt > new Date() && isOpen(session.user) ? session : null;
});

/** Şifreli sayfaların asıl kapısı: oturum yoksa girişe yollar, girişten sonra aynı sayfaya döndürür. */
export async function requireUser(path: string) {
  const session = await getSession();
  if (!session) redirect(`/giris?sonraki=${encodeURIComponent(path)}`);
  return session.user;
}

/**
 * Düğme ve form işlemlerinin kapısı. Oturum kapandıysa sayfadan çıkarmaz, nedenini söyler: üyenin
 * yazdıkları ekranda kalır, başka sekmede giriş yapıp işlemi tekrarlayabilir.
 */
export async function requireActor() {
  const session = await getSession();
  if (!session) throw new AccountError(messages.signedOut);
  if ((await getAgeAccess(session.user)).isUnderage) throw new AccountError(ageGate.birth.tooYoung);
  return session.user;
}

/** Sonucunu göstereceği yeri olmayan düğmeler: oturum kapandıysa girişe, sonra aynı sayfaya. */
export async function requireActorOrSignIn() {
  if (await getSession()) return;
  const from = (await headers()).get("referer");
  const { pathname, search } = new URL(from ?? "/", "http://ilkoku");
  redirect(`/giris?sonraki=${encodeURIComponent(pathname + search)}`);
}

/** Bu tarayıcının kalıcı kimliği; yeni bir cihazdan giriş yapılınca haber verebilmek için. */
export async function getDeviceHash(): Promise<string> {
  const store = await cookies();
  const known = store.get(deviceCookie)?.value;
  if (known) return sha256(known);

  const { token, tokenHash } = createToken();
  store.set(deviceCookie, token, { ...privateCookie, maxAge: days(365) });
  return tokenHash;
}
