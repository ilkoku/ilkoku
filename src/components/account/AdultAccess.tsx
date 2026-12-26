import Link from "next/link";

import type { User } from "@/generated/prisma/client";
import { ageGate } from "@/content/reader";
import { accountPath } from "@/lib/account";
import { agePath, consentPath, getAgeAccess } from "@/server/age/access";
import { revokeAdultContentAction } from "@/server/age/actions";

import { AccountForm } from "./AccountForm";
import styles from "./overview.module.css";

const { settings } = ageGate;
const path = `${accountPath}#yetiskin-icerik`;

/** Hesabım'daki 18+ tercihi: durumu gösterir, açar ya da kapatır. */
export async function AdultAccess({ user }: { user: Pick<User, "id" | "role"> }) {
  const access = await getAgeAccess(user);
  const state = access.needsBirthDate
    ? settings.unknown
    : access.canReadAdult
      ? settings.open
      : access.isAdult
        ? settings.closed
        : settings.underage;

  return (
    <section id="yetiskin-icerik">
      <p className={styles.eyebrow}>{settings.eyebrow}</p>
      <h2>{state.title}</h2>
      <p>{state.text}</p>
      {state === settings.unknown ? (
        <Link className={styles.button} href={agePath(path)}>
          {settings.verify}
        </Link>
      ) : null}
      {state === settings.closed ? (
        <Link className={styles.button} href={consentPath(path)}>
          {settings.enable}
        </Link>
      ) : null}
      {state === settings.open && user.role !== "admin" ? (
        <AccountForm action={revokeAdultContentAction} submit={settings.revoke} />
      ) : null}
    </section>
  );
}
