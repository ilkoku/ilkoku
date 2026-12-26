import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState, HubSection, HubShell } from "@/components/catalog/HubShell";
import { SearchForm } from "@/components/catalog/SearchForm";
import styles from "@/components/catalog/hub.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGenres } from "@/server/catalog/listing";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { listItems } from "@/lib/catalog/structured-data";
import { pageMetadata } from "@/lib/metadata";
import { withReturnPath } from "@/lib/return-path";
import { absoluteUrl } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { genresPage: page } = await siteText("genres");
  return pageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: page.path,
    indexed: !(await searchParams).arama,
  });
}

export default async function GenresPage({ searchParams }: Props) {
  const { genresPage: page } = await siteText("genres");
  const search = textParam((await searchParams).arama);
  const genres = await getGenres(search);

  return (
    <HubShell path={page.path} eyebrow={page.eyebrow} title={page.title} description={page.description}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "İlkOku eser türleri",
          url: absoluteUrl(page.path),
          inLanguage: "tr-TR",
          mainEntity: listItems(genres.map(({ label, slug }) => ({ name: label, path: `${page.path}/${slug}` }))),
        }}
      />

      <HubSection title="Keşfe açık türler" count={`${genres.length} tür`}>
        <SearchForm
          path={page.path}
          label="Tür ara"
          placeholder="Roman, polisiye, fantastik..."
          submit="Türleri getir"
          search={search}
        />

        {genres.length > 0 ? (
          <div className={styles.grid}>
            {genres.map((genre) => {
              const path = `${page.path}/${genre.slug}`;
              const returnPath = `${page.path}?arama=${encodeURIComponent(search ?? "")}`;
              return (
                <Link key={genre.slug} className={styles.card} href={search ? withReturnPath(path, returnPath) : path}>
                  <div className={styles.tags}>
                    <span>Eser türü</span>
                    <span>{genre.count} eser</span>
                  </div>
                  <h3>{genre.label}</h3>
                  <p className={styles.description}>
                    {genre.label} türünde yayımlanan {genre.count} esere göz at.
                  </p>
                  <div className={styles.footer}>
                    <strong>Eserleri gör →</strong>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : search ? (
          <EmptyState
            title="Bu aramada yayımlanmış eser türü bulunamadı."
            text="Aramayı temizleyerek bütün türlere dönebilirsin."
            link={{ href: page.path, label: "Tüm türleri göster" }}
          />
        ) : (
          <EmptyState
            title="Henüz keşfe açık eser türü oluşmadı."
            text="İlk keşfe açık eser yayımlandığında tür sayfası otomatik oluşacak."
            link={{ href: "/nasil-calisir#surec", label: "İlkOku’da eser yolculuğunu öğren" }}
          />
        )}
      </HubSection>
    </HubShell>
  );
}
