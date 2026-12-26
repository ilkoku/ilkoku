import Link from "next/link";

import shared from "@/components/audience/audience.module.css";
import { Definition } from "@/components/audience/Definition";
import { Hero } from "@/components/audience/Hero";
import { SectionHeading } from "@/components/audience/SectionHeading";
import { DataTable } from "@/components/content/DataTable";
import styles from "@/components/how-it-works/how-it-works.module.css";
import { JourneyStepCard } from "@/components/how-it-works/JourneyStepCard";
import { ReaderSchool } from "@/components/how-it-works/ReaderSchool";
import { RoleCard } from "@/components/how-it-works/RoleCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { audienceStructuredData } from "@/lib/audience";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { howItWorks } = await siteText("howItWorks");
  return pageMetadata({
  title: howItWorks.seoTitle,
  description: howItWorks.seoDescription,
  path: howItWorks.path,
  image: { url: howItWorks.image.src, alt: "İlkOku eser yolculuğu" },
});
}

const paragraphs = (body: readonly string[]) => body.map((text) => <p key={text}>{text}</p>);

export default async function HowItWorksPage() {
  const { benefits, definition, howItWorks, journey, journeySteps, quickStart, rights, roles, start, status, visibility } = await siteText("howItWorks");
  return (
    <div className={shared.page}>
      <JsonLd data={audienceStructuredData(howItWorks)} />
      <Hero page={howItWorks} />

      <Definition {...definition} />

      <section className={styles.quickStart}>
        <h2 className={styles.subtitle}>{quickStart.title}</h2>
        <ol>
          {quickStart.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <nav className={shared.actions} aria-label="Rolüne göre kaydol">
          {quickStart.links.map((link, index) => (
            <Link
              key={link.href}
              className={index === 0 ? shared.primary : shared.secondary}
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </section>

      <section className={styles.journey} id={journey.id}>
        <div className={shared.container}>
          <SectionHeading eyebrow={journey.eyebrow} title={journey.title} text={journey.text} />
          <ol className={styles.steps}>
            {journeySteps.map((step) => <JourneyStepCard key={step.title} step={step} />)}
          </ol>
        </div>
      </section>

      <section className={styles.roles} id={roles.id}>
        <SectionHeading eyebrow={roles.eyebrow} title={roles.title} text={roles.text} />
        <div className={styles.roleGrid}>
          {roles.items.map((item) => <RoleCard key={item.role} {...item} />)}
        </div>
      </section>

      <section className={styles.visibility} id={visibility.id}>
        <div className={shared.container}>
          <SectionHeading eyebrow={visibility.eyebrow} title={visibility.title} text={visibility.text} />
          <div className={styles.visibilityPanel}>
            <DataTable label={visibility.title} {...visibility.table} />
            <p>{visibility.note}</p>
          </div>
        </div>
      </section>

      <section className={styles.guarantees}>
        <article>
          <h2 className={styles.subtitle}>{rights.title}</h2>
          {paragraphs(rights.body)}
        </article>
        <article data-night>
          <h2 className={styles.subtitle}>{benefits.title}</h2>
          <ul className={styles.bullets}>
            {benefits.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p>{benefits.note}</p>
        </article>
      </section>

      <section className={styles.status} id={status.id}>
        <SectionHeading eyebrow={status.eyebrow} title={status.title} />
        <div className={styles.statusPanel}>
          <DataTable label={status.tableLabel} {...status.table} />
          <p>{status.note}</p>
        </div>
      </section>

      <section className={styles.start}>
        <div className={styles.startLayout}>
          <div>
            <p className={shared.heroEyebrow}>{start.eyebrow}</p>
            <h2 className={styles.sectionTitle}>{start.title}</h2>
            {paragraphs(start.body)}
          </div>
          <aside>
            <h3 className={styles.subtitle}>{start.aside.title}</h3>
            <p>{start.aside.text}</p>
            <Link className={shared.primary} href={start.aside.primary.href}>
              {start.aside.primary.label} <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.textLink} href={start.aside.secondary.href}>
              {start.aside.secondary.label}
            </Link>
          </aside>
        </div>
      </section>

      <ReaderSchool />
    </div>
  );
}
