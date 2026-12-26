"use client";

import night from "@/components/account/night.module.css";
import { ActionButton } from "@/components/writer/ActionButton";
import { invitationPage } from "@/content/editor";
import type { InvitationKey } from "@/server/editor/invitation";
import { acceptInvitationAction } from "@/server/editor/invitation-actions";

export const AcceptInvitation = ({ invitation }: { invitation: InvitationKey }) => (
  <ActionButton label={invitationPage.accept} className={night.button} action={() => acceptInvitationAction(invitation)} />
);
