import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { accountFrame } from "@/content/account";
import { brand } from "@/lib/brand";

import styles from "./account.module.css";

type AccountShellProps = { eyebrow: string; title: string; text: string; wide?: boolean; children: ReactNode };

/** Giriş, kayıt, şifre ve rol sayfalarının çerçevesi: solda karşılama, sağda form kartı. */
export function AccountShell({ eyebrow, title, text, wide = false, children }: AccountShellProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" aria-label="İlkOku ana sayfasına dön">
          <Image src={logo} alt="" priority sizes="128px" />
        </Link>
        <span>{accountFrame.tagline}</span>
      </header>

      <main className={styles.main} data-wide={wide}>
        <section className={styles.intro}>
          <div>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.lead}>{text}</p>
          </div>
          <blockquote>
            <p>{accountFrame.quote}</p>
            <footer>{brand.name}</footer>
          </blockquote>
        </section>
        {children}
      </main>

      <footer className={styles.footer}>
        <span>© 2026 {brand.name}</span>
        <span>{accountFrame.security}</span>
      </footer>
    </div>
  );
}
