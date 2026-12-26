"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ScrollRow } from "@/components/ui/ScrollRow";

import styles from "./admin.module.css";

type SectionTabsProps = { label: string; links: { label: string; href: string }[] };

/** Bir yönetim bölümünün sayfaları; ilk bağlantı bölümün özetidir. */
export function SectionTabs({ label, links }: SectionTabsProps) {
  const pathname = usePathname();
  const [overview] = links;
  const isCurrent = (href: string) => pathname === href || (href !== overview.href && pathname.startsWith(`${href}/`));
  return (
    <nav aria-label={label}>
      <ScrollRow key={pathname} className={styles.tabs}>
      {links.map((link) => (
        <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? "page" : undefined}>
          {link.label}
        </Link>
      ))}
      </ScrollRow>
    </nav>
  );
}
