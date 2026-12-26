import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState, HubSection, HubShell } from "@/components/catalog/HubShell";
import { SearchForm } from "@/components/catalog/SearchForm";
import styles from "@/components/catalog/hub.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAuthors } from "@/server/catalog/listing";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { listItems } from "@/lib/catalog/structured-data";
import { initials } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { withReturnPath } from "@/lib/return-path";
import { absoluteUrl } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { authorsPage: page } = await siteText("authors");
  const isFiltered = Object.keys(await searchParams).length > 0;
  return pageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: page.path,
    indexed: !isFiltered,
  });
}

export default async function AuthorsPage({ searchParams }: Props) {
  const { authorsPage: page } = await siteText("authors");
  const search = textParam((await searchParams).arama);
  const authors = await getAuthors(search);
  const returnPath = search ? `${page.path}?arama=${encodeURIComponent(search)}` : page.path;

  return (
    <HubShell path={page.path} eyebrow={page.eyebrow} title={page.title} description={page.description}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "İlkOku yazarları",
          url: absoluteUrl(page.path),
          inLanguage: "tr-TR",
          mainEntity: listItems(authors.map(({ id, name }) => ({ name, path: `${page.path}/${id}` }))),
        }}
      />

      <HubSection title="Keşfe açık yazarlar" count={`${authors.length} yazar`}>
        <SearchForm
          path={page.path}
          label="Yazar ara"
          placeholder="Yazar adı veya kullanıcı adı"
          submit="Yazarları getir"
          search={search}
        />

        {authors.length > 0 ? (
          <div className={styles.grid}>
            {authors.map((author) => {
              const href = withReturnPath(`${page.path}/${author.id}`, returnPath);
              return (
                <article key={author.id} className={styles.card}>
                  <div className={styles.tags}>
                    <span>{initials(author.name)}</span>
                    <span>{author.works.length} eser</span>
                  </div>
                  <h3>
                    <Link href={href}>{author.name}</Link>
                  </h3>
                  <p className={styles.description}>
                    Yazarın yayımlanan bütün eserleri tek sayfada.
                  </p>
                  <div className={styles.footer}>
                    <Link href={href}>Yazar vitrini →</Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : search ? (
          <EmptyState
            title="Bu aramada yayımlayan yazar bulunamadı."
            text="Aramayı temizleyerek bütün yazarlara dönebilirsin."
            link={{ href: page.path, label: "Tüm yazarları göster" }}
          />
        ) : (
          <EmptyState
            title="Henüz keşfe açık yazar vitrini oluşmadı."
            text="Bir yazar ilk keşfe açık eserini yayımladığında vitrini otomatik oluşacak."
            link={{ href: "/nasil-calisir#surec", label: "İlkOku’da eser yolculuğunu öğren" }}
          />
        )}
      </HubSection>
    </HubShell>
  );
}
