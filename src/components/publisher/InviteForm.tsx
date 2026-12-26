"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { Field } from "@/components/account/Field";
import { teamPage } from "@/content/publisher";
import type { CustomPermission } from "@/lib/publisher/permissions";
import { inviteAction } from "@/server/publisher/actions";

import { SeatFields } from "./SeatFields";

export const InviteForm = ({ grantable }: { grantable: readonly CustomPermission[] }) => (
  <AccountForm action={inviteAction} submit={teamPage.invite.submit} resetOnSuccess>
    <Field
      label={teamPage.invite.email}
      name="email"
      type="email"
      placeholder={teamPage.invite.placeholder}
      maxLength={320}
      required
    />
    <SeatFields role="editorial" grantable={grantable} />
  </AccountForm>
);
