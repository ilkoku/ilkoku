import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { ReviewControl } from "@/components/admin/ReviewControl";
import { chapterStatus, reviewStatus, visibility, workStatusOptions } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { chapterAccess, workPage as page } from "@/content/admin/works";
import { workSalePage } from "@/content/commerce";
import { filterHref } from "@/lib/admin/filters";
import { ratings } from "@/lib/catalog/query";
import { price } from "@/lib/commerce/money";
import { shortDateTime } from "@/lib/format";
import { languageName } from "@/lib/reader/filters";
import { requireAdmin } from "@/server/admin/access";
import { getWork } from "@/server/admin/works";
import { toPrice } from "@/server/commerce/price";
import { readSale } from "@/server/commerce/sale";
import { idField } from "@/server/form";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

export default async function WorkPage({ params }: { params: Promise<{ workId: string }> }) {
  const { workId } = await params;
  const path = `${adminPaths.works}/${workId}`;
  await requireAdmin(path);
  const work = idField.safeParse(workId).success ? await getWork(workId) : null;
  if (!work) notFound();

  const { author, assignedEditor, chapters, saleConfiguration: sale, document, _count } = work;
  const { label, detail } = readSale(work);
  const isPaid = sale?.saleModel === "paid";

  return (
    <>
      <PageHeading
        eyebrow={page.eyebrow}
        title={work.title}
        text={`${work.publicId} · ${authorName(author)} · ${author.email}`}
      >
        <Link href={`${path}/pasaport`} className={styles.primary}>
          {page.passport}
        </Link>
        {work.status === "published" ? <Link href={`/kitap/${work.slug}`}>{page.open}</Link> : null}
        {work.status === "archived" ? null : (
          <Link href={filterHref(adminPaths.deletion, { bolum: "eser", arama: work.publicId })}>{page.archive}</Link>
        )}
        <Link href={adminPaths.works}>{page.back}</Link>
      </PageHeading>

      <div className={styles.columns}>
        <Panel title={page.about}>
          <Facts
            items={[
              { label: "Durum", value: workStatusOptions[work.status] },
              { label: "Görünürlük", value: visibility[work.visibility] },
              { label: "Hitap yaşı", value: ratings[work.contentRating].label },
              { label: "Tür / dil", value: [work.genre, languageName(work.language)].filter(Boolean).join(" · ") },
              { label: "Editör incelemesi", value: reviewStatus[work.editorReviewStatus] },
              { label: "Atanan editör", value: assignedEditor ? authorName(assignedEditor) : "Atanmadı" },
              { label: "Yazar", value: <Link href={`${adminPaths.users}/${author.publicId}`}>{authorName(author)}</Link> },
              { label: "Oluşturma", value: shortDateTime(work.createdAt) },
              { label: "Güncelleme", value: shortDateTime(work.updatedAt) },
            ]}
          />
        </Panel>
        <Panel title={page.activity}>
          <Facts
            items={[
              { label: "Bölüm", value: chapters.length },
              { label: "Favori", value: _count.favorites },
              { label: "Okuma kaydı", value: _count.readingProgress },
              { label: "Yorum", value: _count.comments },
              { label: "Yayınevi başvurusu", value: _count.publisherSubmissions },
            ]}
          />
        </Panel>
      </div>

      <ReviewControl work={work} />

      <Panel title={page.sale.title}>
        <Facts
          items={[
            { label: "Satış modeli", value: label },
            { label: "Okura yansıyan durum", value: detail },
            { label: "Okurun ödediği fiyat (KDV dahil)", value: isPaid ? price(toPrice(sale).price) : null },
            {
              label: "Satış belgesi",
              value: isPaid ? (document ? workSalePage.model.document.chosen[document] : page.sale.noDocument) : null,
            },
          ]}
        />
        <p className={styles.text}>{page.sale.text}</p>
      </Panel>

      <Panel title={page.chapters.title} count={chapters.length}>
        <RecordList rows={chapters} empty={page.chapters.empty}>
          {({ position, title, status, commerceAccess }) => (
            <>
              <strong>
                {position}. {title}
              </strong>
              <small>
                {chapterStatus[status]} · {commerceAccess ? chapterAccess[commerceAccess.accessType] : "Erişim planı yok"}
              </small>
            </>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
