import "server-only";

import { redirect } from "next/navigation";

import type { User } from "@/generated/prisma/client";
import { asSeen, refuseInView } from "@/server/account/role-view";
import { AccountError } from "@/server/account/error";
import { requireActor, requireUser } from "@/server/account/session";
import { deniedPath, requireAge } from "@/server/age/access";

export const isWriter = ({ role }: Pick<User, "role">) => role === "writer";

/** Yazar sayfalarının kapısı. */
export async function requireWriter(path: string): Promise<User> {
  const account = await requireUser(path);
  const user = await asSeen(account);
  if (!isWriter(user)) redirect(deniedPath("writer"));
  await requireAge(account, path);
  return user;
}

/** Düğme ve form işlemlerinde yazar: sayfa kapısından geçmiş olsa da yetki yeniden denetlenir. */
export async function getActingWriter(): Promise<User> {
  const user = await requireActor();
  await refuseInView(user);
  if (!isWriter(user)) throw new AccountError("Bu işlem yazar hesabıyla yapılır.");
  return user;
}
