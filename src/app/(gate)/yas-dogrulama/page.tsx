import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountForm } from "@/components/account/AccountForm";
import { Field } from "@/components/account/Field";
import { GateCard } from "@/components/gate/GateCard";
import styles from "@/components/gate/gate.module.css";
import { ageGate } from "@/content/reader";
import { accountPath } from "@/lib/account";
import type { SearchParams } from "@/lib/catalog/query";
import { safeNextPath } from "@/lib/return-path";
import { requireUser } from "@/server/account/session";
import { agePath, getAgeAccess } from "@/server/age/access";
import { saveBirthDateAction } from "@/server/age/actions";

const page = ageGate.birth;

export const metadata: Metadata = { title: page.seoTitle, robots: { index: false, follow: false } };

export default async function AgePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const next = safeNextPath((await searchParams).sonraki, "/calisma-alanim");
  const user = await requireUser(agePath(next));
  const { needsBirthDate, isUnderage } = await getAgeAccess(user);
  if (isUnderage) {
    return (
      <GateCard step={page.step} title={page.underage.title}>
        <p>{page.underage.text}</p>
        <Link className={styles.link} href={accountPath}>
          {page.underage.account}
        </Link>
      </GateCard>
    );
  }
  if (!needsBirthDate) redirect(next);

  return (
    <GateCard step={page.step} title={page.title}>
      <p>{page.text}</p>
      <AccountForm action={saveBirthDateAction} submit={page.submit}>
        <input type="hidden" name="next" value={next} />
        <Field label={page.label} name="birth-date" type="date" autoComplete="bday" hint={page.hint} required />
      </AccountForm>
      <Link className={styles.link} href="/">
        {page.back}
      </Link>
    </GateCard>
  );
}
