"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { reviewPaths } from "@/content/editor";
import { attempt } from "@/server/form";
import { post } from "@/server/mail/editor-letters";

import { getActingEditor } from "./access";
import { acceptInvitation, type InvitationKey } from "./invitation";

const keySchema = z.union([z.object({ token: z.string() }), z.object({ id: z.uuid() })]);

export async function acceptInvitationAction(invitation: InvitationKey) {
  const result = await attempt(async () => {
    const editor = await getActingEditor();
    const envelopes = await acceptInvitation(editor, keySchema.parse(invitation));
    after(() => post(envelopes));
  });
  if (result.ok) redirect(reviewPaths.second);
  return result;
}
