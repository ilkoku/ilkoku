"use client";

import { useState } from "react";

import account from "@/components/account/form.module.css";
import { permissionLabels, roleHints, roleLabels, teamPage } from "@/content/publisher";
import {
  defaultPermissions,
  grantedBy,
  permissionGroups,
  teamRoles,
  type CustomPermission,
  type TeamRole,
} from "@/lib/publisher/permissions";

import styles from "./publisher.module.css";

type SeatFieldsProps = {
  role: TeamRole;
  permissions?: readonly CustomPermission[];
  /** Yöneten üyenin kendi yetkileri; bunların dışındakileri değiştiremez. */
  grantable: readonly CustomPermission[];
};

/** Rol ve tek tek yetkiler. Rol değişince o rolün hazır yetkileri işaretlenir, sonra elle değiştirilebilir. */
export function SeatFields({ role: firstRole, permissions, grantable }: SeatFieldsProps) {
  const [role, setRole] = useState(firstRole);
  const [granted, setGranted] = useState(permissions ?? grantedBy(grantable, defaultPermissions(firstRole)));
  const { fields } = teamPage;

  const chooseRole = (chosen: TeamRole) => {
    setRole(chosen);
    setGranted(grantedBy(grantable, defaultPermissions(chosen), permissions));
  };
  const toggle = (key: CustomPermission) =>
    setGranted(granted.includes(key) ? granted.filter((other) => other !== key) : [...granted, key]);

  return (
    <>
      <label className={account.field}>
        <span>{fields.role}</span>
        <select name="role" value={role} onChange={(event) => chooseRole(event.target.value as TeamRole)}>
          {teamRoles.map((option) => (
            <option key={option} value={option}>
              {roleLabels[option]}
            </option>
          ))}
        </select>
        <small>{roleHints[role]}</small>
      </label>
      <fieldset className={styles.permissions}>
        <legend>{fields.legend}</legend>
        <p className={styles.hint}>{fields.text}</p>
        <div className={styles.groups}>
          {permissionGroups.map(({ title, keys }) => (
            <div key={title}>
              <header>
                <strong>{title}</strong>
                <small>{teamPage.count(keys.length)}</small>
              </header>
              {keys.map((key) => (
                <label key={key} className={styles.option}>
                  <input
                    type="checkbox"
                    name="permission"
                    value={key}
                    checked={granted.includes(key)}
                    disabled={!grantable.includes(key)}
                    onChange={() => toggle(key)}
                  />
                  {permissionLabels[key]}
                  {grantable.includes(key) ? null : <small>{fields.notYours}</small>}
                </label>
              ))}
            </div>
          ))}
        </div>
      </fieldset>
    </>
  );
}
