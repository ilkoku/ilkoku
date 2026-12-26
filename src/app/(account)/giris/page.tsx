import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountCard } from "@/components/account/AccountCard";
import { AccountForm } from "@/components/account/AccountForm";
import { AccountShell } from "@/components/account/AccountShell";
import { EmailField, PasswordField } from "@/components/account/Field";
import styles from "@/components/account/account.module.css";
import form from "@/components/account/form.module.css";
import { login as page, notices } from "@/content/account";
import { withNextPage } from "@/lib/account";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { loginAction } from "@/server/account/actions";
import { findBookTitle } from "@/server/catalog/books";
import { getSession } from "@/server/account/session";

export const metadata: Metadata = pageMetadata({
  title: page.seoTitle,
  description: page.seoDescription,
  path: page.path,
  indexed: false,
});

/** Ziyaretçi okumak ya da edinmek istediği eserden geldiyse eserin adı. */
async function findWantedTitle(next: SearchParams[string]) {
  const slug = typeof next === "string" ? /^\/(?:oku|satinal)\/([^/?#]+)/.exec(next)?.[1] : undefined;
  return slug ? (await findBookTitle(slug))?.title : undefined;
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  if (await getSession()) redirect("/calisma-alanim");
  const notice = notices[String(query.durum)];
  const wanted = await findWantedTitle(query.sonraki);

  return (
    <AccountShell {...page}>
      <AccountCard
        {...page.card}
        footer={
          <>
            Hesabın yok mu? <Link href={withNextPage("/kayit", query.sonraki)}>Hesap oluştur</Link>
          </>
        }
      >
        {notice ? <p className={form.notice} role="status">{notice}</p> : null}
        {wanted ? (
          <p className={form.notice}>
            {page.toRead} <strong>{wanted}</strong>. <Link href={withNextPage("/kayit", query.sonraki)}>{page.join}</Link>
          </p>
        ) : null}
        <AccountForm action={loginAction} submit={page.submit}>
          <input type="hidden" name="next" value={String(query.sonraki ?? "")} />
          <EmailField />
          <PasswordField placeholder="Şifreni gir" autoComplete="current-password" />
          <div className={styles.options}>
            <label className={styles.checkbox}>
              <input type="checkbox" name="remember" defaultChecked />
              <span>Beni hatırla</span>
            </label>
            <Link href="/sifremi-unuttum">Şifremi unuttum</Link>
          </div>
        </AccountForm>
      </AccountCard>
    </AccountShell>
  );
}
