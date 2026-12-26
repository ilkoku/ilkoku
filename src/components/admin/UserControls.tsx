"use client";

import { roleNames } from "@/content/account";
import { labelsOf, userStatus } from "@/content/admin/labels";
import { people } from "@/content/admin/people";
import type { UserRole, UserStatus } from "@/generated/prisma/client";
import { isStandardRole, standardRoles } from "@/lib/admin/roles";
import { changeUserRoleAction, changeUserStatusAction } from "@/server/admin/actions";

import styles from "./admin.module.css";
import { InlineForm } from "./InlineForm";
import { Badge } from "./Panel";

type ControlProps = { user: { id: string; status: UserStatus; role: UserRole }; name: string };

const statusQuestion = ({ status: current }: ControlProps["user"], next: string) =>
  next !== current && next !== "active" ? people.questions[next === "disabled" ? "disabled" : "suspended"] : null;

const roleQuestion = ({ role: current }: ControlProps["user"], next: string) =>
  current === "writer" && next !== current ? people.questions.role : null;

export const StatusControl = ({ user, name }: ControlProps) => (
  <InlineForm action={changeUserStatusAction.bind(null, user.id)} submit={people.saveStatus} question={(form) => statusQuestion(user, String(form.get("status")))}>
    <select name="status" defaultValue={user.status} aria-label={people.statusOf(name)}>
      {Object.entries(labelsOf(userStatus)).map(([status, label]) => (
        <option key={status} value={status}>
          {label}
        </option>
      ))}
    </select>
  </InlineForm>
);

/** Yalnız okur ve yazar rolleri buradan değişir; diğerleri başvuru onayıyla verildiği için yalnız görünür. */
export const RoleControl = ({ user, name }: ControlProps) =>
  isStandardRole(user.role) ? (
    <InlineForm action={changeUserRoleAction.bind(null, user.id)} submit={people.saveRole} question={(form) => roleQuestion(user, String(form.get("role")))}>
      <select name="role" defaultValue={user.role} aria-label={people.roleOf(name)}>
        {standardRoles.map((role) => (
          <option key={role} value={role}>
            {roleNames[role]}
          </option>
        ))}
      </select>
    </InlineForm>
  ) : (
    <Badge tone="calm">{roleNames[user.role]}</Badge>
  );

export const Counts = ({ items }: { items: [string, number][] }) => (
  <dl className={styles.counts}>
    {items.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);
