import type { Metadata } from "next";
import Link from "next/link";

import { answerRate, CommentStats } from "@/components/writer/CommentStats";
import styles from "@/components/writer/comments.module.css";
import desk from "@/components/writer/desk.module.css";
import { PrintButton } from "@/components/writer/PrintButton";
import { writerComments } from "@/content/writer";
import { dateTime } from "@/lib/format";
import { requireWriter } from "@/server/writer/access";
import { getCommentSummary } from "@/server/writer/comments";

const { report, analysis } = writerComments;

export const metadata: Metadata = { title: report.seoTitle, robots: { index: false, follow: false } };

export default async function CommentReportPage() {
  const { id } = await requireWriter("/yorumlarim/rapor");
  const summary = await getCommentSummary(id);

  return (
    <main className={styles.page}>
      <div className={styles.report}>
        <nav aria-label="Rapor işlemleri">
          <Link className={desk.outline} href="/yorumlarim">
            {report.back}
          </Link>
          <a className={desk.outline} href="/yorumlarim/disa-aktar/csv" download>
            {report.csv}
          </a>
          <PrintButton className={desk.primary}>{report.print}</PrintButton>
        </nav>
        <header>
          <p>{report.eyebrow}</p>
          <h1>{report.title}</h1>
          <p>{analysis.text}</p>
          <p>
            Rapor oluşturma: {dateTime(new Date())} · Son yorum: {summary.latestAt ? dateTime(summary.latestAt) : "—"}
          </p>
        </header>
        <CommentStats summary={summary} />
        <section>
          <h2>{report.works}</h2>
          {summary.works.length > 0 ? (
            <div>
              <table>
                <thead>
                  <tr>
                    {report.columns.map((column) => (
                      <th key={column} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {summary.works.map((work) => (
                    <tr key={work.id}>
                      <th scope="row">{work.title}</th>
                      <td>{work.total.toLocaleString("tr-TR")}</td>
                      <td>{work.waiting.toLocaleString("tr-TR")}</td>
                      <td>{answerRate(work)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>{report.empty}</p>
          )}
        </section>
      </div>
    </main>
  );
}
