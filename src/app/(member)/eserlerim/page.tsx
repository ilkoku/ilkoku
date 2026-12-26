import Link from "next/link";

import styles from "@/components/writer/desk.module.css";
import { StatLine } from "@/components/writer/StatLine";
import { WorksDesk } from "@/components/writer/WorksDesk";
import { WriterHero } from "@/components/writer/WriterHero";
import { worksDesk as page } from "@/content/writer";
import { db } from "@/server/db";
import { requireWriter } from "@/server/writer/access";
import { findDeletable } from "@/server/writer/delete-work";
import { getWriterWorks, isActive } from "@/server/writer/works";

export const metadata = { title: page.seoTitle };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export default async function WorksPage() {
  const { id } = await requireWriter("/eserlerim");
  const [works, deletable] = [await getWriterWorks(id), await findDeletable(db(), id)];
  const active = works.filter(isActive);
  const stats = [
    { label: page.stats.total, value: works.length },
    { label: page.stats.active, value: active.filter(({ isHidden }) => !isHidden).length },
    { label: page.stats.archived, value: works.length - active.length },
    { label: page.stats.chapters, value: sum(works.map(({ chapterCount }) => chapterCount)) },
    { label: page.stats.words, value: sum(works.map(({ words }) => words)) },
  ];

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <Link className={styles.primary} href="/yazar/yeni-eser">
          Yeni Eser
        </Link>
      </WriterHero>
      <StatLine stats={stats} />
      <WorksDesk works={works} deletable={deletable} />
    </>
  );
}
