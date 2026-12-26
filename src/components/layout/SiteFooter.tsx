import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { PreferencesButton } from "@/components/privacy/PreferencesButton";
import { brand } from "@/lib/brand";
import { siteText } from "@/server/content/texts";

import { FooterLinks } from "./FooterLinks";
import { SocialIcon } from "./SocialIcon";
import styles from "./SiteFooter.module.css";

export async function SiteFooter() {
  const { slogan, columns, email, socialLinks, copyright, legalLinks } = (await siteText("frame")).footer;

  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brand}>
          <Link href="/" aria-label={`${brand.name} ana sayfa`}>
            <Image src={logo} alt={brand.name} sizes="166px" />
          </Link>
          <p>
            {slogan.text} <strong>{slogan.strong}</strong>
          </p>
        </div>

        {columns.map((column, index) => (
          <nav key={column.title} className={styles.column} aria-label={`${column.title} bağlantıları`}>
            <h2>{column.title}</h2>
            <FooterLinks links={column.links} />
            {index === columns.length - 1 ? (
              <div className={styles.contact}>
                <a href={`mailto:${email}`}>{email}</a>
                <div className={styles.social}>
                  {socialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} hesabımızı aç`}
                    >
                      <SocialIcon id={social.id} />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </nav>
        ))}
      </div>

      <div className={styles.bottom}>
        <span>© {new Date().getFullYear()} {brand.name}. {copyright}</span>
        <nav aria-label="Yasal bağlantılar">
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href} prefetch={false}>{link.label}</Link>
          ))}
          <PreferencesButton label="Çerez tercihleri" />
        </nav>
      </div>
    </footer>
  );
}
