import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { logoutAction } from "@/features/auth/actions";
import {
  publicAudienceLinks,
  publicFooterPlatformLinks,
  publicLegalLinks,
  publicSupportLinks,
  publicTrustLinks,
  type PublicSiteLink,
} from "@/lib/public-site-navigation";
import { siteContact } from "@/lib/site-contact";
import { defaultSiteIdentity, type SiteIdentity } from "@/lib/site-identity";

/**
 * The only public footer renderer. "landing" and "trust" preserve their
 * visual themes without duplicating navigation, legal links or components.
 */
export type HomepageFooterProps = {
  identity?: SiteIdentity;
  signedIn: boolean;
  workspaceHref?: string;
  bookIndexPublished?: boolean;
  slogan: string;
  copyright: string;
};

type PublicSiteFooterProps =
  | ({ variant: "landing" } & HomepageFooterProps)
  | { variant: "trust"; identity: SiteIdentity; bookIndexPublished: boolean };

function CloudflareSafeEmailLink() {
  const email = siteContact.generalEmail;
  const html = `<!--email_off--><a class="site-contact-footer__email" href="mailto:${email}" aria-label="Genel iletişim: ${email}">${email}</a><!--/email_off-->`;

  return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}

function FooterSlogan({ value }: { value: string }) {
  const emphasis = "ilk adımın.";
  if (value.toLocaleLowerCase("tr-TR").endsWith(emphasis)) {
    return <>{value.slice(0, value.length - emphasis.length)}<strong>{value.slice(value.length - emphasis.length)}</strong></>;
  }
  return <>{value}</>;
}

function SocialIcon({ id }: { id: (typeof siteContact.socialLinks)[number]["id"] }) {
  if (id === "x") {
    return <svg className="site-social-icon site-social-icon--x" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" /></svg>;
  }

  if (id === "instagram") {
    return <svg className="site-social-icon site-social-icon--instagram" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.15" /><circle cx="17.35" cy="6.65" r="1" fill="currentColor" stroke="none" /></svg>;
  }

  if (id === "youtube") {
    return <svg className="site-social-icon site-social-icon--youtube" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.4.55A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.55 9.4.55 9.4.55s7.5 0 9.4-.55a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" /></svg>;
  }

  if (id === "facebook") {
    return <svg className="site-social-icon site-social-icon--facebook" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" /></svg>;
  }

  return <svg className="site-social-icon site-social-icon--linkedin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.94 8.5H3.56V19h3.38V8.5ZM5.25 3a1.95 1.95 0 1 0 0 3.9 1.95 1.95 0 0 0 0-3.9ZM20.44 13.08c0-3.16-1.69-4.63-3.94-4.63-1.82 0-2.63 1-3.09 1.7V8.5h-3.38V19h3.38v-5.2c0-1.37.26-2.7 1.96-2.7 1.68 0 1.7 1.57 1.7 2.79V19h3.37v-5.92Z" /></svg>;
}


function FooterLinkItems({ links }: { links: readonly PublicSiteLink[] }) {
  return <>{links.map((item) => (
    <Link prefetch={false} href={item.href} key={item.href}>{item.label}</Link>
  ))}</>;
}

function FooterColumn({
  title, label, links, className, children,
}: {
  title: string;
  label: string;
  links?: readonly PublicSiteLink[];
  className?: string;
  children?: React.ReactNode;
}) {
  return <nav className={["public-trust-footer__column", className].filter(Boolean).join(" ")} aria-label={label}>
    <h3>{title}</h3>
    {links ? <FooterLinkItems links={links} /> : null}
    {children}
  </nav>;
}

function LegalLinks() {
  return <nav className="public-trust-footer__legal" aria-label="Yasal bağlantılar">
    {publicLegalLinks.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
  </nav>;
}

function FooterContact() {
  return <div className="site-contact-footer">
    <CloudflareSafeEmailLink />
    <div className="site-social-links" aria-label="İlkOku sosyal medya hesapları">
      {siteContact.socialLinks.map((social) => <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label + " hesabımızı aç"} title={social.label} key={social.id}><SocialIcon id={social.id} /></a>)}
    </div>
  </div>;
}

function FooterAccount({ props }: { props: PublicSiteFooterProps }) {
  return <FooterColumn title="Hesap" label="Hesap bağlantıları" className="public-trust-footer__account">
    {props.variant === "landing" && props.signedIn && props.workspaceHref ? <>
      <Link prefetch={false} href="/hesabim">Hesabım</Link>
      <Link prefetch={false} href={props.workspaceHref}>Çalışma Alanım</Link>
      <form action={logoutAction}><button className="public-trust-footer__logout" type="submit">Çıkış Yap</button></form>
    </> : props.variant === "landing" ? <>
      <Link prefetch={false} href="/giris">Giriş Yap</Link>
      <Link prefetch={false} href="/#roller">Üye Ol</Link>
      <Link prefetch={false} href="/sifremi-unuttum">Şifremi Unuttum</Link>
    </> : <>
      <Link prefetch={false} href="/hesabim">Hesabım</Link>
      <Link prefetch={false} href="/giris">Giriş Yap</Link>
      <Link prefetch={false} href="/kayit">Üye Ol</Link>
      <Link prefetch={false} href="/sifremi-unuttum">Şifremi Unuttum</Link>
    </>}
  </FooterColumn>;
}

export function PublicSiteFooter(props: PublicSiteFooterProps) {
  const landing = props.variant === "landing";
  const platformLinks: PublicSiteLink[] = props.bookIndexPublished
    ? [...publicFooterPlatformLinks, { href: "/en-cok-satanlar", label: "En Çok Satanlar" }]
    : publicFooterPlatformLinks;
  const identity = props.identity ?? defaultSiteIdentity;
  const copyright = landing
    ? props.copyright
    : `© ${new Date().getFullYear()} İlkOku. Tüm hakları saklıdır.`;

  return (
    <footer className="public-trust-footer" id={landing ? "iletisim" : undefined}>
      <div className="public-trust-footer__grid">
        <div className="public-trust-footer__brand">
          <Link prefetch={false} className="public-trust-footer__logo" href="/" aria-label="İlkOku ana sayfa">
            {identity.logoUrl ? (
              <Image src={identity.logoUrl} alt={identity.logoAlt} width={352} height={87} sizes="(max-width: 480px) 150px, 176px" />
            ) : (
              <Image src={logo} alt={identity.logoAlt} sizes="(max-width: 480px) 150px, 176px" />
            )}
          </Link>
          <p>{landing ? <FooterSlogan value={props.slogan} /> : <>{identity.footerTaglineLead} <strong>{identity.footerTaglineEmphasis}</strong></>}</p>
        </div>
        <FooterColumn title="Platform" label="Platform bağlantıları" links={platformLinks} />
        <FooterColumn title="İlkOku'da" label="İlkOku'da kullanıcı grupları" className="public-trust-footer__audience" links={publicAudienceLinks} />
        <FooterColumn title="Güven & Standartlar" label="Güven ve standartlar bağlantıları" links={publicTrustLinks} />
        <FooterAccount props={props} />
        <FooterColumn title="Destek" label="Destek bağlantıları" links={publicSupportLinks}>
          <FooterContact />
        </FooterColumn>
      </div>
      <div className="public-trust-footer__bottom">
        <span className="public-trust-footer__copyright-text">{copyright}</span>
        <LegalLinks />
      </div>
    </footer>
  );
}
