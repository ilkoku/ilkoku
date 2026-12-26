"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { adminHome } from "@/content/admin/navigation";
import { roleView, viewHomes } from "@/content/admin/role-view";
import { PublisherMemberRole } from "@/generated/prisma/client";
import type { FormState } from "@/server/account/actions";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { clearRoleView, getRoleView, setRoleView, type RoleView } from "@/server/account/role-view";
import { db } from "@/server/db";
import { attempt, check, idField, text } from "@/server/form";
import { openPublisher } from "@/server/publisher/access";

import { requireAdmin } from "./access";

/** Görünüm değişikliği, hangi rolden hangisine geçildiğiyle kaydedilir. */
async function changeView(view: RoleView | null) {
  const admin = await requireAdmin();
  const previous = await getRoleView(admin);
  await audit(db(), {
    action: "admin_role_view_changed",
    userId: admin.id,
    entity: view?.role === "publisher" ? { type: "Publisher", id: view.publisherId } : undefined,
    details: { oldRole: previous?.role ?? "admin", newRole: view?.role ?? "admin" },
  });
  await (view ? setRoleView(view) : clearRoleView());
}

export async function viewAsAction(role: "writer" | "editor") {
  await changeView({ role: z.enum(["writer", "editor"]).parse(role) });
  redirect(viewHomes[role]);
}

export async function viewPublisherAction(publisherId: string, _: FormState, form: FormData): Promise<FormState> {
  const result = await attempt(async () => {
    const id = check(idField, publisherId);
    const memberRole = check(z.enum(PublisherMemberRole), text(form, "role"));
    if ((await db().publisher.count({ where: { ...openPublisher, id } })) === 0) {
      throw new AccountError(roleView.publisher.closed);
    }
    await changeView({ role: "publisher", publisherId: id, memberRole });
  });
  if (!result.ok) return { status: "error", message: result.message };
  redirect(viewHomes.publisher);
}

export async function endViewAction() {
  await changeView(null);
  redirect(adminHome);
}
