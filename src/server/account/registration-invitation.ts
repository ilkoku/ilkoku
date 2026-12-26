import "server-only";

import { register } from "@/content/account";
import { publisherPaths } from "@/content/publisher";
import { db } from "@/server/db";
import { getInvitation } from "@/server/publisher/team";
import { authorName } from "@/server/reader/visible";

import { sha256 } from "./token";

/** Kayda bir davetle gelindiyse davetin ne olduğu ve hangi adrese gönderildiği. */
export async function getRegistrationInvitation(editorToken: string, nextPath: unknown) {
  if (editorToken) {
    const invite = await db().editorInvite.findFirst({
      where: { tokenHash: sha256(editorToken), usedAt: null, expiresAt: { gt: new Date() } },
      select: {
        invitedEmail: true,
        invitedBy: { select: { displayName: true, fullName: true } },
        work: { select: { title: true } },
      },
    });
    if (!invite) return null;
    return { email: invite.invitedEmail, text: register.invited.editor(authorName(invite.invitedBy), invite.work.title) };
  }

  const teamPath = `${publisherPaths.invitation}/`;
  if (typeof nextPath !== "string" || !nextPath.startsWith(teamPath)) return null;
  const invitation = await getInvitation(nextPath.slice(teamPath.length), null);
  if (invitation?.state !== "signedOut") return null;
  return { email: invitation.email, text: register.invited.team(invitation.inviter, invitation.publisher) };
}
