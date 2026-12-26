"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { roleLabels, teamPage } from "@/content/publisher";
import type { CustomPermission } from "@/lib/publisher/permissions";
import type { TeamMember } from "@/lib/publisher/types";
import { setMemberActiveAction, updateMemberAction } from "@/server/publisher/actions";

import { PermissionChips } from "./PermissionChips";
import styles from "./publisher.module.css";
import { SeatFields } from "./SeatFields";

/** Bu ekrandan değiştirilemeyen hesabın nedeni. */
const Locked = ({ title, text }: { title: string; text: string }) => (
  <div className={styles.locked}>
    <strong>{title}</strong>
    <p>{text}</p>
  </div>
);

type MemberCardProps = { member: TeamMember; canManage: boolean; grantable: readonly CustomPermission[] };

export function MemberCard({ member, canManage, grantable }: MemberCardProps) {
  const { id, name, email, role, isActive, isSelf, permissions } = member;
  const { fields, members } = teamPage;
  const locked = isSelf ? members.self : canManage ? null : members.readOnly;

  return (
    <li className={`${styles.card} ${styles.member}`}>
      <header>
        <div>
          <small className={styles.status} data-tone={isActive ? "good" : "bad"}>
            {isActive ? fields.active : fields.passive}
          </small>
          <h3>{name}</h3>
          <p className={styles.hint}>{email}</p>
        </div>
        <strong>{roleLabels[role]}</strong>
      </header>
      <PermissionChips permissions={permissions} />
      {role === "owner" ? (
        <Locked {...members.owner} />
      ) : locked ? (
        <Locked {...locked} />
      ) : !isActive ? (
        <ActionButton label={members.restore} className={desk.outline} action={setMemberActiveAction.bind(null, id, true)} />
      ) : (
        <>
        <details>
          <summary>{members.edit}</summary>
          <AccountForm action={updateMemberAction.bind(null, id)} submit={members.save}>
            <SeatFields role={role} permissions={permissions} grantable={grantable} />
          </AccountForm>
        </details>
        <ActionButton
          label={members.remove}
          className={desk.quiet}
          question={members.removeQuestion(name)}
          action={setMemberActiveAction.bind(null, id, false)}
        />
        </>
      )}
    </li>
  );
}
