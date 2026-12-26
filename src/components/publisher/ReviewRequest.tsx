"use client";

import { useState } from "react";

import { TextArea } from "@/components/account/Field";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { permissionLabels, permissionsPage } from "@/content/publisher";
import { dateTime } from "@/lib/format";
import type { PermissionRequest } from "@/lib/publisher/types";
import { reviewPermissionAction } from "@/server/publisher/actions";

import styles from "./publisher.module.css";

/** Ekipten gelen yetki talebi ve yöneticinin kararı. */
export function ReviewRequest({ request }: { request: PermissionRequest }) {
  const [note, setNote] = useState("");
  const { id, requester, permission, createdAt } = request;
  const { incoming } = permissionsPage;

  return (
    <li className={styles.review}>
      <div>
        <p className={styles.hint}>{requester}</p>
        <h3>{permissionLabels[permission]}</h3>
        <time className={styles.hint} dateTime={createdAt}>
          {dateTime(createdAt)}
        </time>
        {request.note ? <p>{request.note}</p> : null}
      </div>
      <div>
        <TextArea
          label={incoming.note}
          placeholder={incoming.placeholder}
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <div className={styles.buttons}>
          <ActionButton
            label={incoming.approve}
            className={desk.primary}
            action={() => reviewPermissionAction(id, true, note)}
          />
          <ActionButton
            label={incoming.reject}
            className={desk.outline}
            action={() => reviewPermissionAction(id, false, note)}
          />
        </div>
      </div>
    </li>
  );
}
