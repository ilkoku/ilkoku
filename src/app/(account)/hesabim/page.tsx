import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { AccountForm } from "@/components/account/AccountForm";
import { AdultAccess } from "@/components/account/AdultAccess";
import { CloseAccount } from "@/components/account/CloseAccount";
import { PreferencesSection } from "@/components/account/PreferencesSection";
import { ProfileSection } from "@/components/account/ProfileSection";
import { PasswordField } from "@/components/account/Field";
import styles from "@/components/account/overview.module.css";
import { RoleView } from "@/components/account/RoleView";
import { PublisherFields } from "@/components/account/PublisherFields";
import { Avatar } from "@/components/member/Avatar";
import { dataExport, notices, overview as page, requestStatus, roleNames } from "@/content/account";
import { roleView } from "@/content/admin/role-view";
import { memberFrame } from "@/content/reader";
import type { User } from "@/generated/prisma/client";
import { accountPath } from "@/lib/account";
import type { SearchParams } from "@/lib/catalog/query";
import { dateTime } from "@/lib/format";
import { requestState } from "@/lib/role-request";
import {
  changePasswordAction,
  logoutAction,
  resendVerificationAction,
  resubmitApplicationAction,
} from "@/server/account/actions";
import { canChooseRole, getLatestRequest, needsCompanyDetails } from "@/server/account/role";
import { requireUser } from "@/server/account/session";
import { workspaceOf } from "@/server/account/workspace";
import { isAdmin } from "@/server/admin/access";
import { getContentRights } from "@/server/content/access";
import { isReader } from "@/server/reader/access";
import { isWriter } from "@/server/writer/access";

export const metadata: Metadata = {
  title: page.seoTitle,
  description: page.seoDescription,
  robots: { index: false, follow: false },
};

const links = page.sections;

/** Bölümler sayfadaki sırayla; role göre değişir. Siparişler ve işlem geçmişi kendi sayfalarındadır. */
const sectionsOf = (user: Pick<User, "role">, hasContentRights: boolean) => [
  links.overview,
  links.profile,
  ...(user.role === "reader" ? [links.readGenres] : []),
  ...(user.role === "editor" ? [links.expertGenres] : []),
  ...(isWriter(user) ? [links.writtenGenres] : []),
  links.email,
  links.security,
  links.preferences,
  links.adult,
  links.role,
  ...(isAdmin(user) ? [{ href: `#${roleView.id}`, label: roleView.eyebrow, hint: roleView.hint }] : []),
  ...(isReader(user) && !isAdmin(user) ? [links.orders] : []),
  ...(isWriter(user) ? [links.saleLog] : []),
  ...(hasContentRights ? [links.content] : []),
  links.data,
  ...(isAdmin(user) ? [] : [links.close]),
];

