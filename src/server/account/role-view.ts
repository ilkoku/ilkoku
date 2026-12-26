import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";

import { PublisherMemberRole, type User } from "@/generated/prisma/client";
import { roleViewCookie } from "@/lib/account";
import { deniedPath } from "@/server/age/access";

const viewSchema = z.discriminatedUnion("role", [
  z.object({ role: z.enum(["writer", "editor"]) }),
  z.object({ role: z.literal("publisher"), publisherId: z.uuid(), memberRole: z.enum(PublisherMemberRole) }),
]);

export type RoleView = z.infer<typeof viewSchema>;

const readCookie = cache(async (): Promise<RoleView | null> => {
  const value = (await cookies()).get(roleViewCookie)?.value;
  if (!value) return null;
  try {
    return viewSchema.safeParse(JSON.parse(value)).data ?? null;
  } catch {
    return null;
  }
});

/**
 * Yöneticinin seçtiği rol görünümü. Çerez hiçbir yetki vermez: yalnız veritabanında yönetici olan
 * üyede okunur ve yalnız sayfaları açar, işlemler hesabın gerçek rolüyle denetlenir.
 */
export const getRoleView = async ({ role }: Pick<User, "role">) => (role === "admin" ? readCookie() : null);

/** Sayfaların gördüğü üye: yönetici bir görünüm seçtiyse o rolde, diğer herkes kendi rolünde. */
export async function asSeen(user: User): Promise<User> {
  const view = await getRoleView(user);
  return view ? { ...user, role: view.role } : user;
}

/** Görünümdeyken basılan düğme işlem yapmaz, nedenini anlatan sayfayı açar. */
export async function refuseInView(user: User) {
  if (await getRoleView(user)) redirect(deniedPath("gorunum"));
}

export async function setRoleView(view: RoleView) {
  (await cookies()).set(roleViewCookie, JSON.stringify(view), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 4 * 60 * 60,
  });
}

export const clearRoleView = async () => {
  (await cookies()).delete(roleViewCookie);
};
