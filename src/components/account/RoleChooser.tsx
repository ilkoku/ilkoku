"use client";

import { useState } from "react";

import { chooseRole, roles, type RoleId } from "@/content/account";
import site from "@/components/ui/site.module.css";
import type { GenreGroup } from "@/lib/writer/genres";
import { changeRoleAction } from "@/server/account/actions";

import { AccountForm } from "./AccountForm";
import { ExpertiseFields } from "./ExpertiseFields";
import { PublisherFields } from "./PublisherFields";
import card from "./role-card.module.css";
import styles from "./role-chooser.module.css";

type RoleChooserProps = { initialRole: RoleId; bio: string; groups: readonly GenreGroup[] };

/** Rol kartları; seçilen rolün çalışma alanını altında tanıtır. */
export function RoleChooser({ initialRole, bio, groups }: RoleChooserProps) {
  const [selected, setSelected] = useState<RoleId>(initialRole);
  const { icon, preview } = roles.find((role) => role.id === selected) ?? roles[0];

  return (
    <AccountForm action={changeRoleAction} submit={preview.action}>
      <fieldset className={styles.cards}>
        <legend className="sr-only">İlkOku rolünü seç</legend>
        {roles.map((role) => (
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
      </fieldset>

      <section className={styles.preview} aria-live="polite">
        <span aria-hidden="true">{icon}</span>
        <div>
          <p className={styles.eyebrow}>Seçiminin önizlemesi</p>
          <h2>{preview.title}</h2>
          <p>{preview.text}</p>
          <ul className={site.bullets}>
            {preview.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
          <small>{chooseRole.note}</small>
        </div>
      </section>

      {selected === "editor" ? <ExpertiseFields groups={groups} bio={bio} /> : null}
      {selected === "publisher" ? <PublisherFields /> : null}
    </AccountForm>
  );
}
