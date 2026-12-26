"use client";

import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { workFrame as texts, type WorkGroup } from "@/content/admin/navigation";
import { accountPath } from "@/lib/account";
import { closestPath } from "@/lib/closest-path";
import { logoutAction } from "@/server/account/actions";

import { Announcement } from "./Announcement";
import styles from "./frame.module.css";
import { Icon } from "./Icon";

export type WorkArea = {
  name: string;
  home: string;
  groups: WorkGroup[];
  search: { path: string; label: string; placeholder: string };
};

type WorkFrameProps = {
  area: WorkArea;
  /** Üyenin girebildiği alanlar; birden fazlaysa aralarında geçiş görünür. */
  areas: { label: string; href: string }[];
  member: { name: string; email: string };
  /** Menü bağlantısının yanında bekleyen iş sayısı. */
  counts?: Partial<Record<string, number>>;
  children: ReactNode;
};

/** Yönetim ve içerik alanlarının ortak çerçevesi: solda bütün sayfalar, üstte arama ve hesap. */
export function WorkFrame({ area, areas, member, counts = {}, children }: WorkFrameProps) {
  const pathname = usePathname();
  // Menü yalnız açıldığı sayfada açık kalır; sayfa değişince kapanır.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const isOpen = openedAt === pathname;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenedAt(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const nearest = closestPath(area.groups.flatMap(({ links }) => links.map(({ href }) => href)), pathname);
  const current = nearest === area.home && pathname !== area.home ? undefined : nearest;

  return (
    <div className={styles.frame}>
      <a className={styles.skip} href="#icerik">
        {texts.skip}
      </a>

      <aside id="alan-menusu" className={styles.sidebar} data-open={isOpen}>
        <div className={styles.brand}>
          <Link href="/" aria-label={texts.site}>
            <Image src={logo} alt="" sizes="52px" priority />
          </Link>
          <p>{area.name}</p>
        </div>
        {areas.length > 1 ? (
          <nav className={styles.areas} aria-label={texts.areas}>
            {areas.map(({ label, href }) => (
              <Link key={href} href={href} aria-current={href === area.home ? "true" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        ) : null}
        <nav className={styles.menu} aria-label={texts.menu}>
          {area.groups.map(({ label, links }) => (
            <section key={label}>
              <h2>{label}</h2>
              {links.map((link) => (
                <Link key={link.href} href={link.href} aria-current={link.href === current ? "page" : undefined}>
                  <Icon name={link.icon} />
                  {link.label}
                  {counts[link.href] ? <b>{counts[link.href]}</b> : null}
                </Link>
              ))}
            </section>
          ))}
        </nav>
      </aside>
      {isOpen ? (
        <button type="button" className={styles.backdrop} aria-label={texts.close} onClick={() => setOpenedAt(null)} />
      ) : null}

      <div className={styles.column}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.toggle}
            aria-label={texts.open}
            aria-expanded={isOpen}
            aria-controls="alan-menusu"
            onClick={() => setOpenedAt(pathname)}
          >
            ☰
          </button>
          <Form action={area.search.path} className={styles.search}>
            <span aria-hidden="true">⌕</span>
            <input type="search" name="arama" aria-label={area.search.label} placeholder={area.search.placeholder} />
          </Form>
          <div className={styles.account}>
            <p>
              <strong>{member.name}</strong>
              <small>{member.email}</small>
            </p>
            <Link href={accountPath}>{texts.account}</Link>
            <form action={logoutAction}>
              <button type="submit">{texts.logout}</button>
            </form>
          </div>
        </header>
        <main id="icerik" className={styles.main}>
          {children}
        </main>
      </div>
      <Announcement />
    </div>
  );
}
