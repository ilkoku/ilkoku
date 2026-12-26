import "server-only";

import { editorWorksPage } from "@/content/editor";
import { adminHome } from "@/content/admin/navigation";
import { publisherPaths } from "@/content/publisher";
import type { User } from "@/generated/prisma/client";
import { isAdmin } from "@/server/admin/access";
import { isEditor } from "@/server/editor/access";
import { isReader } from "@/server/reader/access";
import { isWriter } from "@/server/writer/access";

/** Rolün çalışma alanı; onay bekleyen editör adayının yoktur. */
export function workspaceOf(user: Pick<User, "role">) {
  if (isAdmin(user)) return adminHome;
  if (isEditor(user)) return editorWorksPage.path;
  if (user.role === "publisher") return publisherPaths.desk;
  if (isReader(user)) return "/okuyucu";
  return isWriter(user) ? "/yazar" : null;
}
