import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import styles from "@/components/editor/reviews.module.css";
import desk from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, reportPage as page, reviewAreas, reviewPaths, reviewsPage } from "@/content/editor";
import { dateTime } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";
import { requireEditor } from "@/server/editor/access";
import { getReports } from "@/server/editor/reviews";

export const metadata = { title: page.seoTitle };

export default async function ReportPage({ params }: { params: Promise<{ workId: string }> }) {
  const { workId } = await params;
  const path = `/editor/incelemeler/${workId}`;
  const { user } = await requireEditor(path);
  const found = z.uuid().safeParse(workId).success ? await getReports(user.id, workId) : null;
  if (!found) notFound();

  const isFinished = found.status === "completed";

  return (
    <>
      <WriterHero eyebrow={editorEyebrow} title={found.title} text={isFinished ? undefined : page.waiting} isPlain />
      {found.reports.map(({ id, title, content, category, sentAt, isOwn }) => (
        <article key={id} className={styles.report}>
          <header>
            <h2>{isOwn ? title : page.secondTitle(title)}</h2>
            <p>{isOwn ? page.own : page.second}</p>
            <p>
              {[reviewAreas[category as keyof typeof reviewAreas], `${dateTime(sentAt)} tarihinde gönderildi`]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </header>
          <p>{content}</p>
        </article>
      ))}
      <nav className={styles.links} aria-label="Eser bağlantıları">
        <Link className={desk.outline} href={isFinished ? reviewPaths.completed : reviewPaths.first}>
          {isFinished ? page.back : page.backToOpen}
        </Link>
        <Link className={desk.outline} href={withReturnPath(`/kitap/${found.slug}`, path)}>
          {reviewsPage.actions.work}
        </Link>
        <Link className={desk.outline} href={withReturnPath(`/kitap/${found.slug}/pasaport`, path)}>
          {reviewsPage.actions.passport}
        </Link>
      </nav>
    </>
  );
}
