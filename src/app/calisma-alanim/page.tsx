import { redirect } from "next/navigation";

import { accountPath } from "@/lib/account";
import { requireUser } from "@/server/account/session";
import { workspaceOf } from "@/server/account/workspace";

/** Menüdeki "Çalışma Alanım": üyeyi rolünün alanına götürür. */
export default async function WorkspacePage() {
  redirect(workspaceOf(await requireUser("/calisma-alanim")) ?? accountPath);
}
