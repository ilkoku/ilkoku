import Link from "next/link";
import type { ReactNode } from "react";

import { ScrollRow } from "@/components/ui/ScrollRow";

import styles from "./school-layout.module.css";

export type SchoolLink = { href: string; label: string; active?: boolean };

type SchoolLayoutProps = {
  title: string;
  /** Menünün ekran okuyucudaki adı. */
  menuLabel: string;
  links: readonly SchoolLink[];
  /** Menü ve içeriğin üstünde tam genişlikte duran sekmeler. */
  tabs?: ReactNode;
  children: ReactNode;
};

/** Bütün eğitim sayfalarının çerçevesi: solda yapışkan menü, sağda içerik. */
export function SchoolLayout({ title, menuLabel, links, tabs, children }: SchoolLayoutProps) {
  return (
    <div className={styles.page}>
      {tabs}
      <div className={styles.layout}>
        <nav className={styles.menu} aria-label={menuLabel}>
          <p>{title}</p>
          <ScrollRow as="ul">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} prefetch={false} aria-current={link.active ? "page" : undefined}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ScrollRow>
        </nav>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
