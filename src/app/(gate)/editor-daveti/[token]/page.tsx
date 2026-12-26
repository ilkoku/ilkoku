import type { Metadata } from "next";
import Link from "next/link";

import night from "@/components/account/night.module.css";
import { AcceptInvitation } from "@/components/editor/AcceptInvitation";
import { GateCard } from "@/components/gate/GateCard";
import styles from "@/components/gate/gate.module.css";
import { SwitchAccount } from "@/components/gate/SwitchAccount";
import { invitationPage as page, reviewPaths } from "@/content/editor";
import { getSession } from "@/server/account/session";
import { getInvitation } from "@/server/editor/invitation";

export const metadata: Metadata = {
  title: page.seoTitle,
  robots: { index: false, follow: false },
  // Adresin kendisi davet anahtarıdır; başka siteye gidilirken sızmamalı.
  referrer: "no-referrer",
};

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const user = (await getSession())?.user ?? null;
  const invitation = await getInvitation(token, user);

  if (!invitation) {
    const { eyebrow, title, text, help, home } = page.missing;
    return (
      <GateCard step={eyebrow} title={title}>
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

  const { title, inviter, email, state } = invitation;
  const { card } = page;

  return (
    <GateCard step={page.eyebrow} title={title}>
      <p>{page.text(inviter)}</p>
      <section className={styles.details}>
        <p className={night.eyebrow}>{card.eyebrow}</p>
        <h2>{card.title}</h2>
        <p>{card.text}</p>
        <p>{card.email(email)}</p>
      </section>
      {state === "open" ? (
        <>
          <p>{page.note}</p>
          <AcceptInvitation invitation={{ token }} />
        </>
      ) : null}
      {state === "signedOut" ? (
        <>
          <p>{page.signIn(email)}</p>
          <div className={styles.links}>
            <Link className={night.button} href={`/giris?sonraki=${encodeURIComponent(`/editor-daveti/${token}`)}`}>
              {page.login}
            </Link>
            <Link className={styles.link} href={`/kayit?davet=${encodeURIComponent(token)}`}>
              {page.register}
            </Link>
          </div>
        </>
      ) : null}
      {state === "otherAccount" && user ? (
        <>
          <p>{page.otherAccount(user.email)}</p>
          <SwitchAccount returnPath={`/editor-daveti/${token}`} />
        </>
      ) : null}
      {state in page.states ? <p>{page.states[state as keyof typeof page.states]}</p> : null}
      {state === "accepted" ? (
        <div className={styles.links}>
          <Link className={night.button} href={reviewPaths.second}>
            {page.reviews}
          </Link>
        </div>
      ) : null}
    </GateCard>
  );
}
