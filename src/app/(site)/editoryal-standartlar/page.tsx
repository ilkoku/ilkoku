import shared from "@/components/audience/audience.module.css";
import { ActionPanel } from "@/components/audience/ActionPanel";
import { Definition } from "@/components/audience/Definition";
import { Hero } from "@/components/audience/Hero";
import { LinkGrid } from "@/components/audience/LinkGrid";
import { RoleIcon } from "@/components/audience/RoleIcon";
import { SectionHeading } from "@/components/audience/SectionHeading";
import { DataTable } from "@/components/content/DataTable";
import { JsonLd } from "@/components/seo/JsonLd";
import { StatementCard } from "@/components/trust/StatementCard";
import styles from "@/components/trust/trust.module.css";
import { audienceStructuredData } from "@/lib/audience";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { editorialStandards } = await siteText("editorialStandards");
  return pageMetadata({
  title: editorialStandards.seoTitle,
  description: editorialStandards.seoDescription,
  path: editorialStandards.path,
  image: { url: editorialStandards.image.src, alt: editorialStandards.image.alt },
});
}

export default async function EditorialStandardsPage() {
  const { boundary, criteria, editorialStandards, feedback, guardrails, independence, purpose, related, report } = await siteText("editorialStandards");
  return (
    <div className={shared.page}>
      <JsonLd data={audienceStructuredData(editorialStandards)} />
      <Hero page={editorialStandards} />
      <Definition {...purpose} />

      <section className={styles.section} id={criteria.id} data-tint="top">
        <div className={shared.container}>
          <SectionHeading eyebrow={criteria.eyebrow} title={criteria.title} text={criteria.text} />
          <ol className={styles.criteria}>
            {criteria.items.map((item) => (
              <li key={item.title}>
                <RoleIcon role={item.role} size={56} />
                <h3 className={styles.subtitle}>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.section} id={report.id}>
        <div className={shared.container}>
          <SectionHeading eyebrow={report.eyebrow} title={report.title} text={report.text} />
          <div className={styles.panel}>
            <p>{report.intro}</p>
            <DataTable label="Yeterli ve yetersiz rapor yaklaşımları" {...report.table} wide />
            <p>{report.note}</p>
          </div>
        </div>
      </section>

      <section className={styles.section} id={independence.id} data-tint="full">
        <div className={shared.container}>
          <SectionHeading eyebrow={independence.eyebrow} title={independence.title} text={independence.text} />
          <div className={styles.pair}>
            {independence.cards.map((item) => <StatementCard key={item.title} item={item} />)}
          </div>
        </div>
      </section>

      <section className={styles.section} id="guven">
        <div className={`${shared.container} ${styles.stack}`}>
          {guardrails.map((item) => <StatementCard key={item.title} item={item} layout="row" />)}
        </div>
      </section>

      <section className={styles.section} data-flush>
        <div className={`${shared.container} ${styles.pair}`} data-align="start">
          <StatementCard item={boundary} />
          <ActionPanel panel={feedback} placement="inline" />
        </div>
      </section>

      <LinkGrid {...related} />
    </div>
  );
}
