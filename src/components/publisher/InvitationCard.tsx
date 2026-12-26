import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { roleLabels, teamPage } from "@/content/publisher";
import { dateTime } from "@/lib/format";
import type { TeamInvitation } from "@/lib/publisher/types";
import { cancelInvitationAction } from "@/server/publisher/actions";

import { Facts } from "./Facts";
import { PermissionChips } from "./PermissionChips";
import styles from "./publisher.module.css";

const tones = { pending: undefined, accepted: "good", declined: "bad", cancelled: "bad", expired: "bad" };

export function InvitationCard({ invitation }: { invitation: TeamInvitation }) {
  const { id, email, role, status, permissions, invitedBy, acceptedBy, createdAt, expiresAt } = invitation;
  const texts = teamPage.invitations;

  return (
    <li className={`${styles.card} ${styles.member}`}>
      <header>
        <div>
          <small className={styles.status} data-tone={tones[status]}>
            {texts.status[status]}
          </small>
          <h3>{email}</h3>
          <p className={styles.hint}>{roleLabels[role]}</p>
        </div>
        {status === "pending" ? (
          <div>
            <ActionButton
              label={texts.cancel}
              className={desk.outline}
              question={texts.question}
              action={cancelInvitationAction.bind(null, id)}
            />
          </div>
        ) : null}
      </header>
      <PermissionChips permissions={permissions} />
      <Facts
        facts={[
          { name: texts.facts.by, value: invitedBy },
          { name: texts.facts.created, value: dateTime(createdAt) },
          { name: texts.facts.expires, value: dateTime(expiresAt) },
          ...(acceptedBy ? [{ name: texts.facts.acceptedBy, value: acceptedBy }] : []),
        ]}
      />
    </li>
  );
}
