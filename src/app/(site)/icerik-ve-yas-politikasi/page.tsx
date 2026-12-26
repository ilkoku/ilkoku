import shared from "@/components/audience/audience.module.css";
import { ActionPanel } from "@/components/audience/ActionPanel";
import { BodyText } from "@/components/audience/BodyText";
import { Hero } from "@/components/audience/Hero";
import { LinkGrid } from "@/components/audience/LinkGrid";
import { RoleIcon } from "@/components/audience/RoleIcon";
import { SectionHeading } from "@/components/audience/SectionHeading";
import { DataTable } from "@/components/content/DataTable";
import { JsonLd } from "@/components/seo/JsonLd";
import { SplitNote } from "@/components/trust/SplitNote";
import { StatementCard } from "@/components/trust/StatementCard";
import styles from "@/components/trust/trust.module.css";
import { audienceStructuredData } from "@/lib/audience";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { contentAgePolicy } = await siteText("contentAgePolicy");
  return pageMetadata({
  title: contentAgePolicy.seoTitle,
  description: contentAgePolicy.seoDescription,
  path: contentAgePolicy.path,
  image: { url: contentAgePolicy.image.src, alt: contentAgePolicy.image.alt },
});
}

export default async function ContentAgePolicyPage() {
  const { boundaries, contentAgePolicy, existingWorks, ratings, related, report, responsibility, warnings } = await siteText("contentAgePolicy");
  return (
    <div className={shared.page}>
      <JsonLd data={audienceStructuredData(contentAgePolicy)} />
      <Hero page={contentAgePolicy} />

      <section className={styles.section} id={ratings.id} data-tint="top">
        <div className={shared.container}>
          <SectionHeading eyebrow={ratings.eyebrow} title={ratings.title} text={ratings.text} />
          <ul className={styles.ratings}>
            {ratings.items.map((item) => (
              <li key={item.badge}>
                <strong>{item.badge}</strong>
                <h3 className={styles.subtitle}>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
          <div className={styles.panel}>
            <DataTable label="Yaş sınıfları ve erişim" {...ratings.table} />
            <BodyText body={ratings.notes} />
          </div>
        </div>
      </section>

      <section className={styles.section} id={warnings.id}>
        <div className={shared.container}>
          <SectionHeading eyebrow={warnings.eyebrow} title={warnings.title} text={warnings.text} />
          <ul className={styles.warnings}>
            {warnings.labels.map((label) => (
              <li key={label}><RoleIcon role="reader" size={52} /> {label}</li>
            ))}
          </ul>
          <div className={styles.panel}><BodyText body={warnings.body} /></div>
        </div>
      </section>

      <section className={styles.section} data-tint="full">
        <div className={`${shared.container} ${styles.pair}`}>
          {responsibility.map((item) => <StatementCard key={item.title} item={item} />)}
        </div>
      </section>

      <section className={styles.section}>
        <div className={`${shared.container} ${styles.pair}`}>
          {boundaries.map((item) => <StatementCard key={item.title} item={item} />)}
        </div>
      </section>

      <SplitNote label={existingWorks.label} title={existingWorks.title} body={existingWorks.body}>
        <p className={styles.change}>
          <strong>{existingWorks.from}</strong> <span aria-hidden="true">→</span> <strong>{existingWorks.to}</strong>
        </p>
      </SplitNote>

      <ActionPanel panel={report} placement="last" />
      <LinkGrid {...related} />
    </div>
  );
}
