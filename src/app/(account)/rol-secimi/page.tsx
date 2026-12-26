import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountShell } from "@/components/account/AccountShell";
import { RoleChooser } from "@/components/account/RoleChooser";
import { chooseRole as page, roles } from "@/content/account";
import { accountPath } from "@/lib/account";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { genreGroups } from "@/lib/writer/genres";
import { canChooseRole, getPendingRequest } from "@/server/account/role";
import { requireUser } from "@/server/account/session";

export const metadata: Metadata = pageMetadata({
  title: page.seoTitle,
  description: page.seoDescription,
  path: page.path,
  indexed: false,
});

export default async function ChooseRolePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser(page.path);
  // Onay bekleyen ya da rolü onaylanmış üye burada seçim yapamaz; durumunu Hesabım'da görür.
  if (!canChooseRole(user.role) || (await getPendingRequest(user.id))) redirect(`${accountPath}#rol-basvurusu`);

  const { rol } = await searchParams;
  const initialRole = roles.find(({ id }) => id === (rol ?? user.role))?.id ?? "writer";

  return (
    <AccountShell {...page} wide>
      <RoleChooser initialRole={initialRole} bio={user.bio ?? ""} groups={genreGroups} />
    </AccountShell>
  );
}
