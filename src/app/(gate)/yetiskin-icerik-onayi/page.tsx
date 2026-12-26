import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountForm } from "@/components/account/AccountForm";
import { GateCard } from "@/components/gate/GateCard";
import styles from "@/components/gate/gate.module.css";
import { ageGate } from "@/content/reader";
import type { SearchParams } from "@/lib/catalog/query";
import { accountPath } from "@/lib/account";
import { safeNextPath } from "@/lib/return-path";
import { requireUser } from "@/server/account/session";
import { consentPath, deniedPath, requireAge } from "@/server/age/access";
import { acceptAdultContentAction } from "@/server/age/actions";

const page = ageGate.consent;

export const metadata: Metadata = { title: page.seoTitle, robots: { index: false, follow: false } };

export default async function AdultConsentPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const next = safeNextPath((await searchParams).sonraki, "/calisma-alanim");
  const user = await requireUser(consentPath(next));
  const access = await requireAge(user, consentPath(next));
  if (!access.isAdult) redirect(deniedPath("18-plus"));
  if (access.canReadAdult) redirect(next);

  return (
    <GateCard step={page.step} title={page.title}>
      {page.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <AccountForm action={acceptAdultContentAction} submit={page.submit}>
        <input type="hidden" name="next" value={next} />
        <label className={styles.consent}>
          <input type="checkbox" name="consent" value="accepted" required />
          {page.label}
        </label>
      </AccountForm>
      <Link className={styles.link} href={next.startsWith(accountPath) ? next : "/kesfet"}>
        {page.decline}
      </Link>
    </GateCard>
  );
}
