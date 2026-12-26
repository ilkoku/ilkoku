import type { Metadata } from "next";
import Link from "next/link";

import { AccountCard } from "@/components/account/AccountCard";
import { AccountForm } from "@/components/account/AccountForm";
import { AccountShell } from "@/components/account/AccountShell";
import { EmailField } from "@/components/account/Field";
import { forgotPassword as page } from "@/content/account";
import { pageMetadata } from "@/lib/metadata";
import { forgotPasswordAction } from "@/server/account/actions";

export const metadata: Metadata = pageMetadata({
  title: page.seoTitle,
  description: page.seoDescription,
  path: page.path,
  indexed: false,
});

export default function ForgotPasswordPage() {
  return (
    <AccountShell {...page}>
      <AccountCard
        {...page.card}
        footer={<Link href="/giris">Giriş ekranına dön</Link>}
      >
        <AccountForm action={forgotPasswordAction} submit={page.submit}>
          <EmailField />
        </AccountForm>
      </AccountCard>
    </AccountShell>
  );
}
