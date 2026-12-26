import Image from "next/image";
import Link from "next/link";

import styles from "@/components/about/about.module.css";
import { PassportCard } from "@/components/about/PassportCard";
import { RoleIcon } from "@/components/audience/RoleIcon";
import { InlineText } from "@/components/content/RichText";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbs, organization, website } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { about } = await siteText("about");
  const { path, seoDescription, seoTitle } = about;
  return pageMetadata({ title: seoTitle, description: seoDescription, path });
}

const dateFormat = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "UTC" });

const paragraphs = (body: readonly string[]) =>
  body.map((text) => <p key={text}><InlineText text={text} /></p>);

export default async function AboutPage() {
  const { about, closing, future, passport, roles, trust } = await siteText("about");
  const { hero, opening, path, seoDescription, title, updatedAt } = about;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: title,
      description: seoDescription,
      inLanguage: "tr-TR",
      url: absoluteUrl(path),
      dateModified: updatedAt,
      isPartOf: website,
      mainEntity: {
        ...organization,
        description: hero.summary,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/icons/ilkoku-512.png"),
          width: 512,
          height: 512,
        },
      },
    },
    breadcrumbs([{ name: title, path }]),
  ];

  return (
    <div className={styles.page}>
      <JsonLd data={structuredData} />

      <section className={styles.hero}>
        <div className={styles.shell}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{hero.eyebrow}</p>
            <h1 className={styles.display}>{hero.title} <em>{hero.highlight}</em></h1>
            <p className={styles.summary}>{hero.summary}</p>
            <ul className={styles.chips} aria-label="İlkOku rollerindeki katkılar">
              {hero.roles.map((role) => <li key={role}>{role}</li>)}
            </ul>
            <p className={styles.updated}>
              Son güncelleme: <time dateTime={updatedAt}>{dateFormat.format(new Date(updatedAt))}</time>
            </p>
          </div>
          <div className={styles.heroArt}>
            <Image src={hero.image.src} alt={hero.image.alt} fill priority sizes="(max-width: 1328px) 100vw, 1280px" />
          </div>
        </div>
      </section>

      <section className={styles.opening}>
        <RoleIcon role="writer" size={80} />
        <div>
          <p className={styles.eyebrow}>{opening.eyebrow}</p>
          {paragraphs(opening.body)}
        </div>
      </section>

      <section className={`${styles.shell} ${styles.roles}`}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{roles.eyebrow}</p>
          <h2 className={styles.title}>{roles.title}</h2>
        </header>
        <div className={styles.roleGrid}>
          {roles.items.map((item) => (
            <article key={item.role}>
              <div className={styles.roleTop}>
                <RoleIcon role={item.role} size={80} />
                <p>{item.label}</p>
              </div>
              <h3 className={styles.subtitle}>{item.title}</h3>
              {paragraphs(item.body)}
              <Link className={styles.roleLink} href={`/kayit?rol=${item.role}`}>
                {item.join} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.passport}>
        <div className={`${styles.shell} ${styles.passportLayout}`}>
          <PassportCard {...passport.card} />
          <div>
            <p className={styles.eyebrow}>{passport.eyebrow}</p>
            <h2 className={styles.title}>{passport.title}</h2>
            <div className={styles.text}>{paragraphs(passport.body)}</div>
          </div>
        </div>
      </section>

      <section className={`${styles.shell} ${styles.trust}`}>
        <header>
          <RoleIcon role="publisher" size={83} />
          <div>
            <p className={styles.eyebrow}>{trust.eyebrow}</p>
            <h2 className={styles.title}>{trust.title}</h2>
          </div>
        </header>
        <div className={styles.text}>{paragraphs(trust.body)}</div>
        <ul className={styles.principles}>
          {trust.principles.map((item) => (
            <li key={item.role}><strong>{item.role}</strong> {item.text}</li>
          ))}
        </ul>
      </section>

      <section className={`${styles.shell} ${styles.future}`}>
        <div>
          <p className={styles.eyebrow}>{future.eyebrow}</p>
          <h2 className={styles.title}>{future.title}</h2>
          <div className={styles.text}>{paragraphs(future.body)}</div>
        </div>
        <aside>
          <h3 className={styles.subtitle}>{future.question}</h3>
          <div className={styles.actions}>
            <Link className={styles.primary} href={future.primary.href}>
              {future.primary.label} <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.secondary} href={future.secondary.href}>{future.secondary.label}</Link>
          </div>
        </aside>
      </section>

      <section className={styles.closing}>
        <Image src="/about/about-final-parchment-quill.webp" alt="" width={112} height={112} />
        <p>{closing.text}</p>
        <p className={styles.closingLine}><strong>{closing.strong}</strong></p>
      </section>
    </div>
  );
}
