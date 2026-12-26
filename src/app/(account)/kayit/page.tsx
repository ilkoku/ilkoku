import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountCard } from "@/components/account/AccountCard";
import { AccountForm } from "@/components/account/AccountForm";
import { AccountShell } from "@/components/account/AccountShell";
import { EmailField, Field, PasswordField } from "@/components/account/Field";
import { RoleFields } from "@/components/account/RoleFields";
import styles from "@/components/account/account.module.css";
import form from "@/components/account/form.module.css";
import { register as page, roles } from "@/content/account";
import { withNextPage } from "@/lib/account";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { genreGroups } from "@/lib/writer/genres";
import { registerAction } from "@/server/account/actions";
import { getRegistrationInvitation } from "@/server/account/registration-invitation";
import { getSession } from "@/server/account/session";

export const metadata: Metadata = pageMetadata({
  title: page.seoTitle,
  description: page.seoDescription,
  path: page.path,
  indexed: false,
});

export default async function RegisterPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const invitation = typeof query.davet === "string" ? query.davet : "";
  // Oturumu açık olana davetin durumunu davet sayfası anlatır.
  if (await getSession()) redirect(invitation ? `/editor-daveti/${encodeURIComponent(invitation)}` : "/calisma-alanim");
  const invited = await getRegistrationInvitation(invitation, query.sonraki);
  const role = roles.find(({ id }) => id === query.rol)?.id ?? "reader";

  return (
    <AccountShell {...page}>
      <AccountCard
        {...page.card}
        footer={
          <>
            Zaten hesabın var mı? <Link href={withNextPage("/giris", query.sonraki)}>Giriş yap</Link>
          </>
        }
      >
        {invited ? <p className={form.notice}>{invited.text}</p> : null}
        <AccountForm action={registerAction} submit={page.submit}>
          <input type="hidden" name="next" value={String(query.sonraki ?? "")} />
          <input type="hidden" name="invitation" value={invitation} />
          <Field label="Ad Soyad" name="full-name" autoComplete="name" placeholder="Adın ve soyadın" required />
          <EmailField defaultValue={invited?.email} />
          <PasswordField placeholder="En az 8 karakter, harf ve sayı" />
          <PasswordField label="Şifre Tekrar" name="password-confirmation" placeholder="Şifreni yeniden gir" />
          <Field label="Doğum tarihi" hint={page.ageHint} name="birth-date" type="date" autoComplete="bday" required />
          <RoleFields key={role} initialRole={role} invited={invitation !== ""} groups={genreGroups} />
          <label className={styles.terms}>
            <input type="checkbox" name="terms" value="accepted" required />
            <span>
              {/* Yeni sekmede açılır; formda yazılanlar yerinde kalır. */}
              <a href="/uyelik-sozlesmesi" target="_blank" rel="opener">
                İlkOku Platform Kullanım ve Gizlilik Taahhüdü
              </a>
              ’nü okudum ve kabul ediyorum.
            </span>
          </label>
          <p className={styles.privacy}>
            Kişisel verilerin işlenmesine ilişkin bilgilendirme için{" "}
            <a href="/yasal/kvkk" target="_blank">
              KVKK Aydınlatma Metni
            </a>
            ’ni inceleyebilirsin.
          </p>
        </AccountForm>
      </AccountCard>
    </AccountShell>
  );
}
