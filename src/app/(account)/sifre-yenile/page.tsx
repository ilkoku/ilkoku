import type { Metadata } from "next";
import Link from "next/link";

import styles from "@/components/account/form.module.css";
import { AccountCard } from "@/components/account/AccountCard";
import { AccountForm } from "@/components/account/AccountForm";
import { AccountShell } from "@/components/account/AccountShell";
import { PasswordField } from "@/components/account/Field";
import { forgotPassword, messages, newPassword as page } from "@/content/account";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { newPasswordAction } from "@/server/account/actions";
import { isResetLinkOpen } from "@/server/account/password-change";

export const metadata: Metadata = pageMetadata({
  title: page.seoTitle,
  description: page.seoDescription,
  path: page.path,
  indexed: false,
});

/** E-postadaki yenileme bağlantısının açtığı sayfa. */
export default async function NewPasswordPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const token = String((await searchParams).token ?? "");
  const isOpen = await isResetLinkOpen(token);

  return (
    <AccountShell {...page}>
      <AccountCard
        {...page.card}
        footer={isOpen ? null : <Link href={forgotPassword.path}>{page.requestLink}</Link>}
      >
        {isOpen ? (
          <AccountForm action={newPasswordAction} submit={page.submit}>
            <input type="hidden" name="token" value={token} />
            <PasswordField label="Yeni Şifre" placeholder="Yeni şifren" />
            <PasswordField label="Yeni Şifre Tekrar" name="password-confirmation" placeholder="Yeni şifreni yeniden gir" />
          </AccountForm>
        ) : (
          <p className={styles.notice} data-status="error" role="alert">
            {messages.expiredLink}
          </p>
        )}
      </AccountCard>
    </AccountShell>
  );
}
