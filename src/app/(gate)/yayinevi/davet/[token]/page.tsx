import type { Metadata } from "next";
import Link from "next/link";

import night from "@/components/account/night.module.css";
import { GateCard } from "@/components/gate/GateCard";
import styles from "@/components/gate/gate.module.css";
import { SwitchAccount } from "@/components/gate/SwitchAccount";
import { ActionButton } from "@/components/writer/ActionButton";
import { invitationPage as page, publisherPaths } from "@/content/publisher";
import { withNextPage } from "@/lib/account";
import { getSession } from "@/server/account/session";
import { acceptInvitationAction } from "@/server/publisher/actions";
import { getInvitation } from "@/server/publisher/team";

export const metadata: Metadata = {
  title: page.seoTitle,
  robots: { index: false, follow: false },
  // Adresin kendisi davet anahtarıdır; başka siteye gidilirken sızmamalı.
  referrer: "no-referrer",
};

export default async function TeamInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const user = (await getSession())?.user ?? null;
  const invitation = await getInvitation(token, user);

  if (!invitation) {
    const { title, text, help, home } = page.missing;
    return (
      <GateCard step={page.eyebrow} title={title}>
        <p>{text}</p>
        <p>{help}</p>
        <div className={styles.links}>
          <Link className={night.button} href="/">
            {home}
          </Link>
        </div>
      </GateCard>
    );
  }

  const { publisher, inviter, email, role, permissions, state } = invitation;
  const { card } = page;
  const returnPath = `${publisherPaths.invitation}/${token}`;

  return (
    <GateCard step={page.eyebrow} title={publisher}>
      <p>{page.text(inviter)}</p>
      <section className={styles.details}>
        <p className={night.eyebrow}>{card.eyebrow}</p>
        <h2>{role}</h2>
        <p>{card.email(email)}</p>
        <p>
          {card.permissions}: {permissions.join(", ")}
        </p>
      </section>
      {state === "open" ? (
        <ActionButton label={page.accept} className={night.button} action={acceptInvitationAction.bind(null, token)} />
      ) : null}
      {state === "signedOut" ? (
        <>
          <p>{page.signIn}</p>
          <div className={styles.links}>
            <Link className={night.button} href={withNextPage("/giris", returnPath)}>
              {page.login}
            </Link>
            <Link className={styles.link} href={withNextPage("/kayit", returnPath)}>
              {page.register}
            </Link>
          </div>
        </>
      ) : null}
      {state === "otherAccount" && user ? (
        <>
          <p>{page.otherAccount(email, user.email)}</p>
          <SwitchAccount returnPath={returnPath} />
        </>
      ) : null}
      {state in page.states ? <p>{page.states[state as keyof typeof page.states]}</p> : null}
      {state === "accepted" ? (
        <div className={styles.links}>
          <Link className={night.button} href={publisherPaths.desk}>
            {page.workspace}
          </Link>
        </div>
      ) : null}
      {state === "cancelled" || state === "expired" || state === "declined" ? (
        <div className={styles.links}>
          <Link className={night.button} href="/">
            {page.missing.home}
          </Link>
        </div>
      ) : null}
    </GateCard>
  );
}
