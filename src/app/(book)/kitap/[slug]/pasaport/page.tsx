import { notFound } from "next/navigation";

import { Passport } from "@/components/book/Passport";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { safeReturnPath } from "@/lib/return-path";
import { findBook } from "@/server/catalog/books";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata({
    title: "Eser Pasaportu | İlkOku",
    description: "Eserin İlkOku kayıt, sürüm ve içerik bütünlüğü bilgileri.",
    path: `/kitap/${(await params).slug}/pasaport`,
    indexed: false,
  });
}

export default async function PassportPage({ params, searchParams }: Props) {
  const [{ slug }, { from }] = await Promise.all([params, searchParams]);
  const book = await findBook(slug, `/kitap/${slug}/pasaport`);
  if (!book) notFound();

  const bookPath = `/kitap/${slug}`;
  const returnPath = safeReturnPath(from, bookPath);

  return (
    <main>
      <Passport
        work={book.work}
        state={{ label: "Yayında", isPublic: true }}
        back={{
          href: returnPath,
          label: returnPath.split("?")[0] === bookPath ? "Eser sayfasına dön" : "Geldiğin sayfaya dön",
        }}
      />
    </main>
  );
}
