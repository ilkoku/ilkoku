import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import type { User } from "@/generated/prisma/client";
import { asSeen, refuseInView } from "@/server/account/role-view";
import { AccountError } from "@/server/account/error";
import { requireActor, requireUser } from "@/server/account/session";
import { deniedPath, requireAge } from "@/server/age/access";
import { db } from "@/server/db";

export const isEditor = ({ role }: Pick<User, "role">) => role === "editor";

/** Editör rolü tek başına yetmez; yöneticinin onayladığı bir başvuru da aranır. */
const isApproved = cache(
  async (userId: string) =>
    (await db().roleRequest.count({ where: { userId, requestedRole: "editor", status: "approved" } })) > 0,
);

/** Editör araçlarını kullanabilen üye. */
export const isApprovedEditor = async (user: Pick<User, "id" | "role">) => isEditor(user) && (await isApproved(user.id));

/** Atama ve öneri yapılabilecek editörler. */
export const activeEditor = {
  role: "editor",
  status: "active",
  isBanned: false,
  deletedAt: null,
  roleRequests: { some: { requestedRole: "editor", status: "approved" } },
} as const;

/** Editör sayfalarının kapısı: oturum, rol, yönetici onayı ve yaş bilgisi. */
export async function requireEditor(path: string) {
  const account = await requireUser(path);
  const user = await asSeen(account);
  if (!isEditor(user)) redirect(deniedPath("editor"));
  // Rol görünümündeki yöneticinin editör başvurusu olmaz.
  if (isEditor(account) && !(await isApproved(user.id))) redirect(deniedPath("approved"));

  const age = await requireAge(account, path);
  return { user, age };
}

/** Düğme ve form işlemlerinde editör: sayfa kapısından geçmiş olsa da yetki yeniden denetlenir. */
export async function getActingEditor(): Promise<User> {
  const user = await requireActor();
  await refuseInView(user);
  if (!(await isApprovedEditor(user))) throw new AccountError("Bu işlem onaylı editör hesabıyla yapılır.");
  return user;
}
