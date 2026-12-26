import Link from "next/link";
import type { ReactNode } from "react";

import { ScrollRow } from "@/components/ui/ScrollRow";
import site from "@/components/ui/site.module.css";
import tabs from "@/components/ui/tabs.module.css";

import styles from "./hub.module.css";

const routes = [
  { href: "/eserler", label: "Keşfe açık eserler" },
  { href: "/eserler/yeni", label: "Yeni yayımlananlar" },
  { href: "/eserler/guncellenen", label: "Son güncellenenler" },
  { href: "/yazarlar", label: "Yazarlar" },
  { href: "/turler", label: "Türler" },
];

type HubShellProps = {
  /** Üst şeritte işaretlenecek sayfanın adresi. */
  path: string;
  eyebrow: string;
  title: string;
  description: string;
  /** Başlık kartının altındaki dönüş bağlantısı. */
  back?: { href: string; label: string };
  /** Dönüş bağlantısının yanındaki düğmeler. */
  actions?: ReactNode;
  children: ReactNode;
};

/** Eser, yazar ve tür dizinlerinin ortak çerçevesi: gezinme, başlık kartı ve liste. */
export function HubShell({ path, eyebrow, title, description, back, actions, children }: HubShellProps) {
  return (
    <div className={styles.hub}>
      <nav aria-label="Eser keşif sayfaları" className={tabs.tabs}>
        <ScrollRow as="ul">
          {routes.map((route) => (
            <li key={route.href}>
              <Link href={route.href} aria-current={route.href === path ? "page" : undefined}>{route.label}</Link>
            </li>
          ))}
        </ScrollRow>
      </nav>

      <header className={styles.hero}>
        <p className={site.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lead}>{description}</p>
        {back ? (
          <div className={styles.back}>
            <Link className={site.secondary} href={back.href}>{back.label}</Link>
            {actions}
          </div>
        ) : null}
      </header>

      {children}
    </div>
  );
}

type HubSectionProps = { title: string; count: string; children: ReactNode };

export function HubSection({ title, count, children }: HubSectionProps) {
  return (
    <section aria-labelledby="liste-basligi" className={styles.section}>
      <div className={styles.heading}>
        <h2 id="liste-basligi">{title}</h2>
        <span className={styles.count}>{count}</span>
      </div>
      {children}
    </section>
  );
}

type EmptyStateProps = { title: string; text: string; link: { href: string; label: string } };

export function EmptyState({ title, text, link }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <strong>{title}</strong>
      <p>{text}</p>
      <Link className={site.secondary} href={link.href}>{link.label}</Link>
    </div>
  );
}
