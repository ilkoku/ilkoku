import "server-only";

import { redirect } from "next/navigation";

import type { User } from "@/generated/prisma/client";
import { requireUser } from "@/server/account/session";
import { deniedPath, requireAge } from "@/server/age/access";

const readerRoles: User["role"][] = ["reader", "editor_pending", "editor", "admin"];

/** Okur alanı editörlere de açıktır; yazar ve yayınevi kendi alanını kullanır. */
export const isReader = ({ role }: Pick<User, "role">) => readerRoles.includes(role);

/** Okur sayfalarının kapısı: oturum, rol ve yaş bilgisi. */
export async function requireReader(path: string) {
  const user = await requireUser(path);
  if (!isReader(user)) redirect(deniedPath("reader"));

  const age = await requireAge(user, path);
  return { user, age };
}
