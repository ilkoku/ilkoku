import styles from "@/components/help/help.module.css";
import { HelpSection } from "@/components/help/HelpSection";
import { PathCards } from "@/components/help/PathCards";
import { JsonLd } from "@/components/seo/JsonLd";
import site from "@/components/ui/site.module.css";
import { brand } from "@/lib/brand";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbs, website } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { help } = await siteText("help");
  const { path, seoDescription, seoTitle } = help;
  return pageMetadata({ title: seoTitle, description: seoDescription, path });
}

export default async function HelpPage() {
  const { faq, help, rolePaths, support, supportPaths } = await siteText("help");
  const { path, seoDescription, seoTitle, title } = help;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: seoTitle,
      description: seoDescription,
      inLanguage: "tr-TR",
      url: absoluteUrl(path),
      isPartOf: website,
    },
    breadcrumbs([{ name: title, path }]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ];

  return (
    <div className={styles.page}>
      <JsonLd data={structuredData} />

      <header className={styles.hero}>
        <p className={site.eyebrow}>{help.eyebrow}</p>
        <h1 className={styles.title}>{help.heading}</h1>
        <p className={styles.lead}>{help.summary}</p>
      </header>

      <HelpSection eyebrow={rolePaths.eyebrow} title={rolePaths.title} text={rolePaths.text}>
        <PathCards items={rolePaths.items} />
      </HelpSection>

      <HelpSection eyebrow={supportPaths.eyebrow} title={supportPaths.title} text={supportPaths.text}>
        <PathCards items={supportPaths.items} />
      </HelpSection>

      <HelpSection eyebrow={faq.eyebrow} title={faq.title} text={faq.text}>
        <div className={styles.faq}>
          {faq.items.map((item) => (
            <section key={item.question}>
              <h3>{item.category}</h3>
              <details>
                <summary>{item.question}</summary>
                <div>
                  <p className={styles.audience}>{item.audience}</p>
                  <p>{item.answer}</p>
                </div>
              </details>
            </section>
          ))}
        </div>
      </HelpSection>

      <section className={styles.support}>
        <p className={styles.eyebrow}>{support.eyebrow}</p>
        <h2>{support.title}</h2>
        <p>{support.text}</p>
        <a className={site.primary} href={`mailto:${brand.supportEmail}`}>
          {support.action} <span aria-hidden="true">→</span>
        </a>
      </section>
    </div>
  );
}