export default async function AccountPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser(accountPath);
  const request = await getLatestRequest(user.id);
  const home = workspaceOf(user);
  const notice = notices[String((await searchParams).durum)];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" aria-label="İlkOku ana sayfası">
          <Image src={logo} alt="" sizes="60px" />
        </Link>
        <div>
          {/* Rol bu sayfa açıkken değişebilir; adres basıldığı anda bulunur. */}
          {home ? <Link href="/calisma-alanim">{memberFrame.workspace}</Link> : null}
          <form action={logoutAction}>
            <button type="submit">Çıkış Yap</button>
          </form>
        </div>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <p className={styles.eyebrow}>Hesap ayarları</p>
          <div className={styles.identity}>
            <Avatar name={user.fullName} url={user.avatarUrl} />
            <div>
              <strong>{user.fullName}</strong>
              <small>{roleNames[user.role]}</small>
            </div>
          </div>
          <nav aria-label="Hesap bölümleri">
            {sectionsOf(user, (await getContentRights()) !== null).map(({ href, label, hint }) => (
              <Link key={href} href={href}>
                <strong>{label}</strong>
                <small>{hint}</small>
              </Link>
            ))}
          </nav>
        </aside>

        <main className={styles.content}>
          {notice ? (
            <p className={styles.notice} role="status">
              {notice}
            </p>
          ) : null}

          <section id="genel-bakis">
            <p className={styles.eyebrow}>{page.eyebrow}</p>
            <h1>{page.title}</h1>
            <p>{page.text}</p>
            <dl className={styles.summary}>
              <div>
                <dt>Üye numarası</dt>
                <dd>{user.publicId}</dd>
              </div>
              <div>
                <dt>Aktif rol</dt>
                <dd>{roleNames[user.role]}</dd>
              </div>
              <div>
                <dt>Üyelik</dt>
                <dd>{dateTime(user.createdAt)}</dd>
              </div>
            </dl>
          </section>

          <ProfileSection user={user} />

          <section id="e-posta">
            <p className={styles.eyebrow}>E-posta</p>
            <h2>{user.email}</h2>
            {user.emailVerified ? (
              <p>Adresin {dateTime(user.emailVerified)} tarihinde doğrulandı.</p>
            ) : (
              <>
                <p>Adresin henüz doğrulanmadı. Gelen kutundaki bağlantıyı aç ya da yenisini iste.</p>
                <AccountForm action={resendVerificationAction} submit="Yeni doğrulama bağlantısı gönder" />
              </>
            )}
          </section>

          <section id="guvenlik">
            <p className={styles.eyebrow}>Güvenlik</p>
            <h2>Şifre değiştir</h2>
            <p>Şifren değişince diğer cihazlardaki oturumların kapanır.</p>
            <AccountForm action={changePasswordAction} submit="Şifreyi Güncelle">
              <PasswordField
                label="Mevcut Şifre"
                name="current-password"
                autoComplete="current-password"
                placeholder="Şu anki şifren"
              />
              <PasswordField label="Yeni Şifre" placeholder="En az 8 karakter, harf ve sayı" />
              <PasswordField label="Yeni Şifre Tekrar" name="password-confirmation" placeholder="Yeni şifreni yeniden gir" />
            </AccountForm>
          </section>

          <PreferencesSection userId={user.id} />

          <AdultAccess user={user} />

          <section id="rol-basvurusu">
            <p className={styles.eyebrow}>Rol başvurusu</p>
            <h2>Son başvuru durumu</h2>
            {request ? (
              <dl className={styles.summary}>
                <div>
                  <dt>Talep edilen rol</dt>
                  <dd>{roleNames[request.requestedRole]}</dd>
                </div>
                <div>
                  <dt>Durum</dt>
                  <dd>{requestStatus[requestState(request)]}</dd>
                </div>
                <div>
                  <dt>Başvuru tarihi</dt>
                  <dd>{dateTime(request.createdAt)}</dd>
                </div>
                {request.publisherApplication ? (
                  <div>
                    <dt>Başvurulan yayınevi</dt>
                    <dd>{request.publisherApplication.publisherName}</dd>
                  </div>
                ) : null}
                {request.reviewNote ? (
                  <div>
                    <dt>Yönetici notu</dt>
                    <dd>{request.reviewNote}</dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <p>Henüz bir rol başvurun bulunmuyor.</p>
            )}
            {request && needsCompanyDetails(request) ? (
              <>
                <h3>{page.companyDetails.title}</h3>
                <p>{page.companyDetails.text}</p>
                <AccountForm action={resubmitApplicationAction} submit={page.companyDetails.submit}>
                  <PublisherFields defaults={request.publisherApplication ?? undefined} />
                </AccountForm>
              </>
            ) : null}
            {canChooseRole(user.role) && request?.status !== "pending" ? (
              <Link href="/rol-secimi" className={styles.button}>
                Rolünü değiştir
              </Link>
            ) : null}
          </section>

          {isAdmin(user) ? <RoleView /> : null}
          <section id={dataExport.id}>
            <p className={styles.eyebrow}>{dataExport.eyebrow}</p>
            <h2>{dataExport.title}</h2>
            <p>{dataExport.text}</p>
            <p>{dataExport.care}</p>
            <a className={styles.button} href={dataExport.path} download>
              {dataExport.button}
            </a>
          </section>
          {isAdmin(user) ? null : <CloseAccount user={user} />}
        </main>
      </div>
    </div>
  );
}
