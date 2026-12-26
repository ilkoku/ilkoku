"use client";

import { useState } from "react";

import { roles, type RoleId } from "@/content/account";
import type { GenreGroup } from "@/lib/writer/genres";

import styles from "./account.module.css";
import { ExpertiseFields } from "./ExpertiseFields";
import { PublisherFields } from "./PublisherFields";
import card from "./role-card.module.css";

type RoleFieldsProps = {
  initialRole: RoleId;
  /** Editör davetiyle gelen kişi başka rol seçemez. */
  invited: boolean;
  /** Editör adayının uzmanlığını seçtiği türler. */
  groups: readonly GenreGroup[];
};

export function RoleFields({ initialRole, invited, groups }: RoleFieldsProps) {
  const [selected, setSelected] = useState<RoleId>(invited ? "editor" : initialRole);
  const offered = invited ? roles.filter((role) => role.id === "editor") : roles;

  return (
    <>
      <fieldset className={styles.roles}>
        <legend>İlkOku rolünü seç</legend>
        <p>Deneyimini sana uygun hazırlayabilmemiz için bir rol seç.</p>
        <div>
          {offered.map((role) => (
            <label key={role.id} className={card.card}>
              <input
                type="radio"
                name="role"
                value={role.id}
                checked={selected === role.id}
                onChange={() => setSelected(role.id)}
              />
              <span aria-hidden="true">{role.icon}</span>
              <strong>{role.title}</strong>
              <small>{role.text}</small>
            </label>
          ))}
        </div>
      </fieldset>
      {selected === "editor" ? <ExpertiseFields groups={groups} /> : null}
      {selected === "publisher" ? <PublisherFields /> : null}
    </>
  );
}
