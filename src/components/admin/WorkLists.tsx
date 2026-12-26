import Link from "next/link";

import { commentStatus, reviewStatus, visibility, workStatusOptions, workTone } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { commentsPage } from "@/content/admin/works";
import { ratings } from "@/lib/catalog/query";
import { price } from "@/lib/commerce/money";
import { excerpt, shortDate, shortDateTime } from "@/lib/format";
import { changeCommentAction } from "@/server/admin/actions";
import type { getComments, getWorks } from "@/server/admin/works";
import { toPrice } from "@/server/commerce/price";
import { readSale } from "@/server/commerce/sale";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Person, type Column } from "./DataTable";
import { InlineForm } from "./InlineForm";
import { Badge } from "./Panel";

type WorkRow = Awaited<ReturnType<typeof getWorks>>["rows"][number];
type CommentRow = Awaited<ReturnType<typeof getComments>>["rows"][number];

function SaleSummary({ work }: { work: WorkRow }) {
  const { saleConfiguration: sale } = work;
  return (
    <div className={styles.stack}>
      <Badge tone={sale?.saleModel === "paid" ? "calm" : "plain"}>{readSale(work).label}</Badge>
      {sale?.saleModel === "paid" ? (
        <span className={styles.small}>{sale.priceAmount ? price(toPrice(sale).price) : "Fiyat 0 TL"}</span>
      ) : null}
    </div>
  );
}

export const workColumns: Column<WorkRow>[] = [
  {
    title: "Eser",
    cell: ({ id, title, publicId, author }) => (
      <Person
        href={`${adminPaths.works}/${id}`}
        name={title}
        email={authorName(author)}
        note={`${publicId} · ${author.email}`}
      />
    ),
  },
  { title: "Hitap yaşı", cell: ({ contentRating }) => ratings[contentRating].short },
  { title: "Durum", cell: ({ status }) => <Badge tone={workTone[status]}>{workStatusOptions[status]}</Badge> },
  { title: "Görünürlük", cell: (work) => visibility[work.visibility] },
  { title: "Satış modeli", cell: (work) => <SaleSummary work={work} /> },
  { title: "Editör incelemesi", cell: ({ editorReviewStatus }) => reviewStatus[editorReviewStatus] },
  {
    title: "Tarihler",
    cell: ({ createdAt, updatedAt }) => (
      <div className={styles.stack}>
        <span>Oluşturma: {shortDate(createdAt)}</span>
        <span className={styles.small}>Güncelleme: {shortDate(updatedAt)}</span>
      </div>
    ),
  },
  {
    title: "Kayıt",
    isPinned: true,
    cell: ({ id }) => (
      <div className={styles.stack}>
        <Link href={`${adminPaths.works}/${id}`} className={styles.link}>
          Eser kaydı
        </Link>
        <Link href={`${adminPaths.works}/${id}/pasaport`} className={styles.link}>
          Eser Pasaportu
        </Link>
      </div>
    ),
  },
];

const previewLength = 180;

export const commentColumns: Column<CommentRow>[] = [
  { title: "Yorum kodu", cell: ({ publicId }) => <span className={styles.code}>{publicId}</span> },
  {
    title: "Yorum",
    cell: ({ content, editedAt, _count }) => (
      <div className={styles.comment}>
        <p>{excerpt(content, previewLength, "")}</p>
        {content.length > previewLength ? (
          <details className={styles.details}>
            <summary>{commentsPage.open}</summary>
            <p>{content}</p>
          </details>
        ) : null}
        <span className={styles.small}>
          {_count.replies} yanıt{editedAt ? " · Düzenlendi" : null}
        </span>
      </div>
    ),
  },
  {
    title: "Eser",
    cell: ({ work }) => <Person href={`${adminPaths.works}/${work.id}`} name={work.title} note={work.publicId} />,
  },
  {
    title: "Üye",
    cell: ({ user }) => (
      <Person
        href={`${adminPaths.users}/${user.publicId}`}
        name={authorName(user)}
        email={user.email}
        note={user.publicId}
      />
    ),
  },
  { title: "Tür", cell: ({ parentId }) => (parentId ? "Yanıt" : "Ana yorum") },
  {
    title: "Durum",
    cell: ({ status, reports }) => (
      <div className={styles.stack}>
        <Badge tone={commentStatus[status].tone}>{commentStatus[status].label}</Badge>
        {reports.length > 0 ? (
          <small className={styles.small}>
            {commentsPage.reports(reports.length)}: {[...new Set(reports)].join(", ")}
          </small>
        ) : null}
      </div>
    ),
  },
  {
    title: "Tarih",
    cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>,
  },
  {
    title: "İşlem",
    isPinned: true,
    cell: ({ id, status }) => (
      <div className={styles.row}>
        {status === "visible" ? null : (
          <InlineForm
            action={changeCommentAction.bind(null, id, "visible")}
            submit={status === "reported" ? commentsPage.moderation.keep : commentsPage.moderation.visible.submit}
          />
        )}
        {status === "hidden" ? null : (
          <InlineForm
            action={changeCommentAction.bind(null, id, "hidden")}
            submit={commentsPage.moderation.hidden.submit}
            tone="danger"
          />
        )}
      </div>
    ),
  },
];
