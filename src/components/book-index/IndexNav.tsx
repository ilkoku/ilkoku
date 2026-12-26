import Link from "next/link";

import { ScrollRow } from "@/components/ui/ScrollRow";
import { insightPath, mainViews } from "@/content/book-index";
import { siteText } from "@/server/content/texts";

import styles from "./book-index.module.css";

type IndexNavProps = {
  /** Açık sayfanın adresi. */
  current: string;
  /** Verilirse yalnız o satır çizilir; verilmezse ikisi birden. */
  row?: "views" | "analyses";
};

export async function IndexNav({ current, row }: IndexNavProps) {
  const { insightPages } = await siteText("bookIndex");
  const analyses = insightPages.map((page) => ({ href: insightPath(page), label: page.name }));
  const rows = row === "views" ? [mainViews] : row === "analyses" ? [analyses] : [mainViews, analyses];

  return (
    <nav
      className={styles.nav}
      aria-label={row === "analyses" ? "Çok satan analizleri" : "Kitap Endeksi bölümleri"}
    >
      {rows.map((links) => (
        <ScrollRow key={links[0].href} data-row={links === analyses ? "analyses" : "views"}>
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </ScrollRow>
      ))}
    </nav>
  );
}
