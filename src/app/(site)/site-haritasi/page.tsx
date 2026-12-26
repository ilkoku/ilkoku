import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/JsonLd";
import site from "@/components/ui/site.module.css";
import styles from "@/components/site-map/site-map.module.css";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, website } from "@/lib/structured-data";
import { getSiteMap } from "@/server/site/site-map";

const page = {
  path: "/site-haritasi",
  title: "Site Haritası | İlkOku",
  description:
    "İlkOku'nun herkese açık platform, Kitap Endeksi, eğitim, güven, destek, yasal ve yayımlanmış eser sayfalarına tek yerden ulaşın.",
};

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(page);

export default async function SiteMapPage() {
  const { groups, works } = await getSiteMap();

  return (
    <div className={styles.page}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: page.title,
          description: page.description,
          url: absoluteUrl(page.path),
          inLanguage: "tr-TR",
          isPartOf: website,
        }}
      />

      <header className={styles.hero}>
        <span className={site.eyebrow}>Herkese açık keşif merkezi</span>
        <h1 className={styles.title}>Site Haritası</h1>
        <p className={styles.lead}>
          İlkOku&apos;nun herkese açık platform sayfalarına, Kitap Endeksi&apos;ne, yazarlık ve okurluk eğitimlerine,
          editörlük okuluna, güven, destek ve yasal bilgilere tek yerden ulaş. Aşağıdaki bağlantılar güncel herkese açık
          içerik alanlarını doğrudan birbirine bağlar.
        </p>
      </header>

      <div className={styles.groups}>
        {groups.map(({ title, links }) => (
          <section key={title}>
            <h2>{title}</h2>
            <LinkList links={links} />
          </section>
        ))}

        {works.length > 0 ? (
          <section className={styles.works}>
            <h2>Yayımlanmış eserler</h2>
            <p>Arama motorlarına açık, yayında olan eser sayfaları.</p>
            <LinkList links={works} />
          </section>
        ) : null}
      </div>
    </div>
  );
}

function LinkList({ links }: { links: readonly { href: string; label: string }[] }) {
  return (
    <ul>
      {links.map(({ href, label }) => (
        <li key={href}>
          <Link href={href}>{label}</Link>
        </li>
      ))}
    </ul>
  );
}
